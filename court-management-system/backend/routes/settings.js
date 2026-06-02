const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/', authenticate, getSettings);
router.put('/', authenticate, authorizeAdmin, updateSettings);

module.exports = router;
