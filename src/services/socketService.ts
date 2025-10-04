import { io, Socket } from 'socket.io-client';

interface SocketResponse {
  success: boolean;
  error?: string;
  session?: any;
  messages?: any[];
  message?: any;
}

class SocketService {
  private socket: Socket | null = null;
  private token: string | null = null;

  connect(token: string) {
    this.token = token;
    
    this.socket = io('http://localhost:3001', {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error.message);
      // If token is invalid, clear auth and reload
      if (error.message.includes('Authentication error')) {
        localStorage.removeItem('chatAuth');
        window.location.reload();
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.token = null;
  }

  // Session management
  async requestSession(): Promise<SocketResponse> {
    return new Promise((resolve) => {
      if (!this.socket) {
        resolve({ success: false, error: 'Not connected' });
        return;
      }

      this.socket.emit('request_session', (response: SocketResponse) => {
        resolve(response);
      });
    });
  }

  async joinSession(sessionId: string): Promise<SocketResponse> {
    return new Promise((resolve) => {
      if (!this.socket) {
        resolve({ success: false, error: 'Not connected' });
        return;
      }

      this.socket.emit('join_session', sessionId, (response: SocketResponse) => {
        resolve(response);
      });
    });
  }

  async sendMessage(sessionId: string, content: string): Promise<SocketResponse> {
    return new Promise((resolve) => {
      if (!this.socket) {
        resolve({ success: false, error: 'Not connected' });
        return;
      }

      this.socket.emit('send_message', { sessionId, content }, (response: SocketResponse) => {
        resolve(response);
      });
    });
  }

  async endSession(sessionId: string): Promise<SocketResponse> {
    return new Promise((resolve) => {
      if (!this.socket) {
        resolve({ success: false, error: 'Not connected' });
        return;
      }

      this.socket.emit('end_session', sessionId, (response: SocketResponse) => {
        resolve(response);
      });
    });
  }

  // Typing indicators
  emitTypingStart(sessionId: string) {
    if (this.socket) {
      this.socket.emit('typing_start', { sessionId });
    }
  }

  emitTypingStop(sessionId: string) {
    if (this.socket) {
      this.socket.emit('typing_stop', { sessionId });
    }
  }

  // Event listeners
  onNewMessage(callback: (message: any) => void) {
    if (this.socket) {
      this.socket.on('new_message', callback);
      return () => this.socket?.off('new_message', callback);
    }
    return () => {};
  }

  onSessionAssigned(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('session_assigned', callback);
      return () => this.socket?.off('session_assigned', callback);
    }
    return () => {};
  }

  onAgentStats(callback: (stats: any) => void) {
    if (this.socket) {
      this.socket.on('agent_stats', callback);
      return () => this.socket?.off('agent_stats', callback);
    }
    return () => {};
  }

  onSessionEnded(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('session_ended', callback);
      return () => this.socket?.off('session_ended', callback);
    }
    return () => {};
  }

  onUserTyping(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('user_typing', callback);
      return () => this.socket?.off('user_typing', callback);
    }
    return () => {};
  }
}

export const socketService = new SocketService();