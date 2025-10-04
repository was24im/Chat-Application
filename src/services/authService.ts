interface AuthData {
  username: string;
  role: 'user' | 'agent';
  token: string;
}

class AuthService {
  private readonly STORAGE_KEY = 'chatAuth';

  // Get JWT token from backend
  private async getToken(username: string, role: string): Promise<string> {
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, role })
      });
      
      if (!response.ok) {
        throw new Error('Authentication failed');
      }
      
      const data = await response.json();
      return data.token;
    } catch (error) {
      console.error('Failed to get token:', error);
      throw error;
    }
  }

  async login(username: string, role: 'user' | 'agent'): Promise<AuthData> {
    const token = await this.getToken(username, role);
    
    const authData: AuthData = {
      username,
      role,
      token
    };

    // Store authentication data
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(authData));

    return authData;
  }

  logout() {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  getStoredAuth(): AuthData | null {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return null;

      const authData = JSON.parse(stored);
      
      // Verify token isn't expired (in a real app, you'd verify the JWT properly)
      const payload = JSON.parse(atob(authData.token.split('.')[1]));
      if (payload.exp < Math.floor(Date.now() / 1000)) {
        this.logout();
        return null;
      }

      return authData;
    } catch (error) {
      this.logout();
      return null;
    }
  }

  isAuthenticated(): boolean {
    return this.getStoredAuth() !== null;
  }
}

export const authService = new AuthService();