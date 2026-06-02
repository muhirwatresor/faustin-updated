const express = require('express');
const router = express.Router();
const {
  getNotifications, getUnreadCount, createNotification,
  markAsRead, markAllAsRead, replyToNotification
} = require('../controllers/notificationController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/', authenticate, authorizeAdmin, getNotifications);
router.get('/unread', authenticate, getUnreadCount);
router.post('/contact', createNotification);
router.put('/:id/read', authenticate, authorizeAdmin, markAsRead);
router.put('/read-all', authenticate, authorizeAdmin, markAllAsRead);
router.put('/:id/reply', authenticate, authorizeAdmin, replyToNotification);

module.exports = router;
