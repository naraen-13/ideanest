const Message = require('../models/Message');
const { paginate, paginationMeta, notify } = require('../utils/helpers');

/* ── Send Message ─────────────────────────────────────────────── */
exports.sendMessage = async (req, res, next) => {
  try {
    const { receiver, subject, body, idea, parentMessage } = req.body;

    if (String(receiver) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot send message to yourself' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver,
      subject,
      body,
      idea: idea || null,
      parentMessage: parentMessage || null,
    });

    await notify({
      recipient: receiver,
      sender: req.user._id,
      type: 'message-received',
      title: 'New message',
      message: `${req.user.name} sent you a message: "${subject || 'No subject'}"`,
      relatedModel: 'Message',
      relatedId: message._id,
      link: '/messages',
    });

    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
};

/* ── Get Inbox ────────────────────────────────────────────────── */
exports.getInbox = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const filter = { receiver: req.user._id, deletedByReceiver: false };

    const total = await Message.countDocuments(filter);
    const messages = await paginate(
      Message.find(filter)
        .populate('sender', 'name avatar role')
        .populate('idea', 'title slug')
        .sort({ createdAt: -1 })
        .lean(),
      page,
      limit
    );

    res.json({ success: true, data: messages, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

/* ── Get Sent Messages ────────────────────────────────────────── */
exports.getSent = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const filter = { sender: req.user._id, deletedBySender: false };

    const total = await Message.countDocuments(filter);
    const messages = await paginate(
      Message.find(filter)
        .populate('receiver', 'name avatar role')
        .populate('idea', 'title slug')
        .sort({ createdAt: -1 })
        .lean(),
      page,
      limit
    );

    res.json({ success: true, data: messages, pagination: paginationMeta(total, page, limit) });
  } catch (err) {
    next(err);
  }
};

/* ── Get Conversation Thread ──────────────────────────────────── */
exports.getThread = async (req, res, next) => {
  try {
    const userId = String(req.user._id);
    const otherId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherId },
        { sender: otherId, receiver: userId },
      ],
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark unread messages as read
    await Message.updateMany(
      { sender: otherId, receiver: userId, read: false },
      { read: true, readAt: new Date() }
    );

    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
};

/* ── Mark as Read ─────────────────────────────────────────────── */
exports.markRead = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.messageId);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found' });

    if (String(message.receiver) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    message.read = true;
    message.readAt = new Date();
    await message.save();

    res.json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
};

/* ── Unread Count ─────────────────────────────────────────────── */
exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Message.countDocuments({ receiver: req.user._id, read: false, deletedByReceiver: false });
    res.json({ success: true, data: { count } });
  } catch (err) {
    next(err);
  }
};
