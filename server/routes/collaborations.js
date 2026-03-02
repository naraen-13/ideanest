const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/collaborationController');

router.get('/my-invitations', protect, ctrl.getMyInvitations);
router.get('/idea/:ideaId', protect, ctrl.getIdeaCollaborations);

router.post(
  '/idea/:ideaId/invite',
  protect,
  [
    body('userId').isMongoId().withMessage('Valid user ID required'),
    body('role').optional().isIn(['co-founder', 'advisor', 'contributor', 'mentor']),
  ],
  validate,
  ctrl.inviteCollaborator
);

router.put(
  '/:collabId/respond',
  protect,
  [body('action').isIn(['accept', 'decline']).withMessage("Action must be 'accept' or 'decline'")],
  validate,
  ctrl.respondInvitation
);

router.delete('/:collabId', protect, ctrl.removeCollaborator);

module.exports = router;
