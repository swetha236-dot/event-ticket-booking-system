import { describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/user.model.js';
import { registerUser, type RegisterInput } from '../src/services/auth.service.js';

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

    it('assigns the default "user" role on public registration', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'StrongPassword123!'
      });

      expect(response.status).toBe(201);
      expect(response.body.data.user.role).toBe('user');

      const storedUser = await User.findOne({ email: 'alice@example.com' });
      expect(storedUser?.role).toBe('user');
    });

    it('prevents assigning an admin role through public registration', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Privilege Escalator',
        email: 'escalator@example.com',
        password: 'StrongPassword123!',
        role: 'admin'
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);

      const storedUser = await User.findOne({ email: 'escalator@example.com' });
      expect(storedUser).toBeNull();
    });

    it('forces the "user" role at the service layer even if an elevated role is injected', async () => {
      const injectedInput = {
        name: 'Service Caller',
        email: 'service.caller@example.com',
        password: 'StrongPassword123!',
        role: 'admin'
      } as RegisterInput;

      const result = await registerUser(injectedInput);
      expect(result.user.role).toBe('user');

      const storedUser = await User.findOne({ email: 'service.caller@example.com' });
      expect(storedUser?.role).toBe('user');
    });

    it('supports "user" and "admin" roles in the User model and rejects unknown roles', async () => {
      const adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        passwordHash: 'hashed-password-placeholder',
        role: 'admin'
      });
      expect(adminUser.role).toBe('admin');

      await expect(
        User.create({
          name: 'Invalid Role User',
          email: 'invalid.role@example.com',
          passwordHash: 'hashed-password-placeholder',
          role: 'superadmin'
        })
      ).rejects.toThrow();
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

  describe('POST /api/auth/login', () => {
    it('logs in an existing user and returns a valid JWT without exposing passwordHash', async () => {
      const registerResponse = await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'StrongPassword123!'
      });
      expect(registerResponse.status).toBe(201);

      const loginResponse = await request(app).post('/api/auth/login').send({
        email: '  BOB@Example.COM  ',
        password: 'StrongPassword123!'
      });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
      expect(loginResponse.body.data.user).toEqual({
        id: registerResponse.body.data.user.id,
        name: 'Bob Smith',
        email: 'bob@example.com',
        role: 'user'
      });
      expect(loginResponse.body.data.user).not.toHaveProperty('password');
      expect(loginResponse.body.data.user).not.toHaveProperty('passwordHash');

      const token = loginResponse.body.data.token as string;
      expect(typeof token).toBe('string');

      const decoded = jwt.verify(token, process.env.JWT_SECRET!, {
        algorithms: ['HS256']
      }) as jwt.JwtPayload;

      expect(decoded.sub).toBe(registerResponse.body.data.user.id);
      expect(decoded.role).toBe('user');
      expect(typeof decoded.exp).toBe('number');
    });

    it('uses configurable JWT_EXPIRES_IN when generating login tokens', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'StrongPassword123!'
      });

      const previousExpiresIn = process.env.JWT_EXPIRES_IN;
      process.env.JWT_EXPIRES_IN = '2h';

      try {
        const loginResponse = await request(app).post('/api/auth/login').send({
          email: 'bob@example.com',
          password: 'StrongPassword123!'
        });

        expect(loginResponse.status).toBe(200);

        const decoded = jwt.verify(
          loginResponse.body.data.token as string,
          process.env.JWT_SECRET!,
          { algorithms: ['HS256'] }
        ) as jwt.JwtPayload;

        expect(decoded.exp! - decoded.iat!).toBe(7200);
      } finally {
        if (previousExpiresIn === undefined) {
          delete process.env.JWT_EXPIRES_IN;
        } else {
          process.env.JWT_EXPIRES_IN = previousExpiresIn;
        }
      }
    });

    it('rejects login with an incorrect password', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'StrongPassword123!'
      });

      const response = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword123!'
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid email or password.');
    });

    it('rejects login for a non-existent email', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'StrongPassword123!'
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid email or password.');
    });

    it('rejects login when email or password is missing', async () => {
      const missingEmailResponse = await request(app).post('/api/auth/login').send({
        password: 'StrongPassword123!'
      });
      expect(missingEmailResponse.status).toBe(400);
      expect(missingEmailResponse.body.success).toBe(false);

      const missingPasswordResponse = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com'
      });
      expect(missingPasswordResponse.status).toBe(400);
      expect(missingPasswordResponse.body.success).toBe(false);

      const emptyPasswordResponse = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: ''
      });
      expect(emptyPasswordResponse.status).toBe(400);
      expect(emptyPasswordResponse.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('rejects a request without a bearer token', async () => {
      const response = await request(app).get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });

    it('rejects a request with a non-Bearer authorization header', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Basic dXNlcjpwYXNz');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });

    it('rejects an invalid JWT token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('The bearer token is invalid or expired.');
    });

    it('rejects an expired JWT token', async () => {
      const registerResponse = await request(app).post('/api/auth/register').send({
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        password: 'StrongPassword123!'
      });

      const expiredToken = jwt.sign(
        { sub: registerResponse.body.data.user.id, role: 'user' },
        process.env.JWT_SECRET!,
        { algorithm: 'HS256', expiresIn: -10 }
      );

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('The bearer token is invalid or expired.');
    });

    it('rejects a token with an empty subject claim', async () => {
      const emptySubToken = jwt.sign({ sub: '   ' }, process.env.JWT_SECRET!, {
        algorithm: 'HS256',
        expiresIn: '1h'
      });

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${emptySubToken}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('The bearer token is invalid.');
    });

    it('returns the current authenticated user for a valid token', async () => {
      const registerResponse = await request(app).post('/api/auth/register').send({
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        password: 'StrongPassword123!'
      });

      const token = registerResponse.body.data.token as string;
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toEqual({
        id: registerResponse.body.data.user.id,
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        role: 'user'
      });
      expect(response.body.data.user).not.toHaveProperty('passwordHash');
    });

    it('returns 404 when a valid token refers to a deleted user', async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const token = jwt.sign(
        { sub: nonExistentId, role: 'user' },
        process.env.JWT_SECRET!,
        { algorithm: 'HS256', expiresIn: '1h' }
      );

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('User not found.');
    });

    it('handles a valid token whose subject is not a valid ObjectId without throwing 500', async () => {
      const token = jwt.sign(
        { sub: 'non-existent-subject', role: 'user' },
        process.env.JWT_SECRET!,
        { algorithm: 'HS256', expiresIn: '1h' }
      );

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('User not found.');
    });
  });
});
