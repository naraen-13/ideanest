const User = require('../models/User');
const Idea = require('../models/Idea');
const Feedback = require('../models/Feedback');
const Comment = require('../models/Comment');
const InvestmentInterest = require('../models/InvestmentInterest');
const { paginate, paginationMeta } = require('../utils/helpers');

/* ── Dashboard Stats ──────────────────────────────────────────── */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalIdeas,
      totalFeedbacks,
      totalInvestments,
      activeUsers,
      usersByRole,
      ideasByStatus,
      ideasByCategory,
      topIdeas,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(),
      Idea.countDocuments(),
      Feedback.countDocuments(),
      InvestmentInterest.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Idea.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Idea.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Idea.find().sort({ validationScore: -1 }).limit(10).populate('creator', 'name avatar').lean(),
      User.find().sort({ createdAt: -1 }).limit(10).select('name email role createdAt isActive').lean(),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalIdeas,
        totalFeedbacks,
        totalInvestments,
        activeUsers,
        usersByRole,
        ideasByStatus,
        ideasByCategory,
        topIdeas,
        recentUsers,
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get All Users (Admin) ────────────────────────────────────── */
exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search, isActive } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(filter);
    const users = await paginate(
      User.find(filter).sort({ createdAt: -1 }).select('-refreshToken').lean(),
      page,
      limit
    );

    res.json({ success: true, data: users, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

/* ── Toggle User Active ───────────────────────────────────────── */
exports.toggleUserActive = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({ success: true, data: { _id: user._id, isActive: user.isActive } });
  } catch (err) {
    next(err);
  }
};

/* ── Change User Role ─────────────────────────────────────────── */
exports.changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'investor', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(req.params.userId, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: { _id: user._id, role: user.role } });
  } catch (err) {
    next(err);
  }
};

/* ── Delete User ──────────────────────────────────────────────── */
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await user.deleteOne();
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

/* ── Moderate Idea (change status) ────────────────────────────── */
exports.moderateIdea = async (req, res, next) => {
  try {
    const { status } = req.body;
    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    idea.status = status;
    idea.activity.push({
      action: 'status-change',
      actor: req.user._id,
      details: `Admin changed status to "${status}"`,
    });
    await idea.save();

    res.json({ success: true, data: idea });
  } catch (err) {
    next(err);
  }
};

/* ── Growth Analytics ─────────────────────────────────────────── */
exports.getGrowthAnalytics = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [userGrowth, ideaGrowth, feedbackGrowth] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Idea.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Feedback.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: { userGrowth, ideaGrowth, feedbackGrowth },
    });
  } catch (err) {
    next(err);
  }
};
