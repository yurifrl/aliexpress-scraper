#!/usr/bin/env node
import puppeteer from 'puppeteer';

/**
 * Launches a persistent Puppeteer browser instance with debugging port
 * Keeps browser open for multiple scraping sessions
 * Solves CAPTCHA once, reuse authenticated session
 */
async function launchPersistentBrowser() {
  const port = process.env.BROWSER_PORT || 9222;

  console.log('\n🚀 Launching persistent Chrome instance...');
  console.log(`📍 Debug port: ${port}`);
  console.log(`🔗 Connect with: export BROWSER_URL="http://localhost:${port}"\n`);

  const browser = await puppeteer.launch({
    headless: false,
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: [
      `--remote-debugging-port=${port}`,
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled', // Hide automation
    ],
    ignoreDefaultArgs: ['--enable-automation'],
  });

  const page = await browser.newPage();

  // Set realistic headers
  await page.setExtraHTTPHeaders({
    'Accept-Language': 'en-US,en;q=0.9'
  });

  // Set viewport
  await page.setViewport({ width: 1920, height: 1080 });

  console.log('✅ Browser launched successfully!');
  console.log('\n📝 Steps:');
  console.log('  1. Browser window is now open');
  console.log('  2. Navigate to any AliExpress page and solve CAPTCHA once');
  console.log('  3. Keep this terminal running');
  console.log('  4. In another terminal, run: export BROWSER_URL="http://localhost:' + port + '"');
  console.log('  5. Run your scraper: node scrape.js');
  console.log('\n⚠️  Press Ctrl+C to close browser\n');

  // Navigate to AliExpress homepage to solve CAPTCHA upfront
  console.log('🌐 Opening AliExpress homepage...');
  await page.goto('https://www.aliexpress.com', {
    waitUntil: 'networkidle2',
    timeout: 60000
  });

  console.log('\n✋ Solve any CAPTCHA that appears, then leave browser open...\n');

  // Keep process alive
  process.on('SIGINT', async () => {
    console.log('\n\n👋 Closing browser...');
    await browser.close();
    process.exit(0);
  });
}

launchPersistentBrowser().catch(error => {
  console.error('❌ Failed to launch browser:', error);
  process.exit(1);
});
