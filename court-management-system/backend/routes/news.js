const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
} = require('../controllers/newsController');

router.get('/', getNews);
router.get('/:id', getNewsById);
router.post('/', authenticate, authorizeAdmin, createNews);
router.put('/:id', authenticate, authorizeAdmin, updateNews);
router.delete('/:id', authenticate, authorizeAdmin, deleteNews);

module.exports = router;
