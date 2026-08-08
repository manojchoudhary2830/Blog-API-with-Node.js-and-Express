const request = require('supertest');
const app = require('../src/app');

const registerUser = async (overrides = {}) => {
  const payload = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'SecurePass123',
    ...overrides
  };
  const response = await request(app).post('/api/auth/register').send(payload);
  return { response, token: response.body.data?.token, user: response.body.data?.user };
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { request, app, registerUser, auth };
