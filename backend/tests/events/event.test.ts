import { describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app.js';
import Booking from '../../src/models/booking.model.js';
import User from '../../src/models/user.model.js';
import Event from '../../src/models/event.model.js';

const validEventPayload = {
  title: 'Tech Conference 2027',
  description: 'Annual developer conference',
  date: new Date(Date.now() + 86_400_000).toISOString(),
  location: 'Bengaluru',
  ticketPrice: 499,
  totalSeats: 100
};

const createAdminAndGetToken = async (email = 'admin@example.com') => {
  const passwordHash = await bcrypt.hash('AdminPassword123!', 10);
  const adminUser = await User.create({
    name: 'Admin User',
    email,
    passwordHash,
    role: 'admin'
  });

  const loginResponse = await request(app).post('/api/auth/login').send({
    email,
    password: 'AdminPassword123!'
  });

  return {
    adminUser,
    adminToken: loginResponse.body.data.token as string
  };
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

    it('creates an event in MongoDB when requested by an authenticated admin', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken();

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEventPayload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toMatchObject({
        title: validEventPayload.title,
        description: validEventPayload.description,
        date: validEventPayload.date,
        location: validEventPayload.location,
        ticketPrice: validEventPayload.ticketPrice,
        totalSeats: validEventPayload.totalSeats,
        createdBy: adminUser._id.toString()
      });
      expect(typeof response.body.data.event.id).toBe('string');

      const storedEvent = await Event.findById(response.body.data.event.id);
      expect(storedEvent).not.toBeNull();
      expect(storedEvent!.title).toBe(validEventPayload.title);
      expect(storedEvent!.totalSeats).toBe(validEventPayload.totalSeats);
      expect(storedEvent!.createdBy.toString()).toBe(adminUser._id.toString());
    });

    it('initializes availableSeats from totalSeats, defaults status to upcoming, and includes timestamps', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-defaults@example.com'
      );

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEventPayload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event.availableSeats).toBe(validEventPayload.totalSeats);
      expect(response.body.data.event.status).toBe('upcoming');
      expect(typeof response.body.data.event.createdAt).toBe('string');
      expect(typeof response.body.data.event.updatedAt).toBe('string');

      const storedEvent = await Event.findById(response.body.data.event.id);
      expect(storedEvent).not.toBeNull();
      expect(storedEvent!.availableSeats).toBe(validEventPayload.totalSeats);
      expect(storedEvent!.status).toBe('upcoming');
      expect(storedEvent!.createdAt).toBeInstanceOf(Date);
      expect(storedEvent!.updatedAt).toBeInstanceOf(Date);
    });

    it('rejects event creation with HTTP 400 when title is missing or empty', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-title-validation@example.com'
      );

      const { title: _omittedTitle, ...missingTitlePayload } = validEventPayload;
      const missingResponse = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(missingTitlePayload);

      expect(missingResponse.status).toBe(400);
      expect(missingResponse.body.success).toBe(false);
      expect(missingResponse.body.message).toBe('Request validation failed.');

      const emptyResponse = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validEventPayload, title: '   ' });

      expect(emptyResponse.status).toBe(400);
      expect(emptyResponse.body.success).toBe(false);
      expect(emptyResponse.body.message).toBe('Request validation failed.');
    });

    it('rejects event creation with HTTP 400 when description or location is missing or empty', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-text-validation@example.com'
      );

      const { description: _omittedDesc, ...missingDescriptionPayload } =
        validEventPayload;
      const { location: _omittedLoc, ...missingLocationPayload } =
        validEventPayload;

      const invalidPayloads = [
        missingDescriptionPayload,
        { ...validEventPayload, description: '   ' },
        missingLocationPayload,
        { ...validEventPayload, location: '   ' }
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }
    });

    it('rejects event creation with HTTP 400 when date is missing, invalid, or in the past', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-date-validation@example.com'
      );

      const { date: _omittedDate, ...missingDatePayload } = validEventPayload;
      const pastDate = new Date(Date.now() - 86_400_000).toISOString();

      const invalidPayloads = [
        missingDatePayload,
        { ...validEventPayload, date: 'not-a-valid-date' },
        { ...validEventPayload, date: pastDate }
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }
    });

    it('rejects event creation with HTTP 400 when ticketPrice is negative or invalid', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-price-validation@example.com'
      );

      const { ticketPrice: _omittedPrice, ...missingPricePayload } =
        validEventPayload;

      const invalidPayloads = [
        { ...validEventPayload, ticketPrice: -1 },
        { ...validEventPayload, ticketPrice: 'free' },
        missingPricePayload
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }
    });

    it('rejects event creation with HTTP 400 when totalSeats is zero, negative, decimal, or missing', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-seats-validation@example.com'
      );

      const { totalSeats: _omittedSeats, ...missingSeatsPayload } =
        validEventPayload;

      const invalidPayloads = [
        { ...validEventPayload, totalSeats: 0 },
        { ...validEventPayload, totalSeats: -5 },
        { ...validEventPayload, totalSeats: 10.5 },
        missingSeatsPayload
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }
    });

    it('rejects event creation with HTTP 400 when protected or unexpected fields are provided', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-strict-validation@example.com'
      );

      const invalidPayloads = [
        { ...validEventPayload, availableSeats: 1 },
        { ...validEventPayload, status: 'cancelled' },
        { ...validEventPayload, createdAt: new Date().toISOString() },
        { ...validEventPayload, updatedAt: new Date().toISOString() },
        { ...validEventPayload, unexpectedField: 'extra' }
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }

      expect(await Event.countDocuments()).toBe(0);
    });

    it('rejects event creation with HTTP 401 when the token subject is not a valid ObjectId', async () => {
      const token = jwt.sign(
        { sub: 'not-a-valid-object-id', role: 'admin' },
        process.env.JWT_SECRET!,
        { algorithm: 'HS256', expiresIn: '1h' }
      );

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(validEventPayload);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('The bearer token is invalid.');
      expect(await Event.countDocuments()).toBe(0);
    });
  });

  describe('GET /api/events', () => {
    it('returns an empty list and default pagination metadata when no upcoming events exist', async () => {
      const response = await request(app).get('/api/events');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        data: {
          events: [],
          pagination: {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0
          }
        }
      });
    });

    it('returns only upcoming non-cancelled events sorted by ascending date', async () => {
      const { adminUser } = await createAdminAndGetToken(
        'admin-listing@example.com'
      );

      const now = Date.now();
      await Event.create([
        {
          title: 'Later Upcoming Event',
          description: 'Occurs in 3 days',
          date: new Date(now + 3 * 86_400_000),
          location: 'Chennai',
          ticketPrice: 300,
          totalSeats: 50,
          availableSeats: 50,
          status: 'upcoming',
          createdBy: adminUser._id
        },
        {
          title: 'Sooner Upcoming Event',
          description: 'Occurs tomorrow',
          date: new Date(now + 86_400_000),
          location: 'Bengaluru',
          ticketPrice: 200,
          totalSeats: 50,
          availableSeats: 50,
          status: 'upcoming',
          createdBy: adminUser._id
        },
        {
          title: 'Past Event',
          description: 'Occurred yesterday',
          date: new Date(now - 86_400_000),
          location: 'Mumbai',
          ticketPrice: 100,
          totalSeats: 50,
          availableSeats: 50,
          status: 'upcoming',
          createdBy: adminUser._id
        },
        {
          title: 'Cancelled Future Event',
          description: 'Cancelled upcoming event',
          date: new Date(now + 2 * 86_400_000),
          location: 'Delhi',
          ticketPrice: 150,
          totalSeats: 50,
          availableSeats: 50,
          status: 'cancelled',
          createdBy: adminUser._id
        }
      ]);

      const response = await request(app).get('/api/events');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(
        response.body.data.events.map((event: { title: string }) => event.title)
      ).toEqual(['Sooner Upcoming Event', 'Later Upcoming Event']);
      expect(response.body.data.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1
      });
    });

    it('supports page and limit query parameters for pagination', async () => {
      const { adminUser } = await createAdminAndGetToken(
        'admin-pagination@example.com'
      );

      const now = Date.now();
      await Event.create([
        {
          title: 'Event 1',
          description: 'First event',
          date: new Date(now + 86_400_000),
          location: 'Bengaluru',
          ticketPrice: 100,
          totalSeats: 20,
          availableSeats: 20,
          status: 'upcoming',
          createdBy: adminUser._id
        },
        {
          title: 'Event 2',
          description: 'Second event',
          date: new Date(now + 2 * 86_400_000),
          location: 'Chennai',
          ticketPrice: 200,
          totalSeats: 20,
          availableSeats: 20,
          status: 'upcoming',
          createdBy: adminUser._id
        },
        {
          title: 'Event 3',
          description: 'Third event',
          date: new Date(now + 3 * 86_400_000),
          location: 'Hyderabad',
          ticketPrice: 300,
          totalSeats: 20,
          availableSeats: 20,
          status: 'upcoming',
          createdBy: adminUser._id
        }
      ]);

      const response = await request(app).get('/api/events?page=2&limit=2');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(
        response.body.data.events.map((event: { title: string }) => event.title)
      ).toEqual(['Event 3']);
      expect(response.body.data.pagination).toEqual({
        page: 2,
        limit: 2,
        total: 3,
        totalPages: 2
      });
    });

    it('rejects invalid page or limit query parameters with HTTP 400', async () => {
      const invalidQueries = [
        '/api/events?page=0',
        '/api/events?page=-1',
        '/api/events?page=1.5',
        '/api/events?page=abc',
        '/api/events?limit=0',
        '/api/events?limit=-5',
        '/api/events?limit=2.5',
        '/api/events?limit=abc',
        '/api/events?limit=101'
      ];

      for (const url of invalidQueries) {
        const response = await request(app).get(url);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns HTTP 200 and the event details for a valid existing event ID', async () => {
      const { adminUser } = await createAdminAndGetToken(
        'admin-details@example.com'
      );

      const createdEvent = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        availableSeats: validEventPayload.totalSeats,
        status: 'upcoming',
        createdBy: adminUser._id
      });

      const response = await request(app).get(
        `/api/events/${createdEvent._id.toString()}`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toEqual({
        id: createdEvent._id.toString(),
        title: createdEvent.title,
        description: createdEvent.description,
        date: createdEvent.date.toISOString(),
        location: createdEvent.location,
        ticketPrice: createdEvent.ticketPrice,
        totalSeats: createdEvent.totalSeats,
        availableSeats: createdEvent.availableSeats,
        status: createdEvent.status,
        createdBy: adminUser._id.toString(),
        createdAt: createdEvent.createdAt.toISOString(),
        updatedAt: createdEvent.updatedAt.toISOString()
      });
    });

    it('returns HTTP 400 when the event ID is not a valid ObjectId', async () => {
      const response = await request(app).get('/api/events/not-a-valid-id');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Request validation failed.');
    });

    it('returns HTTP 404 when the event does not exist', async () => {
      const nonexistentId = new mongoose.Types.ObjectId().toString();
      const response = await request(app).get(`/api/events/${nonexistentId}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Event not found.');
    });
  });

  describe('PUT /api/events/:id', () => {
    it('rejects unauthenticated requests with HTTP 401', async () => {
      const eventId = new mongoose.Types.ObjectId().toString();
      const response = await request(app)
        .put(`/api/events/${eventId}`)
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
          email: 'put-user@example.com',
          password: 'StrongPassword123!'
        });

      const userToken = registerResponse.body.data.token as string;
      const eventId = new mongoose.Types.ObjectId().toString();

      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(validEventPayload);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Administrator access is required.');
    });

    it('updates an existing event in MongoDB when requested by an authenticated admin', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken(
        'admin-update@example.com'
      );

      const existingEvent = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        totalSeats: 100,
        availableSeats: 90,
        status: 'upcoming',
        createdBy: adminUser._id
      });

      const updatedPayload = {
        title: 'Tech Conference 2027 Updated',
        description: 'Updated annual developer conference',
        date: new Date(Date.now() + 2 * 86_400_000).toISOString(),
        location: 'Hyderabad',
        ticketPrice: 599,
        totalSeats: 120
      };

      const response = await request(app)
        .put(`/api/events/${existingEvent._id.toString()}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updatedPayload);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toMatchObject({
        id: existingEvent._id.toString(),
        title: updatedPayload.title,
        description: updatedPayload.description,
        date: updatedPayload.date,
        location: updatedPayload.location,
        ticketPrice: updatedPayload.ticketPrice,
        totalSeats: updatedPayload.totalSeats,
        availableSeats: 110,
        status: 'upcoming',
        createdBy: adminUser._id.toString()
      });

      const storedEvent = await Event.findById(existingEvent._id);
      expect(storedEvent).not.toBeNull();
      expect(storedEvent!.title).toBe(updatedPayload.title);
      expect(storedEvent!.availableSeats).toBe(110);
      expect(storedEvent!.updatedAt.getTime()).toBeGreaterThanOrEqual(
        existingEvent.updatedAt.getTime()
      );
    });

    it('returns HTTP 400 for invalid event ID and HTTP 404 for nonexistent event', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-put-errors@example.com'
      );

      const invalidIdResponse = await request(app)
        .put('/api/events/not-a-valid-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEventPayload);

      expect(invalidIdResponse.status).toBe(400);
      expect(invalidIdResponse.body.success).toBe(false);
      expect(invalidIdResponse.body.message).toBe('Request validation failed.');

      const nonexistentId = new mongoose.Types.ObjectId().toString();
      const notFoundResponse = await request(app)
        .put(`/api/events/${nonexistentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEventPayload);

      expect(notFoundResponse.status).toBe(404);
      expect(notFoundResponse.body.success).toBe(false);
      expect(notFoundResponse.body.message).toBe('Event not found.');
    });

    it('rejects invalid update fields and protected fields with HTTP 400', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken(
        'admin-put-validation@example.com'
      );

      const existingEvent = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        availableSeats: validEventPayload.totalSeats,
        status: 'upcoming',
        createdBy: adminUser._id
      });

      const pastDatePayload = {
        ...validEventPayload,
        date: new Date(Date.now() - 86_400_000).toISOString()
      };
      const protectedFieldPayload = {
        ...validEventPayload,
        availableSeats: 5
      };

      for (const payload of [pastDatePayload, protectedFieldPayload]) {
        const response = await request(app)
          .put(`/api/events/${existingEvent._id.toString()}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send(payload);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Request validation failed.');
      }
    });

    it('rejects reducing totalSeats below already-booked seats with HTTP 409', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken(
        'admin-put-conflict@example.com'
      );

      const existingEvent = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        totalSeats: 100,
        availableSeats: 90,
        status: 'upcoming',
        createdBy: adminUser._id
      });

      const response = await request(app)
        .put(`/api/events/${existingEvent._id.toString()}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validEventPayload, totalSeats: 5 });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe(
        'Total seats cannot be less than already booked seats.'
      );
    });

    it('retries capacity edits after a concurrent booking changes inventory', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken(
        'admin-update-race@example.com'
      );
      const user = await User.create({
        name: 'Booking User',
        email: 'update-race-user@example.com',
        passwordHash: await bcrypt.hash('StrongPassword123!', 10),
        role: 'user'
      });
      const existingEvent = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        totalSeats: 10,
        availableSeats: 10,
        status: 'upcoming',
        createdBy: adminUser._id
      });

      const findOneAndUpdate = Event.findOneAndUpdate.bind(Event);
      vi.spyOn(Event, 'findOneAndUpdate').mockImplementationOnce(
        async (...args) => {
          await Event.updateOne(
            { _id: existingEvent._id },
            { $inc: { availableSeats: -8 } }
          );
          await Booking.create({
            user: user._id,
            event: existingEvent._id,
            tickets: 8,
            ticketPrice: 499,
            totalPrice: 3992,
            status: 'confirmed'
          });
          return findOneAndUpdate(...args);
        }
      );

      const response = await request(app)
        .put(`/api/events/${existingEvent._id.toString()}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...validEventPayload,
          title: 'Updated while seats are being booked',
          totalSeats: 10
        });

      expect(response.status).toBe(200);
      expect(response.body.data.event.availableSeats).toBe(2);
      const updatedEvent = await Event.findById(existingEvent._id);
      expect(updatedEvent?.availableSeats).toBe(2);
      expect(await Booking.countDocuments({ event: existingEvent._id })).toBe(1);
      expect(
        updatedEvent!.totalSeats -
          updatedEvent!.availableSeats
      ).toBe(8);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('rejects unauthenticated requests with HTTP 401', async () => {
      const eventId = new mongoose.Types.ObjectId().toString();
      const response = await request(app).delete(`/api/events/${eventId}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('A bearer token is required.');
    });

    it('rejects authenticated non-admin users with HTTP 403', async () => {
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Regular User',
          email: 'delete-user@example.com',
          password: 'StrongPassword123!'
        });

      const userToken = registerResponse.body.data.token as string;
      const eventId = new mongoose.Types.ObjectId().toString();

      const response = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Administrator access is required.');
    });

    it('soft-cancels an upcoming event and excludes it from upcoming event listings', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken(
        'admin-cancel@example.com'
      );

      const event = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        totalSeats: 100,
        availableSeats: 85,
        status: 'upcoming',
        createdBy: adminUser._id
      });

      const response = await request(app)
        .delete(`/api/events/${event._id.toString()}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event).toMatchObject({
        id: event._id.toString(),
        status: 'cancelled',
        totalSeats: 100,
        availableSeats: 85
      });

      const storedEvent = await Event.findById(event._id);
      expect(storedEvent).not.toBeNull();
      expect(storedEvent!.status).toBe('cancelled');
      expect(storedEvent!.availableSeats).toBe(85);

      const listResponse = await request(app).get('/api/events');
      expect(listResponse.status).toBe(200);
      expect(listResponse.body.data.events).toEqual([]);
    });

    it('returns HTTP 400 for invalid event ID and HTTP 404 for nonexistent event', async () => {
      const { adminToken } = await createAdminAndGetToken(
        'admin-delete-errors@example.com'
      );

      const invalidIdResponse = await request(app)
        .delete('/api/events/not-a-valid-id')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(invalidIdResponse.status).toBe(400);
      expect(invalidIdResponse.body.success).toBe(false);
      expect(invalidIdResponse.body.message).toBe('Request validation failed.');

      const nonexistentId = new mongoose.Types.ObjectId().toString();
      const notFoundResponse = await request(app)
        .delete(`/api/events/${nonexistentId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(notFoundResponse.status).toBe(404);
      expect(notFoundResponse.body.success).toBe(false);
      expect(notFoundResponse.body.message).toBe('Event not found.');
    });

    it('rejects cancelling an already-cancelled event with HTTP 409', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken(
        'admin-double-cancel@example.com'
      );

      const cancelledEvent = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        availableSeats: validEventPayload.totalSeats,
        status: 'cancelled',
        createdBy: adminUser._id
      });

      const response = await request(app)
        .delete(`/api/events/${cancelledEvent._id.toString()}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Event is already cancelled.');
    });

    it('allows only one concurrent event cancellation to succeed', async () => {
      const { adminUser, adminToken } = await createAdminAndGetToken(
        'admin-concurrent-cancel@example.com'
      );
      const event = await Event.create({
        ...validEventPayload,
        date: new Date(validEventPayload.date),
        availableSeats: validEventPayload.totalSeats,
        status: 'upcoming',
        createdBy: adminUser._id
      });

      const [firstResponse, secondResponse] = await Promise.all([
        request(app)
          .delete(`/api/events/${event._id.toString()}`)
          .set('Authorization', `Bearer ${adminToken}`),
        request(app)
          .delete(`/api/events/${event._id.toString()}`)
          .set('Authorization', `Bearer ${adminToken}`)
      ]);

      expect([firstResponse.status, secondResponse.status].sort()).toEqual([
        200,
        409
      ]);
      expect((await Event.findById(event._id))?.status).toBe('cancelled');
    });
  });
});
