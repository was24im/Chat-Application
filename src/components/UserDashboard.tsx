import React, { useState, useEffect } from 'react';
import ChatInterface from './ChatInterface';
import { socketService } from '../services/socketService';
import { apiService } from '../services/apiService';
import { MessageSquare, Clock, AlertCircle } from 'lucide-react';

interface User {
  username: string;
  role: 'user' | 'agent';
  token: string;
}

interface Session {
  id: string;
  userId: string;
  agentId: string;
  status: string;
  createdAt: string;
  messageCount: number;
}

interface Message {
  id: string;
  content: string;
  sender: string;
  senderRole: string;
  timestamp: string;
}

interface UserDashboardProps {
  user: User;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check for existing session on mount
    checkExistingSession();

    // Set up socket listeners
    const cleanup = socketService.onNewMessage((message) => {
      setMessages(prev => [...prev, message]);
    });

    return cleanup;
  }, []);

  const checkExistingSession = async () => {
    try {
      const response = await apiService.startSession();
      if (response.success && response.session) {
        setSession(response.session);
        if (response.messages) {
          setMessages(response.messages);
        }
      }
    } catch (error) {
      // No existing session, which is fine
    }
  };

  const startNewSession = async () => {
    setIsLoading(true);
    setError('');

    try {
      // First try via API
      const response = await apiService.startSession();
      if (response.success) {
        setSession(response.session);
        setMessages(response.messages || []);
      } else {
        throw new Error(response.error || 'Failed to start session');
      }
    } catch (apiError) {
      // Fallback to socket
      try {
        const result = await socketService.requestSession();
        if (result.success) {
          setSession(result.session);
          setMessages(result.messages || []);
        } else {
          throw new Error(result.error || 'Failed to start session');
        }
      } catch (socketError) {
        setError('No agents available. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!session) return;

    try {
      await socketService.sendMessage(session.id, content);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleEndSession = async () => {
    if (!session) return;

    try {
      await apiService.endSession(session.id);
      setSession(null);
      setMessages([]);
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  };

  if (session) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="border-b px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Chat Session
                </h2>
                <p className="text-sm text-gray-500">
                  Session ID: <span className="font-mono">{session.id}</span>
                </p>
                <p className="text-sm text-gray-500">
                  Agent: <span className="font-medium">{session.agentId}</span>
                </p>
              </div>
              <button
                onClick={handleEndSession}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                End Session
              </button>
            </div>
          </div>
          
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            currentUser={user.username}
            sessionId={session.id}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto text-center">
      <div className="bg-white rounded-lg shadow-sm border p-8">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageSquare className="w-10 h-10 text-blue-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Need Help?
        </h2>
        <p className="text-gray-600 mb-8">
          Start a chat session with one of our support agents. We're here to help you 24/7.
        </p>

        {error && (
          <div className="mb-6 flex items-center justify-center space-x-2 text-red-600 bg-red-50 p-4 rounded-md">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={startNewSession}
          disabled={isLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-8 py-3 rounded-md font-medium transition-colors inline-flex items-center space-x-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Finding Agent...</span>
            </>
          ) : (
            <>
              <MessageSquare className="w-5 h-5" />
              <span>Start New Chat</span>
            </>
          )}
        </button>

        <div className="mt-8 text-sm text-gray-500">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Clock className="w-4 h-4" />
            <span>Average response time: &lt; 1 minute</span>
          </div>
          <p>Our agents are available to help with any questions or issues.</p>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;