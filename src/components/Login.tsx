import React, { useState } from 'react';
import { User, Users, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string, role: 'user' | 'agent') => Promise<void>;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<'user' | 'agent'>('user');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Username is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await onLogin(username.trim(), role);
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Chat Application</h1>
          <p className="text-gray-600 mt-2">Connect with support agents instantly</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`p-4 border rounded-lg text-center transition-all ${
                  role === 'user'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                disabled={isLoading}
              >
                <User className="w-6 h-6 mx-auto mb-2" />
                <div className="font-medium">User</div>
                <div className="text-sm text-gray-500">Need support</div>
              </button>

              <button
                type="button"
                onClick={() => setRole('agent')}
                className={`p-4 border rounded-lg text-center transition-all ${
                  role === 'agent'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                disabled={isLoading}
              >
                <Users className="w-6 h-6 mx-auto mb-2" />
                <div className="font-medium">Agent</div>
                <div className="text-sm text-gray-500">Provide support</div>
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-md">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !username.trim()}
            className={`w-full py-3 px-4 rounded-md font-medium transition-colors ${
              role === 'user'
                ? 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-blue-300'
                : 'bg-green-600 hover:bg-green-700 text-white disabled:bg-green-300'
            }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Signing in...</span>
              </div>
            ) : (
              `Sign in as ${role === 'user' ? 'User' : 'Agent'}`
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-sm text-gray-500 text-center">
            <p className="mb-2">Demo accounts:</p>
            <p><strong>Users:</strong> john, jane, mike</p>
            <p><strong>Agents:</strong> agent1, agent2, support</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;