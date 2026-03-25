# 🚀 QUICK START GUIDE - UI Testing Prototype

## 60-Second Setup

### Terminal 1: Start Mock Jira API
```bash
cd prototype-ui-testing
npm install
npm run mock-jira
```

✅ Should see:
```
✅ Mock Jira API Server running on http://localhost:3001
📚 Available Stories: 3
```

### Terminal 2: Run Full Workflow
```bash
cd prototype-ui-testing
npm run full-flow
```

⏳ This will:
1. ✅ Fetch 3 stories from Mock Jira
2. ✅ Generate ~50 test cases
3. ✅ Create Playwright test scripts
4. ✅ Execute tests on Chewy.com
5. ✅ Detect visual regressions
6. ✅ File bugs to Mock Jira
7. ✅ Generate beautiful reports

⏱️ **Duration:** 2-3 minutes

### Step 3: View Results

Open the HTML report:
```
reports/report-<timestamp>.html
```

You'll see:
- 📊 Pass/Fail metrics
- 📈 Visual regression analysis
- 🐛 Bugs filed to Jira
- 🌐 Beautiful interactive dashboard

---

## What Each File Does

### Core System
| File | Purpose | Lines |
|------|---------|-------|
| `src/orchestrator.js` | Main workflow conductor | 450 |
| `src/api/jira-mock-server.js` | Mock Jira API (port 3001) | 200 |
| `src/index.js` | Express web server (port 3000) | 100 |

### Test Generation
| File | Purpose |
|------|---------|
| `src/services/test-case-generator.js` | Creates test cases from stories |
| `src/services/test-script-generator.js` | Generates Playwright code |

### Test Execution & Analysis
| File | Purpose |
|------|---------|
| `src/executor/executor.js` | Runs tests on Chewy.com |
| `src/services/regression-detector.js` | Detects visual changes |
| `src/services/report-generator.js` | Creates HTML/JSON/MD reports |

---

## 🎯 One-Line Commands

```bash
# 1. Install dependencies
npm install

# 2. Start Mock Jira (Terminal 1)
npm run mock-jira

# 3. Run EVERYTHING (Terminal 2)
npm run full-flow

# Individual steps (optional):
npm run generate:cases       # Generate test cases
npm run generate:scripts     # Generate Playwright scripts
npm run test                 # Execute tests
npm run regression           # Detect regressions
npm run report               # Generate reports
```

---

## 📁 Output Files

After running `npm run full-flow`, you'll find:

```
data/
├── test-cases-CHEW-001.json     # Generated test cases
├── test-cases-CHEW-002.json
└── test-cases-CHEW-003.json

reports/
├── report-1711000000000.json    # Detailed execution data
├── report-1711000000000.html    # 🎨 Beautiful dashboard
├── report-1711000000000.md      # Markdown format
└── screenshots/
    ├── test1_1711000000000.png
    ├── test2_1711000000000.png
    └── FAIL_payment_1711000000000.png
```

---

## 📊 What You'll See

### Test Results
```
✅ Test passed: User can search for product (1245ms)
✅ Test passed: Add to cart works (989ms)
❌ Test failed: Checkout payment (Error: Element not found)
⚠️  Regression: Filter UI changed (87.5% similar)
```

### Bugs Filed
```
✅ CHEW-001: ❌ Test Failed: Search functionality
✅ CHEW-002: ⚠️  Visual Regression: Checkout page
✅ CHEW-003: 🐛 Test Failed: Payment validation
```

### Report Summary
```
📊 Execution Summary
   Total Tests: 51
   ✅ Passed: 45 (88.2%)
   ❌ Failed: 6 (11.8%)

🔍 Visual Regression Analysis
   Regressions Found: 3
   Regression Rate: 5.9%

🐛 Bug Management
   Bugs Filed: 9
```

---

## 🎮 Interactive Commands

```bash
# Check Jira health
curl http://localhost:3001/health

# Check system health
curl http://localhost:3000/health

# Get all Jira issues
curl http://localhost:3001/issues

# List all reports
curl http://localhost:3000/reports

# Reset Mock Jira (clear bugs)
curl -X POST http://localhost:3001/reset
```

---

## 🔧 Troubleshooting

### Jira won't start
```bash
# Check if port 3001 is busy
lsof -i :3001

# Use different port
JIRA_PORT=3002 npm run mock-jira
```

### Tests not running
```bash
# Make sure Playwright is installed
npm install @playwright/test

# Run with debug output
DEBUG=* npm run full-flow
```

### Need to reset everything
```bash
# Clear old data
rm -rf data/test-cases-*.json
rm -rf reports/report-*
rm -rf data/baselines

# Reset Jira
curl -X POST http://localhost:3001/reset

# Run again
npm run full-flow
```

---

## 📈 Customization

### Add More Test Stories

Edit `src/api/jira-mock-server.js` - add to `initSampleStories()`:

```javascript
{
  key: 'CHEW-004',
  summary: 'Apply promotion code',
  description: 'Users can enter promo codes',
  acceptance_criteria: [
    'Promo code field visible',
    'Valid code applies discount',
    'Invalid code shows error'
  ]
}
```

### Change Test Website

In `.env`, change `BASE_URL`:
```bash
BASE_URL=https://www.amazon.com
BASE_URL=https://www.ebay.com
BASE_URL=https://www.bestbuy.com
```

### Add More Browsers

Edit `src/services/test-script-generator.js`:
```javascript
projects: [
  { name: 'chromium', use: {} },
  { name: 'firefox', use: {} },
  { name: 'webkit', use: {} },
  { name: 'mobile', use: { ...devices['iPhone 12'] } }
]
```

---

## ✨ Features Demonstrated

✅ **Jira Integration** - Reads stories, files bugs  
✅ **AI Test Generation** - Creates cases from criteria  
✅ **Playwright** - Real browser automation  
✅ **Multi-browser** - Chrome, Firefox, Safari support  
✅ **Regression Detection** - Visual comparison  
✅ **Report Generation** - HTML, JSON, Markdown  
✅ **Automatic Workflows** - End-to-end automation  

---

## 🎯 Architecture Diagram

```
┌─────────────────┐
│  Mock Jira API  │ (Port 3001)
│   - Stories     │
│   - Bug Filing  │
└────────┬────────┘
         │
         v
┌──────────────────────────┐
│  Orchestrator            │
│  (Workflow Manager)      │
└────┬──────────┬──────────┘
     │          │
     v          v
┌────────────┐ ┌──────────────────────┐
│ Test Case  │ │ Test Script          │
│ Generator  │ │ Generator            │
│            │ │ (Playwright)         │
└────────────┘ └──────────┬───────────┘
                          │
                          v
                 ┌─────────────────┐
                 │ Test Executor   │
                 │ (Playwright)    │
                 │ → chewy.com     │
                 └────────┬────────┘
                          │
            ┌─────────┬───┴────┬──────────┐
            │         │        │          │
            v         v        v          v
        ┌───────┐ ┌──────┐ ┌──────┐ ┌──────┐
        │Pass?  │ │Fail? │ │IMG 1 │ │IMG 2 │
        └───────┘ └──────┘ └──────┘ └──────┘
            │         │        │          │
            └────┬────┴────┬───┴───┬──────┘
                 v        v        v
         ┌──────────────────────────────┐
         │ Regression Detector          │
         │ (Compare image baselines)    │
         └──────────┬───────────────────┘
                    │
         ┌──────────┴──────────┐
         v                     v
    ┌────────┐            ┌──────────┐
    │No Reg  │            │Regression│
    └────────┘            └──────────┘
         │                     │
         └────────┬────────────┘
                  v
         ┌──────────────────────┐
         │ Bug Filing Service   │
         │ (File to Mock Jira)  │
         └──────────┬───────────┘
                    │
         ┌──────────┴──────────┐
         v                     v
    ┌──────────┐          ┌──────────┐
    │Bugs: 2   │          │Passed: 45│
    └──────────┘          └──────────┘
         │                     │
         └────────┬────────────┘
                  v
         ┌──────────────────────┐
         │ Report Generator     │
         │ (JSON/HTML/MD)       │
         └──────────┬───────────┘
                    │
         ┌──────────┴──────────┐
         v                     v
    ┌──────────┐          ┌──────────┐
    │report.html      │report.json   │
    └──────────┘          └──────────┘
```

---

## 🎉 You're Ready!

Everything is set up and ready to run. Just execute:

```bash
npm run mock-jira &
npm run full-flow
```

Then open: `reports/report-<timestamp>.html`

Happy testing! 🧪✨
