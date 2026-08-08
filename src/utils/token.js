const jwt = require('jsonwebtoken');
const env = require('../config/env');

const createToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

module.exports = { createToken, verifyToken };
