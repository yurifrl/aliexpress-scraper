import { BrowserController } from './src/browserController.js';

async function debug() {
  const controller = new BrowserController({
    puppeteerOptions: {
      headless: false,
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    },
    timeout: 60000,
    waitTime: 15000
  });

  try {
    await controller.launch();
    await controller.navigateToProduct('1005003618976317');

    const page = controller.getPage();

    // Debug: Check what we can find
    const debugInfo = await page.evaluate(() => {
      return {
        title: document.title,
        h1Count: document.querySelectorAll('h1').length,
        h1Texts: Array.from(document.querySelectorAll('h1')).map(h => h.textContent.trim().substring(0, 100)),
        hasProductData: !!window.runParams,
        bodyText: document.body.innerText.substring(0, 500)
      };
    });

    console.log('Debug Info:', JSON.stringify(debugInfo, null, 2));

    // Take a screenshot
    await page.screenshot({ path: 'debug.png', fullPage: false });
    console.log('\n📸 Screenshot saved to debug.png');

    console.log('\n⏸️  Browser will stay open for 60 seconds for manual inspection...');
    await page.waitForTimeout(60000);

  } catch (error) {
    console.error('Debug error:', error);
  } finally {
    await controller.close();
  }
}

debug();
