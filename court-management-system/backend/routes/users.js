const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser, deleteUser, getDashboardStats } = require('../controllers/userController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/dashboard', authenticate, getDashboardStats);
router.get('/', authenticate, authorizeAdmin, getUsers);
router.get('/:id', authenticate, getUser);
router.put('/:id', authenticate, authorizeAdmin, updateUser);
router.delete('/:id', authenticate, authorizeAdmin, deleteUser);

module.exports = router;
