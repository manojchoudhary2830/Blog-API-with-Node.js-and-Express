const express = require('express');
const {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost
} = require('../controllers/postController');
const { listComments, createComment } = require('../controllers/commentController');
const { protect, optionalAuth } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const {
  postIdValidator,
  createPostValidator,
  updatePostValidator,
  listPostValidator
} = require('../validators/postValidators');
const {
  postIdValidator: commentPostIdValidator,
  createCommentValidator
} = require('../validators/commentValidators');

const router = express.Router();

router.get('/', optionalAuth, listPostValidator, validateRequest, listPosts);
router.post('/', protect, createPostValidator, validateRequest, createPost);
router.get('/:postId/comments', optionalAuth, commentPostIdValidator, validateRequest, listComments);
router.post('/:postId/comments', protect, createCommentValidator, validateRequest, createComment);
router.get('/:id', optionalAuth, postIdValidator, validateRequest, getPost);
router.put('/:id', protect, updatePostValidator, validateRequest, updatePost);
router.delete('/:id', protect, postIdValidator, validateRequest, deletePost);

module.exports = router;
