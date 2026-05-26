const { verifyToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

function authMiddleware(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return next(new ApiError(401, 'Authentication required.', 'AUTH_REQUIRED'));
  }

  try {
    const payload = verifyToken(token);
    req.user = {
      id: payload.sub,
      role: payload.role,
      email: payload.email
    };
    return next();
  } catch (_error) {
    return next(new ApiError(401, 'Session expired or invalid.', 'INVALID_TOKEN'));
  }
}

module.exports = authMiddleware;
