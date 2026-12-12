import { describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import Booking from '../../src/models/booking.model.js';

describe('Booking Model', () => {
  it('creates a confirmed booking with timestamps and rejects invalid tickets or status', async () => {
    const userId = new mongoose.Types.ObjectId();
    const eventId = new mongoose.Types.ObjectId();

    const booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets: 2,
      ticketPrice: 499,
      totalPrice: 998
    });

    expect(booking.user.toString()).toBe(userId.toString());
    expect(booking.event.toString()).toBe(eventId.toString());
    expect(booking.tickets).toBe(2);
    expect(booking.ticketPrice).toBe(499);
    expect(booking.totalPrice).toBe(998);
    expect(booking.status).toBe('confirmed');
    expect(booking.createdAt).toBeInstanceOf(Date);
    expect(booking.updatedAt).toBeInstanceOf(Date);

    await expect(
      Booking.create({
        user: userId,
        event: eventId,
        tickets: 0,
        ticketPrice: 499,
        totalPrice: 0
      })
    ).rejects.toThrow();

    await expect(
      Booking.create({
        user: userId,
        event: eventId,
        tickets: 1,
        ticketPrice: 499,
        totalPrice: 499,
        status: 'pending'
      })
    ).rejects.toThrow();
  });
});

describe('Bookings API', () => {
  describe('POST /api/events/:id/book', () => {
    it('rejects unauthenticated requests with HTTP 401', async () => {
      const eventId = new mongoose.Types.ObjectId().toString();
      const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .send({ tickets: 2 });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });
  });
});
