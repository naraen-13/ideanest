const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/auth');
const ctrl = require('../controllers/ideaController');

// Public (with optional auth for visibility logic)
router.get('/', optionalAuth, ctrl.getIdeas);
router.get('/my', protect, ctrl.getMyIdeas);
router.get('/:id', optionalAuth, ctrl.getIdea);

// Protected
router.post(
  '/',
  protect,
  [
    body('title').trim().isLength({ min: 5, max: 150 }).withMessage('Title must be 5-150 characters'),
    body('problem').trim().isLength({ min: 10, max: 2000 }).withMessage('Problem statement required (10-2000 chars)'),
    body('solution').trim().isLength({ min: 10, max: 3000 }).withMessage('Solution required (10-3000 chars)'),
  ],
  validate,
  ctrl.createIdea
);

router.put('/:id', protect, ctrl.updateIdea);
router.delete('/:id', protect, ctrl.deleteIdea);

// Engagement
router.post('/:id/vote', protect, ctrl.voteIdea);
router.post('/:id/bookmark', protect, ctrl.bookmarkIdea);

// Milestones
router.post(
  '/:id/milestones',
  protect,
  [body('title').trim().notEmpty().withMessage('Milestone title required')],
  validate,
  ctrl.addMilestone
);
router.put('/:id/milestones/:milestoneId/toggle', protect, ctrl.toggleMilestone);

module.exports = router;
