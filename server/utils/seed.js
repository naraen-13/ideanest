/**
 * Database Seeder – populates MongoDB with sample data for development.
 * Usage: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Idea = require('../models/Idea');
const Feedback = require('../models/Feedback');
const Comment = require('../models/Comment');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clean
    await Promise.all([
      User.deleteMany({}),
      Idea.deleteMany({}),
      Feedback.deleteMany({}),
      Comment.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // ── Users ──
    const users = await User.create([
      { name: 'Admin User', email: 'admin@ideanest.io', password: 'password123', role: 'admin', bio: 'Platform administrator', skills: ['management', 'analytics'] },
      { name: 'Alice Creator', email: 'alice@example.com', password: 'password123', role: 'user', bio: 'Serial entrepreneur passionate about edtech', skills: ['react', 'product-management', 'ux-design'] },
      { name: 'Bob Investor', email: 'bob@example.com', password: 'password123', role: 'investor', bio: 'Angel investor in early-stage startups', skills: ['finance', 'strategy'], investorProfile: { company: 'Venture Capital Inc', investmentRange: { min: 10000, max: 500000 }, sectors: ['edtech', 'saas', 'ai-ml'], verified: true } },
      { name: 'Carol Developer', email: 'carol@example.com', password: 'password123', role: 'user', bio: 'Full-stack developer and AI enthusiast', skills: ['node.js', 'python', 'machine-learning'] },
      { name: 'Dave Mentor', email: 'dave@example.com', password: 'password123', role: 'user', bio: 'Startup mentor with 10+ years experience', skills: ['business-strategy', 'marketing', 'leadership'] },
    ]);
    console.log(`Created ${users.length} users`);

    const [admin, alice, bob, carol, dave] = users;

    // ── Ideas ──
    const ideas = await Idea.create([
      {
        title: 'EduAI – Personalized Learning with AI',
        creator: alice._id,
        problem: 'Students struggle with one-size-fits-all education. Traditional classrooms cannot adapt to individual learning speeds, styles, and knowledge gaps, leaving many students behind or bored.',
        solution: 'An AI-powered learning platform that creates personalized curricula, adapts content difficulty in real-time, and provides intelligent tutoring with natural language explanations.',
        marketAnalysis: { targetAudience: 'K-12 students and college learners', marketSize: '$350 billion global edtech market', competitors: ['Khan Academy', 'Coursera', 'Duolingo'], uniqueValue: 'Real-time adaptive AI that explains concepts conversationally' },
        monetization: { model: 'freemium', projectedRevenue: '$2M ARR by year 2', description: 'Free tier with basic features, premium for advanced AI tutoring and analytics' },
        tags: ['ai', 'education', 'personalization', 'saas'],
        category: 'edtech',
        status: 'validated',
        visibility: 'public',
        upvotes: 42,
        commentCount: 8,
        viewCount: 350,
        bookmarkCount: 15,
        validationScore: 72,
        milestones: [
          { title: 'MVP completed', completed: true, completedAt: new Date() },
          { title: 'Beta users acquired (100)', completed: true, completedAt: new Date() },
          { title: 'Series A funding', completed: false },
        ],
      },
      {
        title: 'GreenTrace – Carbon Footprint Tracker for Businesses',
        creator: carol._id,
        problem: 'Small and medium businesses lack affordable tools to measure, track, and reduce their carbon footprint. Existing solutions are expensive and complex.',
        solution: 'A SaaS dashboard that integrates with business operations (shipping, energy, supply chain) to automatically calculate carbon emissions and suggest reduction strategies.',
        marketAnalysis: { targetAudience: 'SMBs with 10-500 employees', marketSize: '$12 billion carbon management market', competitors: ['Watershed', 'Persefoni'], uniqueValue: 'Affordable, automated, built for SMBs' },
        monetization: { model: 'subscription', projectedRevenue: '$500K ARR by year 2', description: 'Tiered monthly subscription based on company size' },
        tags: ['sustainability', 'saas', 'climate', 'analytics'],
        category: 'sustainability',
        status: 'submitted',
        visibility: 'public',
        upvotes: 18,
        commentCount: 3,
        viewCount: 120,
        bookmarkCount: 7,
        validationScore: 35,
        milestones: [
          { title: 'Market research complete', completed: true, completedAt: new Date() },
          { title: 'Prototype built', completed: false },
        ],
      },
      {
        title: 'HealthBridge – Telemedicine for Rural Areas',
        creator: dave._id,
        problem: 'Rural communities have limited access to specialist healthcare. Patients must travel hours for consultations, delaying diagnosis and treatment.',
        solution: 'A mobile-first telemedicine platform connecting rural patients with specialists via video consultations, with AI-powered triage and offline capability for low-connectivity areas.',
        marketAnalysis: { targetAudience: 'Rural populations in developing countries', marketSize: '$130 billion telehealth market', competitors: ['Teladoc', 'Practo'], uniqueValue: 'Offline-first design with AI triage for low-resource settings' },
        monetization: { model: 'marketplace', projectedRevenue: '$1M ARR by year 2', description: 'Commission per consultation + premium plans for clinics' },
        tags: ['healthcare', 'telemedicine', 'rural', 'mobile', 'ai'],
        category: 'healthtech',
        status: 'under-review',
        visibility: 'investors-only',
        upvotes: 25,
        commentCount: 5,
        viewCount: 200,
        bookmarkCount: 12,
        validationScore: 50,
        milestones: [
          { title: 'User interviews completed', completed: true, completedAt: new Date() },
          { title: 'Technical architecture defined', completed: true, completedAt: new Date() },
          { title: 'Pilot program launched', completed: false },
        ],
      },
    ]);
    console.log(`Created ${ideas.length} ideas`);

    // ── Feedbacks ──
    await Feedback.create([
      {
        idea: ideas[0]._id,
        reviewer: carol._id,
        ratings: { problemClarity: 9, solutionViability: 8, marketPotential: 9, innovativeness: 8, executionFeasibility: 7, scalability: 9 },
        comment: 'Excellent idea with a clear problem-solution fit. The adaptive AI approach differentiates this from existing edtech platforms. The biggest challenge will be creating high-quality content across subjects.',
        strengths: ['Clear value proposition', 'Large addressable market', 'Strong technical approach'],
        weaknesses: ['Content creation cost', 'Teacher adoption barrier'],
        suggestions: ['Partner with schools for pilot programs', 'Start with one subject area'],
      },
      {
        idea: ideas[0]._id,
        reviewer: dave._id,
        ratings: { problemClarity: 8, solutionViability: 7, marketPotential: 9, innovativeness: 7, executionFeasibility: 6, scalability: 8 },
        comment: 'Strong market opportunity. Consider starting with SAT/GRE prep as a beachhead market before expanding to full curriculum coverage.',
        strengths: ['Massive market', 'AI-first approach'],
        weaknesses: ['Execution complexity', 'Regulatory requirements in education'],
        suggestions: ['Focus on one niche first', 'Build a strong advisory board with educators'],
      },
    ]);
    console.log('Created sample feedbacks');

    // ── Comments ──
    await Comment.create([
      { idea: ideas[0]._id, author: bob._id, body: 'Very interesting approach! Have you validated the AI accuracy with real students? What models are you using?' },
      { idea: ideas[0]._id, author: dave._id, body: 'I mentored an edtech startup before. Happy to chat about distribution strategies for schools.' },
      { idea: ideas[1]._id, author: alice._id, body: 'Love the sustainability focus. How would you handle data accuracy for small businesses with minimal digital infrastructure?' },
    ]);
    console.log('Created sample comments');

    console.log('\n✅ Seed completed successfully!');
    console.log('\nTest accounts (all passwords: password123):');
    console.log('  Admin:    admin@ideanest.io');
    console.log('  Creator:  alice@example.com');
    console.log('  Investor: bob@example.com');
    console.log('  User:     carol@example.com');
    console.log('  Mentor:   dave@example.com');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
