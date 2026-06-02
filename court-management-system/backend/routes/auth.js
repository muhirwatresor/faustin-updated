const express = require('express');
const router = express.Router();
const { login, register, getProfile, updateProfile, changePassword, uploadAvatar } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/login', login);
router.post('/register', register);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/password', authenticate, changePassword);
router.post('/avatar', authenticate, uploadAvatar);

module.exports = router;
