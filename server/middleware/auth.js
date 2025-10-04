import jwt from 'jsonwebtoken';
import { logger } from '../config/winston.js';

export const authMiddleware = (req, res, next) => {
  try {
    // Skip auth for health endpoint
    if (req.path === '/health') {
      return next();
    }

    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn(`Authentication failed: No token provided for ${req.originalUrl}`);
      return res.status(401).json({
        error: 'Access denied',
        message: 'No token provided'
      });
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      logger.info(`Authentication successful for user: ${decoded.username} (${decoded.role})`);
      next();
    } catch (jwtError) {
      logger.warn(`JWT verification failed: ${jwtError.message}`);
      return res.status(401).json({
        error: 'Access denied',
        message: 'Invalid token'
      });
    }
  } catch (error) {
    logger.error(`Authentication error: ${error.message}`);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Authentication service unavailable'
    });
  }
};

// Helper function to generate mock JWT tokens for demo
export const generateToken = (username, role) => {
  return jwt.sign(
    { username, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};