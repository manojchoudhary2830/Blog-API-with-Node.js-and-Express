const store = require('../src/data/store');
const { request, app, registerUser, auth } = require('./helpers');

describe('Comment API', () => {
  beforeEach(() => store.reset());

  test('creates, lists, updates and deletes a comment', async () => {
    const { token } = await registerUser();
    const postId = store.posts[0].id;

    const created = await request(app)
      .post(`/api/posts/${postId}/comments`)
      .set(auth(token))
      .send({ content: 'A thoughtful and useful article.' });
    const commentId = created.body.data.id;
    const listed = await request(app).get(`/api/posts/${postId}/comments`);
    const updated = await request(app)
      .put(`/api/comments/${commentId}`)
      .set(auth(token))
      .send({ content: 'Updated comment content.' });
    const deleted = await request(app).delete(`/api/comments/${commentId}`).set(auth(token));

    expect(created.status).toBe(201);
    expect(listed.body.meta.total).toBe(1);
    expect(updated.body.data.content).toBe('Updated comment content.');
    expect(deleted.status).toBe(204);
  });

  test('requires authentication and validates comment content', async () => {
    const postId = store.posts[0].id;
    const unauthorized = await request(app)
      .post(`/api/posts/${postId}/comments`)
      .send({ content: 'Good post' });
    const { token } = await registerUser();
    const invalid = await request(app)
      .post(`/api/posts/${postId}/comments`)
      .set(auth(token))
      .send({ content: '' });

    expect(unauthorized.status).toBe(401);
    expect(invalid.status).toBe(422);
  });

  test('prevents one user from editing another user\'s comment', async () => {
    const first = await registerUser();
    const postId = store.posts[0].id;
    const created = await request(app)
      .post(`/api/posts/${postId}/comments`)
      .set(auth(first.token))
      .send({ content: 'Original author comment.' });
    const second = await registerUser({ email: 'second@example.com' });

    const response = await request(app)
      .put(`/api/comments/${created.body.data.id}`)
      .set(auth(second.token))
      .send({ content: 'Attempted overwrite.' });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });
});
