import morgan from 'morgan';
import { logger } from '../utils/logger';
import { env } from '../config/env';

export const loggingMiddleware = morgan(
  env.isProduction ? 'combined' : 'dev',
  {
    stream: {
      write: (message: string) => logger.info(message.trim()),
    },
  }
);
