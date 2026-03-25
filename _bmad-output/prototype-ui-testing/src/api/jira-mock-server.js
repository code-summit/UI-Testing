/**
 * Mock Jira API Server
 * Simulates Jira REST API for testing artifact integration
 */

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const app = express();
const PORT = process.env.JIRA_PORT || 3001;

app.use(express.json());

// In-memory storage
let stories = [];
let bugs = [];

// Initialize with sample user stories
const initSampleStories = () => {
  stories = [
    {
      key: 'CHEW-001',
      id: uuidv4(),
      summary: 'Add product to cart',
      description: 'User should be able to search for a dog food product and add it to their cart on Chewy.com',
      status: 'Open',
      assignee: 'QA-Team',
      created: new Date(),
      updated: new Date(),
      acceptance_criteria: [
        'User can search for "Blue Buffalo" on homepage',
        'Product details page displays price and ratings',
        'Add to cart button is visible and clickable',
        'Cart quantity updates to 1'
      ]
    },
    {
      key: 'CHEW-002',
      id: uuidv4(),
      summary: 'Checkout flow completion',
      description: 'User should be able to complete purchase with valid payment information',
      status: 'Open',
      assignee: 'QA-Team',
      created: new Date(),
      updated: new Date(),
      acceptance_criteria: [
        'Cart page displays added items correctly',
        'Checkout button navigates to payment page',
        'Payment form accepts valid credit card',
        'Order confirmation page is displayed'
      ]
    },
    {
      key: 'CHEW-003',
      id: uuidv4(),
      summary: 'Product filtering by category',
      description: 'User should be able to filter products by category and price range',
      status: 'Open',
      assignee: 'QA-Team',
      created: new Date(),
      updated: new Date(),
      acceptance_criteria: [
        'Category filter dropdown is accessible',
        'Price range slider works smoothly',
        'Filtered results load within 3 seconds',
        'Applied filters display in filter bar'
      ]
    }
  ];
};

initSampleStories();

/**
 * GET /rest/api/2/search - Search for issues
 */
app.get('/rest/api/2/search', (req, res) => {
  const { jql, maxResults = 50 } = req.query;
  res.json({
    expand: 'schema,names',
    startAt: 0,
    maxResults: parseInt(maxResults),
    total: stories.length,
    issues: stories.slice(0, parseInt(maxResults))
  });
});

/**
 * GET /rest/api/2/issue/:key - Get specific issue
 */
app.get('/rest/api/2/issue/:key', (req, res) => {
  const { key } = req.params;
  const story = stories.find(s => s.key === key);
  
  if (!story) {
    return res.status(404).json({ errorMessages: ['Issue not found'], expand: [] });
  }
  
  res.json(story);
});

/**
 * POST /rest/api/2/issue - Create new issue
 */
app.post('/rest/api/2/issue', (req, res) => {
  const { fields } = req.body;
  
  const newIssue = {
    key: `BUG-${bugs.length + 1}`,
    id: uuidv4(),
    summary: fields.summary,
    description: fields.description,
    issueType: 'Bug',
    status: 'Open',
    priority: fields.priority || 'Medium',
    created: new Date(),
    updated: new Date(),
    linked_story: fields.linked_story || null,
    test_failure_details: fields.test_failure_details || {},
    screenshot: fields.screenshot || null
  };
  
  bugs.push(newIssue);
  
  res.status(201).json({
    id: newIssue.id,
    key: newIssue.key,
    self: `http://localhost:${PORT}/rest/api/2/issue/${newIssue.key}`
  });
});

/**
 * GET /rest/api/2/issue/:key/changelog - Get issue changelog
 */
app.get('/rest/api/2/issue/:key/changelog', (req, res) => {
  const { key } = req.params;
  const issue = [...stories, ...bugs].find(i => i.key === key);
  
  if (!issue) {
    return res.status(404).json({ errorMessages: ['Issue not found'] });
  }
  
  res.json({
    startAt: 0,
    maxResults: 1,
    total: 1,
    histories: [{
      id: uuidv4(),
      created: issue.created,
      items: [{ field: 'status', toString: 'Open' }]
    }]
  });
});

/**
 * GET /health - Health check
 */
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    stories: stories.length, 
    bugs: bugs.length,
    timestamp: new Date()
  });
});

/**
 * GET /issues - Get all issues (stories + bugs)
 */
app.get('/issues', (req, res) => {
  res.json({
    stories,
    bugs,
    total: stories.length + bugs.length
  });
});

/**
 * POST /reset - Reset all data
 */
app.post('/reset', (req, res) => {
  bugs = [];
  initSampleStories();
  res.json({ message: 'Mock Jira reset to initial state', stories: stories.length });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n✅ Mock Jira API Server running on http://localhost:${PORT}`);
  console.log(`📚 Available Stories: ${stories.length}`);
  console.log(`🐛 Bugs Created: ${bugs.length}`);
  console.log('\n📝 Endpoints:');
  console.log(`  GET  /rest/api/2/search           - Search issues`);
  console.log(`  GET  /rest/api/2/issue/:key       - Get issue details`);
  console.log(`  POST /rest/api/2/issue            - Create bug`);
  console.log(`  GET  /health                       - Health check`);
  console.log(`  GET  /issues                       - All issues`);
  console.log(`  POST /reset                        - Reset data\n`);
});

module.exports = app;
