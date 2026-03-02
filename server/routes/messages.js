const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/messageController');

router.get('/inbox', protect, ctrl.getInbox);
router.get('/sent', protect, ctrl.getSent);
router.get('/unread-count', protect, ctrl.getUnreadCount);
router.get('/thread/:userId', protect, ctrl.getThread);
router.post('/', protect, ctrl.sendMessage);
router.put('/:messageId/read', protect, ctrl.markRead);

module.exports = router;
