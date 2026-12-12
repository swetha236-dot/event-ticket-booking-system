import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

const validEventPayload = {
  title: 'Tech Conference 2027',
  description: 'Annual developer conference',
  date: new Date(Date.now() + 86_400_000).toISOString(),
  location: 'Bengaluru',
  ticketPrice: 499,
  totalSeats: 100
};

describe('Events API', () => {
  describe('POST /api/events', () => {
    it('rejects unauthenticated requests with HTTP 401', async () => {
      const response = await request(app)
        .post('/api/events')
        .send(validEventPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });

    it('rejects authenticated non-admin users with HTTP 403', async () => {
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Regular User',
          email: 'user@example.com',
          password: 'StrongPassword123!'
        });

      const userToken = registerResponse.body.data.token as string;

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validEventPayload);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Administrator access is required.');
    });
  });
});
