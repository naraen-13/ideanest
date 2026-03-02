const InvestmentInterest = require('../models/InvestmentInterest');
const Idea = require('../models/Idea');
const { paginate, paginationMeta, notify } = require('../utils/helpers');
const { computeValidationScore } = require('../utils/validationScore');

/* ── Express Interest ─────────────────────────────────────────── */
exports.expressInterest = async (req, res, next) => {
  try {
    if (req.user.role !== 'investor') {
      return res.status(403).json({ success: false, message: 'Only investors can express interest' });
    }

    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    const interest = await InvestmentInterest.create({
      idea: idea._id,
      investor: req.user._id,
      ...req.body,
    });

    idea.activity.push({
      action: 'investor-interest',
      actor: req.user._id,
      details: `Investor expressed ${req.body.type || 'inquiry'} interest`,
    });
    await idea.save();

    await notify({
      recipient: idea.creator,
      sender: req.user._id,
      type: 'investor-interest',
      title: 'Investor interest!',
      message: `An investor expressed ${req.body.type || 'inquiry'} interest in "${idea.title}"`,
      relatedModel: 'InvestmentInterest',
      relatedId: interest._id,
      link: `/ideas/${idea.slug}`,
    });

    await computeValidationScore(idea._id);

    res.status(201).json({ success: true, data: interest });
  } catch (err) {
    next(err);
  }
};

/* ── Respond to Interest ──────────────────────────────────────── */
exports.respondInterest = async (req, res, next) => {
  try {
    const interest = await InvestmentInterest.findById(req.params.interestId).populate('idea');
    if (!interest) return res.status(404).json({ success: false, message: 'Interest not found' });

    if (String(interest.idea.creator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the idea creator can respond' });
    }

    const { status, message } = req.body;
    interest.status = status || 'responded';
    interest.response = { message: message || '', respondedAt: new Date() };
    await interest.save();

    await notify({
      recipient: interest.investor,
      sender: req.user._id,
      type: 'investor-response',
      title: 'Response to your interest',
      message: `The founder responded to your interest in "${interest.idea.title}"`,
      relatedModel: 'InvestmentInterest',
      relatedId: interest._id,
    });

    await computeValidationScore(interest.idea._id);

    res.json({ success: true, data: interest });
  } catch (err) {
    next(err);
  }
};

/* ── Browse Investment Opportunities (Investor View) ──────────── */
exports.browseOpportunities = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 12, category, minScore, tags, sortBy = 'validationScore', order = 'desc',
    } = req.query;

    const filter = {
      visibility: { $in: ['public', 'investors-only'] },
      status: { $in: ['submitted', 'under-review', 'validated', 'in-progress'] },
    };

    if (category) filter.category = category;
    if (minScore) filter.validationScore = { $gte: +minScore };
    if (tags) filter.tags = { $in: tags.split(',') };

    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    const total = await Idea.countDocuments(filter);
    const ideas = await paginate(
      Idea.find(filter)
        .populate('creator', 'name avatar bio linkedin')
        .sort(sort)
        .lean(),
      page,
      limit
    );

    res.json({ success: true, data: ideas, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

/* ── Get My Investments ───────────────────────────────────────── */
exports.getMyInvestments = async (req, res, next) => {
  try {
    const interests = await InvestmentInterest.find({ investor: req.user._id })
      .populate('idea', 'title slug status validationScore category coverImage')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: interests });
  } catch (err) {
    next(err);
  }
};

/* ── Get Interests for an Idea ────────────────────────────────── */
exports.getIdeaInterests = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    if (String(idea.creator) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const interests = await InvestmentInterest.find({ idea: req.params.ideaId })
      .populate('investor', 'name avatar investorProfile')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: interests });
  } catch (err) {
    next(err);
  }
};
