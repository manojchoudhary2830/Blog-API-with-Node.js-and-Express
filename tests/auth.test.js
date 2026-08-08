const store = require('../src/data/store');
const { request, app, registerUser, auth } = require('./helpers');

describe('Authentication API', () => {
  beforeEach(() => store.reset());

  test('registers a user, hashes the password and returns a JWT', async () => {
    const { response, token, user } = await registerUser();

    expect(response.status).toBe(201);
    expect(token).toEqual(expect.any(String));
    expect(user.email).toBe('test@example.com');
    expect(user.passwordHash).toBeUndefined();
    expect(store.users[0].passwordHash).not.toBe('SecurePass123');
  });

  test('rejects a weak password with field-level validation details', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'weak'
    });

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details.some((item) => item.field === 'password')).toBe(true);
  });

  test('prevents duplicate email registration', async () => {
    await registerUser();
    const { response } = await registerUser();

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_IN_USE');
  });

  test('logs in with valid credentials and rejects invalid credentials', async () => {
    await registerUser();

    const success = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'SecurePass123'
    });
    const failure = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'Incorrect123'
    });

    expect(success.status).toBe(200);
    expect(success.body.data.token).toEqual(expect.any(String));
    expect(failure.status).toBe(401);
    expect(failure.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  test('protects the current-user route', async () => {
    const { token, user } = await registerUser();
    const unauthorized = await request(app).get('/api/auth/me');
    const authorized = await request(app).get('/api/auth/me').set(auth(token));

    expect(unauthorized.status).toBe(401);
    expect(authorized.status).toBe(200);
    expect(authorized.body.data.user.id).toBe(user.id);
  });
});
