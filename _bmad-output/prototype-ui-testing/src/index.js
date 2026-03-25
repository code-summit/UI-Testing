/**
 * Entry Point
 * UI Testing Agent Prototype
 */

const express = require('express');
const UITestingOrchestrator = require('./orchestrator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Dashboard endpoint - HTML interface
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>UI Testing Agent - Prototype</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0;
        }
        .container {
            background: white;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            max-width: 600px;
            text-align: center;
        }
        h1 {
            color: #667eea;
            margin-bottom: 20px;
        }
        .features {
            text-align: left;
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .features h3 {
            color: #333;
            margin-top: 0;
        }
        .features li {
            margin: 10px 0;
            color: #666;
        }
        .button {
            background: #667eea;
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 8px;
            font-size: 1em;
            cursor: pointer;
            margin: 10px;
            transition: background 0.3s;
        }
        .button:hover {
            background: #764ba2;
        }
        .info {
            background: #fff3cd;
            border: 1px solid #ffc107;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
            color: #856404;
        }
        .endpoints {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            text-align: left;
            margin: 20px 0;
        }
        .endpoint {
            font-family: monospace;
            color: #667eea;
            margin: 8px 0;
            font-size: 0.9em;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 UI Testing Agent - Full Stack Prototype</h1>
        <p>Automated UI testing with Jira integration, test generation, and regression detection</p>

        <div class="features">
            <h3>✨ Features Included</h3>
            <ul>
                <li>✅ Mock Jira API (read stories, file bugs)</li>
                <li>✅ AI-based Test Case Generation</li>
                <li>✅ Playwright Test Script Generation</li>
                <li>✅ Multi-browser Test Execution</li>
                <li>✅ Visual Regression Detection</li>
                <li>✅ HTML/JSON/Markdown Reports</li>
                <li>✅ Automatic Bug Filing</li>
                <li>✅ Complete End-to-End Workflow</li>
            </ul>
        </div>

        <div class="info">
            <strong>💡 Getting Started:</strong><br>
            1. Start Mock Jira: <code>npm run mock-jira</code><br>
            2. Run Full Workflow: <code>npm run full-flow</code><br>
            3. View Report: <code>Open reports/report-[timestamp].html</code>
        </div>

        <div class="endpoints">
            <strong>📡 API Endpoints</strong>
            <div class="endpoint">GET  /health - System status</div>
            <div class="endpoint">POST /test - Run test workflow</div>
            <div class="endpoint">GET  /reports - List all reports</div>
            <div class="endpoint">GET  /jira/health - Check mock Jira</div>
        </div>

        <button class="button" onclick="alert('Start with: npm run mock-jira && npm run full-flow')">
            📖 View Documentation
        </button>
        <button class="button" onclick="fetch('/health').then(r => r.json()).then(d => alert(JSON.stringify(d, null, 2)))">
            ✅ Check Status
        </button>
    </div>
</body>
</html>
  `);
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'UI Testing Agent Prototype',
    version: '0.1.0',
    timestamp: new Date()
  });
});

// Jira health check
app.get('/jira/health', async (req, res) => {
  try {
    const axios = require('axios');
    const response = await axios.get('http://localhost:3001/health');
    res.json(response.data);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Mock Jira server not running',
      hint: 'Run: npm run mock-jira'
    });
  }
});

// Run full workflow endpoint
app.post('/test', async (req, res) => {
  res.json({
    message: 'Starting full workflow...',
    hint: 'Use CLI: npm run full-flow'
  });
});

// List reports
app.get('/reports', (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const reportsDir = path.join(__dirname, '../reports');

  if (!fs.existsSync(reportsDir)) {
    return res.json({ reports: [] });
  }

  const files = fs.readdirSync(reportsDir)
    .filter(f => f.startsWith('report-'))
    .map(f => ({
      file: f,
      url: `/reports/${f}`
    }));

  res.json({ reports: files });
});

// Serve reports
app.use('/reports', express.static(path.join(__dirname, '../reports')));

// Start server
app.listen(PORT, () => {
  console.log(`\n✨ UI Testing Agent Prototype running on http://localhost:${PORT}`);
  console.log(`\n🚀 Quick Start Commands:`);
  console.log(`   npm run mock-jira      - Start Mock Jira API (port 3001)`);
  console.log(`   npm run full-flow      - Run complete testing workflow`);
  console.log(`   npm run generate:cases - Generate test cases only`);
  console.log(`   npm run generate:scripts - Generate test scripts only`);
  console.log(`   npm run execute        - Execute tests only`);
  console.log(`   npm run regression     - Detect regressions only`);
  console.log(`   npm run report         - Generate reports only`);
  console.log(`\n🌐 Open http://localhost:${PORT} in your browser\n`);
});

module.exports = app;
