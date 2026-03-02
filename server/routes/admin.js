const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/adminController');

// All admin routes require authentication + admin role
router.use(protect, authorize('admin'));

router.get('/dashboard', ctrl.getDashboardStats);
router.get('/users', ctrl.getUsers);
router.get('/analytics/growth', ctrl.getGrowthAnalytics);

router.put('/users/:userId/toggle-active', ctrl.toggleUserActive);
router.put(
  '/users/:userId/role',
  [body('role').isIn(['user', 'investor', 'admin']).withMessage('Valid role required')],
  validate,
  ctrl.changeUserRole
);
router.delete('/users/:userId', ctrl.deleteUser);

router.put(
  '/ideas/:ideaId/moderate',
  [body('status').isIn(['draft', 'submitted', 'under-review', 'validated', 'in-progress', 'launched', 'archived'])],
  validate,
  ctrl.moderateIdea
);

module.exports = router;
