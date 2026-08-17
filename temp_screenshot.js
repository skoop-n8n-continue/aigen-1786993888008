const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--single-process']
  });
  
  const page1Context = await browser.newContext({ viewport: { width: 1920, height: 1080 }});
  const page1 = await page1Context.newPage();
  const url = `http://localhost:8080/index.html`;
  
  if (!fs.existsSync('screenshots')) {
    fs.mkdirSync('screenshots');
  }

  // Page 1
  console.log("Loading page 1...");
  await page1.goto(`${url}?page=1`);
  await page1.waitForTimeout(3000); 
  await page1.screenshot({ path: 'screenshots/page1.png', fullPage: false });
  console.log("Page 1 saved.");
  
  const page2Context = await browser.newContext({ viewport: { width: 1920, height: 1080 }});
  const page2 = await page2Context.newPage();
  console.log("Loading page 2...");
  await page2.goto(`${url}?page=2`);
  await page2.waitForTimeout(3000); 
  await page2.screenshot({ path: 'screenshots/page2.png', fullPage: false });
  console.log("Page 2 saved.");
  
  await browser.close();
  process.exit(0);
})();
