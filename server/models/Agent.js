export class Agent {
  constructor(username) {
    this.username = username;
    this.activeSessions = new Set();
    this.maxSessions = 2;
    this.isOnline = true;
    this.joinedAt = new Date();
  }

  canAcceptSession() {
    return this.isOnline && this.activeSessions.size < this.maxSessions;
  }

  assignSession(sessionId) {
    if (this.canAcceptSession()) {
      this.activeSessions.add(sessionId);
      return true;
    }
    return false;
  }

  removeSession(sessionId) {
    this.activeSessions.delete(sessionId);
  }

  getSessionCount() {
    return this.activeSessions.size;
  }

  toJSON() {
    return {
      username: this.username,
      isOnline: this.isOnline,
      activeSessions: this.activeSessions.size,
      maxSessions: this.maxSessions,
      availability: this.canAcceptSession() ? 'available' : 'busy'
    };
  }
}