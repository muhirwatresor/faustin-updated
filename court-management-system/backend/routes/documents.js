const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getCaseDocuments, uploadDocument, deleteDocument } = require('../controllers/documentController');
const { authenticate } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

router.get('/case/:caseId', authenticate, getCaseDocuments);
router.post('/upload', authenticate, upload.single('file'), uploadDocument);
router.delete('/:id', authenticate, deleteDocument);

module.exports = router;
