const store = require('../data/store');
const AppError = require('../utils/AppError');

const isOwnerOrAdmin = (resource, user) =>
  Boolean(user && (resource.author.id === user.id || user.role === 'admin'));

const canRead = (post, user) => post.status === 'published' || isOwnerOrAdmin(post, user);

const withCommentCount = (post) => ({
  ...post,
  commentCount: store.comments.filter((comment) => comment.postId === post.id).length
});

const listPosts = (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = (req.query.search || '').toLowerCase();
  const status = req.query.status;
  const sort = req.query.sort || 'newest';

  let posts = store.posts.filter((post) => canRead(post, req.user));

  if (status) posts = posts.filter((post) => post.status === status);
  if (search) {
    posts = posts.filter((post) =>
      [post.title, post.excerpt, post.content, ...post.tags].join(' ').toLowerCase().includes(search)
    );
  }

  posts = [...posts].sort((a, b) => {
    if (sort === 'oldest') return a.createdAt.localeCompare(b.createdAt);
    if (sort === 'title') return a.title.localeCompare(b.title);
    return b.createdAt.localeCompare(a.createdAt);
  });

  const total = posts.length;
  const start = (page - 1) * limit;
  const data = posts.slice(start, start + limit).map(withCommentCount);

  res.json({
    success: true,
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
  });
};

const getPost = (req, res) => {
  const post = store.findPostById(req.params.id);
  if (!post || !canRead(post, req.user)) {
    throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  }

  const comments = store.comments.filter((comment) => comment.postId === post.id);
  res.json({ success: true, data: { ...post, comments } });
};

const createPost = (req, res) => {
  const post = store.createPost({
    title: req.body.title,
    content: req.body.content,
    excerpt: req.body.excerpt || req.body.content.slice(0, 180),
    tags: [...new Set((req.body.tags || []).map((tag) => tag.toLowerCase()))],
    status: req.body.status || 'draft',
    author: { id: req.user.id, name: req.user.name }
  });

  res.status(201).json({ success: true, message: 'Post created successfully.', data: post });
};

const updatePost = (req, res) => {
  const post = store.findPostById(req.params.id);
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  if (!isOwnerOrAdmin(post, req.user)) {
    throw new AppError('You cannot modify another author\'s post.', 403, 'FORBIDDEN');
  }

  const allowed = ['title', 'content', 'excerpt', 'status'];
  const changes = Object.fromEntries(
    Object.entries(req.body).filter(([key]) => allowed.includes(key))
  );
  if (req.body.tags) changes.tags = [...new Set(req.body.tags.map((tag) => tag.toLowerCase()))];

  const updated = store.updatePost(post.id, changes);
  res.json({ success: true, message: 'Post updated successfully.', data: updated });
};

const deletePost = (req, res) => {
  const post = store.findPostById(req.params.id);
  if (!post) throw new AppError('Post not found.', 404, 'POST_NOT_FOUND');
  if (!isOwnerOrAdmin(post, req.user)) {
    throw new AppError('You cannot delete another author\'s post.', 403, 'FORBIDDEN');
  }

  store.deletePost(post.id);
  res.status(204).send();
};

module.exports = { listPosts, getPost, createPost, updatePost, deletePost, canRead };
