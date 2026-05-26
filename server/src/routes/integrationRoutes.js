const express = require('express');
const integrationController = require('../controllers/integrationController');
const authMiddleware = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const asyncHandler = require('../utils/asyncHandler');
const { providerParam, upsertIntegrationValidators } = require('../validators/integrationValidators');

const router = express.Router();

router.get('/oauth/error', asyncHandler(integrationController.oauthError));

router.use(authMiddleware);

router.get('/', asyncHandler(integrationController.list));
router.get('/status', asyncHandler(integrationController.status));
router.get('/oauth/:provider/start', providerParam, validateRequest, asyncHandler(integrationController.oauthStart));
router.get('/oauth/:provider/callback', providerParam, validateRequest, asyncHandler(integrationController.oauthCallback));
router.post('/', upsertIntegrationValidators, validateRequest, asyncHandler(integrationController.upsert));

module.exports = router;
