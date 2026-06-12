import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { env } from './config/env';
import { errorMiddleware } from './middleware/error.middleware';
import { loggingMiddleware } from './middleware/logging.middleware';
import { rateLimiter } from './middleware/rateLimit.middleware';
import routes from './routes';
import { ApiError } from './utils/apiError';

const app = express();

// Security Middleware
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

// General Middleware
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logging
app.use(loggingMiddleware);

// Rate Limiting
app.use('/api/', rateLimiter);

// API Routes
app.use('/api/v1', routes);

// Handle Undefined Routes
app.use((req, res, next) => {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

// Global Error Handler
app.use(errorMiddleware);

export default app;
