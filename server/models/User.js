const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: ['user', 'investor', 'admin'],
      default: 'user',
    },
    avatar: { type: String, default: '' },
    bio: { type: String, maxlength: 500, default: '' },
    skills: [{ type: String, trim: true }],
    linkedin: { type: String, default: '' },
    website: { type: String, default: '' },
    // Investor-specific fields
    investorProfile: {
      company: { type: String, default: '' },
      investmentRange: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 0 },
      },
      sectors: [{ type: String }],
      portfolio: [{ type: String }],
      verified: { type: Boolean, default: false },
    },
    bookmarkedIdeas: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Idea' }],
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    refreshToken: { type: String, select: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'investorProfile.sectors': 1 });
userSchema.index({ skills: 1 });

// Virtual: ideas created by this user
userSchema.virtual('ideas', {
  ref: 'Idea',
  localField: '_id',
  foreignField: 'creator',
});

// Pre-save: hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare candidate password
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
