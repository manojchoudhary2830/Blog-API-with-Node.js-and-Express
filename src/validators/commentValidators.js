const { body, param } = require('express-validator');

const postIdValidator = [param('postId').isUUID().withMessage('Post ID must be a valid UUID.')];
const commentIdValidator = [param('id').isUUID().withMessage('Comment ID must be a valid UUID.')];

const createCommentValidator = [
  ...postIdValidator,
  body('content').trim().isLength({ min: 2, max: 1000 }).withMessage('Comment must contain 2 to 1,000 characters.')
];

const updateCommentValidator = [
  ...commentIdValidator,
  body('content').trim().isLength({ min: 2, max: 1000 }).withMessage('Comment must contain 2 to 1,000 characters.')
];

module.exports = { postIdValidator, commentIdValidator, createCommentValidator, updateCommentValidator };
