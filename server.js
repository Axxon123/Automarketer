const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db/db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/accounts', require('./routes/accounts'));
app.use('/api/campaigns', require('./routes/campaigns'));
app.use('/api/leads', require('./routes/leads'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AutoMarketer running on port ${PORT}`);
});

// Initialize DB
db.init();
