const Feedback = require('../models/Feedback');
const InvestmentInterest = require('../models/InvestmentInterest');
const Idea = require('../models/Idea');

/**
 * IdeaNest Validation Algorithm
 * ─────────────────────────────
 * Computes a 0–100 composite score for an idea based on four weighted pillars:
 *
 *   1. Engagement   (30%) – votes, views, comments, bookmarks
 *   2. Feedback     (30%) – average expert ratings, feedback count, helpfulness
 *   3. Traction     (20%) – milestone completion rate
 *   4. Investor     (20%) – number & type of investor interest signals
 *
 * The algorithm normalises each pillar to 0–100 then applies weights.
 */

const WEIGHTS = {
  engagement: 0.30,
  feedback: 0.30,
  traction: 0.20,
  investorInterest: 0.20,
};

/* ── Pillar 1: Engagement Score ──────────────────────────────── */
function calcEngagement(idea) {
  // Diminishing-returns logarithmic scaling
  const voteScore = Math.min(100, (Math.log2((idea.upvotes || 0) + 1) / Math.log2(201)) * 100);
  const viewScore = Math.min(100, (Math.log2((idea.viewCount || 0) + 1) / Math.log2(10001)) * 100);
  const commentScore = Math.min(100, (Math.log2((idea.commentCount || 0) + 1) / Math.log2(101)) * 100);
  const bookmarkScore = Math.min(100, (Math.log2((idea.bookmarkCount || 0) + 1) / Math.log2(51)) * 100);

  // Sub-weights within engagement
  return voteScore * 0.35 + viewScore * 0.2 + commentScore * 0.3 + bookmarkScore * 0.15;
}

/* ── Pillar 2: Feedback Score ────────────────────────────────── */
async function calcFeedback(ideaId) {
  const feedbacks = await Feedback.find({ idea: ideaId });
  if (feedbacks.length === 0) return 0;

  const avgOverall = feedbacks.reduce((s, f) => s + f.overallScore, 0) / feedbacks.length;
  const ratingScore = (avgOverall / 10) * 100; // overallScore is 1-10

  // Bonus for volume (up to 20 feedbacks = full credit)
  const volumeBonus = Math.min(1, feedbacks.length / 20) * 15;

  // Helpfulness bonus (average helpfulness across non-null values)
  const rated = feedbacks.filter((f) => f.helpfulness != null);
  const helpfulness = rated.length > 0
    ? (rated.reduce((s, f) => s + f.helpfulness, 0) / rated.length / 5) * 15
    : 0;

  return Math.min(100, ratingScore * 0.7 + volumeBonus + helpfulness);
}

/* ── Pillar 3: Traction Score ────────────────────────────────── */
function calcTraction(idea) {
  const milestones = idea.milestones || [];
  if (milestones.length === 0) return 0;

  const completed = milestones.filter((m) => m.completed).length;
  const completionRate = completed / milestones.length;

  // Reward having more milestones (shows planning depth)
  const planningBonus = Math.min(1, milestones.length / 10) * 20;

  return Math.min(100, completionRate * 80 + planningBonus);
}

/* ── Pillar 4: Investor Interest Score ───────────────────────── */
async function calcInvestorInterest(ideaId) {
  const interests = await InvestmentInterest.find({ idea: ideaId });
  if (interests.length === 0) return 0;

  const typeWeights = {
    bookmark: 5,
    inquiry: 15,
    'meeting-request': 30,
    offer: 50,
  };

  let totalPoints = 0;
  for (const interest of interests) {
    totalPoints += typeWeights[interest.type] || 5;
    // Bonus for responded/accepted
    if (interest.status === 'accepted') totalPoints += 20;
    else if (interest.status === 'responded') totalPoints += 10;
  }

  // Max out at ~200 points = score 100
  return Math.min(100, (totalPoints / 200) * 100);
}

/* ── Main: compute & persist ─────────────────────────────────── */
async function computeValidationScore(ideaId) {
  const idea = await Idea.findById(ideaId);
  if (!idea) throw new Error('Idea not found');

  const [engagementScore, feedbackScore, tractionScore, investorScore] = await Promise.all([
    calcEngagement(idea),
    calcFeedback(ideaId),
    calcTraction(idea),
    calcInvestorInterest(ideaId),
  ]);

  const validationScore = +(
    engagementScore * WEIGHTS.engagement +
    feedbackScore * WEIGHTS.feedback +
    tractionScore * WEIGHTS.traction +
    investorScore * WEIGHTS.investorInterest
  ).toFixed(1);

  idea.validationScore = validationScore;
  idea.validationDetails = {
    engagementScore: +engagementScore.toFixed(1),
    feedbackScore: +feedbackScore.toFixed(1),
    tractionScore: +tractionScore.toFixed(1),
    investorInterestScore: +investorScore.toFixed(1),
  };

  // Auto-upgrade status when validated
  if (validationScore >= 70 && idea.status === 'under-review') {
    idea.status = 'validated';
    idea.activity.push({
      action: 'status-change',
      details: 'Idea automatically validated (score ≥ 70)',
      timestamp: new Date(),
    });
  }

  await idea.save();
  return { validationScore, details: idea.validationDetails };
}

module.exports = { computeValidationScore, WEIGHTS };
