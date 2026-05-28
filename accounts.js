const express = require('express');
const router = express.Router();
const db = require('../db/db');

router.post('/', (req, res) => {
  const { platform, username, password, proxy } = req.body;
  const stmt = db.db.prepare('INSERT INTO accounts (platform, username, encrypted_password, proxy) VALUES (?, ?, ?, ?)');
  const result = stmt.run(platform, username, password, proxy); // Encrypt in prod
  res.json({ id: result.lastInsertRowid });
});

router.get('/', (req, res) => {
  const accounts = db.db.prepare('SELECT * FROM accounts').all();
  res.json(accounts);
});

module.exports = router;
