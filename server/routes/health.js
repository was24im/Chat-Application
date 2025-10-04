import express from 'express';
import { logger } from '../config/winston.js';
import { sessionManager } from '../services/sessionManager.js';

const router = express.Router();

router.get('/health', (req, res) => {
  try {
    const stats = sessionManager.getStats();
    
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      version: '1.0.0',
      stats
    });
    
    logger.debug('Health check requested');
  } catch (error) {
    logger.error(`Health check failed: ${error.message}`);
    res.status(503).json({
      status: 'error',
      message: 'Service unavailable'
    });
  }
});

export default router;