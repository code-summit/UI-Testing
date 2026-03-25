/**
 * Test Case Generator
 * Converts user stories into structured test cases
 */

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class TestCaseGenerator {
  constructor() {
    this.outputDir = path.join(__dirname, '../../data');
    this.ensureDir(this.outputDir);
  }

  ensureDir(dir) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Generate test cases from a user story
   */
  generateTestCases(story) {
    const testCases = [];

    // Parse story and acceptance criteria
    const criteria = story.acceptance_criteria || [];
    
    // Create a test case for each acceptance criterion
    criteria.forEach((criterion, index) => {
      const testCase = {
        id: uuidv4(),
        story_key: story.key,
        title: `Test Case: ${criterion}`,
        description: `Verify: ${criterion}`,
        priority: 'High',
        status: 'Draft',
        steps: this.generateSteps(criterion),
        expectedResult: `${criterion} - PASS`,
        created: new Date(),
        tags: ['automated', 'ui', 'chewy']
      };

      testCases.push(testCase);
    });

    // Generate edge case test cases
    const edgeCases = this.generateEdgeCases(story);
    testCases.push(...edgeCases);

    return testCases;
  }

  /**
   * Generate test steps from criterion text
   */
  generateSteps(criterion) {
    const steps = [];
    
    // Smart step generation based on criterion keywords
    if (criterion.toLowerCase().includes('search')) {
      steps.push({
        step: 1,
        action: 'Navigate to Chewy.com homepage',
        expectedResult: 'Homepage loads successfully'
      });
      steps.push({
        step: 2,
        action: 'Locate search box',
        expectedResult: 'Search box is visible and focused'
      });
      steps.push({
        step: 3,
        action: 'Enter search term from criterion',
        expectedResult: 'Text appears in search box'
      });
      steps.push({
        step: 4,
        action: 'Press Enter or click search button',
        expectedResult: 'Results page loads within 3 seconds'
      });
    } else if (criterion.toLowerCase().includes('add') && criterion.toLowerCase().includes('cart')) {
      steps.push({
        step: 1,
        action: 'Select a product',
        expectedResult: 'Product details page displays'
      });
      steps.push({
        step: 2,
        action: 'Verify Add to Cart button is visible',
        expectedResult: 'Button is clickable and enabled'
      });
      steps.push({
        step: 3,
        action: 'Click Add to Cart button',
        expectedResult: 'Success notification appears'
      });
      steps.push({
        step: 4,
        action: 'Verify cart count increases',
        expectedResult: 'Cart icon shows updated quantity'
      });
    } else if (criterion.toLowerCase().includes('checkout')) {
      steps.push({
        step: 1,
        action: 'Navigate to shopping cart',
        expectedResult: 'Cart page displays items'
      });
      steps.push({
        step: 2,
        action: 'Verify items in cart',
        expectedResult: 'All items displayed with correct quantities'
      });
      steps.push({
        step: 3,
        action: 'Click Checkout button',
        expectedResult: 'Payment page loads'
      });
      steps.push({
        step: 4,
        action: 'Enter valid payment information',
        expectedResult: 'Payment form accepts input'
      });
      steps.push({
        step: 5,
        action: 'Submit order',
        expectedResult: 'Confirmation page displays'
      });
    } else if (criterion.toLowerCase().includes('filter')) {
      steps.push({
        step: 1,
        action: 'Navigate to products page',
        expectedResult: 'Products list displays'
      });
      steps.push({
        step: 2,
        action: 'Open filter menu',
        expectedResult: 'Filter options are visible'
      });
      steps.push({
        step: 3,
        action: 'Apply filter',
        expectedResult: 'Filter selection is saved'
      });
      steps.push({
        step: 4,
        action: 'Verify results update',
        expectedResult: 'Only filtered products display'
      });
    } else {
      // Generic steps
      steps.push({
        step: 1,
        action: 'Navigate to relevant page',
        expectedResult: 'Page loads successfully'
      });
      steps.push({
        step: 2,
        action: 'Perform action per criterion: ' + criterion,
        expectedResult: 'Action completes without errors'
      });
      steps.push({
        step: 3,
        action: 'Verify result',
        expectedResult: criterion
      });
    }

    return steps;
  }

  /**
   * Generate edge case test cases
   */
  generateEdgeCases(story) {
    const edgeCases = [];

    const edgeCaseScenarios = [
      {
        title: 'Test with slow network',
        description: 'Verify functionality works with network throttling',
        priority: 'Medium'
      },
      {
        title: 'Test with mobile viewport',
        description: 'Verify responsive design works on mobile devices',
        priority: 'High'
      },
      {
        title: 'Test with invalid input',
        description: 'Verify system handles invalid user input gracefully',
        priority: 'Medium'
      },
      {
        title: 'Test with rapid clicks',
        description: 'Verify system prevents duplicate submissions with double-click',
        priority: 'Low'
      }
    ];

    edgeCaseScenarios.forEach(scenario => {
      edgeCases.push({
        id: uuidv4(),
        story_key: story.key,
        title: scenario.title,
        description: scenario.description,
        priority: scenario.priority,
        status: 'Draft',
        is_edge_case: true,
        steps: [
          {
            step: 1,
            action: 'Apply test condition: ' + scenario.description,
            expectedResult: 'Condition applied'
          },
          {
            step: 2,
            action: 'Execute main story flow',
            expectedResult: 'Feature works as expected'
          }
        ],
        tags: ['automated', 'ui', 'edge-case', 'chewy']
      });
    });

    return edgeCases;
  }

  /**
   * Save test cases to file
   */
  saveTestCases(story, testCases) {
    const filename = path.join(this.outputDir, `test-cases-${story.key}.json`);
    const data = {
      story,
      test_cases: testCases,
      generated: new Date(),
      total_count: testCases.length
    };

    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
    return { file: filename, count: testCases.length };
  }

  /**
   * Generate test cases for all stories
   */
  async generateFromStories(stories) {
    const results = [];

    for (const story of stories) {
      const testCases = this.generateTestCases(story);
      const saved = this.saveTestCases(story, testCases);
      results.push(saved);
      console.log(`✅ Generated ${saved.count} test cases for ${story.key}`);
    }

    return results;
  }
}

// Quick run for CLI
if (require.main === module) {
  const generator = new TestCaseGenerator();

  // Sample story for testing
  const sampleStory = {
    key: 'CHEW-001',
    summary: 'Add product to cart',
    description: 'User should be able to search and add product to cart',
    acceptance_criteria: [
      'User can search for "Blue Buffalo" on homepage',
      'Product details page displays price and ratings',
      'Add to cart button is visible and clickable',
      'Cart quantity updates to 1'
    ]
  };

  const testCases = generator.generateTestCases(sampleStory);
  const result = generator.saveTestCases(sampleStory, testCases);

  console.log(`\n📋 Test Case Generation Complete`);
  console.log(`📁 Saved to: ${result.file}`);
  console.log(`📊 Total test cases: ${result.count}`);
}

module.exports = TestCaseGenerator;
