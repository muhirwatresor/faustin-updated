const { pool } = require('../config/db');

exports.getHearings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT h.*, c.case_number, c.title as case_title
       FROM hearings h
       JOIN cases c ON h.case_id = c.id
       WHERE c.filed_by = ? OR ? = 'admin'
       ORDER BY h.hearing_date DESC, h.hearing_time DESC`,
      [req.user.id, req.user.role]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCaseHearings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT h.*, c.case_number, c.title as case_title
       FROM hearings h
       JOIN cases c ON h.case_id = c.id
       WHERE h.case_id = ?
       ORDER BY h.hearing_date DESC, h.hearing_time DESC`,
      [req.params.caseId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.scheduleHearing = async (req, res) => {
  try {
    const { case_id, hearing_date, hearing_time, venue, notes } = req.body;
    if (!case_id || !hearing_date || !hearing_time) {
      return res.status(400).json({ message: 'Case ID, hearing date, and hearing time are required' });
    }
    const [caseExists] = await pool.query('SELECT id FROM cases WHERE id = ?', [case_id]);
    if (caseExists.length === 0) return res.status(404).json({ message: 'Case not found' });
    const [result] = await pool.query(
      'INSERT INTO hearings (case_id, hearing_date, hearing_time, venue, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [case_id, hearing_date, hearing_time, venue || null, notes || null, req.user.id]
    );
    const [created] = await pool.query(
      `SELECT h.*, c.case_number, c.title as case_title FROM hearings h JOIN cases c ON h.case_id = c.id WHERE h.id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateHearingStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const [existing] = await pool.query('SELECT * FROM hearings WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'Hearing not found' });
    await pool.query(
      'UPDATE hearings SET status=?, notes=? WHERE id=?',
      [status || existing[0].status, notes !== undefined ? notes : existing[0].notes, req.params.id]
    );
    const [updated] = await pool.query(
      `SELECT h.*, c.case_number, c.title as case_title FROM hearings h JOIN cases c ON h.case_id = c.id WHERE h.id = ?`,
      [req.params.id]
    );
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUpcomingHearings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT h.*, c.case_number, c.title as case_title
       FROM hearings h
       JOIN cases c ON h.case_id = c.id
       WHERE h.hearing_date >= CURDATE() AND h.status = 'scheduled'
       ORDER BY h.hearing_date ASC, h.hearing_time ASC
       LIMIT 10`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
