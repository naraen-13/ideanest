const mongoose = require('mongoose');

const investmentInterestSchema = new mongoose.Schema(
  {
    idea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
      required: true,
      index: true,
    },
    investor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['bookmark', 'inquiry', 'meeting-request', 'offer'],
      default: 'inquiry',
    },
    status: {
      type: String,
      enum: ['pending', 'viewed', 'responded', 'accepted', 'declined', 'withdrawn'],
      default: 'pending',
    },
    message: {
      type: String,
      maxlength: 2000,
      required: [true, 'A message is required'],
    },
    investmentAmount: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
    terms: { type: String, maxlength: 5000, default: '' },
    // Response from idea creator
    response: {
      message: { type: String, maxlength: 2000, default: '' },
      respondedAt: { type: Date },
    },
    meetingScheduled: {
      date: { type: Date },
      platform: { type: String, default: '' },
      link: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

// One active interest per investor per idea
investmentInterestSchema.index({ idea: 1, investor: 1 }, { unique: true });
investmentInterestSchema.index({ investor: 1, status: 1 });
investmentInterestSchema.index({ idea: 1, type: 1 });
investmentInterestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('InvestmentInterest', investmentInterestSchema);
