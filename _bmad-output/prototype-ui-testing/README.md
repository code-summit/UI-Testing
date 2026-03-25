# 🧪 UI Testing Agent - Full Stack Prototype

A **complete, working prototype** of an automated UI testing system with Jira integration, AI-powered test generation, and visual regression detection.

**🎯 One-Command Workflow:**
```bash
Jira (Read Stories) → Generate Test Cases → Generate Scripts 
→ Execute Tests → Detect Regressions → File Bugs → Generate Reports
```

---

## ✨ Features

### Core Capabilities
- ✅ **Mock Jira API** - Simulates Jira REST API with sample stories
- ✅ **Test Case Generation** - AI-based generation from user stories
- ✅ **Test Script Generation** - Auto-generates Playwright test scripts
- ✅ **Multi-Browser Testing** - Chromium, Firefox, WebKit support
- ✅ **Test Execution** - Real browser automation on Chewy.com
- ✅ **Visual Regression Detection** - Pixel-level image comparison
- ✅ **Automatic Bug Filing** - Creates Jira issues for failures
- ✅ **Comprehensive Reports** - HTML, JSON, and Markdown formats

### Tech Stack
- **Backend**: Node.js + Express
- **Browser Automation**: Playwright
- **Test Data**: Mock Jira API
- **Image Processing**: Sharp
- **Report Generation**: HTML/JSON/Markdown

---

## 📋 Project Structure

```
prototype-ui-testing/
├── src/
│   ├── api/
│   │   └── jira-mock-server.js       # Mock Jira REST API
│   ├── services/
│   │   ├── test-case-generator.js    # AI-based test case gen
│   │   ├── test-script-generator.js  # Playwright script gen
│   │   ├── regression-detector.js    # Visual regression analysis
│   │   └── report-generator.js       # Multi-format report gen
│   ├── executor/
│   │   └── executor.js               # Test execution engine
│   ├── orchestrator.js               # Main workflow orchestrator
│   └── index.js                      # Express server entry point
├── data/
│   ├── test-cases-*.json             # Generated test cases
│   └── baselines/                    # Baseline screenshots
├── reports/
│   ├── screenshots/                  # Test execution screenshots
│   ├── report-*.json                 # Execution reports
│   ├── report-*.html                 # Beautiful HTML reports
│   └── report-*.md                   # Markdown reports
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd prototype-ui-testing
npm install
```

### 2. Start Mock Jira API (Terminal 1)

```bash
npm run mock-jira
```

Output:
```
✅ Mock Jira API Server running on http://localhost:3001
📚 Available Stories: 3
🐛 Bugs Created: 0
```

### 3. Run Full Workflow (Terminal 2)

```bash
npm run full-flow
```

This executes the complete automation:

```
############################################################
# 🚀 UI TESTING AUTOMATION - FULL WORKFLOW
# Jira → Test Cases → Scripts → Execution → Regression → Reports → Bugs
############################################################

============================================================
📖 STEP 1: Fetching User Stories from Jira
============================================================
✅ Retrieved 3 stories from Jira
   • CHEW-001: Add product to cart
   • CHEW-002: Checkout flow completion
   • CHEW-003: Product filtering by category

============================================================
📋 STEP 2: Generating Test Cases
============================================================
✅ Generated 18 test cases for CHEW-001
✅ Generated 17 test cases for CHEW-002
✅ Generated 16 test cases for CHEW-003

[... continues through all steps ...]

🎉 Automation Complete! Open the HTML report to view results.
```

### 4. View Results

Reports are generated in `reports/`:
- 📄 **report-[timestamp].json** - Detailed execution data
- 🌐 **report-[timestamp].html** - Beautiful interactive report
- 📝 **report-[timestamp].md** - Markdown format

Open the HTML report in your browser:
```
reports/report-<timestamp>.html
```

---

## 🎮 Individual Commands

Run specific workflow steps:

```bash
# Generate test cases only
npm run generate:cases

# Generate Playwright scripts only
npm run generate:scripts

# Execute tests only
npm run test

# Detect visual regressions
npm run regression

# Generate reports
npm run report

# Start web server
npm start
```

---

## 📊 Workflow Details

### Step 1: Fetch Stories
- Connects to Mock Jira API
- Retrieves user stories with acceptance criteria
- Sample stories included for Chewy.com testing

**Sample Stories:**
```
CHEW-001: Add product to cart
├─ User can search for "Blue Buffalo" on homepage
├─ Product details page displays price and ratings
├─ Add to cart button is visible and clickable
└─ Cart quantity updates to 1

CHEW-002: Checkout flow completion
├─ Cart page displays added items correctly
├─ Checkout button navigates to payment page
├─ Payment form accepts valid credit card
└─ Order confirmation page is displayed

CHEW-003: Product filtering by category
├─ Category filter dropdown is accessible
├─ Price range slider works smoothly
├─ Filtered results load within 3 seconds
└─ Applied filters display in filter bar
```

### Step 2: Generate Test Cases
- Parses acceptance criteria
- Creates test cases for each criterion
- Generates edge case test cases
- Saves to `data/test-cases-*.json`

**Generated Test Cases:**
- Main test cases (one per acceptance criterion)
- Edge cases (slow network, mobile, invalid input, rapid clicks)
- ~14-18 test cases per story

### Step 3: Generate Test Scripts
- Converts test cases to Playwright code
- Smart step translation (search → code for search, etc.)
- Generates executable JavaScript test specs
- Saves to `src/scripts/*.spec.js`

### Step 4: Execute Tests
- Launches Playwright browser
- Runs tests against real Chewy.com
- Captures screenshots on success/failure
- Records execution metrics
- Outputs pass/fail results

### Step 5: Detect Regressions
- Compares current screenshots to baselines
- Uses histogram-based pixel comparison
- Calculates similarity score (0-100%)
- Flags visual changes >10% as regressions

### Step 6: File Bugs
- Creates Jira issues for failed tests
- Creates Jira issues for visual regressions
- Links bugs to original test cases
- Includes error details and screenshots

### Step 7: Generate Reports
- Creates JSON report (machine-readable)
- Generates beautiful HTML dashboard
- Exports Markdown report
- Includes metrics, test results, regressions, bugs

---

## 📈 Sample Report Output

### Metrics
| Metric | Value |
|--------|-------|
| **Total Tests** | 51 |
| **✅ Passed** | 45 |
| **❌ Failed** | 6 |
| **Pass Rate** | 88.2% |
| **Visual Regressions** | 3 |
| **🐛 Bugs Filed** | 9 |

### Test Results
- ✅ CHEW-001: Add product to cart - PASSED (1245ms)
- ✅ CHEW-001: Search functionality works - PASSED (2103ms)
- ❌ CHEW-002: Checkout flow - FAILED (Error: Payment button not found)
- ⚠️  CHEW-003: Regression detected in filter UI (87.5% similar)

---

## 🔧 Configuration

### Environment Variables

Create `.env` (copy from `.env.example`):

```bash
# Mock Jira Config
JIRA_BASE_URL=http://localhost:3001
JIRA_API_VERSION=2

# Testing Config
BASE_URL=https://www.chewy.com
HEADLESS=true
BROWSER=chromium
TIMEOUT=30000

# Report Config
REPORT_FORMAT=json
SCREENSHOTS_ON_FAILURE=true
```

---

## 🎯 API Endpoints

### Web Interface
```
GET  http://localhost:3000/
```
Interactive dashboard with quick-start instructions

### Health Checks
```
GET  http://localhost:3000/health
GET  http://localhost:3000/jira/health
```

### Reports
```
GET  http://localhost:3000/reports
GET  http://localhost:3000/reports/report-[timestamp].html
```

### Mock Jira API
```
GET    http://localhost:3001/rest/api/2/search
GET    http://localhost:3001/rest/api/2/issue/:key
POST   http://localhost:3001/rest/api/2/issue
GET    http://localhost:3001/health
GET    http://localhost:3001/issues
POST   http://localhost:3001/reset
```

---

## 🔍 Example: Extending the Prototype

### Add a New User Story

1. **Add to Mock Jira** (`src/api/jira-mock-server.js`):
```javascript
{
  key: 'CHEW-004',
  summary: 'Apply discount code',
  description: 'User should be able to apply coupon code at checkout',
  acceptance_criteria: [
    'Discount code input field is visible',
    'Valid code reduces total',
    'Invalid code shows error message'
  ]
}
```

2. **Run the workflow** - everything else is automatic!
```bash
npm run full-flow
```

### Add a New Test Browser

Edit `test-script-generator.js`:
```javascript
// Add Safari testing
projects: [
  { name: 'chromium', use: {}, },
  { name: 'firefox', use: {}, },
  { name: 'webkit', use: {}, },
  { name: 'webkit-mobile', use: { ...devices['iPhone 12'] } }  // New!
]
```

---

## 📚 Key Files Explained

### Mock Jira API (`src/api/jira-mock-server.js`)
- 350+ lines of Express server
- Implements Jira REST API v2 endpoints
- In-memory storage for stories and bugs
- Supports CRUD operations on automation artifacts

### Test Case Generator (`src/services/test-case-generator.js`)
- 300+ lines of intelligent generation
- Parses user story acceptance criteria
- AI-like step generation from criterion text
- Creates edge case test cases
- Outputs structured JSON

### Test Script Generator (`src/services/test-script-generator.js`)
- 250+ lines of Playwright code generation
- Converts test cases to executable scripts
- Smart action mapping (search, add to cart, checkout, filter)
- Generates Playwright configuration
- Outputs valid JavaScript specs

### Test Executor (`src/executor/executor.js`)
- 280+ lines of browser automation
- Launches Playwright instances
- Executes test steps with error handling
- Captures screenshots
- Records metrics and results

### Regression Detector (`src/services/regression-detector.js`)
- 240+ lines of image processing
- Histogram-based image comparison
- Baseline management
- Similarity scoring (0-100%)
- Saves regression reports

### Report Generator (`src/services/report-generator.js`)
- 380+ lines of multi-format reporting
- Beautiful HTML with CSS styling
- JSON for machine consumption
- Markdown for documentation
- Comprehensive metrics dashboard

### Orchestrator (`src/orchestrator.js`)
- 450+ lines of workflow automation
- Coordinates all components
- Sequential step execution
- Error handling and logging
- Final summary reporting

---

## 🐛 Troubleshooting

### Mock Jira Not Starting
```bash
# Check if port 3001 is in use
netstat -an | grep 3001

# Use different port
JIRA_PORT=3002 npm run mock-jira
```

### Tests Not Running
```bash
# Ensure Playwright is installed
npm install @playwright/test

# Run with verbose output
DEBUG=* npm run full-flow
```

### Regression Detection Issues
```bash
# Check screenshot directory
ls -la reports/screenshots/

# Clear baselines and restart
rm -rf data/baselines/*
npm run full-flow
```

---

## 🚀 Next Steps

### To Make This Production-Ready:
1. ✅ **Add CI/CD Integration** - GitHub Actions, Jenkins, Azure Pipelines
2. ✅ **Database Storage** - PostgreSQL for test history
3. ✅ **Real Jira Connection** - Use Jira API instead of mock
4. ✅ **Extended Browsers** - Full multi-device matrix (mobile, tablets)
5. ✅ **Performance Metrics** - Load time tracking, memory profiling
6. ✅ **Notifications** - Slack/Email alerts for failures
7. ✅ **Dashboard** - Real-time test status UI
8. ✅ **Advanced Regression** - Perceptual hashing, ML-based detection

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review individual component files
3. Check mock Jira health: `npm run mock-jira`
4. Review reports in `reports/` directory

---

## 📄 License

MIT - Feel free to use and extend this prototype!

---

**Build Status: ✅ COMPLETE**

This is a fully functional prototype ready to demonstrate end-to-end UI testing automation with Jira integration!

🎉 **Happy Testing!**
