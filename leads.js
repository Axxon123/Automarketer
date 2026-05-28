const express = require('express');
const router = express.Router();
const { sendDM } = require('../services/messagingEngine');

router.post('/send', async (req, res) => {
  const { campaignId, leadId } = req.body;
  const result = await sendDM(campaignId, leadId);
  res.json(result);
});

module.exports = router;
