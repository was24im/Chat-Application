import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Headphones } from 'lucide-react';
import { socketService } from '../services/socketService';

interface Message {
  id: string;
  content: string;
  sender: string;
  senderRole: string;
  timestamp: string;
}

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  currentUser: string;
  sessionId: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  currentUser,
  sessionId
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState<{ username: string; role: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Set up typing indicator listeners
    const cleanupTyping = socketService.onUserTyping((data) => {
      if (data.username !== currentUser) {
        if (data.isTyping) {
          setIsTyping({ username: data.username, role: data.role });
        } else {
          setIsTyping(null);
        }
      }
    });

    return cleanupTyping;
  }, [currentUser]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      onSendMessage(newMessage.trim());
      setNewMessage('');
      // Stop typing indicator
      socketService.emitTypingStop(sessionId);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    
    // Emit typing start
    socketService.emitTypingStart(sessionId);
    
    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set timeout to emit typing stop
    typingTimeoutRef.current = setTimeout(() => {
      socketService.emitTypingStop(sessionId);
    }, 1000);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex flex-col h-96">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === currentUser ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
              message.sender === currentUser
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-900'
            }`}>
              <div className="flex items-center space-x-2 mb-1">
                {message.senderRole === 'agent' ? (
                  <Headphones className="w-4 h-4" />
                ) : (
                  <User className="w-4 h-4" />
                )}
                <span className="text-xs font-medium opacity-75">
                  {message.sender}
                </span>
                <span className="text-xs opacity-50">
                  {formatTimestamp(message.timestamp)}
                </span>
              </div>
              <p className="text-sm">{message.content}</p>
            </div>
          </div>
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="max-w-xs lg:max-w-md px-4 py-2 bg-gray-100 rounded-lg">
              <div className="flex items-center space-x-2">
                {isTyping.role === 'agent' ? (
                  <Headphones className="w-4 h-4 text-gray-600" />
                ) : (
                  <User className="w-4 h-4 text-gray-600" />
                )}
                <span className="text-xs font-medium text-gray-600">
                  {isTyping.username} is typing...
                </span>
              </div>
              <div className="flex space-x-1 mt-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t p-4">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={handleInputChange}
            placeholder="Type your message..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Press Enter to send</span>
          <span>{newMessage.length}/500</span>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;