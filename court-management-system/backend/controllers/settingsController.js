const { pool } = require('../config/db');

exports.getSettings = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1');
    res.json(rows[0] || { site_name: 'CourtMS', site_email: 'admin@court.gov', site_phone: '+250 788 341 274' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { site_name, site_email, site_phone } = req.body;
    await pool.query(
      'UPDATE settings SET site_name = COALESCE(?, site_name), site_email = COALESCE(?, site_email), site_phone = COALESCE(?, site_phone) WHERE id = 1',
      [site_name || null, site_email || null, site_phone || null]
    );
    const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1');
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
