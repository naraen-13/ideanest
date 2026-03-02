const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/auth');
const ctrl = require('../controllers/feedbackController');

router.get('/:ideaId', optionalAuth, ctrl.getFeedbacks);

router.post(
  '/:ideaId',
  protect,
  [
    body('ratings.problemClarity').isInt({ min: 1, max: 10 }),
    body('ratings.solutionViability').isInt({ min: 1, max: 10 }),
    body('ratings.marketPotential').isInt({ min: 1, max: 10 }),
    body('ratings.innovativeness').isInt({ min: 1, max: 10 }),
    body('ratings.executionFeasibility').isInt({ min: 1, max: 10 }),
    body('ratings.scalability').isInt({ min: 1, max: 10 }),
    body('comment').trim().isLength({ min: 10, max: 3000 }).withMessage('Comment required (10-3000 chars)'),
  ],
  validate,
  ctrl.createFeedback
);

router.put(
  '/:feedbackId/helpfulness',
  protect,
  [body('helpfulness').isInt({ min: 1, max: 5 })],
  validate,
  ctrl.rateHelpfulness
);

module.exports = router;
