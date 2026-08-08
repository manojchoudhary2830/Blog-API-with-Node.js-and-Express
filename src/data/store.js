const { randomUUID } = require('crypto');

const now = () => new Date().toISOString();

const createSeedPosts = () => {
  const createdAt = now();
  return [
    {
      id: '11111111-1111-4111-8111-111111111111',
      title: 'Welcome to DevBlog API',
      excerpt: 'A quick introduction to the RESTful blogging platform.',
      content: 'DevBlog API demonstrates routing, middleware, validation, authentication, documentation and automated testing with Node.js and Express.',
      tags: ['nodejs', 'express', 'api'],
      status: 'published',
      author: { id: 'system', name: 'DevBlog Team' },
      createdAt,
      updatedAt: createdAt
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      title: 'Understanding Express Middleware',
      excerpt: 'How middleware creates a clean request-processing pipeline.',
      content: 'Express middleware can authenticate requests, validate input, log activity and convert errors into consistent API responses.',
      tags: ['express', 'middleware'],
      status: 'published',
      author: { id: 'system', name: 'DevBlog Team' },
      createdAt,
      updatedAt: createdAt
    }
  ];
};

let state;

const reset = () => {
  state = {
    users: [],
    posts: createSeedPosts(),
    comments: []
  };
};

reset();

const store = {
  reset,

  get users() {
    return state.users;
  },

  get posts() {
    return state.posts;
  },

  get comments() {
    return state.comments;
  },

  createUser(input) {
    const timestamp = now();
    const user = {
      id: randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      role: 'user',
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.users.push(user);
    return user;
  },

  findUserByEmail(email) {
    return state.users.find((user) => user.email === email);
  },

  findUserById(id) {
    return state.users.find((user) => user.id === id);
  },

  createPost(input) {
    const timestamp = now();
    const post = {
      id: randomUUID(),
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.posts.push(post);
    return post;
  },

  findPostById(id) {
    return state.posts.find((post) => post.id === id);
  },

  updatePost(id, input) {
    const post = this.findPostById(id);
    if (!post) return null;
    Object.assign(post, input, { updatedAt: now() });
    return post;
  },

  deletePost(id) {
    const index = state.posts.findIndex((post) => post.id === id);
    if (index < 0) return null;
    const [deleted] = state.posts.splice(index, 1);
    state.comments = state.comments.filter((comment) => comment.postId !== id);
    return deleted;
  },

  createComment(input) {
    const timestamp = now();
    const comment = {
      id: randomUUID(),
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    state.comments.push(comment);
    return comment;
  },

  findCommentById(id) {
    return state.comments.find((comment) => comment.id === id);
  },

  updateComment(id, input) {
    const comment = this.findCommentById(id);
    if (!comment) return null;
    Object.assign(comment, input, { updatedAt: now() });
    return comment;
  },

  deleteComment(id) {
    const index = state.comments.findIndex((comment) => comment.id === id);
    if (index < 0) return null;
    return state.comments.splice(index, 1)[0];
  }
};

module.exports = store;
