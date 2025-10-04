import { Session } from '../models/Session.js';
import { Agent } from '../models/Agent.js';
import { logger } from '../config/winston.js';

class SessionManager {
  constructor() {
    this.sessions = new Map();
    this.agents = new Map();
    this.userSessions = new Map(); // userId -> sessionId mapping
  }

  // Agent management
  addAgent(username) {
    if (!this.agents.has(username)) {
      const agent = new Agent(username);
      this.agents.set(username, agent);
      logger.info(`Agent added: ${username}`);
      return agent;
    }
    return this.agents.get(username);
  }

  removeAgent(username) {
    const agent = this.agents.get(username);
    if (agent) {
      // End all active sessions for this agent
      for (const sessionId of agent.activeSessions) {
        this.endSession(sessionId, 'Agent disconnected');
      }
      this.agents.delete(username);
      logger.info(`Agent removed: ${username}`);
    }
  }

  getAvailableAgent() {
    for (const agent of this.agents.values()) {
      if (agent.canAcceptSession()) {
        return agent;
      }
    }
    return null;
  }

  // Session management
  createSession(userId) {
    const availableAgent = this.getAvailableAgent();
    
    if (!availableAgent) {
      throw new Error('No available agents');
    }

    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const session = new Session(sessionId, userId, availableAgent.username);
    
    // Assign session to agent
    availableAgent.assignSession(sessionId);
    
    // Store session
    this.sessions.set(sessionId, session);
    this.userSessions.set(userId, sessionId);
    
    logger.info(`Session created: ${sessionId} for user: ${userId} with agent: ${availableAgent.username}`);
    return session;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  getUserSession(userId) {
    const sessionId = this.userSessions.get(userId);
    return sessionId ? this.sessions.get(sessionId) : null;
  }

  endSession(sessionId, reason = 'Manual') {
    const session = this.sessions.get(sessionId);
    if (session && session.status === 'active') {
      session.endSession();
      
      // Remove from agent's active sessions
      const agent = this.agents.get(session.agentId);
      if (agent) {
        agent.removeSession(sessionId);
      }
      
      // Remove user session mapping
      this.userSessions.delete(session.userId);
      
      logger.info(`Session ended: ${sessionId} (${reason})`);
      return session;
    }
    return null;
  }

  addMessage(sessionId, content, sender, senderRole) {
    const session = this.sessions.get(sessionId);
    if (session && session.status === 'active') {
      const message = session.addMessage(content, sender, senderRole);
      logger.debug(`Message added to session ${sessionId} by ${sender}`);
      return message;
    }
    throw new Error('Session not found or inactive');
  }

  getSessionMessages(sessionId) {
    const session = this.sessions.get(sessionId);
    return session ? session.messages : [];
  }

  // Statistics
  getStats() {
    return {
      totalSessions: this.sessions.size,
      activeSessions: Array.from(this.sessions.values()).filter(s => s.status === 'active').length,
      totalAgents: this.agents.size,
      availableAgents: Array.from(this.agents.values()).filter(a => a.canAcceptSession()).length,
      agents: Array.from(this.agents.values()).map(a => a.toJSON())
    };
  }
}

export const sessionManager = new SessionManager();