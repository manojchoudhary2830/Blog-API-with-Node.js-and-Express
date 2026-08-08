const bcrypt = require('bcryptjs');
const store = require('../data/store');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { createToken } = require('../utils/token');

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

const register = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase();
  if (store.findUserByEmail(email)) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = store.createUser({ name: req.body.name, email, passwordHash });
  const token = createToken(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user: publicUser(user), token }
  });
});

const login = asyncHandler(async (req, res) => {
  const user = store.findUserByEmail(req.body.email.toLowerCase());
  const passwordMatches = user && (await bcrypt.compare(req.body.password, user.passwordHash));

  if (!passwordMatches) {
    throw new AppError('Email or password is incorrect.', 401, 'INVALID_CREDENTIALS');
  }

  res.json({
    success: true,
    message: 'Login successful.',
    data: { user: publicUser(user), token: createToken(user) }
  });
});

const me = (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) } });
};

module.exports = { register, login, me };
