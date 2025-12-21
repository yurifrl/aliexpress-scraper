import puppeteer from 'puppeteer';

export class BrowserController {
  constructor(options = {}) {
    this.puppeteerOptions = options.puppeteerOptions || {};
    this.timeout = options.timeout || 30000;
    this.waitTime = options.waitTime || 15000;
    this.browser = null;
    this.page = null;
  }

  async launch() {
    // If browserURL is provided, connect to existing Chrome instance
    if (this.puppeteerOptions.browserURL) {
      this.browser = await puppeteer.connect({
        browserURL: this.puppeteerOptions.browserURL
      });
      const pages = await this.browser.pages();
      this.page = pages[0] || await this.browser.newPage();
    } else {
      // Launch new browser
      const defaultArgs = ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'];

      const launchOptions = {
        ...this.puppeteerOptions,
        args: [...defaultArgs, ...(this.puppeteerOptions.args || [])]
      };

      // Set default headless if not specified
      if (launchOptions.headless === undefined) {
        launchOptions.headless = 'new';
      }

      this.browser = await puppeteer.launch(launchOptions);
      this.page = await this.browser.newPage();
    }

    // Set English locale to prevent PT redirect
    await this.page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9'
    });
  }

  constructProductUrl(productId) {
    return `https://www.aliexpress.com/item/${productId}.html`;
  }

  async navigateToProduct(productId) {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }

    const url = this.constructProductUrl(productId);

    try {
      await this.page.goto(url, {
        waitUntil: 'networkidle2',
        timeout: this.timeout
      });

      // Check for CAPTCHA/robot check
      const hasCaptcha = await this.page.evaluate(() => {
        return document.body.innerText.includes('robot') ||
               document.body.innerText.includes('captcha') ||
               document.querySelector('[class*="captcha"], [id*="captcha"]') !== null;
      });

      if (hasCaptcha) {
        console.log('\n⚠️  CAPTCHA detected! Please solve it in the browser window...');
        console.log('Waiting 60 seconds for manual solve...\n');
        await this.page.waitForTimeout(60000);
      }

      // Additional wait for dynamic content
      await this.page.waitForTimeout(this.waitTime);

    } catch (error) {
      throw new Error(`Navigation failed for product ${productId}: ${error.message}`);
    }
  }

  async close() {
    if (this.browser) {
      // If connected to existing browser (browserURL), disconnect instead of close
      if (this.puppeteerOptions.browserURL) {
        await this.browser.disconnect();
      } else {
        await this.browser.close();
      }
      this.browser = null;
      this.page = null;
    }
  }

  getPage() {
    if (!this.page) {
      throw new Error('Browser not launched. Call launch() first.');
    }
    return this.page;
  }
}
