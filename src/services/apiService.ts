const API_BASE_URL = 'http://localhost:3001/api';

class ApiService {
  private getAuthHeaders() {
    const auth = JSON.parse(localStorage.getItem('chatAuth') || '{}');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${auth.token || ''}`
    };
  }

  async startSession() {
    const response = await fetch(`${API_BASE_URL}/start-session`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to start session');
    }

    return await response.json();
  }

  async getMessages(sessionId: string) {
    const response = await fetch(`${API_BASE_URL}/messages/${sessionId}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get messages');
    }

    return await response.json();
  }

  async endSession(sessionId: string) {
    const response = await fetch(`${API_BASE_URL}/end-session/${sessionId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to end session');
    }

    return await response.json();
  }

  async getHealth() {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error('Health check failed');
    }

    return await response.json();
  }
}

export const apiService = new ApiService();