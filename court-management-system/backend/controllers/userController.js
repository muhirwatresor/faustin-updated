const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getUsers = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, username, email, full_name, phone, role, created_at FROM users ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUser = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, username, email, full_name, phone, role, created_at FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { full_name, phone, role } = req.body;
    const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'User not found' });
    await pool.query(
      'UPDATE users SET full_name=?, phone=?, role=? WHERE id=?',
      [full_name || existing[0].full_name, phone !== undefined ? phone : existing[0].phone, role || existing[0].role, req.params.id]
    );
    const [updated] = await pool.query('SELECT id, username, email, full_name, phone, role, created_at FROM users WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'User not found' });
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalCases] = await pool.query('SELECT COUNT(*) as count FROM cases');
    const [activeCases] = await pool.query("SELECT COUNT(*) as count FROM cases WHERE status = 'active'");
    const [pendingCases] = await pool.query("SELECT COUNT(*) as count FROM cases WHERE status = 'pending'");
    const [resolvedCases] = await pool.query("SELECT COUNT(*) as count FROM cases WHERE status IN ('resolved','closed')");
    const [totalUsers] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [totalHearings] = await pool.query('SELECT COUNT(*) as count FROM hearings');
    const [upcomingHearings] = await pool.query(
      `SELECT h.*, c.case_number, c.title as case_title
       FROM hearings h JOIN cases c ON h.case_id = c.id
       WHERE h.hearing_date >= CURDATE() AND h.status = 'scheduled'
       ORDER BY h.hearing_date ASC, h.hearing_time ASC LIMIT 5`
    );
    const [recentCases] = await pool.query(
      `SELECT c.*, ct.name as court_name FROM cases c LEFT JOIN courts ct ON c.court_id = ct.id ORDER BY c.created_at DESC LIMIT 5`
    );
    res.json({
      stats: {
        totalCases: totalCases[0].count,
        activeCases: activeCases[0].count,
        pendingCases: pendingCases[0].count,
        resolvedCases: resolvedCases[0].count,
        totalUsers: totalUsers[0].count,
        totalHearings: totalHearings[0].count
      },
      upcomingHearings,
      recentCases
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
