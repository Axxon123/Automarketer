const db = require('../db/db');
const { initStealthBrowser } = require('../browser/stealthBrowser');
const { humanType, humanMouseMove } = require('../utils/helpers');
const nodemailer = require('nodemailer');

async function checkThrottling(account) {
  const settings = db.db.prepare('SELECT * FROM settings').get();
  const now = new Date();
  
  // Reset counters if new day/hour
  // (Simplified - enhance in production)
  if (account.hourly_sent >= settings.max_messages_per_hour) return false;
  if (account.daily_sent >= settings.max_messages_per_day) return false;
  
  return true;
}

async function sendDM(campaignId, leadId) {
  const campaign = db.db.prepare('SELECT * FROM campaigns WHERE id = ?').get(campaignId);
  const lead = db.db.prepare('SELECT * FROM leads WHERE id = ?').get(leadId);
  const account = db.db.prepare('SELECT * FROM accounts WHERE id = ?').get(campaign.account_id);

  if (!await checkThrottling(account)) {
    return { success: false, reason: 'throttle_limit' };
  }

  const { browser, page } = await initStealthBrowser(account.proxy);

  try {
    // Load cookies if available
    if (account.cookies) {
      await page.setCookie(...JSON.parse(account.cookies));
    }

    await page.goto(lead.profile_url, { waitUntil: 'networkidle2' });
    await humanMouseMove(page);

    // Platform-specific DM logic (Instagram example - customize)
    await page.waitForSelector('button:contains("Message")', { timeout: 10000 });
    await page.click('button:contains("Message")');

    const message = `Hey! Saw your profile and thought you'd love our ${campaign.product_name}. ${campaign.description.substring(0, 100)}...`;

    await humanType(page, 'textarea', message);
    await page.click('button[type="submit"]');

    // Log
    db.db.prepare('INSERT INTO message_logs (account_id, campaign_id, lead_id, message_type, content, success) VALUES (?, ?, ?, ?, ?, ?)').run(
      account.id, campaign.id, lead.id, 'dm_outbound', message, true
    );

    // Update counters
    db.db.prepare('UPDATE accounts SET hourly_sent = hourly_sent + 1, daily_sent = daily_sent + 1, last_message_time = CURRENT_TIMESTAMP WHERE id = ?').run(account.id);

    return { success: true };
  } catch (e) {
    console.error(e);
    return { success: false };
  } finally {
    await browser.close();
  }
}

module.exports = { sendDM };
