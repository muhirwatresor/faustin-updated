const express = require('express');
const router = express.Router();
const { getCases, getCase, createCase, updateCase, deleteCase, getCaseStats } = require('../controllers/caseController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/stats', authenticate, getCaseStats);
router.get('/', authenticate, getCases);
router.get('/:id', authenticate, getCase);
router.post('/', authenticate, createCase);
router.put('/:id', authenticate, updateCase);
router.delete('/:id', authenticate, authorizeAdmin, deleteCase);

module.exports = router;
