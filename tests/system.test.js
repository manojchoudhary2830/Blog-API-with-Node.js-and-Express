const store = require('../src/data/store');
const { request, app } = require('./helpers');

describe('System endpoints and error contract', () => {
  beforeEach(() => store.reset());

  test('GET /api/health reports service health', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.timestamp).toBeDefined();
    expect(response.headers['x-request-id']).toBeDefined();
  });

  test('GET /api/docs.json returns the OpenAPI specification', async () => {
    const response = await request(app).get('/api/docs.json');

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
    expect(response.body.paths['/api/posts']).toBeDefined();
  });

  test('unknown routes return a consistent 404 response', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'ROUTE_NOT_FOUND' }
    });
    expect(response.body.requestId).toBeDefined();
  });

  test('malformed JSON returns a controlled 400 response', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });
});
