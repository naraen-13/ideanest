const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/investmentController');

// Investor marketplace
router.get('/opportunities', protect, ctrl.browseOpportunities);
router.get('/my-investments', protect, authorize('investor'), ctrl.getMyInvestments);
router.get('/idea/:ideaId', protect, ctrl.getIdeaInterests);

router.post(
  '/idea/:ideaId',
  protect,
  authorize('investor'),
  [
    body('type').optional().isIn(['bookmark', 'inquiry', 'meeting-request', 'offer']),
    body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message required (10-2000 chars)'),
  ],
  validate,
  ctrl.expressInterest
);

router.put(
  '/:interestId/respond',
  protect,
  [body('status').isIn(['responded', 'accepted', 'declined']).withMessage('Valid status required')],
  validate,
  ctrl.respondInterest
);

module.exports = router;
