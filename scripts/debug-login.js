const { chromium } = require('@playwright/test');
require('dotenv').config();

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  console.log('ENV USERNAME=', process.env.USERNAME, ' ENV PASSWORD length=', (process.env.PASSWORD||'').length);
  await page.goto(process.env.BASE_URL || 'https://www.saucedemo.com');
  console.log('Initial URL:', page.url());
  await page.fill('#user-name', process.env.APP_USERNAME || 'standard_user');
  await page.fill('#password', process.env.APP_PASSWORD || 'secret_sauce');
  const uVal = await page.$eval('#user-name', el => (el.value || el.getAttribute('value')));
  const pVal = await page.$eval('#password', el => (el.value || el.getAttribute('value')));
  console.log('Filled username:', uVal, ' password length:', pVal && pVal.length);
  await page.click('#login-button');
  // wait a bit
  await page.waitForTimeout(2000);
  console.log('After login URL:', page.url());
  const inventory = await page.$('.inventory_list');
  const error = await page.$('[data-test="error"]');
  console.log('inventory exists?', !!inventory, ' error exists?', !!error);
  if (error) {
    const text = await page.textContent('[data-test="error"]');
    console.log('Error text:', text);
  }
  const html = await page.content();
  console.log('Page title snippet:', html.substring(0, 500));
  await browser.close();
})();