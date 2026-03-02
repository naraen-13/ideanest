const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    idea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
      default: null,
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    body: {
      type: String,
      required: [true, 'Message body is required'],
      maxlength: 5000,
    },
    read: { type: Boolean, default: false },
    readAt: { type: Date },
    parentMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
    attachments: [
      {
        name: { type: String },
        url: { type: String },
        type: { type: String },
        _id: false,
      },
    ],
    deletedBySender: { type: Boolean, default: false },
    deletedByReceiver: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, read: 1, createdAt: -1 });
messageSchema.index({ idea: 1 });
messageSchema.index({ parentMessage: 1 });

module.exports = mongoose.model('Message', messageSchema);
