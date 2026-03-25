/**
 * Report Generator
 * Creates comprehensive test reports from execution and regression data
 */

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class ReportGenerator {
  constructor() {
    this.reportDir = path.join(__dirname, '../../reports');
    this.ensureDir(this.reportDir);
  }

  ensureDir(dir) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Generate JSON report
   */
  generateJsonReport(executionResults, regressionData, bugs = []) {
    const report = {
      report_id: uuidv4(),
      generated_at: new Date().toISOString(),
      execution: {
        suite_name: executionResults.suite_name,
        total_tests: executionResults.summary.total,
        passed: executionResults.summary.passed,
        failed: executionResults.summary.failed,
        pass_rate: `${((executionResults.summary.passed / executionResults.summary.total) * 100).toFixed(1)}%`,
        duration_ms: executionResults.duration,
        started_at: executionResults.started_at,
        ended_at: executionResults.ended_at
      },
      regression: {
        regressions_found: regressionData.regressions_count,
        regression_rate: regressionData.summary.regression_rate,
        regressions_detected: regressionData.regressions_detected
      },
      bugs: {
        total_bugs_filed: bugs.length,
        bugs: bugs
      },
      test_results: executionResults.test_results.map(tr => ({
        name: tr.test_case,
        status: tr.status,
        duration_ms: tr.duration,
        error: tr.error,
        screenshot: tr.screenshot
      }))
    };

    return report;
  }

  /**
   * Generate HTML report
   */
  generateHtmlReport(jsonReport) {
    const passRate = parseFloat(jsonReport.execution.pass_rate);
    const passColor = passRate >= 80 ? '#28a745' : passRate >= 50 ? '#ffc107' : '#dc3545';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>UI Testing Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .header p {
            font-size: 1em;
            opacity: 0.9;
        }
        .metric-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            padding: 40px;
            background: #f8f9fa;
        }
        .metric-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            border-left: 4px solid #667eea;
        }
        .metric-card.passed {
            border-left-color: #28a745;
        }
        .metric-card.failed {
            border-left-color: #dc3545;
        }
        .metric-card.regression {
            border-left-color: #ffc107;
        }
        .metric-value {
            font-size: 2em;
            font-weight: bold;
            color: #667eea;
            margin: 10px 0;
        }
        .metric-label {
            font-size: 0.9em;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .progress-bar {
            width: 100%;
            height: 8px;
            background: #e9ecef;
            border-radius: 4px;
            margin-top: 10px;
            overflow: hidden;
        }
        .progress-fill {
            height: 100%;
            background: ${passColor};
            transition: width 0.3s ease;
        }
        .section {
            padding: 40px;
            border-top: 1px solid #f0f0f0;
        }
        .section h2 {
            color: #333;
            margin-bottom: 20px;
            font-size: 1.5em;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
        }
        .test-item {
            background: #f8f9fa;
            padding: 15px;
            margin-bottom: 10px;
            border-radius: 8px;
            border-left: 4px solid #ddd;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .test-item.passed {
            border-left-color: #28a745;
            background: #f0f9ff;
        }
        .test-item.failed {
            border-left-color: #dc3545;
            background: #ffe6e6;
        }
        .test-name {
            flex: 1;
            font-weight: 500;
            color: #333;
        }
        .test-status {
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 0.9em;
            font-weight: 600;
            text-transform: uppercase;
        }
        .test-status.passed {
            background: #28a745;
            color: white;
        }
        .test-status.failed {
            background: #dc3545;
            color: white;
        }
        .test-duration {
            color: #999;
            font-size: 0.9em;
            margin-left: 20px;
        }
        .bugs-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        .bugs-table th {
            background: #667eea;
            color: white;
            padding: 15px;
            text-align: left;
            font-weight: 600;
        }
        .bugs-table td {
            padding: 12px 15px;
            border-bottom: 1px solid #f0f0f0;
        }
        .bugs-table tr:hover {
            background: #f8f9fa;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #999;
            font-size: 0.9em;
        }
        .summary-badge {
            display: inline-block;
            padding: 4px 12px;
            background: #667eea;
            color: white;
            border-radius: 20px;
            font-size: 0.9em;
            margin-right: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🧪 UI Testing Report</h1>
            <p>Chewy.com Automated Testing</p>
        </div>

        <div class="metric-grid">
            <div class="metric-card">
                <div class="metric-label">Total Tests</div>
                <div class="metric-value">${jsonReport.execution.total_tests}</div>
            </div>
            <div class="metric-card passed">
                <div class="metric-label">✅ Passed</div>
                <div class="metric-value">${jsonReport.execution.passed}</div>
            </div>
            <div class="metric-card failed">
                <div class="metric-label">❌ Failed</div>
                <div class="metric-value">${jsonReport.execution.failed}</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">Pass Rate</div>
                <div class="metric-value" style="color: ${passColor}">${jsonReport.execution.pass_rate}</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${parseFloat(jsonReport.execution.pass_rate)}%"></div>
                </div>
            </div>
            <div class="metric-card regression">
                <div class="metric-label">⚠️  Regressions</div>
                <div class="metric-value">${jsonReport.regression.regressions_found}</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">🐛 Bugs Filed</div>
                <div class="metric-value">${jsonReport.bugs.total_bugs_filed}</div>
            </div>
        </div>

        <div class="section">
            <h2>📊 Test Results</h2>
            ${jsonReport.test_results.map(tr => `
                <div class="test-item ${tr.status.toLowerCase()}">
                    <div class="test-name">${tr.name}</div>
                    <div class="test-status ${tr.status.toLowerCase()}">${tr.status}</div>
                    <div class="test-duration">${tr.duration_ms}ms</div>
                </div>
            `).join('')}
        </div>

        ${jsonReport.regression.regressions_detected.length > 0 ? `
        <div class="section">
            <h2>🔍 Visual Regressions</h2>
            <table class="bugs-table">
                <thead>
                    <tr>
                        <th>Test Name</th>
                        <th>Similarity Score</th>
                        <th>Reason</th>
                    </tr>
                </thead>
                <tbody>
                    ${jsonReport.regression.regressions_detected.map(reg => `
                        <tr>
                            <td>${reg.test_name}</td>
                            <td>${reg.similarity_score.toFixed(1)}%</td>
                            <td>${reg.reason}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        ` : ''}

        ${jsonReport.bugs.total_bugs_filed > 0 ? `
        <div class="section">
            <h2>🐛 Bugs Filed to Jira</h2>
            <table class="bugs-table">
                <thead>
                    <tr>
                        <th>Bug Key</th>
                        <th>Summary</th>
                        <th>Priority</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${jsonReport.bugs.bugs.map(bug => `
                        <tr>
                            <td><span class="summary-badge">${bug.key}</span></td>
                            <td>${bug.summary}</td>
                            <td>${bug.priority}</td>
                            <td>${bug.status}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        ` : ''}

        <div class="section">
            <h2>⏱️  Execution Details</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                <div>
                    <strong>Suite Name:</strong> ${jsonReport.execution.suite_name}
                </div>
                <div>
                    <strong>Duration:</strong> ${(jsonReport.execution.duration_ms / 1000).toFixed(2)}s
                </div>
                <div>
                    <strong>Started:</strong> ${new Date(jsonReport.execution.started_at).toLocaleString()}
                </div>
                <div>
                    <strong>Ended:</strong> ${new Date(jsonReport.execution.ended_at).toLocaleString()}
                </div>
            </div>
        </div>

        <div class="footer">
            <p>Report ID: ${jsonReport.report_id}</p>
            <p>Generated: ${new Date(jsonReport.generated_at).toLocaleString()}</p>
        </div>
    </div>
</body>
</html>
`;

    return html;
  }

  /**
   * Generate Markdown report
   */
  generateMarkdownReport(jsonReport) {
    const md = `# 🧪 UI Testing Report

**Generated:** ${new Date(jsonReport.generated_at).toLocaleString()}  
**Report ID:** \`${jsonReport.report_id}\`

## 📊 Execution Summary

| Metric | Value |
|--------|-------|
| **Total Tests** | ${jsonReport.execution.total_tests} |
| **✅ Passed** | ${jsonReport.execution.passed} |
| **❌ Failed** | ${jsonReport.execution.failed} |
| **Pass Rate** | ${jsonReport.execution.pass_rate} |
| **Duration** | ${(jsonReport.execution.duration_ms / 1000).toFixed(2)}s |

## 🔍 Visual Regression Analysis

- **Regressions Found:** ${jsonReport.regression.regressions_found}
- **Regression Rate:** ${jsonReport.regression.regression_rate}

${jsonReport.regression.regressions_detected.length > 0 ? `
### Regressions Detected

${jsonReport.regression.regressions_detected.map((reg, i) => 
  `${i + 1}. **${reg.test_name}**
   - Similarity Score: ${reg.similarity_score.toFixed(1)}%
   - Reason: ${reg.reason}`
).join('\n')}
` : ''}

## 🐛 Bugs Filed

- **Total Bugs:** ${jsonReport.bugs.total_bugs_filed}

${jsonReport.bugs.total_bugs_filed > 0 ? `
${jsonReport.bugs.bugs.map((bug, i) => 
  `${i + 1}. **${bug.key}**: ${bug.summary}
   - Priority: ${bug.priority}
   - Status: ${bug.status}`
).join('\n')}
` : ''}

## 📋 Test Results

${jsonReport.test_results.map((tr, i) => 
  `${i + 1}. **${tr.name}** - ${tr.status === 'PASSED' ? '✅' : '❌'} ${tr.status}
   - Duration: ${tr.duration_ms}ms
   ${tr.error ? `- Error: ${tr.error}` : ''}`
).join('\n')}

---

**Execution Details:**
- Suite: ${jsonReport.execution.suite_name}
- Started: ${new Date(jsonReport.execution.started_at).toLocaleString()}
- Ended: ${new Date(jsonReport.execution.ended_at).toLocaleString()}
`;

    return md;
  }

  /**
   * Save reports in multiple formats
   */
  saveReports(jsonReport) {
    const timestamp = Date.now();
    const results = {};

    // Save JSON
    const jsonFile = path.join(this.reportDir, `report-${timestamp}.json`);
    fs.writeFileSync(jsonFile, JSON.stringify(jsonReport, null, 2));
    results.json = jsonFile;

    // Save HTML
    const htmlContent = this.generateHtmlReport(jsonReport);
    const htmlFile = path.join(this.reportDir, `report-${timestamp}.html`);
    fs.writeFileSync(htmlFile, htmlContent);
    results.html = htmlFile;

    // Save Markdown
    const mdContent = this.generateMarkdownReport(jsonReport);
    const mdFile = path.join(this.reportDir, `report-${timestamp}.md`);
    fs.writeFileSync(mdFile, mdContent);
    results.markdown = mdFile;

    return results;
  }
}

module.exports = ReportGenerator;
