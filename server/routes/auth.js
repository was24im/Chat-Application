import express from 'express';
import { generateToken } from '../middleware/auth.js';
import { logger } from '../config/winston.js';

const router = express.Router();

router.post('/login', (req, res) => {
  try {
    const { username, role } = req.body;
    
    if (!username || !role || !['user', 'agent'].includes(role)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Username and valid role (user or agent) are required'
      });
    }

    const token = generateToken(username, role);
    
    logger.info(`Generated token for user: ${username} (${role})`);
    
    res.json({ token });
  } catch (error) {
    logger.error(`Login error: ${error.message}`);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Login service unavailable'
    });
  }
});

export default router;
