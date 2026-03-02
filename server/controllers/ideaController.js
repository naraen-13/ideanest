const Idea = require('../models/Idea');
const { computeValidationScore } = require('../utils/validationScore');
const { paginate, paginationMeta, notify } = require('../utils/helpers');

/* ── Create Idea ──────────────────────────────────────────────── */
exports.createIdea = async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      creator: req.user._id,
      activity: [{ action: 'created', actor: req.user._id, details: 'Idea created' }],
    };

    const idea = await Idea.create(data);
    res.status(201).json({ success: true, data: idea });
  } catch (err) {
    next(err);
  }
};

/* ── Get All Ideas (public + filters) ─────────────────────────── */
exports.getIdeas = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 12, category, status, tags, search,
      sortBy = 'createdAt', order = 'desc', visibility,
    } = req.query;

    const filter = {};

    // Visibility logic
    if (req.user?.role === 'admin') {
      // admin sees all
    } else if (req.user?.role === 'investor') {
      filter.visibility = { $in: ['public', 'investors-only'] };
    } else {
      filter.visibility = 'public';
    }

    if (visibility) filter.visibility = visibility;
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (tags) filter.tags = { $in: tags.split(',') };

    if (search) {
      filter.$text = { $search: search };
    }

    const sort = {};
    if (search) sort.score = { $meta: 'textScore' };
    sort[sortBy] = order === 'asc' ? 1 : -1;

    const total = await Idea.countDocuments(filter);
    const ideas = await paginate(
      Idea.find(filter, search ? { score: { $meta: 'textScore' } } : {})
        .populate('creator', 'name avatar role')
        .sort(sort)
        .lean(),
      page,
      limit
    );

    res.json({
      success: true,
      data: ideas,
      pagination: paginationMeta(total, page, limit),
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get Single Idea ──────────────────────────────────────────── */
exports.getIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id)
      .populate('creator', 'name avatar bio role linkedin website')
      .populate('collaborators.user', 'name avatar role')
      .populate('activity.actor', 'name avatar');

    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    // Visibility check
    if (idea.visibility === 'private' && String(idea.creator._id) !== String(req.user?._id)) {
      const isCollaborator = idea.collaborators.some((c) => String(c.user._id) === String(req.user?._id));
      if (!isCollaborator && req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'This idea is private' });
      }
    }

    // Increment views
    idea.viewCount = (idea.viewCount || 0) + 1;
    await idea.save();

    res.json({ success: true, data: idea });
  } catch (err) {
    next(err);
  }
};

/* ── Update Idea ──────────────────────────────────────────────── */
exports.updateIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    // Only creator or admin
    if (String(idea.creator) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this idea' });
    }

    const notEditable = ['creator', 'upvotes', 'downvotes', 'voters', 'validationScore', 'validationDetails', 'viewCount', 'commentCount', 'bookmarkCount'];
    for (const key of notEditable) delete req.body[key];

    Object.assign(idea, req.body);
    idea.activity.push({ action: 'updated', actor: req.user._id, details: 'Idea updated' });

    await idea.save();
    res.json({ success: true, data: idea });
  } catch (err) {
    next(err);
  }
};

/* ── Delete Idea ──────────────────────────────────────────────── */
exports.deleteIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    if (String(idea.creator) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this idea' });
    }

    await idea.deleteOne();
    res.json({ success: true, message: 'Idea deleted' });
  } catch (err) {
    next(err);
  }
};

/* ── Vote Idea ────────────────────────────────────────────────── */
exports.voteIdea = async (req, res, next) => {
  try {
    const { vote } = req.body; // 'up' | 'down'
    if (!['up', 'down'].includes(vote)) {
      return res.status(400).json({ success: false, message: "Vote must be 'up' or 'down'" });
    }

    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    const userId = String(req.user._id);
    const existing = idea.voters.find((v) => String(v.user) === userId);

    if (existing) {
      if (existing.vote === vote) {
        // Remove vote (toggle off)
        idea.voters = idea.voters.filter((v) => String(v.user) !== userId);
        idea[vote === 'up' ? 'upvotes' : 'downvotes'] -= 1;
      } else {
        // Switch vote
        idea[existing.vote === 'up' ? 'upvotes' : 'downvotes'] -= 1;
        existing.vote = vote;
        idea[vote === 'up' ? 'upvotes' : 'downvotes'] += 1;
      }
    } else {
      idea.voters.push({ user: req.user._id, vote });
      idea[vote === 'up' ? 'upvotes' : 'downvotes'] += 1;
    }

    await idea.save();

    // Notify creator
    if (vote === 'up' && String(idea.creator) !== userId) {
      await notify({
        recipient: idea.creator,
        sender: req.user._id,
        type: 'idea-vote',
        title: 'New upvote',
        message: `${req.user.name} upvoted your idea "${idea.title}"`,
        relatedModel: 'Idea',
        relatedId: idea._id,
        link: `/ideas/${idea.slug}`,
      });
    }

    // Recompute validation score
    await computeValidationScore(idea._id);

    res.json({ success: true, data: { upvotes: idea.upvotes, downvotes: idea.downvotes } });
  } catch (err) {
    next(err);
  }
};

/* ── Bookmark Idea ────────────────────────────────────────────── */
exports.bookmarkIdea = async (req, res, next) => {
  try {
    const User = require('../models/User');
    const ideaId = req.params.id;
    const user = await User.findById(req.user._id);

    const idx = user.bookmarkedIdeas.indexOf(ideaId);
    if (idx >= 0) {
      user.bookmarkedIdeas.splice(idx, 1);
      await Idea.findByIdAndUpdate(ideaId, { $inc: { bookmarkCount: -1 } });
    } else {
      user.bookmarkedIdeas.push(ideaId);
      await Idea.findByIdAndUpdate(ideaId, { $inc: { bookmarkCount: 1 } });
    }

    await user.save();
    res.json({ success: true, data: { bookmarked: idx < 0 } });
  } catch (err) {
    next(err);
  }
};

/* ── My Ideas ─────────────────────────────────────────────────── */
exports.getMyIdeas = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, status } = req.query;
    const filter = { creator: req.user._id };
    if (status) filter.status = status;

    const total = await Idea.countDocuments(filter);
    const ideas = await paginate(
      Idea.find(filter).sort({ updatedAt: -1 }).lean(),
      page,
      limit
    );

    res.json({ success: true, data: ideas, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

/* ── Milestones ───────────────────────────────────────────────── */
exports.addMilestone = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });
    if (String(idea.creator) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    idea.milestones.push(req.body);
    idea.activity.push({ action: 'milestone-added', actor: req.user._id, details: req.body.title });
    await idea.save();

    await computeValidationScore(idea._id);
    res.json({ success: true, data: idea.milestones });
  } catch (err) {
    next(err);
  }
};

exports.toggleMilestone = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    const milestone = idea.milestones.id(req.params.milestoneId);
    if (!milestone) return res.status(404).json({ success: false, message: 'Milestone not found' });

    milestone.completed = !milestone.completed;
    milestone.completedAt = milestone.completed ? new Date() : null;

    idea.activity.push({
      action: milestone.completed ? 'milestone-completed' : 'milestone-uncompleted',
      actor: req.user._id,
      details: milestone.title,
    });

    await idea.save();
    await computeValidationScore(idea._id);

    res.json({ success: true, data: idea.milestones });
  } catch (err) {
    next(err);
  }
};
