const store = require('../src/data/store');
const { request, app, registerUser, auth } = require('./helpers');

const postPayload = {
  title: 'Test-driven Express APIs',
  content: 'A sufficiently detailed article explaining how integration tests protect API behavior.',
  excerpt: 'How integration tests protect API behavior.',
  tags: ['Testing', 'Express'],
  status: 'published'
};

describe('Post API', () => {
  beforeEach(() => store.reset());

  test('lists seeded posts with pagination, search and sorting metadata', async () => {
    const response = await request(app).get('/api/posts?search=express&sort=title&page=1&limit=5');

    expect(response.status).toBe(200);
    expect(response.body.data.length).toBeGreaterThan(0);
    expect(response.body.meta).toMatchObject({ page: 1, limit: 5 });
  });

  test('requires authentication and validates post creation', async () => {
    const unauthorized = await request(app).post('/api/posts').send(postPayload);
    const { token } = await registerUser();
    const invalid = await request(app)
      .post('/api/posts')
      .set(auth(token))
      .send({ title: 'No', content: 'short' });

    expect(unauthorized.status).toBe(401);
    expect(invalid.status).toBe(422);
  });

  test('creates, reads, updates and deletes an owned post', async () => {
    const { token } = await registerUser();
    const created = await request(app).post('/api/posts').set(auth(token)).send(postPayload);
    const postId = created.body.data.id;

    const detail = await request(app).get(`/api/posts/${postId}`);
    const updated = await request(app)
      .put(`/api/posts/${postId}`)
      .set(auth(token))
      .send({ title: 'Updated Express API Testing' });
    const deleted = await request(app).delete(`/api/posts/${postId}`).set(auth(token));
    const missing = await request(app).get(`/api/posts/${postId}`);

    expect(created.status).toBe(201);
    expect(created.body.data.tags).toEqual(['testing', 'express']);
    expect(detail.status).toBe(200);
    expect(updated.status).toBe(200);
    expect(updated.body.data.title).toBe('Updated Express API Testing');
    expect(deleted.status).toBe(204);
    expect(missing.status).toBe(404);
  });

  test('hides drafts from anonymous users but exposes them to their author', async () => {
    const { token } = await registerUser();
    const created = await request(app)
      .post('/api/posts')
      .set(auth(token))
      .send({ ...postPayload, status: 'draft' });
    const postId = created.body.data.id;

    const anonymous = await request(app).get(`/api/posts/${postId}`);
    const owner = await request(app).get(`/api/posts/${postId}`).set(auth(token));

    expect(anonymous.status).toBe(404);
    expect(owner.status).toBe(200);
  });

  test('prevents one user from changing another user\'s post', async () => {
    const first = await registerUser();
    const created = await request(app).post('/api/posts').set(auth(first.token)).send(postPayload);
    const second = await registerUser({ email: 'second@example.com' });

    const response = await request(app)
      .put(`/api/posts/${created.body.data.id}`)
      .set(auth(second.token))
      .send({ title: 'Unauthorized change attempt' });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  test('rejects invalid UUID parameters', async () => {
    const response = await request(app).get('/api/posts/not-a-uuid');

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
