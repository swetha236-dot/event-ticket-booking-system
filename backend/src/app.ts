import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import authRouter from './routes/auth.routes.js';
import bookingRouter from './routes/booking.routes.js';
import eventRouter from './routes/event.routes.js';
import { EventError } from './services/event.service.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/events', eventRouter);

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Event Ticket Booking API is running',
  });
});

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
    });
    return;
  }

  if (error instanceof EventError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};

app.use(errorHandler);

export default app;