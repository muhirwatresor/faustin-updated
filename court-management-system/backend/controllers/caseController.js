const { pool } = require('../config/db');

exports.getCases = async (req, res) => {
  try {
    let query = `SELECT c.*, ct.name as court_name FROM cases c LEFT JOIN courts ct ON c.court_id = ct.id`;
    let params = [];
    if (req.user.role !== 'admin') {
      query += ` WHERE c.filed_by = ?`;
      params.push(req.user.id);
    }
    query += ` ORDER BY c.created_at DESC`;
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCase = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, ct.name as court_name, u.full_name as filed_by_name
       FROM cases c
       LEFT JOIN courts ct ON c.court_id = ct.id
       LEFT JOIN users u ON c.filed_by = u.id
       WHERE c.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Case not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createCase = async (req, res) => {
  try {
    const { case_number, title, type, description, plaintiff, defendant, court_id, judge } = req.body;
    if (!case_number || !title || !type || !plaintiff || !defendant) {
      return res.status(400).json({ message: 'Case number, title, type, plaintiff, and defendant are required' });
    }
    const [existing] = await pool.query('SELECT id FROM cases WHERE case_number = ?', [case_number]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Case number already exists' });
    }
    const [result] = await pool.query(
      'INSERT INTO cases (case_number, title, type, description, plaintiff, defendant, court_id, judge, filed_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [case_number, title, type, description || null, plaintiff, defendant, court_id || null, judge || null, req.user.id]
    );
    const [created] = await pool.query(
      `SELECT c.*, ct.name as court_name FROM cases c LEFT JOIN courts ct ON c.court_id = ct.id WHERE c.id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateCase = async (req, res) => {
  try {
    const { title, type, description, status, plaintiff, defendant, court_id, judge } = req.body;
    const [existing] = await pool.query('SELECT * FROM cases WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Case not found' });
    if (req.user.role !== 'admin' && existing[0].filed_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this case' });
    }
    await pool.query(
      'UPDATE cases SET title=?, type=?, description=?, status=?, plaintiff=?, defendant=?, court_id=?, judge=? WHERE id=?',
      [title || existing[0].title, type || existing[0].type, description !== undefined ? description : existing[0].description,
       status || existing[0].status, plaintiff || existing[0].plaintiff, defendant || existing[0].defendant,
       court_id !== undefined ? court_id : existing[0].court_id, judge !== undefined ? judge : existing[0].judge, req.params.id]
    );
    const [updated] = await pool.query(
      `SELECT c.*, ct.name as court_name FROM cases c LEFT JOIN courts ct ON c.court_id = ct.id WHERE c.id = ?`,
      [req.params.id]
    );
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteCase = async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM cases WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Case not found' });
    await pool.query('DELETE FROM cases WHERE id = ?', [req.params.id]);
    res.json({ message: 'Case deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCaseStats = async (req, res) => {
  try {
    const [total] = await pool.query('SELECT COUNT(*) as count FROM cases');
    const [pending] = await pool.query("SELECT COUNT(*) as count FROM cases WHERE status = 'pending'");
    const [active] = await pool.query("SELECT COUNT(*) as count FROM cases WHERE status = 'active'");
    const [resolved] = await pool.query("SELECT COUNT(*) as count FROM cases WHERE status = 'resolved'");
    const [closed] = await pool.query("SELECT COUNT(*) as count FROM cases WHERE status = 'closed'");
    const [recent] = await pool.query(
      `SELECT c.*, ct.name as court_name FROM cases c LEFT JOIN courts ct ON c.court_id = ct.id ORDER BY c.created_at DESC LIMIT 5`
    );
    res.json({ total: total[0].count, pending: pending[0].count, active: active[0].count, resolved: resolved[0].count, closed: closed[0].count, recent });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
