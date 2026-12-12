import { describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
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
