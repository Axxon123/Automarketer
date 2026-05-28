const express = require('express');
const router = express.Router();
const db = require('../db/db');

router.post('/', (req, res) => {
  const { account_id, product_name, description, image_paths } = req.body;
  const stmt = db.db.prepare('INSERT INTO campaigns (account_id, product_name, description, image_paths) VALUES (?, ?, ?, ?)');
  const result = stmt.run(account_id, product_name, description, JSON.stringify(image_paths));
  res.json({ id: result.lastInsertRowid });
});

router.get('/', (req, res) => {
  const campaigns = db.db.prepare('SELECT * FROM campaigns').all();
  res.json(campaigns);
});

module.exports = router;
