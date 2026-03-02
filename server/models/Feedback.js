const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    idea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
      required: true,
      index: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Structured feedback fields (each 1-10)
    ratings: {
      problemClarity: { type: Number, min: 1, max: 10, required: true },
      solutionViability: { type: Number, min: 1, max: 10, required: true },
      marketPotential: { type: Number, min: 1, max: 10, required: true },
      innovativeness: { type: Number, min: 1, max: 10, required: true },
      executionFeasibility: { type: Number, min: 1, max: 10, required: true },
      scalability: { type: Number, min: 1, max: 10, required: true },
    },
    overallScore: { type: Number, min: 1, max: 10 },
    comment: {
      type: String,
      required: [true, 'Written feedback is required'],
      maxlength: 3000,
    },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    suggestions: [{ type: String }],
    // Quality of feedback (rated by idea creator)
    helpfulness: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Ensure one feedback per user per idea
feedbackSchema.index({ idea: 1, reviewer: 1 }, { unique: true });

// Pre-save: compute overall score
feedbackSchema.pre('save', function (next) {
  const r = this.ratings;
  this.overallScore = +(
    (r.problemClarity +
      r.solutionViability +
      r.marketPotential +
      r.innovativeness +
      r.executionFeasibility +
      r.scalability) /
    6
  ).toFixed(1);
  next();
});

module.exports = mongoose.model('Feedback', feedbackSchema);
