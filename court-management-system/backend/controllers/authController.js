const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads', 'avatars');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `avatar-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files (jpg, png, gif, webp) are allowed'));
  }
}).single('avatar');

exports.uploadAvatar = (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    try {
      const avatarPath = `/uploads/avatars/${req.file.filename}`;
      await pool.query('UPDATE users SET avatar = ? WHERE id = ?', [avatarPath, req.user.id]);
      res.json({ avatar: avatarPath });
    } catch (err) {
      res.status(500).json({ message: 'Server error' });
    }
  });
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role, full_name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role, full_name: user.full_name, phone: user.phone, avatar: user.avatar, bio: user.bio, address: user.address, specialties: user.specialties, languages: user.languages } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.register = async (req, res) => {
  try {
    const { username, email, password, full_name, phone } = req.body;
    if (!username || !email || !password || !full_name) return res.status(400).json({ message: 'Username, email, password, and full name are required' });
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? OR username = ?', [email, username]);
    if (existing.length > 0) return res.status(409).json({ message: 'Email or username already exists' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
      [username, email, hashedPassword, full_name, phone || null, 'user']
    );
    const token = jwt.sign(
      { id: result.insertId, username, email, role: 'user', full_name },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.status(201).json({ token, user: { id: result.insertId, username, email, role: 'user', full_name, phone: phone || '', avatar: null, bio: null, address: null, specialties: null, languages: null } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, username, email, full_name, phone, avatar, bio, address, specialties, languages, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { full_name, phone, email, bio, address, specialties, languages } = req.body;
    const [existing] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (existing.length === 0) return res.status(404).json({ message: 'User not found' });
    if (email && email !== existing[0].email) {
      const [dup] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
      if (dup.length > 0) return res.status(409).json({ message: 'Email already in use' });
    }
    const specialtiesStr = specialties ? (Array.isArray(specialties) ? JSON.stringify(specialties) : specialties) : undefined;
    const languagesStr = languages ? (Array.isArray(languages) ? JSON.stringify(languages) : languages) : undefined;
    await pool.query(
      'UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone), email = COALESCE(?, email), bio = COALESCE(?, bio), address = COALESCE(?, address), specialties = COALESCE(?, specialties), languages = COALESCE(?, languages) WHERE id = ?',
      [full_name || null, phone !== undefined ? phone : null, email || null, bio || null, address || null, specialtiesStr || null, languagesStr || null, req.user.id]
    );
    const [updated] = await pool.query('SELECT id, username, email, full_name, phone, avatar, bio, address, specialties, languages, role, created_at FROM users WHERE id = ?', [req.user.id]);
    const user = updated[0];
    if (user.specialties && typeof user.specialties === 'string') {
      try { user.specialties = JSON.parse(user.specialties); } catch (e) { user.specialties = []; }
    }
    if (user.languages && typeof user.languages === 'string') {
      try { user.languages = JSON.parse(user.languages); } catch (e) { user.languages = []; }
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role, full_name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) return res.status(400).json({ message: 'Current and new password are required' });
    if (new_password.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
    const isMatch = await bcrypt.compare(current_password, rows[0].password);
    if (!isMatch) return res.status(401).json({ message: 'Current password is incorrect' });
    const hashedPassword = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
