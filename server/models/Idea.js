const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: 5,
      maxlength: 150,
    },
    slug: { type: String, unique: true, lowercase: true },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Core idea fields
    problem: {
      type: String,
      required: [true, 'Problem statement is required'],
      maxlength: 2000,
    },
    solution: {
      type: String,
      required: [true, 'Solution is required'],
      maxlength: 3000,
    },
    marketAnalysis: {
      targetAudience: { type: String, default: '' },
      marketSize: { type: String, default: '' },
      competitors: [{ type: String }],
      uniqueValue: { type: String, default: '' },
    },
    monetization: {
      model: {
        type: String,
        enum: ['subscription', 'freemium', 'marketplace', 'advertising', 'licensing', 'saas', 'one-time', 'other'],
        default: 'other',
      },
      projectedRevenue: { type: String, default: '' },
      description: { type: String, default: '' },
    },
    tags: {
      type: [String],
      validate: [val => val.length <= 10, 'Maximum 10 tags allowed'],
      index: true,
    },
    category: {
      type: String,
      enum: [
        'fintech', 'healthtech', 'edtech', 'ecommerce', 'ai-ml',
        'saas', 'social', 'sustainability', 'logistics', 'other',
      ],
      default: 'other',
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'under-review', 'validated', 'in-progress', 'launched', 'archived'],
      default: 'draft',
      index: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'private', 'investors-only'],
      default: 'public',
    },
    // Media
    pitchDeck: { type: String, default: '' }, // URL to uploaded file
    coverImage: { type: String, default: '' },
    demoUrl: { type: String, default: '' },
    // Engagement metrics (denormalized for performance)
    upvotes: { type: Number, default: 0 },
    downvotes: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    bookmarkCount: { type: Number, default: 0 },
    // Voters tracking
    voters: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        vote: { type: String, enum: ['up', 'down'] },
        _id: false,
      },
    ],
    // Validation
    validationScore: { type: Number, default: 0, min: 0, max: 100 },
    validationDetails: {
      engagementScore: { type: Number, default: 0 },
      feedbackScore: { type: Number, default: 0 },
      tractionScore: { type: Number, default: 0 },
      investorInterestScore: { type: Number, default: 0 },
    },
    // Traction milestones
    milestones: [
      {
        title: { type: String, required: true },
        description: { type: String },
        completed: { type: Boolean, default: false },
        completedAt: { type: Date },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    // Collaborators
    collaborators: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: {
          type: String,
          enum: ['co-founder', 'advisor', 'contributor', 'mentor'],
          default: 'contributor',
        },
        joinedAt: { type: Date, default: Date.now },
        _id: false,
      },
    ],
    // Activity timeline
    activity: [
      {
        action: { type: String, required: true },
        actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        details: { type: String },
        timestamp: { type: Date, default: Date.now },
        _id: false,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound indexes for common queries
ideaSchema.index({ creator: 1, status: 1 });
ideaSchema.index({ tags: 1, status: 1 });
ideaSchema.index({ validationScore: -1 });
ideaSchema.index({ createdAt: -1 });
ideaSchema.index({ upvotes: -1, createdAt: -1 });
ideaSchema.index({ title: 'text', problem: 'text', solution: 'text', tags: 'text' });

// Pre-save: generate slug
ideaSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString(36);
  }
  next();
});

module.exports = mongoose.model('Idea', ideaSchema);
