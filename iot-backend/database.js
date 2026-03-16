// Database setup and initialization using MySQL
const mysql = require('mysql2/promise');

// Database configuration - Update these with your Laragon/HeidiSQL settings
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '', // Usually empty for Laragon
  database: process.env.DB_NAME || 'iot_sensor_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Create connection pool
let pool;

const initializeDatabase = async () => {
  try {
    pool = mysql.createPool(dbConfig);

    // Test connection
    const connection = await pool.getConnection();
    console.log('✅ MySQL database connected successfully');

    // Create tables if they don't exist
    await createTables();

    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('💡 Make sure:');
    console.log('   1. Laragon is running');
    console.log('   2. MySQL service is started');
    console.log('   3. Database "iot_sensor_db" exists');
    console.log('   4. Check your .env file or update dbConfig');
    throw error;
  }
};

const createTables = async () => {
  try {
    // Drop existing tables if they exist (for schema updates)
    await pool.execute('DROP TABLE IF EXISTS sensor_readings');
    await pool.execute('DROP TABLE IF EXISTS sensor_control');

    // Create sensor_readings table
    await pool.execute(`
      CREATE TABLE sensor_readings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        temperature DECIMAL(5,2),
        humidity DECIMAL(5,2),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        sensor_status ENUM('active', 'mock', 'test') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create sensor_control table
    await pool.execute(`
      CREATE TABLE sensor_control (
        id INT AUTO_INCREMENT PRIMARY KEY,
        command ENUM('ON', 'OFF') NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        success BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Create indexes for better performance
    await pool.execute(`
      CREATE INDEX idx_readings_timestamp ON sensor_readings(timestamp)
    `);

    await pool.execute(`
      CREATE INDEX idx_control_timestamp ON sensor_control(timestamp)
    `);

    console.log('📋 Database tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  }
};

// Database operations
const insertReading = async (temperature, humidity, status = 'active') => {
  try {
    const [result] = await pool.execute(
      'INSERT INTO sensor_readings (temperature, humidity, sensor_status) VALUES (?, ?, ?)',
      [temperature, humidity, status]
    );
    return { id: result.insertId, changes: result.affectedRows };
  } catch (error) {
    console.error('Error inserting reading:', error);
    throw error;
  }
};

const insertControl = async (command, success = true) => {
  try {
    const [result] = await pool.execute(
      'INSERT INTO sensor_control (command, success) VALUES (?, ?)',
      [command, success]
    );
    return { id: result.insertId, changes: result.affectedRows };
  } catch (error) {
    console.error('Error inserting control:', error);
    throw error;
  }
};

const getLatestReading = async () => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM sensor_readings ORDER BY timestamp DESC LIMIT 1'
    );
    return rows[0] || null;
  } catch (error) {
    console.error('Error getting latest reading:', error);
    throw error;
  }
};

const getReadings = async (hours, limit = 100) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM sensor_readings WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? HOUR) ORDER BY timestamp DESC LIMIT ?',
      [hours, limit]
    );
    return rows;
  } catch (error) {
    console.error('Error getting readings:', error);
    throw error;
  }
};

const getAllReadings = async (limit = 100) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM sensor_readings ORDER BY timestamp DESC LIMIT ?',
      [limit]
    );
    return rows;
  } catch (error) {
    console.error('Error getting all readings:', error);
    throw error;
  }
};

const getReadingsCount = async () => {
  try {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as count FROM sensor_readings'
    );
    return rows[0];
  } catch (error) {
    console.error('Error getting readings count:', error);
    throw error;
  }
};

// Close database connection pool
const closeDatabase = async () => {
  try {
    if (pool) {
      await pool.end();
      console.log('🔌 MySQL connection pool closed');
    }
  } catch (error) {
    console.error('Error closing database:', error);
    throw error;
  }
};

module.exports = {
  initializeDatabase,
  insertReading,
  insertControl,
  getLatestReading,
  getReadings,
  getAllReadings,
  getReadingsCount,
  closeDatabase
};