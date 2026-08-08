const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/token');
const store = require('../data/store');

const getBearerToken = (req) => {
  const header = req.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
};

const resolveUser = (token) => {
  const payload = verifyToken(token);
  const user = store.findUserById(payload.sub);
  if (!user) throw new AppError('The user for this token no longer exists.', 401, 'INVALID_TOKEN');
  return user;
};

const protect = (req, _res, next) => {
  try {
    const token = getBearerToken(req);
    if (!token) {
      throw new AppError('Authentication is required. Send a Bearer token.', 401, 'AUTH_REQUIRED');
    }
    req.user = resolveUser(token);
    next();
  } catch (error) {
    next(error);
  }
};

const optionalAuth = (req, _res, next) => {
  try {
    const token = getBearerToken(req);
    if (token) req.user = resolveUser(token);
    next();
  } catch {
    next();
  }
};

module.exports = { protect, optionalAuth };
