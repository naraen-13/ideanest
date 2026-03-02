const Comment = require('../models/Comment');
const Idea = require('../models/Idea');
const { paginate, paginationMeta, notify } = require('../utils/helpers');

/* ── Create Comment ───────────────────────────────────────────── */
exports.createComment = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    const comment = await Comment.create({
      idea: idea._id,
      author: req.user._id,
      body: req.body.body,
      parentComment: req.body.parentComment || null,
    });

    idea.commentCount = (idea.commentCount || 0) + 1;
    idea.activity.push({ action: 'comment', actor: req.user._id, details: 'New comment added' });
    await idea.save();

    await notify({
      recipient: idea.creator,
      sender: req.user._id,
      type: 'idea-comment',
      title: 'New comment',
      message: `${req.user.name} commented on "${idea.title}"`,
      relatedModel: 'Idea',
      relatedId: idea._id,
      link: `/ideas/${idea.slug}`,
    });

    const populated = await comment.populate('author', 'name avatar role');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

/* ── Get Comments ─────────────────────────────────────────────── */
exports.getComments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const filter = { idea: req.params.ideaId, isDeleted: false };

    const total = await Comment.countDocuments(filter);
    const comments = await paginate(
      Comment.find(filter)
        .populate('author', 'name avatar role')
        .sort({ createdAt: -1 })
        .lean(),
      page,
      limit
    );

    res.json({ success: true, data: comments, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

/* ── Update Comment ───────────────────────────────────────────── */
exports.updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    if (String(comment.author) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    comment.body = req.body.body;
    comment.isEdited = true;
    await comment.save();

    res.json({ success: true, data: comment });
  } catch (err) {
    next(err);
  }
};

/* ── Delete Comment (soft) ────────────────────────────────────── */
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    if (String(comment.author) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    comment.isDeleted = true;
    comment.body = '[deleted]';
    await comment.save();

    res.json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};

/* ── Vote Comment ─────────────────────────────────────────────── */
exports.voteComment = async (req, res, next) => {
  try {
    const { vote } = req.body;
    if (!['up', 'down'].includes(vote)) {
      return res.status(400).json({ success: false, message: "Vote must be 'up' or 'down'" });
    }

    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    const userId = String(req.user._id);
    const existing = comment.voters.find((v) => String(v.user) === userId);

    if (existing) {
      if (existing.vote === vote) {
        comment.voters = comment.voters.filter((v) => String(v.user) !== userId);
        comment[vote === 'up' ? 'upvotes' : 'downvotes'] -= 1;
      } else {
        comment[existing.vote === 'up' ? 'upvotes' : 'downvotes'] -= 1;
        existing.vote = vote;
        comment[vote === 'up' ? 'upvotes' : 'downvotes'] += 1;
      }
    } else {
      comment.voters.push({ user: req.user._id, vote });
      comment[vote === 'up' ? 'upvotes' : 'downvotes'] += 1;
    }

    await comment.save();
    res.json({ success: true, data: { upvotes: comment.upvotes, downvotes: comment.downvotes } });
  } catch (err) {
    next(err);
  }
};
