const express = require('express');
const router = express.Router();
const { getHearings, getCaseHearings, scheduleHearing, updateHearingStatus, getUpcomingHearings } = require('../controllers/hearingController');
const { authenticate } = require('../middleware/auth');

router.get('/upcoming', authenticate, getUpcomingHearings);
router.get('/', authenticate, getHearings);
router.get('/case/:caseId', authenticate, getCaseHearings);
router.post('/', authenticate, scheduleHearing);
router.put('/:id', authenticate, updateHearingStatus);

module.exports = router;
