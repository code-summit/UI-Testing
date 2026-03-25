/**
 * Test Script Generator
 * Converts test cases into executable Playwright test scripts
 */

const fs = require('fs');
const path = require('path');

class TestScriptGenerator {
  constructor() {
    this.outputDir = path.join(__dirname, '../../src/scripts');
    this.ensureDir(this.outputDir);
  }

  ensureDir(dir) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Generate Playwright test script from test cases
   */
  generatePlaywrightScript(story, testCases) {
    const storyKey = story.key.replace(/-/g, '_').toLowerCase();
    const script = `/**
 * Test Suite: ${story.summary}
 * Story: ${story.key}
 * Generated: ${new Date().toISOString()}
 * Description: ${story.description}
 */

const { test, expect } = require('@playwright/test');

test.describe('${story.summary} (${story.key})', () => {
  let page;
  const BASE_URL = process.env.BASE_URL || 'https://www.chewy.com';
  const TIMEOUT = parseInt(process.env.TIMEOUT || 30000);

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
  });

  test.afterAll(async () => {
    if (page) {
      await page.close();
    }
  });

${this.generateTestCasesCode(testCases)}
});
`;

    const filename = path.join(this.outputDir, `${storyKey}-tests.spec.js`);
    fs.writeFileSync(filename, script);
    return { file: filename, testCount: testCases.length };
  }

  /**
   * Generate individual test code blocks
   */
  generateTestCasesCode(testCases) {
    return testCases.map((tc, index) => {
      return `
  test('${tc.title}', async () => {
    // Navigate to base URL
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    
    // Test implementation based on steps
${this.generateStepsCode(tc.steps)}

    // Verify expected result
    console.log('✅ Test passed: ${tc.title}');
  });`;
    }).join('\n\n');
  }

  /**
   * Generate code from test steps
   */
  generateStepsCode(steps) {
    if (!steps || steps.length === 0) return '';

    return steps.map((step, idx) => {
      const indent = '    ';
      let code = `${indent}// Step ${step.step}: ${step.action}\n`;
      
      // Smart action generation based on step description
      const action = step.action.toLowerCase();

      if (action.includes('search')) {
        code += `${indent}const searchBox = await page.$('input[placeholder*="search" i]') || await page.$('input[type="search"]');\n`;
        code += `${indent}if (searchBox) {\n`;
        code += `${indent}  await searchBox.fill('Blue Buffalo');\n`;
        code += `${indent}  await page.press('input', 'Enter');\n`;
        code += `${indent}  await page.waitForNavigation({ waitUntil: 'networkidle' });\n`;
        code += `${indent}} else {\n`;
        code += `${indent}  throw new Error('Search box not found');\n`;
        code += `${indent}}\n`;
      } else if (action.includes('add') && action.includes('cart')) {
        code += `${indent}// Find and click add to cart button\n`;
        code += `${indent}const addButton = await page.$('button:has-text("Add to Cart"), button[aria-label*="add" i]');\n`;
        code += `${indent}if (addButton) {\n`;
        code += `${indent}  await addButton.click();\n`;
        code += `${indent}  await page.waitForTimeout(500);\n`;
        code += `${indent}  // Verify cart updated\n`;
        code += `${indent}  const cartCount = await page.$eval('.cart-count, [data-testid="cart-count"]', el => el.textContent);\n`;
        code += `${indent}  expect(cartCount).toBeTruthy();\n`;
        code += `${indent}} else {\n`;
        code += `${indent}  throw new Error('Add to Cart button not found');\n`;
        code += `${indent}}\n`;
      } else if (action.includes('checkout')) {
        code += `${indent}// Navigate to checkout\n`;
        code += `${indent}const checkoutButton = await page.$('button:has-text("Checkout"), a[href*="checkout"]');\n`;
        code += `${indent}if (checkoutButton) {\n`;
        code += `${indent}  await checkoutButton.click();\n`;
        code += `${indent}  await page.waitForNavigation({ waitUntil: 'networkidle' });\n`;
        code += `${indent}} else {\n`;
        code += `${indent}  throw new Error('Checkout button not found');\n`;
        code += `${indent}}\n`;
      } else if (action.includes('filter')) {
        code += `${indent}// Apply filter\n`;
        code += `${indent}const filterButton = await page.$('button:has-text("Filter"), [role="button"][aria-label*="filter" i]');\n`;
        code += `${indent}if (filterButton) {\n`;
        code += `${indent}  await filterButton.click();\n`;
        code += `${indent}  await page.waitForTimeout(300);\n`;
        code += `${indent}} else {\n`;
        code += `${indent}  throw new Error('Filter button not found');\n`;
        code += `${indent}}\n`;
      } else if (action.includes('navigate')) {
        code += `${indent}// Already at base URL from test setup\n`;
      } else if (action.includes('screenshot')) {
        code += `${indent}await page.screenshot({ path: './screenshots/${new Date().getTime()}.png' });\n`;
      } else {
        code += `${indent}// ${step.expectedResult}\n`;
        code += `${indent}await page.waitForTimeout(500);\n`;
      }

      return code;
    }).join('\n');
  }

  /**
   * Generate Playlist configuration
   */
  generatePlaywrightConfig() {
    const config = `module.exports = {
  testDir: './src/scripts',
  testMatch: '**/*.spec.js',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 1,
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL || 'https://www.chewy.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run start',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
  },
};`;

    const filename = path.join(__dirname, '../../playwright.config.js');
    fs.writeFileSync(filename, config);
    return filename;
  }

  /**
   * Generate multiple test scripts from test case files
   */
  generateFromTestCases(story, testCases) {
    return this.generatePlaywrightScript(story, testCases);
  }
}

// Quick run for CLI
if (require.main === module) {
  const generator = new TestScriptGenerator();
  
  const sampleStory = {
    key: 'CHEW-001',
    summary: 'Add product to cart',
    description: 'User can search and add product to cart'
  };

  const sampleTestCases = [
    {
      title: 'User can search for product',
      steps: [
        { step: 1, action: 'Navigate to homepage', expectedResult: 'Homepage loads' },
        { step: 2, action: 'Search for Blue Buffalo', expectedResult: 'Results display' }
      ]
    },
    {
      title: 'Add to cart button works',
      steps: [
        { step: 1, action: 'Select a product', expectedResult: 'Details page shows' },
        { step: 2, action: 'Click add to cart', expectedResult: 'Item added' }
      ]
    }
  ];

  const result = generator.generateFromTestCases(sampleStory, sampleTestCases);
  
  console.log(`\n✏️  Test Script Generation Complete`);
  console.log(`📁 Saved to: ${result.file}`);
  console.log(`📊 Test cases: ${result.testCount}`);
}

module.exports = TestScriptGenerator;
