const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'court_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const initDatabase = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || ''
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'court_management'} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.query(`USE ${process.env.DB_NAME || 'court_management'}`);

  const queries = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      phone VARCHAR(20),
      avatar VARCHAR(500),
      bio TEXT,
      address VARCHAR(300),
      specialties TEXT,
      languages TEXT,
      role ENUM('admin', 'user') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS courts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      location VARCHAR(200) NOT NULL,
      jurisdiction VARCHAR(200),
      judge_name VARCHAR(100),
      status ENUM('active', 'inactive') DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS cases (
      id INT AUTO_INCREMENT PRIMARY KEY,
      case_number VARCHAR(50) UNIQUE NOT NULL,
      title VARCHAR(300) NOT NULL,
      type VARCHAR(100) NOT NULL,
      description TEXT,
      status ENUM('pending', 'active', 'resolved', 'closed') DEFAULT 'pending',
      plaintiff VARCHAR(200) NOT NULL,
      defendant VARCHAR(200) NOT NULL,
      court_id INT,
      judge VARCHAR(100),
      filed_by INT,
      filed_date DATE DEFAULT (CURDATE()),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (court_id) REFERENCES courts(id) ON DELETE SET NULL,
      FOREIGN KEY (filed_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS hearings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      case_id INT NOT NULL,
      hearing_date DATE NOT NULL,
      hearing_time TIME NOT NULL,
      venue VARCHAR(200),
      status ENUM('scheduled', 'completed', 'cancelled', 'adjourned') DEFAULT 'scheduled',
      notes TEXT,
      created_by INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS documents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      case_id INT NOT NULL,
      filename VARCHAR(255) NOT NULL,
      original_name VARCHAR(255) NOT NULL,
      filepath VARCHAR(500) NOT NULL,
      file_type VARCHAR(100),
      file_size INT,
      uploaded_by INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
      FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS settings (
      id INT PRIMARY KEY DEFAULT 1,
      site_name VARCHAR(200) DEFAULT 'Faustin Legal',
      site_email VARCHAR(200) DEFAULT 'admin@court.gov',
      site_phone VARCHAR(50) DEFAULT '+250 788 341 274',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS news (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(300) NOT NULL,
      imageUrl VARCHAR(500),
      description TEXT NOT NULL,
      date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(200) NOT NULL,
      subject VARCHAR(300),
      message TEXT NOT NULL,
      admin_reply TEXT,
      is_read TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      replied_at TIMESTAMP NULL
    )`
  ];

  for (const q of queries) {
    await connection.query(q);
  }

  const [rows] = await connection.query('SELECT id FROM users WHERE role = ?', ['admin']);
  if (rows.length === 0) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await connection.query(
      'INSERT INTO users (username, email, password, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
      ['admin', 'admin@court.gov', hashedPassword, 'System Administrator', '+250 788 000 000', 'admin']
    );
    console.log('Default admin created: admin@court.gov / admin123');
  }

  const [settings] = await connection.query('SELECT id FROM settings WHERE id = 1');
  if (settings.length === 0) {
    await connection.query('INSERT INTO settings (id, site_name, site_email, site_phone) VALUES (1, ?, ?, ?)',
      ['Faustin Legal', 'admin@court.gov', '+250 788 341 274']);
    console.log('Default settings created');
  }

  await connection.end();
};

module.exports = { pool, initDatabase };
