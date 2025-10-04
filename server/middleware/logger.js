import { logger } from '../config/winston.js';

export const loggerMiddleware = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const userAgent = req.get('User-Agent') || 'Unknown';
  
  logger.info(`${method} ${url} - ${timestamp} - ${userAgent}`);
  
  // Log response time
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info(`${method} ${url} - ${res.statusCode} - ${duration}ms`);
  });
  
  next();
};