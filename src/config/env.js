const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const fallbackSecret = 'development-only-secret-change-before-production';
const jwtSecret = process.env.JWT_SECRET || fallbackSecret;

if (nodeEnv === 'production' && jwtSecret === fallbackSecret) {
  throw new Error('JWT_SECRET must be configured in production.');
}

const toPositiveInteger = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

module.exports = {
  nodeEnv,
  isTest: nodeEnv === 'test',
  isDevelopment: nodeEnv === 'development',
  port: toPositiveInteger(process.env.PORT, 3000),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  rateLimitWindowMs: toPositiveInteger(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: toPositiveInteger(process.env.RATE_LIMIT_MAX, 200),
  authRateLimitMax: toPositiveInteger(process.env.AUTH_RATE_LIMIT_MAX, 20)
};
