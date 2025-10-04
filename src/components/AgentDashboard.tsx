import React, { useState, useEffect } from 'react';
import ChatInterface from './ChatInterface';
import { socketService } from '../services/socketService';
import { Users, MessageCircle, Clock, CheckCircle } from 'lucide-react';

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

interface AgentStats {
  totalSessions: number;
  activeSessions: number;
  totalAgents: number;
  availableAgents: number;
  agents: Array<{
    username: string;
    isOnline: boolean;
    activeSessions: number;
    maxSessions: number;
    availability: string;
  }>;
}

interface AgentDashboardProps {
  user: User;
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ user }) => {
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<AgentStats | null>(null);

  useEffect(() => {
    // Set up socket listeners
    const cleanupNewMessage = socketService.onNewMessage((message) => {
      if (selectedSession && message.sessionId === selectedSession.id) {
        setMessages(prev => [...prev, message]);
      }
    });

    const cleanupSessionAssigned = socketService.onSessionAssigned((data) => {
      if (data.agentUsername === user.username) {
        setActiveSessions(prev => [...prev, data.session]);
      }
    });

    const cleanupAgentStats = socketService.onAgentStats((newStats) => {
      setStats(newStats);
    });

    const cleanupSessionEnded = socketService.onSessionEnded((data) => {
      setActiveSessions(prev => prev.filter(s => s.id !== data.sessionId));
      if (selectedSession && selectedSession.id === data.sessionId) {
        setSelectedSession(null);
        setMessages([]);
      }
    });

    return () => {
      cleanupNewMessage();
      cleanupSessionAssigned();
      cleanupAgentStats();
      cleanupSessionEnded();
    };
  }, [selectedSession, user.username]);

  const handleSelectSession = async (session: Session) => {
    try {
      const result = await socketService.joinSession(session.id);
      if (result.success) {
        setSelectedSession(session);
        setMessages(result.messages || []);
      }
    } catch (error) {
      console.error('Failed to join session:', error);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!selectedSession) return;

    try {
      await socketService.sendMessage(selectedSession.id, content);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  if (selectedSession) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Session List Sidebar */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Active Sessions</h3>
              <button
                onClick={() => {
                  setSelectedSession(null);
                  setMessages([]);
                }}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                Back to Dashboard
              </button>
            </div>
            <div className="space-y-2">
              {activeSessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleSelectSession(session)}
                  className={`p-3 rounded-md cursor-pointer transition-colors ${
                    selectedSession?.id === session.id
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="font-medium text-sm">{session.userId}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(session.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="border-b px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Chat with {selectedSession.userId}
                </h2>
                <p className="text-sm text-gray-500">
                  Session ID: <span className="font-mono">{selectedSession.id}</span>
                </p>
              </div>
              
              <ChatInterface
                messages={messages}
                onSendMessage={handleSendMessage}
                currentUser={user.username}
                sessionId={selectedSession.id}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-md">
              <MessageCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Sessions</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalSessions || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-md">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Sessions</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.activeSessions || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-md">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Online Agents</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalAgents || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-md">
              <CheckCircle className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Available</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.availableAgents || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sessions and Agents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Sessions */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Your Active Sessions</h3>
            <p className="text-sm text-gray-500">Sessions assigned to you ({activeSessions.length}/2)</p>
          </div>
          <div className="p-6">
            {activeSessions.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No active sessions</p>
                <p className="text-sm text-gray-400">You'll be automatically assigned when users request help</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeSessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => handleSelectSession(session)}
                    className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{session.userId}</p>
                        <p className="text-sm text-gray-500">
                          Started: {new Date(session.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Active
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                          {session.messageCount} messages
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Agent Status */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Agent Status</h3>
            <p className="text-sm text-gray-500">Current system status</p>
          </div>
          <div className="p-6">
            {stats?.agents ? (
              <div className="space-y-3">
                {stats.agents.map((agent) => (
                  <div key={agent.username} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${agent.isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                      <div>
                        <p className="font-medium text-gray-900">{agent.username}</p>
                        <p className="text-sm text-gray-500">
                          {agent.activeSessions}/{agent.maxSessions} sessions
                        </p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      agent.availability === 'available'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {agent.availability}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500">Loading agent status...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;