const mongoose = require('mongoose');

const collaborationSchema = new mongoose.Schema(
  {
    idea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['co-founder', 'advisor', 'contributor', 'mentor'],
      default: 'contributor',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'removed'],
      default: 'pending',
    },
    permissions: {
      canEdit: { type: Boolean, default: false },
      canInvite: { type: Boolean, default: false },
      canDelete: { type: Boolean, default: false },
      canManageMilestones: { type: Boolean, default: false },
    },
    message: { type: String, maxlength: 500, default: '' },
    joinedAt: { type: Date },
    leftAt: { type: Date },
  },
  { timestamps: true }
);

// One active collaboration per user per idea
collaborationSchema.index({ idea: 1, user: 1 }, { unique: true });
collaborationSchema.index({ user: 1, status: 1 });
collaborationSchema.index({ idea: 1, status: 1 });

module.exports = mongoose.model('Collaboration', collaborationSchema);
