/**
 * Regression Detector
 * Compares screenshots for visual regressions using pixel-level analysis
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

class RegressionDetector {
  constructor() {
    this.baselineDir = path.join(__dirname, '../../data/baselines');
    this.currentDir = path.join(__dirname, '../../reports/screenshots');
    this.reportDir = path.join(__dirname, '../../reports');
    this.ensureDir(this.baselineDir);
    this.ensureDir(this.currentDir);
    this.ensureDir(this.reportDir);
  }

  ensureDir(dir) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Save baseline image
   */
  async saveBaseline(imagePath, testName) {
    const baselinePath = path.join(
      this.baselineDir,
      `${testName.replace(/\s+/g, '_')}_baseline.png`
    );

    if (fs.existsSync(imagePath)) {
      fs.copyFileSync(imagePath, baselinePath);
      console.log(`📸 Baseline saved for: ${testName}`);
      return baselinePath;
    }
    return null;
  }

  /**
   * Compare two images for regression
   * Returns similarity score (0-100, where 100 is identical)
   */
  async compareImages(currentPath, baselinePath) {
    try {
      if (!fs.existsSync(currentPath) || !fs.existsSync(baselinePath)) {
        return {
          similar: false,
          score: 0,
          reason: 'One or both images not found'
        };
      }

      // Get image metadata
      const currentMeta = await sharp(currentPath).metadata();
      const baselineMeta = await sharp(baselinePath).metadata();

      // Check dimensions match
      if (currentMeta.width !== baselineMeta.width || 
          currentMeta.height !== baselineMeta.height) {
        return {
          similar: false,
          score: 0,
          reason: 'Image dimensions differ'
        };
      }

      // Perform pixel-level comparison using histogram approach
      const currentHistogram = await this.getHistogram(currentPath);
      const baselineHistogram = await this.getHistogram(baselinePath);

      const similarity = this.calculateHistogramSimilarity(
        currentHistogram,
        baselineHistogram
      );

      return {
        similar: similarity > 90,
        score: similarity,
        reason: similarity > 90 ? 'Images match' : 'Visual regression detected',
        currentDimensions: `${currentMeta.width}x${currentMeta.height}`,
        similarity_threshold: 90
      };
    } catch (error) {
      return {
        similar: false,
        score: 0,
        reason: `Comparison error: ${error.message}`
      };
    }
  }

  /**
   * Generate histogram for image
   */
  async getHistogram(imagePath) {
    return new Promise((resolve, reject) => {
      sharp(imagePath)
        .resize(100, 100) // Resize for faster processing
        .raw()
        .toBuffer((err, data, info) => {
          if (err) reject(err);

          // Simple histogram calculation
          const histogram = {
            r: new Array(256).fill(0),
            g: new Array(256).fill(0),
            b: new Array(256).fill(0)
          };

          for (let i = 0; i < data.length; i += 3) {
            histogram.r[data[i]]++;
            histogram.g[data[i + 1]]++;
            histogram.b[data[i + 2]]++;
          }

          resolve(histogram);
        });
    });
  }

  /**
   * Calculate similarity between two histograms
   */
  calculateHistogramSimilarity(hist1, hist2) {
    let sum = 0;
    let maxSum = 0;

    for (let i = 0; i < 256; i++) {
      sum += Math.min(hist1.r[i], hist2.r[i]);
      sum += Math.min(hist1.g[i], hist2.g[i]);
      sum += Math.min(hist1.b[i], hist2.b[i]);
      maxSum += hist1.r[i] + hist1.g[i] + hist1.b[i];
    }

    return maxSum === 0 ? 0 : (sum / maxSum) * 100;
  }

  /**
   * Detect regressions in test results
   */
  async detectRegressions(testResults) {
    const regressionReport = {
      scan_id: uuidv4(),
      timestamp: new Date().toISOString(),
      total_tests: testResults.length,
      regressions_detected: [],
      regressions_count: 0,
      summary: {}
    };

    console.log(`\n🔍 Analyzing ${testResults.length} tests for visual regressions...\n`);

    for (const result of testResults) {
      if (result.status === 'PASSED' && result.screenshot) {
        const testName = result.test_case;
        const baselinePath = path.join(
          this.baselineDir,
          `${testName.replace(/\s+/g, '_')}_baseline.png`
        );

        // Check if baseline exists
        if (!fs.existsSync(baselinePath)) {
          // First run - create baseline
          const baseline = await this.saveBaseline(result.screenshot, testName);
          console.log(`📌 First run - created baseline for: ${testName}`);
        } else {
          // Compare with baseline
          const comparison = await this.compareImages(result.screenshot, baselinePath);

          if (!comparison.similar) {
            regressionReport.regressions_detected.push({
              test_name: testName,
              current_screenshot: result.screenshot,
              baseline_screenshot: baselinePath,
              similarity_score: comparison.score,
              reason: comparison.reason
            });
            regressionReport.regressions_count++;
            console.log(`⚠️  REGRESSION: ${testName} (${comparison.score.toFixed(1)}% similar)`);
          } else {
            console.log(`✅ NO REGRESSION: ${testName} (${comparison.score.toFixed(1)}% similar)`);
          }
        }
      }
    }

    regressionReport.summary = {
      regressions_found: regressionReport.regressions_count,
      tests_analyzed: testResults.filter(r => r.status === 'PASSED').length,
      regression_rate: `${((regressionReport.regressions_count / testResults.length) * 100).toFixed(1)}%`
    };

    return regressionReport;
  }

  /**
   * Save regression report
   */
  saveReport(report) {
    const filename = path.join(
      this.reportDir,
      `regression-${Date.now()}.json`
    );
    fs.writeFileSync(filename, JSON.stringify(report, null, 2));
    return filename;
  }
}

// Quick run for CLI
if (require.main === module) {
  const detector = new RegressionDetector();

  const sampleResults = [
    {
      test_case: 'Homepage loads',
      status: 'PASSED',
      screenshot: 'screenshots/test1.png'
    },
    {
      test_case: 'Cart updates',
      status: 'FAILED'
    }
  ];

  (async () => {
    const report = await detector.detectRegressions(sampleResults);
    const savedFile = detector.saveReport(report);

    console.log(`\n📊 Regression Analysis Complete`);
    console.log(`🐛 Regressions found: ${report.regressions_count}`);
    console.log(`📁 Report saved to: ${savedFile}`);
  })();
}

module.exports = RegressionDetector;
