const express = require('express');
const { param } = require('express-validator');
const executionController = require('../controllers/executionController');
const authMiddleware = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
const idParam = [param('id').notEmpty().withMessage('Execution id is required.')];

router.use(authMiddleware);

router.get('/', asyncHandler(executionController.list));
router.get('/:id', idParam, validateRequest, asyncHandler(executionController.get));
router.get('/:id/timeline', idParam, validateRequest, asyncHandler(executionController.timeline));
router.post('/:id/pause', idParam, validateRequest, asyncHandler(executionController.pause));
router.post('/:id/resume', idParam, validateRequest, asyncHandler(executionController.resume));
router.post('/:id/cancel', idParam, validateRequest, asyncHandler(executionController.cancel));

module.exports = router;
