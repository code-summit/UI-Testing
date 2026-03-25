/**
 * Main Orchestrator
 * Ties together the entire UI testing workflow:
 * Jira → Test Cases → Test Scripts → Execution → Regression → Reports → Bug Filing
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Import modules
const TestCaseGenerator = require('./services/test-case-generator');
const TestScriptGenerator = require('./services/test-script-generator');
const TestExecutor = require('./executor/executor');
const RegressionDetector = require('./services/regression-detector');
const ReportGenerator = require('./services/report-generator');

class UITestingOrchestrator {
  constructor(jiraBaseUrl = 'http://localhost:3001') {
    this.jiraBaseUrl = jiraBaseUrl;
    this.jiraClient = axios.create({ baseURL: jiraBaseUrl });
    
    this.testCaseGenerator = new TestCaseGenerator();
    this.testScriptGenerator = new TestScriptGenerator();
    this.testExecutor = new TestExecutor();
    this.regressionDetector = new RegressionDetector();
    this.reportGenerator = new ReportGenerator();

    this.workflow = [];
    this.results = {};
  }

  /**
   * Step 1: Fetch user stories from Mock Jira
   */
  async step1_fetchStories() {
    console.log('\n' + '='.repeat(60));
    console.log('📖 STEP 1: Fetching User Stories from Jira');
    console.log('='.repeat(60));

    try {
      const response = await this.jiraClient.get('/rest/api/2/search');
      const stories = response.data.issues;
      
      console.log(`✅ Retrieved ${stories.length} stories from Jira`);
      stories.forEach(story => {
        console.log(`   • ${story.key}: ${story.summary}`);
      });

      this.results.stories = stories;
      this.workflow.push('✅ Stories Fetched');
      return stories;
    } catch (error) {
      console.error(`❌ Failed to fetch stories: ${error.message}`);
      throw error;
    }
  }

  /**
   * Step 2: Generate test cases from stories
   */
  async step2_generateTestCases(stories) {
    console.log('\n' + '='.repeat(60));
    console.log('📋 STEP 2: Generating Test Cases');
    console.log('='.repeat(60));

    try {
      const allTestCases = [];
      
      for (const story of stories) {
        const testCases = this.testCaseGenerator.generateTestCases(story);
        this.testCaseGenerator.saveTestCases(story, testCases);
        allTestCases.push(...testCases);
        console.log(`✅ Generated ${testCases.length} test cases for ${story.key}`);
      }

      console.log(`✅ Total test cases generated: ${allTestCases.length}`);
      this.results.testCases = allTestCases;
      this.workflow.push('✅ Test Cases Generated');
      return allTestCases;
    } catch (error) {
      console.error(`❌ Failed to generate test cases: ${error.message}`);
      throw error;
    }
  }

  /**
   * Step 3: Generate test scripts from test cases
   */
  async step3_generateTestScripts(stories, testCases) {
    console.log('\n' + '='.repeat(60));
    console.log('✏️  STEP 3: Generating Test Scripts');
    console.log('='.repeat(60));

    try {
      for (const story of stories) {
        const storyTestCases = testCases.filter(tc => tc.story_key === story.key);
        const result = this.testScriptGenerator.generateFromTestCases(story, storyTestCases);
        console.log(`✅ Generated Playwright script for ${story.key}`);
        console.log(`   📁 ${result.file}`);
      }

      this.testScriptGenerator.generatePlaywrightConfig();
      console.log(`✅ Playwright configuration created`);
      
      this.workflow.push('✅ Test Scripts Generated');
      return testCases;
    } catch (error) {
      console.error(`❌ Failed to generate test scripts: ${error.message}`);
      throw error;
    }
  }

  /**
   * Step 4: Execute tests
   */
  async step4_executeTests(testCases) {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 STEP 4: Executing Tests on Chewy.com');
    console.log('='.repeat(60));

    try {
      // Group test cases by story for execution
      const testGroups = {};
      testCases.forEach(tc => {
        if (!testGroups[tc.story_key]) {
          testGroups[tc.story_key] = [];
        }
        testGroups[tc.story_key].push(tc);
      });

      const allResults = [];
      for (const storyKey in testGroups) {
        const results = await this.testExecutor.executeTestSuite(
          testGroups[storyKey],
          `Chewy.com - ${storyKey}`
        );
        allResults.push(results);
      }

      // Combine results
      const combined = {
        suite_name: 'Full Chewy.com Testing',
        started_at: allResults[0].started_at,
        ended_at: allResults[allResults.length - 1].ended_at,
        summary: {
          total: allResults.reduce((sum, r) => sum + r.summary.total, 0),
          passed: allResults.reduce((sum, r) => sum + r.summary.passed, 0),
          failed: allResults.reduce((sum, r) => sum + r.summary.failed, 0),
          skipped: 0
        },
        duration: allResults.reduce((sum, r) => sum + r.duration, 0),
        test_results: allResults.flatMap(r => r.test_results)
      };

      console.log(`✅ Test execution complete`);
      console.log(`   Passed: ${combined.summary.passed}/${combined.summary.total}`);
      console.log(`   Failed: ${combined.summary.failed}/${combined.summary.total}`);

      this.results.executionResults = combined;
      this.workflow.push('✅ Tests Executed');
      return combined;
    } catch (error) {
      console.error(`❌ Failed to execute tests: ${error.message}`);
      throw error;
    }
  }

  /**
   * Step 5: Detect visual regressions
   */
  async step5_detectRegressions(testResults) {
    console.log('\n' + '='.repeat(60));
    console.log('🔍 STEP 5: Detecting Visual Regressions');
    console.log('='.repeat(60));

    try {
      const regressions = await this.regressionDetector.detectRegressions(testResults.test_results);
      this.regressionDetector.saveReport(regressions);

      console.log(`✅ Regression analysis complete`);
      console.log(`   Regressions found: ${regressions.regressions_count}`);

      this.results.regressions = regressions;
      this.workflow.push('✅ Regressions Analyzed');
      return regressions;
    } catch (error) {
      console.error(`❌ Failed to detect regressions: ${error.message}`);
      throw error;
    }
  }

  /**
   * Step 6: File bugs for failures
   */
  async step6_fileBugs(executionResults, regressions) {
    console.log('\n' + '='.repeat(60));
    console.log('🐛 STEP 6: Filing Bugs to Jira');
    console.log('='.repeat(60));

    try {
      const bugs = [];
      
      // File bug for each failed test
      const failedTests = executionResults.test_results.filter(r => r.status === 'FAILED');
      
      for (const failedTest of failedTests) {
        const bugData = {
          fields: {
            summary: `❌ Test Failed: ${failedTest.test_name}`,
            description: `Test case "${failedTest.test_case}" failed with error: ${failedTest.error}`,
            priority: 'High',
            test_failure_details: {
              test_name: failedTest.test_name,
              error: failedTest.error,
              timestamp: failedTest.timestamp
            }
          }
        };

        try {
          const response = await this.jiraClient.post('/rest/api/2/issue', bugData);
          bugs.push({
            key: response.data.key,
            summary: bugData.fields.summary,
            priority: 'High',
            status: 'Open',
            test_failure: failedTest.test_name
          });
          console.log(`✅ Bug filed: ${response.data.key} - ${bugData.fields.summary}`);
        } catch (bugError) {
          console.log(`⚠️  Could not file bug (continuing): ${bugError.message}`);
        }
      }

      // File bugs for regressions
      for (const regression of regressions.regressions_detected) {
        const bugData = {
          fields: {
            summary: `⚠️  Visual Regression: ${regression.test_name}`,
            description: `Visual regression detected in "${regression.test_name}". Similarity: ${regression.similarity_score.toFixed(1)}%`,
            priority: 'Medium',
            test_failure_details: {
              test_name: regression.test_name,
              similarity_score: regression.similarity_score,
              baseline_screenshot: regression.baseline_screenshot,
              current_screenshot: regression.current_screenshot
            }
          }
        };

        try {
          const response = await this.jiraClient.post('/rest/api/2/issue', bugData);
          bugs.push({
            key: response.data.key,
            summary: bugData.fields.summary,
            priority: 'Medium',
            status: 'Open',
            regression: regression.test_name
          });
          console.log(`✅ Regression bug filed: ${response.data.key}`);
        } catch (bugError) {
          console.log(`⚠️  Could not file regression bug (continuing): ${bugError.message}`);
        }
      }

      console.log(`✅ Total bugs filed: ${bugs.length}`);
      this.results.bugs = bugs;
      this.workflow.push(`✅ Bugs Filed (${bugs.length} bugs)`);
      return bugs;
    } catch (error) {
      console.error(`❌ Error during bug filing: ${error.message}`);
      // Don't throw - continue to reporting
      return [];
    }
  }

  /**
   * Step 7: Generate comprehensive reports
   */
  async step7_generateReports(executionResults, regressions, bugs) {
    console.log('\n' + '='.repeat(60));
    console.log('📊 STEP 7: Generating Reports');
    console.log('='.repeat(60));

    try {
      const jsonReport = this.reportGenerator.generateJsonReport(
        executionResults,
        regressions,
        bugs
      );

      const reports = this.reportGenerator.saveReports(jsonReport);

      console.log(`✅ Reports generated`);
      console.log(`   📄 JSON: ${reports.json}`);
      console.log(`   🌐 HTML: ${reports.html}`);
      console.log(`   📝 Markdown: ${reports.markdown}`);

      this.results.reports = reports;
      this.workflow.push('✅ Reports Generated');
      return reports;
    } catch (error) {
      console.error(`❌ Failed to generate reports: ${error.message}`);
      throw error;
    }
  }

  /**
   * Execute full workflow
   */
  async runFullWorkflow() {
    console.log(`\n${'#'.repeat(60)}`);
    console.log('# 🚀 UI TESTING AUTOMATION - FULL WORKFLOW');
    console.log('# Jira → Test Cases → Scripts → Execution → Regression → Reports → Bugs');
    console.log(`${'#'.repeat(60)}\n`);

    try {
      // Step 1: Fetch stories
      const stories = await this.step1_fetchStories();

      // Step 2: Generate test cases
      const testCases = await this.step2_generateTestCases(stories);

      // Step 3: Generate test scripts
      await this.step3_generateTestScripts(stories, testCases);

      // Step 4: Execute tests
      const executionResults = await this.step4_executeTests(testCases);

      // Step 5: Detect regressions
      const regressions = await this.step5_detectRegressions(executionResults);

      // Step 6: File bugs
      const bugs = await this.step6_fileBugs(executionResults, regressions);

      // Step 7: Generate reports
      const reports = await this.step7_generateReports(executionResults, regressions, bugs);

      // Final summary
      this.printSummary(executionResults, regressions, bugs, reports);
      
    } catch (error) {
      console.error(`\n❌ WORKFLOW FAILED: ${error.message}`);
      console.error(error.stack);
      process.exit(1);
    }
  }

  /**
   * Print final summary
   */
  printSummary(executionResults, regressions, bugs, reports) {
    console.log('\n' + '='.repeat(60));
    console.log('✨ WORKFLOW COMPLETE - FINAL SUMMARY');
    console.log('='.repeat(60));

    console.log('\n📋 Workflow Steps Completed:');
    this.workflow.forEach((step, i) => {
      console.log(`   ${i + 1}. ${step}`);
    });

    console.log('\n📊 Execution Summary:');
    console.log(`   Total Tests: ${executionResults.summary.total}`);
    console.log(`   ✅ Passed: ${executionResults.summary.passed}`);
    console.log(`   ❌ Failed: ${executionResults.summary.failed}`);
    console.log(`   Pass Rate: ${((executionResults.summary.passed / executionResults.summary.total) * 100).toFixed(1)}%`);

    console.log('\n🔍 Regression Analysis:');
    console.log(`   Regressions Found: ${regressions.regressions_count}`);
    console.log(`   Regression Rate: ${regressions.summary.regression_rate}`);

    console.log('\n🐛 Bug Management:');
    console.log(`   Bugs Filed: ${bugs.length}`);
    bugs.forEach(bug => {
      console.log(`   • ${bug.key}: ${bug.summary}`);
    });

    console.log('\n📁 Report Files:');
    console.log(`   📄 JSON: ${reports.json}`);
    console.log(`   🌐 HTML: ${reports.html}`);
    console.log(`   📝 Markdown: ${reports.markdown}`);

    console.log('\n' + '='.repeat(60));
    console.log('🎉 Automation Complete! Open the HTML report to view results.');
    console.log('='.repeat(60) + '\n');
  }
}

// Run orchestrator
if (require.main === module) {
  const orchestrator = new UITestingOrchestrator();
  orchestrator.runFullWorkflow();
}

module.exports = UITestingOrchestrator;
