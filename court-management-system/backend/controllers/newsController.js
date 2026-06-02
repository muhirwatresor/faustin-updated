const { pool } = require('../config/db');

exports.getNews = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM news ORDER BY date DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getNewsById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'News not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createNews = async (req, res) => {
  try {
    const { title, imageUrl, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO news (title, imageUrl, description) VALUES (?, ?, ?)',
      [title, imageUrl || null, description]
    );
    const [rows] = await pool.query('SELECT * FROM news WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateNews = async (req, res) => {
  try {
    const { title, imageUrl, description } = req.body;
    const [existing] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'News not found' });
    await pool.query(
      'UPDATE news SET title = ?, imageUrl = ?, description = ? WHERE id = ?',
      [title || existing[0].title, imageUrl !== undefined ? imageUrl : existing[0].imageUrl, description || existing[0].description, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteNews = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'News not found' });
    await pool.query('DELETE FROM news WHERE id = ?', [req.params.id]);
    res.json({ message: 'News deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
