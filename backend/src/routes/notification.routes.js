const router = require('express').Router();
const ctrl   = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

/**
 * @route  GET /api/notifications
 * @desc   Get own notifications
 * @access Private
 */
router.get('/', ctrl.getNotifications);

/**
 * @route  POST /api/notifications
 * @desc   Create a notification
 * @access Private
 */
router.post('/', ctrl.createNotification);

/**
 * @route  PATCH /api/notifications/read-all
 * @desc   Mark all notifications as read
 * @access Private
 */
router.patch('/read-all', ctrl.markAllRead);

/**
 * @route  PATCH /api/notifications/:id
 * @desc   Mark a single notification as read
 * @access Private
 */
router.patch('/:id', ctrl.markAsRead);

/**
 * @route  DELETE /api/notifications/:id
 * @desc   Delete a notification
 * @access Private
 */
router.delete('/:id', ctrl.deleteNotification);

module.exports = router;
