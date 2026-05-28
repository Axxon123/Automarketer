const Database = require('better-sqlite3');
const path = require('path');

let db;

function init() {
  db = new Database(path.join(__dirname, '../automarketer.db'));
  
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      encrypted_password TEXT,
      cookies TEXT,
      proxy TEXT,
      status TEXT DEFAULT 'active',
      last_login TIMESTAMP,
      daily_sent INTEGER DEFAULT 0,
      hourly_sent INTEGER DEFAULT 0,
      last_message_time TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id INTEGER REFERENCES accounts(id),
      product_name TEXT NOT NULL,
      description TEXT,
      image_paths TEXT,
      ai_hook_template TEXT,
      status TEXT DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id INTEGER REFERENCES campaigns(id),
      profile_url TEXT NOT NULL,
      username TEXT,
      status TEXT DEFAULT 'pending',
      last_message_sent TIMESTAMP,
      last_reply_text TEXT,
      last_reply_time TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS message_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id INTEGER,
      campaign_id INTEGER,
      lead_id INTEGER,
      message_type TEXT,
      content TEXT,
      timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      success BOOLEAN
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      max_messages_per_hour INTEGER DEFAULT 5,
      max_messages_per_day INTEGER DEFAULT 40,
      typing_delay_min INTEGER DEFAULT 50,
      typing_delay_max INTEGER DEFAULT 150,
      random_mouse_enabled BOOLEAN DEFAULT TRUE,
      email_alert_to TEXT DEFAULT 'Axxonofficial@gmail.com',
      check_inbox_interval_minutes INTEGER DEFAULT 15
    );

    INSERT OR IGNORE INTO settings (id) VALUES (1);
  `);
}

module.exports = { init, db };
