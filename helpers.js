function randomDelay(min = 50, max = 150) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function humanType(page, selector, text, options = {}) {
  await page.waitForSelector(selector);
  await page.click(selector);
  await page.type(selector, text, { delay: options.delay || randomDelay() });
}

async function humanMouseMove(page) {
  // Simulate random human-like mouse movements
  for (let i = 0; i < 5; i++) {
    await page.mouse.move(
      Math.random() * 800 + 100,
      Math.random() * 600 + 100,
      { steps: 10 }
    );
    await new Promise(r => setTimeout(r, randomDelay(30, 80)));
  }
}

module.exports = { randomDelay, humanType, humanMouseMove };
