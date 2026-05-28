const db = require('../db/db');
const nodemailer = require('nodemailer');
const { initStealthBrowser } = require('../browser/stealthBrowser');

async function checkInbox(accountId) {
  const account = db.db.prepare('SELECT * FROM accounts WHERE id = ?').get(accountId);
  const { browser, page } = await initStealthBrowser(account.proxy);

  try {
    if (account.cookies) await page.setCookie(...JSON.parse(account.cookies));
    
    await page.goto('https://www.instagram.com/direct/inbox/', { waitUntil: 'networkidle2' });

    // Detect new replies (platform specific)
    const replies = await page.evaluate(() => {
      // Logic to extract unread messages
      return Array.from(document.querySelectorAll('.message')).map(m => ({
        sender: m.querySelector('.username')?.textContent,
        text: m.querySelector('.text')?.textContent
      }));
    });

    for (const reply of replies) {
      if (reply.text) {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });

        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: 'Axxonofficial@gmail.com',
          subject: `New Lead Reply - ${account.username}`,
          html: `
            <h3>New Reply from ${reply.sender}</h3>
            <p><strong>Message:</strong> ${reply.text}</p>
            <p>Account: ${account.username} on ${account.platform}</p>
          `
        });
      }
    }
  } finally {
    await browser.close();
  }
}

module.exports = { checkInbox };
