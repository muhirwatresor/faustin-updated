const { pool } = require('../config/db');
const path = require('path');

exports.getCaseDocuments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, u.full_name as uploaded_by_name FROM documents d
       LEFT JOIN users u ON d.uploaded_by = u.id
       WHERE d.case_id = ? ORDER BY d.created_at DESC`,
      [req.params.caseId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const { case_id } = req.body;
    if (!case_id) return res.status(400).json({ message: 'Case ID is required' });
    const [caseExists] = await pool.query('SELECT id FROM cases WHERE id = ?', [case_id]);
    if (caseExists.length === 0) return res.status(404).json({ message: 'Case not found' });
    const [result] = await pool.query(
      'INSERT INTO documents (case_id, filename, original_name, filepath, file_type, file_size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [case_id, req.file.filename, req.file.originalname, req.file.path, req.file.mimetype, req.file.size, req.user.id]
    );
    const [created] = await pool.query(
      `SELECT d.*, u.full_name as uploaded_by_name FROM documents d LEFT JOIN users u ON d.uploaded_by = u.id WHERE d.id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM documents WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Document not found' });
    const fs = require('fs');
    if (fs.existsSync(existing[0].filepath)) fs.unlinkSync(existing[0].filepath);
    await pool.query('DELETE FROM documents WHERE id = ?', [req.params.id]);
    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
