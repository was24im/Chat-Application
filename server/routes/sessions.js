import express from 'express';
import { sessionManager } from '../services/sessionManager.js';
import { logger } from '../config/winston.js';

const router = express.Router();

// POST /api/start-session
router.post('/start-session', (req, res) => {
  try {
    const { username, role } = req.user;
    
    // if (role !== 'user') {
    //   return res.status(403).json({
    //     error: 'Forbidden',
    //     message: 'Only users can start sessions'
    //   });
    // }

    // Check if user already has an active session
    // const existingSession = sessionManager.getUserSession(username);
    // if (existingSession && existingSession.status === 'active') {
    //   return res.json({
    //     success: true,
    //     session: existingSession.toJSON(),
    //     message: 'Existing active session found'
    //   });
    // }

    const session = sessionManager.createSession(username);
    console.log({"dimag":session});
    
    res.status(201).json({
      success: true,
      session: session.toJSON(),
      message: 'Session created successfully'
    });

    logger.info(`Session started via API: ${session.id} for user: ${username}`);
  } catch (error) {
    if (error.message === 'No available agents') {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'No agents available. Please try again later.'
      });
    }
    
    logger.error(`Error starting session: ${error.message}`);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create session'
    });
  }
});

// GET /api/messages/:sessionId
router.get('/messages/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { username, role } = req.user;
    
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Session not found'
      });
    }

    // Authorization check
    if (role === 'user' && session.userId !== username) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only access your own session messages'
      });
    } else if (role === 'agent' && session.agentId !== username) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only access assigned session messages'
      });
    }

    const messages = sessionManager.getSessionMessages(sessionId);
    
    res.json({
      success: true,
      sessionId,
      messages,
      messageCount: messages.length
    });

    logger.debug(`Messages retrieved for session: ${sessionId} by ${username}`);
  } catch (error) {
    logger.error(`Error retrieving messages: ${error.message}`);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve messages'
    });
  }
});

// POST /api/end-session/:sessionId
router.post('/end-session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { username, role } = req.user;
    
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Session not found'
      });
    }

    // Authorization check
    if (role === 'user' && session.userId !== username) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only end your own session'
      });
    } else if (role === 'agent' && session.agentId !== username) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You can only end assigned sessions'
      });
    }

    const endedSession = sessionManager.endSession(sessionId, `Ended by ${username}`);
    
    if (endedSession) {
      res.json({
        success: true,
        message: 'Session ended successfully',
        session: endedSession.toJSON()
      });
    } else {
      res.status(400).json({
        error: 'Bad Request',
        message: 'Session is already ended or inactive'
      });
    }

    logger.info(`Session ended via API: ${sessionId} by ${username}`);
  } catch (error) {
    logger.error(`Error ending session: ${error.message}`);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to end session'
    });
  }
});

export default router;