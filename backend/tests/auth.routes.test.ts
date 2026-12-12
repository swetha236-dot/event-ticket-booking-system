import { describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/user.model.js';

describe('authentication routes', () => {
  describe('POST /api/auth/register', () => {
    it('registers a user with normalized email and omits password fields', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: '  Alice Johnson  ',
        email: '  Alice.Johnson@Example.COM  ',
        password: 'StrongPassword123!'
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(typeof response.body.data?.token).toBe('string');
      expect(response.body.data.token.length).toBeGreaterThan(0);
      expect(response.body.data.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice.johnson@example.com'
      });
      expect(typeof response.body.data.user.id).toBe('string');
      expect(response.body.data.user).not.toHaveProperty('password');
      expect(response.body.data.user).not.toHaveProperty('passwordHash');
    });

    it('rejects duplicate email registration regardless of case or surrounding whitespace', async () => {
      const firstResponse = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'StrongPassword123!'
      });
      expect(firstResponse.status).toBe(201);

      const duplicateResponse = await request(app).post('/api/auth/register').send({
        name: 'Alice Clone',
        email: '  ALICE@Example.COM  ',
        password: 'AnotherPassword123!'
      });

      expect(duplicateResponse.status).toBe(409);
      expect(duplicateResponse.body.success).toBe(false);
      expect(duplicateResponse.body.message).toBe(
        'An account with this email already exists.'
      );
    });

    it('stores a bcrypt password hash in MongoDB and strips passwordHash from JSON output', async () => {
      const plainPassword = 'StrongPassword123!';

      const response = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: plainPassword
      });
      expect(response.status).toBe(201);

      const storedUser = await User.findOne({ email: 'alice@example.com' }).select(
        '+passwordHash'
      );

      expect(storedUser).not.toBeNull();
      expect(storedUser!.passwordHash).toBeDefined();
      expect(storedUser!.passwordHash).not.toBe(plainPassword);
      expect(storedUser!.passwordHash).toMatch(/^\$2[aby]\$/);
      expect(await bcrypt.compare(plainPassword, storedUser!.passwordHash)).toBe(true);

      const serialized = storedUser!.toJSON();
      expect(serialized).not.toHaveProperty('passwordHash');
      expect(serialized).not.toHaveProperty('password');
    });

    it('rejects an invalid email address', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'not-an-email',
        password: 'StrongPassword123!'
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Request validation failed.');
    });

    it('rejects registration when name is missing', async () => {
      const response = await request(app).post('/api/auth/register').send({
        email: 'alice@example.com',
        password: 'StrongPassword123!'
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('rejects registration when password is missing', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com'
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('rejects a password shorter than the minimum length', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'short'
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  it('requires a bearer token for the current-user route', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('A bearer token is required.');
  });
});
