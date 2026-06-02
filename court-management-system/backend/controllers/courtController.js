const { pool } = require('../config/db');

exports.getCourts = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM courts ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCourt = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM courts WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Court not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createCourt = async (req, res) => {
  try {
    const { name, location, jurisdiction, judge_name } = req.body;
    if (!name || !location) {
      return res.status(400).json({ message: 'Name and location are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO courts (name, location, jurisdiction, judge_name) VALUES (?, ?, ?, ?)',
      [name, location, jurisdiction || null, judge_name || null]
    );
    const [created] = await pool.query('SELECT * FROM courts WHERE id = ?', [result.insertId]);
    res.status(201).json(created[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateCourt = async (req, res) => {
  try {
    const { name, location, jurisdiction, judge_name, status } = req.body;
    const [existing] = await pool.query('SELECT * FROM courts WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Court not found' });
    await pool.query(
      'UPDATE courts SET name=?, location=?, jurisdiction=?, judge_name=?, status=? WHERE id=?',
      [name || existing[0].name, location || existing[0].location, jurisdiction !== undefined ? jurisdiction : existing[0].jurisdiction,
       judge_name !== undefined ? judge_name : existing[0].judge_name, status || existing[0].status, req.params.id]
    );
    const [updated] = await pool.query('SELECT * FROM courts WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteCourt = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM courts WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Court not found' });
    await pool.query('DELETE FROM courts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Court deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
