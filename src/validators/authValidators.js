const { body } = require('express-validator');

const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must contain 2 to 80 characters.'),
  body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must contain 8 to 72 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must include an uppercase letter.')
    .matches(/[a-z]/)
    .withMessage('Password must include a lowercase letter.')
    .matches(/[0-9]/)
    .withMessage('Password must include a number.')
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('A valid email address is required.').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required.')
];

module.exports = { registerValidator, loginValidator };
