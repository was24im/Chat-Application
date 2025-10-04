export class Session {
  constructor(id, userId, agentId) {
    this.id = id;
    this.userId = userId;
    this.agentId = agentId;
    this.messages = [];
    this.createdAt = new Date();
    this.status = 'active';
    this.lastActivity = new Date();
  }

  addMessage(content, sender, senderRole) {
    const message = {
      id: Date.now().toString(),
      content,
      sender,
      senderRole,
      timestamp: new Date(),
      sessionId: this.id
    };
    this.messages.push(message);
    this.lastActivity = new Date();
    return message;
  }

  endSession() {
    this.status = 'ended';
    this.endedAt = new Date();
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      agentId: this.agentId,
      status: this.status,
      createdAt: this.createdAt,
      lastActivity: this.lastActivity,
      messageCount: this.messages.length,
      endedAt: this.endedAt || null
    };
  }
}