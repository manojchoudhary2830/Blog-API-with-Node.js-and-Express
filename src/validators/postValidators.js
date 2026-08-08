const { body, param, query } = require('express-validator');

const postIdValidator = [param('id').isUUID().withMessage('Post ID must be a valid UUID.')];

const createPostValidator = [
  body('title').trim().isLength({ min: 3, max: 160 }).withMessage('Title must contain 3 to 160 characters.'),
  body('content').trim().isLength({ min: 10, max: 20000 }).withMessage('Content must contain 10 to 20,000 characters.'),
  body('excerpt').optional().trim().isLength({ max: 300 }).withMessage('Excerpt cannot exceed 300 characters.'),
  body('tags').optional().isArray({ max: 10 }).withMessage('Tags must be an array with at most 10 items.'),
  body('tags.*').optional().trim().isLength({ min: 1, max: 30 }).withMessage('Each tag must contain 1 to 30 characters.'),
  body('status').optional().isIn(['draft', 'published']).withMessage('Status must be draft or published.')
];

const updatePostValidator = [
  ...postIdValidator,
  body().custom((value) => {
    const allowed = ['title', 'content', 'excerpt', 'tags', 'status'];
    if (!allowed.some((field) => Object.hasOwn(value, field))) throw new Error('At least one post field is required.');
    return true;
  }),
  body('title').optional().trim().isLength({ min: 3, max: 160 }).withMessage('Title must contain 3 to 160 characters.'),
  body('content').optional().trim().isLength({ min: 10, max: 20000 }).withMessage('Content must contain 10 to 20,000 characters.'),
  body('excerpt').optional().trim().isLength({ max: 300 }).withMessage('Excerpt cannot exceed 300 characters.'),
  body('tags').optional().isArray({ max: 10 }).withMessage('Tags must be an array with at most 10 items.'),
  body('tags.*').optional().trim().isLength({ min: 1, max: 30 }).withMessage('Each tag must contain 1 to 30 characters.'),
  body('status').optional().isIn(['draft', 'published']).withMessage('Status must be draft or published.')
];

const listPostValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.').toInt(),
  query('status').optional().isIn(['draft', 'published']).withMessage('Status must be draft or published.'),
  query('sort').optional().isIn(['newest', 'oldest', 'title']).withMessage('Sort must be newest, oldest or title.'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search cannot exceed 100 characters.')
];

module.exports = { postIdValidator, createPostValidator, updatePostValidator, listPostValidator };
