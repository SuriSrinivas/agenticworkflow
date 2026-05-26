const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { authRateLimiter } = require('../middleware/rateLimiter');
const { registerValidators, loginValidators } = require('../validators/authValidators');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/register', authRateLimiter, registerValidators, validateRequest, asyncHandler(authController.register));
router.post('/login', authRateLimiter, loginValidators, validateRequest, asyncHandler(authController.login));
router.get('/me', authMiddleware, asyncHandler(authController.me));

module.exports = router;
