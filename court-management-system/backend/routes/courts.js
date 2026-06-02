const express = require('express');
const router = express.Router();
const { getCourts, getCourt, createCourt, updateCourt, deleteCourt } = require('../controllers/courtController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/', authenticate, getCourts);
router.get('/:id', authenticate, getCourt);
router.post('/', authenticate, authorizeAdmin, createCourt);
router.put('/:id', authenticate, authorizeAdmin, updateCourt);
router.delete('/:id', authenticate, authorizeAdmin, deleteCourt);

module.exports = router;
