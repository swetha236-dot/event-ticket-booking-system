import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

describe('Events API', () => {
  describe('POST /api/events', () => {
    it('rejects unauthenticated requests with HTTP 401', async () => {
      const response = await request(app).post('/api/events').send({
        title: 'Tech Conference 2027',
        description: 'Annual developer conference',
        date: new Date(Date.now() + 86_400_000).toISOString(),
        location: 'Bengaluru',
        ticketPrice: 499,
        totalSeats: 100
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });
  });
});
