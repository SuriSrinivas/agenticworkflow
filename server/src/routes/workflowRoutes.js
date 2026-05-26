const express = require('express');
const workflowController = require('../controllers/workflowController');
const authMiddleware = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const asyncHandler = require('../utils/asyncHandler');
const {
  workflowIdParam,
  listWorkflowValidators,
  createWorkflowValidators,
  generateWorkflowValidators,
  updateWorkflowValidators
} = require('../validators/workflowValidators');

const router = express.Router();

router.use(authMiddleware);

router.get('/dashboard', asyncHandler(workflowController.dashboard));
router.get('/', listWorkflowValidators, validateRequest, asyncHandler(workflowController.list));
router.post('/', createWorkflowValidators, validateRequest, asyncHandler(workflowController.create));
router.post('/generate', generateWorkflowValidators, validateRequest, asyncHandler(workflowController.generate));
router.get('/:id', workflowIdParam, validateRequest, asyncHandler(workflowController.get));
router.put('/:id', updateWorkflowValidators, validateRequest, asyncHandler(workflowController.update));
router.post('/:id/duplicate', workflowIdParam, validateRequest, asyncHandler(workflowController.duplicate));
router.post('/:id/execute', workflowIdParam, validateRequest, asyncHandler(workflowController.execute));
router.delete('/:id', workflowIdParam, validateRequest, asyncHandler(workflowController.remove));

module.exports = router;
