const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/commentController');

router.get('/:ideaId', ctrl.getComments);

router.post(
  '/:ideaId',
  protect,
  [body('body').trim().isLength({ min: 1, max: 2000 }).withMessage('Comment required (1-2000 chars)')],
  validate,
  ctrl.createComment
);

router.put(
  '/:commentId',
  protect,
  [body('body').trim().isLength({ min: 1, max: 2000 })],
  validate,
  ctrl.updateComment
);

router.delete('/:commentId', protect, ctrl.deleteComment);
router.post('/:commentId/vote', protect, ctrl.voteComment);

module.exports = router;
