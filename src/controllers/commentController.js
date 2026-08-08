const store = require('../data/store');
const AppError = require('../utils/AppError');
const { canRead } = require('./postController');

const isOwnerOrAdmin = (comment, user) =>
  comment.author.id === user.id || user.role === 'admin';

const listComments = (req, res) => {
  const post = store.findPostById(req.params.postId);
  if (!post || !canRead(post, req.user)) {
    throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const data = store.comments.filter((comment) => comment.postId === post.id);
  res.json({ success: true, data, meta: { total: data.length } });
};

const createComment = (req, res) => {
  const post = store.findPostById(req.params.postId);
  if (!post || !canRead(post, req.user)) {
    throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const comment = store.createComment({
    postId: post.id,
    content: req.body.content,
    author: { id: req.user.id, name: req.user.name }
  });

  res.status(201).json({ success: true, message: 'Comment added successfully.', data: comment });
};

const updateComment = (req, res) => {
  const comment = store.findCommentById(req.params.id);
  if (!comment) throw new AppError('Comment not found.', 404, 'COMMENT_NOT_FOUND');
  if (!isOwnerOrAdmin(comment, req.user)) {
    throw new AppError('You cannot modify another user\'s comment.', 403, 'FORBIDDEN');
  }

  const updated = store.updateComment(comment.id, { content: req.body.content });
  res.json({ success: true, message: 'Comment updated successfully.', data: updated });
};

const deleteComment = (req, res) => {
  const comment = store.findCommentById(req.params.id);
  if (!comment) throw new AppError('Comment not found.', 404, 'COMMENT_NOT_FOUND');
  if (!isOwnerOrAdmin(comment, req.user)) {
    throw new AppError('You cannot delete another user\'s comment.', 403, 'FORBIDDEN');
  }

  store.deleteComment(comment.id);
  res.status(204).send();
};

module.exports = { listComments, createComment, updateComment, deleteComment };
