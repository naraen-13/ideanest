const Collaboration = require('../models/Collaboration');
const Idea = require('../models/Idea');
const { notify } = require('../utils/helpers');

/* ── Invite Collaborator ──────────────────────────────────────── */
exports.inviteCollaborator = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) return res.status(404).json({ success: false, message: 'Idea not found' });

    if (String(idea.creator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the idea creator can invite collaborators' });
    }

    const { userId, role, message, permissions } = req.body;

    if (String(userId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot invite yourself' });
    }

    const collab = await Collaboration.create({
      idea: idea._id,
      user: userId,
      invitedBy: req.user._id,
      role: role || 'contributor',
      message: message || '',
      permissions: permissions || {},
    });

    await notify({
      recipient: userId,
      sender: req.user._id,
      type: 'collaboration-invite',
      title: 'Collaboration invite',
      message: `${req.user.name} invited you to collaborate on "${idea.title}" as ${role || 'contributor'}`,
      relatedModel: 'Collaboration',
      relatedId: collab._id,
      link: `/ideas/${idea.slug}`,
    });

    res.status(201).json({ success: true, data: collab });
  } catch (err) {
    next(err);
  }
};

/* ── Respond to Invitation ────────────────────────────────────── */
exports.respondInvitation = async (req, res, next) => {
  try {
    const { action } = req.body; // 'accept' | 'decline'
    if (!['accept', 'decline'].includes(action)) {
      return res.status(400).json({ success: false, message: "Action must be 'accept' or 'decline'" });
    }

    const collab = await Collaboration.findById(req.params.collabId);
    if (!collab) return res.status(404).json({ success: false, message: 'Invitation not found' });

    if (String(collab.user) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not your invitation' });
    }

    if (collab.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Invitation already responded to' });
    }

    collab.status = action === 'accept' ? 'accepted' : 'declined';
    if (action === 'accept') collab.joinedAt = new Date();
    await collab.save();

    // If accepted, add to idea's collaborators array
    if (action === 'accept') {
      const idea = await Idea.findById(collab.idea);
      idea.collaborators.push({ user: collab.user, role: collab.role });
      idea.activity.push({
        action: 'collaborator-joined',
        actor: collab.user,
        details: `Joined as ${collab.role}`,
      });
      await idea.save();
    }

    await notify({
      recipient: collab.invitedBy,
      sender: req.user._id,
      type: action === 'accept' ? 'collaboration-accepted' : 'collaboration-declined',
      title: action === 'accept' ? 'Invitation accepted' : 'Invitation declined',
      message: `${req.user.name} ${action}ed your collaboration invite`,
      relatedModel: 'Collaboration',
      relatedId: collab._id,
    });

    res.json({ success: true, data: collab });
  } catch (err) {
    next(err);
  }
};

/* ── Get Collaborations for Idea ──────────────────────────────── */
exports.getIdeaCollaborations = async (req, res, next) => {
  try {
    const collabs = await Collaboration.find({ idea: req.params.ideaId })
      .populate('user', 'name avatar role skills')
      .populate('invitedBy', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: collabs });
  } catch (err) {
    next(err);
  }
};

/* ── Get My Invitations ───────────────────────────────────────── */
exports.getMyInvitations = async (req, res, next) => {
  try {
    const collabs = await Collaboration.find({ user: req.user._id })
      .populate('idea', 'title slug status')
      .populate('invitedBy', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: collabs });
  } catch (err) {
    next(err);
  }
};

/* ── Remove Collaborator ──────────────────────────────────────── */
exports.removeCollaborator = async (req, res, next) => {
  try {
    const collab = await Collaboration.findById(req.params.collabId);
    if (!collab) return res.status(404).json({ success: false, message: 'Collaboration not found' });

    const idea = await Idea.findById(collab.idea);
    if (String(idea.creator) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    collab.status = 'removed';
    collab.leftAt = new Date();
    await collab.save();

    // Remove from idea's collaborators
    idea.collaborators = idea.collaborators.filter((c) => String(c.user) !== String(collab.user));
    idea.activity.push({
      action: 'collaborator-removed',
      actor: req.user._id,
      details: `Collaborator removed`,
    });
    await idea.save();

    res.json({ success: true, message: 'Collaborator removed' });
  } catch (err) {
    next(err);
  }
};
