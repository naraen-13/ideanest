const Feedback = require('../models/Feedback');
const Idea = require('../models/Idea');
const { computeValidationScore } = require('../utils/validationScore');
const { paginate, paginationMeta, notify } = require('../utils/helpers');

/* ── Create Feedback ──────────────────────────────────────────── */
exports.createFeedback = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    // Can't review own idea
    if (String(idea.creator) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot review your own idea' });
    }

    const feedback = await Feedback.create({
      idea: idea._id,
      reviewer: req.user._id,
      ...req.body,
    });

    // Update idea comment count & activity
    idea.commentCount = (idea.commentCount || 0) + 1;
    idea.activity.push({
      action: 'feedback-received',
      actor: req.user._id,
      details: `Feedback score: ${feedback.overallScore}/10`,
    });
    await idea.save();

    // Notify creator
    await notify({
      recipient: idea.creator,
      sender: req.user._id,
      type: 'idea-feedback',
      title: 'New feedback received',
      message: `${req.user.name} reviewed your idea "${idea.title}" with score ${feedback.overallScore}/10`,
      relatedModel: 'Feedback',
      relatedId: feedback._id,
      link: `/ideas/${idea.slug}`,
    });

    // Recompute validation
    await computeValidationScore(idea._id);

    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    next(err);
  }
};

/* ── Get Feedbacks for an Idea ────────────────────────────────── */
exports.getFeedbacks = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const filter = { idea: req.params.ideaId };

    // Only show public feedbacks unless user is creator or admin
    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    if (String(idea.creator) !== String(req.user?._id) && req.user?.role !== 'admin') {
      filter.isPublic = true;
    }

    const total = await Feedback.countDocuments(filter);
    const feedbacks = await paginate(
      Feedback.find(filter)
        .populate('reviewer', 'name avatar role')
        .sort({ createdAt: -1 })
        .lean(),
      page,
      limit
    );

    res.json({ success: true, data: feedbacks, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

/* ── Rate Helpfulness ─────────────────────────────────────────── */
exports.rateHelpfulness = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.feedbackId).populate('idea');
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });

    // Only idea creator can rate helpfulness
    if (String(feedback.idea.creator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the idea creator can rate helpfulness' });
    }

    feedback.helpfulness = req.body.helpfulness;
    await feedback.save();

    await computeValidationScore(feedback.idea._id);

    res.json({ success: true, data: feedback });
  } catch (err) {
    next(err);
  }
};
