import jwt from 'jsonwebtoken';
import { sessionManager } from './sessionManager.js';
import { logger } from '../config/winston.js';

export const initializeSocketHandlers = (io) => {
  // Socket.io authentication middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      logger.info(`Socket authenticated: ${decoded.username} (${decoded.role})`);
      next();
    } catch (error) {
      logger.warn(`Socket authentication failed: ${error.message}`);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { username, role } = socket.user;
    logger.info(`User connected: ${username} (${role})`);

    // Handle agent registration
    if (role === 'agent') {
      sessionManager.addAgent(username);
      socket.join('agents');
      
      // Send current stats to agent
      socket.emit('agent_stats', sessionManager.getStats());
    }

    // Handle user requesting a session
    socket.on('request_session', async (callback) => {
      try {
        if (role !== 'user') {
          throw new Error('Only users can request sessions');
        }

        // Check if user already has an active session
        const existingSession = sessionManager.getUserSession(username);
        if (existingSession && existingSession.status === 'active') {
          socket.join(`session_${existingSession.id}`);
          callback({
            success: true,
            session: existingSession.toJSON(),
            messages: existingSession.messages
          });
          return;
        }

        const session = sessionManager.createSession(username);
        
        // Join the session room
        socket.join(`session_${session.id}`);
        
        // Notify the assigned agent
        io.to('agents').emit('session_assigned', {
          session: session.toJSON(),
          agentUsername: session.agentId
        });

        callback({
          success: true,
          session: session.toJSON(),
          messages: session.messages
        });

        logger.info(`Session ${session.id} created for user ${username}`);
      } catch (error) {
        logger.error(`Error creating session: ${error.message}`);
        callback({
          success: false,
          error: error.message
        });
      }
    });

    // Handle agent joining a session
    socket.on('join_session', (sessionId, callback) => {
      try {
        if (role !== 'agent') {
          throw new Error('Only agents can join sessions');
        }

        const session = sessionManager.getSession(sessionId);
        if (!session) {
          throw new Error('Session not found');
        }

        if (session.agentId !== username) {
          throw new Error('You are not assigned to this session');
        }

        socket.join(`session_${sessionId}`);
        callback({
          success: true,
          session: session.toJSON(),
          messages: session.messages
        });

        logger.info(`Agent ${username} joined session ${sessionId}`);
      } catch (error) {
        logger.error(`Error joining session: ${error.message}`);
        callback({
          success: false,
          error: error.message
        });
      }
    });

    // Handle sending messages
    socket.on('send_message', (data, callback) => {
      try {
        const { sessionId, content } = data;
        
        if (!sessionId || !content) {
          throw new Error('Session ID and content are required');
        }

        const session = sessionManager.getSession(sessionId);
        if (!session) {
          throw new Error('Session not found');
        }

        // Verify user can send to this session
        if (role === 'user' && session.userId !== username) {
          throw new Error('You can only send messages to your own session');
        } else if (role === 'agent' && session.agentId !== username) {
          throw new Error('You can only send messages to assigned sessions');
        }

        const message = sessionManager.addMessage(sessionId, content, username, role);
        
        // Broadcast message to session room
        io.to(`session_${sessionId}`).emit('new_message', message);
        
        callback({ success: true, message });

        logger.debug(`Message sent in session ${sessionId} by ${username}`);
      } catch (error) {
        logger.error(`Error sending message: ${error.message}`);
        callback({
          success: false,
          error: error.message
        });
      }
    });

    // Handle typing indicators
    socket.on('typing_start', ({ sessionId }) => {
      socket.to(`session_${sessionId}`).emit('user_typing', {
        username,
        role,
        isTyping: true
      });
    });

    socket.on('typing_stop', ({ sessionId }) => {
      socket.to(`session_${sessionId}`).emit('user_typing', {
        username,
        role,
        isTyping: false
      });
    });

    // Handle session ending
    socket.on('end_session', (sessionId, callback) => {
      try {
        const session = sessionManager.endSession(sessionId, 'User ended');
        if (session) {
          io.to(`session_${sessionId}`).emit('session_ended', {
            sessionId,
            endedBy: username
          });
          
          // Update agent stats
          io.to('agents').emit('agent_stats', sessionManager.getStats());
        }
        
        callback({ success: true });
      } catch (error) {
        callback({ success: false, error: error.message });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${username} (${role})`);
      
      if (role === 'agent') {
        sessionManager.removeAgent(username);
        // Notify other agents about updated stats
        io.to('agents').emit('agent_stats', sessionManager.getStats());
      }
    });

    // Send updated stats to agents when a new connection is made
    if (role === 'agent') {
      socket.to('agents').emit('agent_stats', sessionManager.getStats());
    }
  });

  logger.info('Socket.io handlers initialized');
};