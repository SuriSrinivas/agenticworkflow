const { body, param, query } = require('express-validator');

const workflowIdParam = [
  param('id').notEmpty().withMessage('Workflow id is required.')
];

const listWorkflowValidators = [
  query('search').optional().isString(),
  query('status').optional().isIn(['draft', 'active', 'paused', 'archived'])
];

const createWorkflowValidators = [
  body('name').trim().isLength({ min: 2 }).withMessage('Workflow name must be at least 2 characters.'),
  body('description').optional().isString(),
  body('status').optional().isIn(['draft', 'active', 'paused', 'archived']),
  body('trigger').optional().isObject(),
  body('nodes').optional().isArray(),
  body('edges').optional().isArray(),
  body('tags').optional().isArray()
];

const generateWorkflowValidators = [
  body('prompt').trim().isLength({ min: 5 }).withMessage('Prompt must be at least 5 characters.')
];

const updateWorkflowValidators = [
  ...workflowIdParam,
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Workflow name must be at least 2 characters.'),
  body('description').optional().isString(),
  body('status').optional().isIn(['draft', 'active', 'paused', 'archived']),
  body('trigger').optional().isObject(),
  body('nodes').optional().isArray(),
  body('edges').optional().isArray(),
  body('tags').optional().isArray()
];

module.exports = {
  workflowIdParam,
  listWorkflowValidators,
  createWorkflowValidators,
  generateWorkflowValidators,
  updateWorkflowValidators
};
