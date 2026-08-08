const express = require('express');
const { updateComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const {
  commentIdValidator,
  updateCommentValidator
} = require('../validators/commentValidators');

const router = express.Router();

router.put('/:id', protect, updateCommentValidator, validateRequest, updateComment);
router.delete('/:id', protect, commentIdValidator, validateRequest, deleteComment);

module.exports = router;
