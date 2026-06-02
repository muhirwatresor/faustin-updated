const { pool } = require('../config/db');

exports.getNotifications = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM notifications ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0');
    res.json({ count: rows[0].count });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createNotification = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO notifications (name, email, subject, message) VALUES (?, ?, ?, ?)',
      [name, email, subject || null, message]
    );
    res.status(201).json({ id: result.insertId, message: 'Message sent successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
    res.json({ message: 'All marked as read' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.replyToNotification = async (req, res) => {
  try {
    const { admin_reply } = req.body;
    if (!admin_reply) return res.status(400).json({ message: 'Reply message is required' });
    await pool.query(
      'UPDATE notifications SET admin_reply = ?, replied_at = NOW(), is_read = 1 WHERE id = ?',
      [admin_reply, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM notifications WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
