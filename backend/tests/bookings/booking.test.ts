import { describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import Booking from '../../src/models/booking.model.js';
import Event from '../../src/models/event.model.js';
import User, { type UserRole } from '../../src/models/user.model.js';

const createUserAndGetToken = async (
  email: string,
  role: UserRole = 'user'
) => {
  const passwordHash = await bcrypt.hash('StrongPassword123!', 10);
  const user = await User.create({
    name: role === 'admin' ? 'Admin User' : 'Regular User',
    email,
    passwordHash,
    role
  });

  const loginResponse = await request(app).post('/api/auth/login').send({
    email,
    password: 'StrongPassword123!'
  });

  return {
    user,
    token: loginResponse.body.data.token as string
  };
};

const createUpcomingEvent = async (
  createdBy: mongoose.Types.ObjectId,
  overrides: Record<string, unknown> = {}
) =>
  Event.create({
    title: 'Music Fest 2027',
    description: 'Live outdoor music festival',
    date: new Date(Date.now() + 86_400_000),
    location: 'Bengaluru',
    ticketPrice: 499,
    totalSeats: 100,
    availableSeats: 100,
    status: 'upcoming',
    createdBy,
    ...overrides
  });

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

    it('creates a confirmed booking, calculates totalPrice, and decrements availableSeats', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'book-admin@example.com',
        'admin'
      );
      const { user: regularUser, token: userToken } =
        await createUserAndGetToken('book-user@example.com', 'user');

      const event = await createUpcomingEvent(adminUser._id, {
        ticketPrice: 499,
        totalSeats: 100,
        availableSeats: 100
      });

      const response = await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.availableSeats).toBe(98);
      expect(response.body.data.booking).toMatchObject({
        user: regularUser._id.toString(),
        event: event._id.toString(),
        tickets: 2,
        ticketPrice: 499,
        totalPrice: 998,
        status: 'confirmed'
      });
      expect(typeof response.body.data.booking.id).toBe('string');
      expect(typeof response.body.data.booking.createdAt).toBe('string');
      expect(typeof response.body.data.booking.updatedAt).toBe('string');

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent?.availableSeats).toBe(98);

      const storedBooking = await Booking.findById(
        response.body.data.booking.id
      );
      expect(storedBooking).not.toBeNull();
      expect(storedBooking!.totalPrice).toBe(998);
      expect(storedBooking!.status).toBe('confirmed');
    });

    it('rejects invalid event ID, invalid ticket quantities, and protected fields with HTTP 400', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'book-val-admin@example.com',
        'admin'
      );
      const { token: userToken } = await createUserAndGetToken(
        'book-val-user@example.com',
        'user'
      );

      const event = await createUpcomingEvent(adminUser._id);

      const invalidIdResponse = await request(app)
        .post('/api/events/not-a-valid-id/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(invalidIdResponse.status).toBe(400);
      expect(invalidIdResponse.body.success).toBe(false);
      expect(invalidIdResponse.body.message).toBe('Request validation failed.');

      const invalidPayloads = [
        {},
        { tickets: 0 },
        { tickets: -2 },
        { tickets: 1.5 },
        { tickets: 'two' },
        { tickets: 1, user: adminUser._id.toString() },
        { tickets: 1, ticketPrice: 0 },
        { tickets: 1, totalPrice: 0 },
        { tickets: 1, status: 'cancelled' }
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post(`/api/events/${event._id.toString()}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }

      const unchangedEvent = await Event.findById(event._id);
      expect(unchangedEvent?.availableSeats).toBe(100);
      expect(await Booking.countDocuments()).toBe(0);
    });

    it('returns HTTP 404 when booking a nonexistent event', async () => {
      const { token: userToken } = await createUserAndGetToken(
        'book-404-user@example.com',
        'user'
      );
      const nonexistentId = new mongoose.Types.ObjectId().toString();

      const response = await request(app)
        .post(`/api/events/${nonexistentId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Event not found.');
    });

    it('rejects cancelled events, past events, and insufficient seats with HTTP 409', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'book-409-admin@example.com',
        'admin'
      );
      const { token: userToken } = await createUserAndGetToken(
        'book-409-user@example.com',
        'user'
      );

      const cancelledEvent = await createUpcomingEvent(adminUser._id, {
        status: 'cancelled'
      });
      const pastEvent = await createUpcomingEvent(adminUser._id, {
        date: new Date(Date.now() - 86_400_000)
      });
      const lowSeatEvent = await createUpcomingEvent(adminUser._id, {
        totalSeats: 10,
        availableSeats: 2
      });

      const cancelledResponse = await request(app)
        .post(`/api/events/${cancelledEvent._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(cancelledResponse.status).toBe(409);
      expect(cancelledResponse.body.message).toBe(
        'Cancelled events cannot be booked.'
      );

      const pastResponse = await request(app)
        .post(`/api/events/${pastEvent._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(pastResponse.status).toBe(409);
      expect(pastResponse.body.message).toBe('Past events cannot be booked.');

      const overbookResponse = await request(app)
        .post(`/api/events/${lowSeatEvent._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(overbookResponse.status).toBe(409);
      expect(overbookResponse.body.message).toBe('Not enough seats available.');

      const unchangedLowSeatEvent = await Event.findById(lowSeatEvent._id);
      expect(unchangedLowSeatEvent?.availableSeats).toBe(2);
      expect(await Booking.countDocuments()).toBe(0);
    });

    it('prevents overbooking when concurrent requests compete for limited seats', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'book-race-admin@example.com',
        'admin'
      );
      const { token: userOneToken } = await createUserAndGetToken(
        'book-race-user1@example.com',
        'user'
      );
      const { token: userTwoToken } = await createUserAndGetToken(
        'book-race-user2@example.com',
        'user'
      );

      const event = await createUpcomingEvent(adminUser._id, {
        totalSeats: 3,
        availableSeats: 3
      });

      const [resOne, resTwo] = await Promise.all([
        request(app)
          .post(`/api/events/${event._id.toString()}/book`)
          .set('Authorization', `Bearer ${userOneToken}`)
          .send({ tickets: 2 }),
        request(app)
          .post(`/api/events/${event._id.toString()}/book`)
          .set('Authorization', `Bearer ${userTwoToken}`)
          .send({ tickets: 2 })
      ]);

      const statuses = [resOne.status, resTwo.status].sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409]);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent?.availableSeats).toBe(1);
      expect(await Booking.countDocuments({ event: event._id })).toBe(1);
    });

    it('restores decremented seats if booking persistence fails', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'book-fail-admin@example.com',
        'admin'
      );
      const { token: userToken } = await createUserAndGetToken(
        'book-fail-user@example.com',
        'user'
      );

      const event = await createUpcomingEvent(adminUser._id, {
        totalSeats: 10,
        availableSeats: 10
      });

      vi.spyOn(Booking, 'create').mockRejectedValueOnce(
        new Error('Database write failed')
      );

      const response = await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Internal server error.');

      const recoveredEvent = await Event.findById(event._id);
      expect(recoveredEvent?.availableSeats).toBe(10);
      expect(await Booking.countDocuments()).toBe(0);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('rejects unauthenticated requests with HTTP 401 and non-admin users with HTTP 403', async () => {
      const eventId = new mongoose.Types.ObjectId().toString();

      const unauthResponse = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .send({ seats: 50 });

      expect(unauthResponse.status).toBe(401);
      expect(unauthResponse.body.success).toBe(false);
      expect(unauthResponse.body.message).toBe('A bearer token is required.');

      const { token: userToken } = await createUserAndGetToken(
        'add-seats-user@example.com',
        'user'
      );

      const nonAdminResponse = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });

      expect(nonAdminResponse.status).toBe(403);
      expect(nonAdminResponse.body.success).toBe(false);
      expect(nonAdminResponse.body.message).toBe(
        'Administrator access is required.'
      );
    });

    it('increases totalSeats and availableSeats while preserving booked seats', async () => {
      const { user: adminUser, token: adminToken } =
        await createUserAndGetToken('add-seats-admin@example.com', 'admin');

      const event = await createUpcomingEvent(adminUser._id, {
        totalSeats: 100,
        availableSeats: 80
      });

      const response = await request(app)
        .post(`/api/events/${event._id.toString()}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toMatchObject({
        id: event._id.toString(),
        totalSeats: 150,
        availableSeats: 130,
        status: 'upcoming'
      });

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent?.totalSeats).toBe(150);
      expect(updatedEvent?.availableSeats).toBe(130);
      expect(
        updatedEvent!.totalSeats - updatedEvent!.availableSeats
      ).toBe(20);
    });

    it('rejects invalid event ID and invalid seat quantities with HTTP 400', async () => {
      const { user: adminUser, token: adminToken } =
        await createUserAndGetToken('add-seats-val-admin@example.com', 'admin');
      const event = await createUpcomingEvent(adminUser._id);

      const invalidIdResponse = await request(app)
        .post('/api/events/not-a-valid-id/add-seats')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });

      expect(invalidIdResponse.status).toBe(400);
      expect(invalidIdResponse.body.success).toBe(false);
      expect(invalidIdResponse.body.message).toBe('Request validation failed.');

      const invalidPayloads = [
        {},
        { seats: 0 },
        { seats: -5 },
        { seats: 2.5 },
        { seats: 'ten' },
        { seats: 10, extra: true }
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post(`/api/events/${event._id.toString()}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }
    });

    it('returns HTTP 404 for nonexistent event and HTTP 409 for cancelled event', async () => {
      const { user: adminUser, token: adminToken } =
        await createUserAndGetToken(
          'add-seats-policy-admin@example.com',
          'admin'
        );

      const nonexistentId = new mongoose.Types.ObjectId().toString();
      const notFoundResponse = await request(app)
        .post(`/api/events/${nonexistentId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });

      expect(notFoundResponse.status).toBe(404);
      expect(notFoundResponse.body.success).toBe(false);
      expect(notFoundResponse.body.message).toBe('Event not found.');

      const cancelledEvent = await createUpcomingEvent(adminUser._id, {
        status: 'cancelled'
      });

      const cancelledResponse = await request(app)
        .post(`/api/events/${cancelledEvent._id.toString()}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });

      expect(cancelledResponse.status).toBe(409);
      expect(cancelledResponse.body.success).toBe(false);
      expect(cancelledResponse.body.message).toBe(
        'Cannot add seats to a cancelled event.'
      );
    });
  });

  describe('GET /api/bookings/me', () => {
    it('rejects unauthenticated requests with HTTP 401', async () => {
      const response = await request(app).get('/api/bookings/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });

    it('returns an empty list and default pagination metadata when user has no bookings', async () => {
      const { token: userToken } = await createUserAndGetToken(
        'my-bookings-empty@example.com',
        'user'
      );

      const response = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        data: {
          bookings: [],
          pagination: {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0
          }
        }
      });
    });

    it('returns only the authenticated user bookings with populated event details and safe deleted-event handling', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'my-bookings-admin@example.com',
        'admin'
      );
      const { token: userOneToken } = await createUserAndGetToken(
        'my-bookings-user1@example.com',
        'user'
      );
      const { token: userTwoToken } = await createUserAndGetToken(
        'my-bookings-user2@example.com',
        'user'
      );

      const eventA = await createUpcomingEvent(adminUser._id, {
        title: 'Event Alpha',
        ticketPrice: 300
      });
      const eventB = await createUpcomingEvent(adminUser._id, {
        title: 'Event Beta',
        ticketPrice: 500
      });

      await request(app)
        .post(`/api/events/${eventA._id.toString()}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${eventB._id.toString()}/book`)
        .set('Authorization', `Bearer ${userOneToken}`)
        .send({ tickets: 1 });

      await request(app)
        .post(`/api/events/${eventA._id.toString()}/book`)
        .set('Authorization', `Bearer ${userTwoToken}`)
        .send({ tickets: 1 });

      // Simulate an event deleted directly from DB after booking.
      await Event.findByIdAndDelete(eventB._id);

      const response = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userOneToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.bookings).toHaveLength(2);
      expect(response.body.data.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1
      });

      const bookingForEventA = response.body.data.bookings.find(
        (b: { eventId: string }) => b.eventId === eventA._id.toString()
      );
      expect(bookingForEventA).toMatchObject({
        eventId: eventA._id.toString(),
        tickets: 2,
        ticketPrice: 300,
        totalPrice: 600,
        status: 'confirmed',
        event: {
          id: eventA._id.toString(),
          title: 'Event Alpha',
          date: eventA.date.toISOString(),
          location: eventA.location,
          status: 'upcoming'
        }
      });

      const bookingForDeletedEvent = response.body.data.bookings.find(
        (b: { eventId: string }) => b.eventId === eventB._id.toString()
      );
      expect(bookingForDeletedEvent).toMatchObject({
        eventId: eventB._id.toString(),
        event: null,
        tickets: 1,
        ticketPrice: 500,
        totalPrice: 500,
        status: 'confirmed'
      });
    });

    it('supports pagination and rejects invalid page or limit query parameters with HTTP 400', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'my-bookings-page-admin@example.com',
        'admin'
      );
      const { token: userToken } = await createUserAndGetToken(
        'my-bookings-page-user@example.com',
        'user'
      );

      const event = await createUpcomingEvent(adminUser._id);

      await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      const pageTwoResponse = await request(app)
        .get('/api/bookings/me?page=2&limit=1')
        .set('Authorization', `Bearer ${userToken}`);

      expect(pageTwoResponse.status).toBe(200);
      expect(pageTwoResponse.body.data.bookings).toHaveLength(1);
      expect(pageTwoResponse.body.data.pagination).toEqual({
        page: 2,
        limit: 1,
        total: 2,
        totalPages: 2
      });

      for (const url of [
        '/api/bookings/me?page=0',
        '/api/bookings/me?limit=101'
      ]) {
        const invalidResponse = await request(app)
          .get(url)
          .set('Authorization', `Bearer ${userToken}`);

        expect(invalidResponse.status).toBe(400);
        expect(invalidResponse.body.success).toBe(false);
        expect(invalidResponse.body.message).toBe('Request validation failed.');
      }
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('rejects unauthenticated requests with HTTP 401', async () => {
      const bookingId = new mongoose.Types.ObjectId().toString();
      const response = await request(app).post(
        `/api/bookings/${bookingId}/cancel`
      );

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });

    it('allows the booking owner to cancel a confirmed booking for a future event and restores seats', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'cancel-book-admin@example.com',
        'admin'
      );
      const { token: userToken } = await createUserAndGetToken(
        'cancel-book-user@example.com',
        'user'
      );

      const event = await createUpcomingEvent(adminUser._id, {
        totalSeats: 100,
        availableSeats: 100
      });

      const bookResponse = await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      const bookingId = bookResponse.body.data.booking.id as string;

      const cancelResponse = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelResponse.status).toBe(200);
      expect(cancelResponse.body.success).toBe(true);
      expect(cancelResponse.body.data.availableSeats).toBe(100);
      expect(cancelResponse.body.data.booking).toMatchObject({
        id: bookingId,
        status: 'cancelled',
        tickets: 3
      });

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent?.availableSeats).toBe(100);
      expect(updatedEvent?.totalSeats).toBe(100);
      expect(updatedEvent?.status).toBe('upcoming');

      const updatedBooking = await Booking.findById(bookingId);
      expect(updatedBooking?.status).toBe('cancelled');
    });

    it('keeps the booking confirmed when seat restoration fails', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'cancel-rollback-admin@example.com',
        'admin'
      );
      const { user, token } = await createUserAndGetToken(
        'cancel-rollback-user@example.com'
      );
      const event = await createUpcomingEvent(adminUser._id, {
        totalSeats: 20,
        availableSeats: 16
      });
      const booking = await Booking.create({
        user: user._id,
        event: event._id,
        tickets: 4,
        ticketPrice: 499,
        totalPrice: 1996,
        status: 'confirmed'
      });
      vi.spyOn(Event, 'findOneAndUpdate').mockRejectedValueOnce(
        new Error('Inventory write failed')
      );

      const response = await request(app)
        .post(`/api/bookings/${booking._id.toString()}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(500);
      expect(response.body.message).toBe('Internal server error.');
      expect((await Booking.findById(booking._id))?.status).toBe('confirmed');
      expect((await Event.findById(event._id))?.availableSeats).toBe(16);
    });

    it('rejects invalid booking ID with HTTP 400, nonexistent booking with HTTP 404, and non-owner with HTTP 403', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'cancel-auth-admin@example.com',
        'admin'
      );
      const { token: ownerToken } = await createUserAndGetToken(
        'cancel-owner@example.com',
        'user'
      );
      const { token: otherToken } = await createUserAndGetToken(
        'cancel-other@example.com',
        'user'
      );

      const invalidIdResponse = await request(app)
        .post('/api/bookings/not-a-valid-id/cancel')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(invalidIdResponse.status).toBe(400);
      expect(invalidIdResponse.body.success).toBe(false);
      expect(invalidIdResponse.body.message).toBe('Request validation failed.');

      const nonexistentId = new mongoose.Types.ObjectId().toString();
      const notFoundResponse = await request(app)
        .post(`/api/bookings/${nonexistentId}/cancel`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(notFoundResponse.status).toBe(404);
      expect(notFoundResponse.body.success).toBe(false);
      expect(notFoundResponse.body.message).toBe('Booking not found.');

      const event = await createUpcomingEvent(adminUser._id);
      const bookResponse = await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ tickets: 2 });
      const bookingId = bookResponse.body.data.booking.id as string;

      const forbiddenResponse = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(forbiddenResponse.status).toBe(403);
      expect(forbiddenResponse.body.success).toBe(false);
      expect(forbiddenResponse.body.message).toBe(
        'You do not have permission to cancel this booking.'
      );
    });

    it('allows cancelling a booking for an admin-cancelled future event without changing event status to upcoming', async () => {
      const { user: adminUser, token: adminToken } =
        await createUserAndGetToken('cancel-ev-admin@example.com', 'admin');
      const { token: userToken } = await createUserAndGetToken(
        'cancel-ev-user@example.com',
        'user'
      );

      const event = await createUpcomingEvent(adminUser._id, {
        totalSeats: 50,
        availableSeats: 50
      });

      const bookResponse = await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 5 });
      const bookingId = bookResponse.body.data.booking.id as string;

      // Admin cancels the event before the user cancels their booking.
      const deleteEventRes = await request(app)
        .delete(`/api/events/${event._id.toString()}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleteEventRes.status).toBe(200);

      const cancelResponse = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelResponse.status).toBe(200);
      expect(cancelResponse.body.data.booking.status).toBe('cancelled');
      expect(cancelResponse.body.data.availableSeats).toBe(50);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent?.availableSeats).toBe(50);
      expect(updatedEvent?.status).toBe('cancelled');
    });

    it('rejects cancelling a booking after the event has started with HTTP 409', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'cancel-past-admin@example.com',
        'admin'
      );
      const { user: regularUser, token: userToken } =
        await createUserAndGetToken('cancel-past-user@example.com', 'user');

      const startedEvent = await createUpcomingEvent(adminUser._id, {
        date: new Date(Date.now() - 60_000),
        totalSeats: 50,
        availableSeats: 48
      });

      const booking = await Booking.create({
        user: regularUser._id,
        event: startedEvent._id,
        tickets: 2,
        ticketPrice: 499,
        totalPrice: 998,
        status: 'confirmed'
      });

      const response = await request(app)
        .post(`/api/bookings/${booking._id.toString()}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe(
        'Cannot cancel a booking after the event has started.'
      );

      const unchangedBooking = await Booking.findById(booking._id);
      expect(unchangedBooking?.status).toBe('confirmed');
      const unchangedEvent = await Event.findById(startedEvent._id);
      expect(unchangedEvent?.availableSeats).toBe(48);
    });

    it('rejects duplicate cancellation with HTTP 409 and restores seats only once under concurrent requests', async () => {
      const { user: adminUser } = await createUserAndGetToken(
        'cancel-dup-admin@example.com',
        'admin'
      );
      const { token: userToken } = await createUserAndGetToken(
        'cancel-dup-user@example.com',
        'user'
      );

      const event = await createUpcomingEvent(adminUser._id, {
        totalSeats: 20,
        availableSeats: 20
      });

      const bookResponse = await request(app)
        .post(`/api/events/${event._id.toString()}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookResponse.body.data.booking.id as string;

      const [resOne, resTwo] = await Promise.all([
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${userToken}`),
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${userToken}`)
      ]);

      const statuses = [resOne.status, resTwo.status].sort((a, b) => a - b);
      expect(statuses).toEqual([200, 409]);

      const conflictRes = resOne.status === 409 ? resOne : resTwo;
      expect(conflictRes.body.message).toBe('Booking is already cancelled.');

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent?.availableSeats).toBe(20);
    });
  });
});
