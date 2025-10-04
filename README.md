<img width="400" height="500" alt="Image" src="https://github.com/user-attachments/assets/85d33a08-296b-46a7-ae61-bb47abce8fc5" />


# Real-time Chat Application with Agent Assignment

A comprehensive chat application built with Node.js, Express, Socket.io, and React that provides real-time communication between users and support agents with automatic agent assignment.

## Features

### Backend Features
- ✅ Express.js server with comprehensive middleware stack
- ✅ Socket.io for real-time bidirectional communication
- ✅ JWT-based authentication with role-based access control
- ✅ Automatic agent assignment with capacity limits (2 users per agent)
- ✅ Complete REST API with standardized error handling
- ✅ Winston logging to console and file
- ✅ In-memory session and message storage
- ✅ Health monitoring and statistics

### Frontend Features
- ✅ Modern React interface with role-based routing
- ✅ Real-time chat interface with message history
- ✅ Agent dashboard with session management
- ✅ User dashboard with easy session initiation
- ✅ Typing indicators and message status
- ✅ Responsive design for all devices

### Bonus Features
- ✅ Agent dashboard with capacity monitoring
- ✅ Session management and termination
- ✅ Real-time typing indicators
- ✅ Message persistence during session
- ✅ Comprehensive error handling

## Tech Stack

### Backend
- Node.js with ES6+ modules
- Express.js framework
- Socket.io for real-time communication
- JWT for authentication
- Winston for logging
- CORS for cross-origin requests

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Socket.io-client for real-time features
- Lucide React for icons
- Vite for development and building

## Project Structure

```
├── server/
│   ├── server.js                 # Main server entry point
│   ├── config/
│   │   └── winston.js           # Logging configuration
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── logger.js            # Request logging
│   │   └── errorHandler.js      # Error handling
│   ├── models/
│   │   ├── Session.js           # Session data model
│   │   └── Agent.js             # Agent data model
│   ├── routes/
│   │   ├── health.js            # Health check endpoints
│   │   └── sessions.js          # Session management APIs
│   └── services/
│       ├── sessionManager.js    # Session management logic
│       └── socketService.js     # Socket.io event handlers
├── src/
│   ├── components/
│   │   ├── Login.tsx            # Authentication component
│   │   ├── UserDashboard.tsx    # User interface
│   │   ├── AgentDashboard.tsx   # Agent interface
│   │   └── ChatInterface.tsx    # Chat component
│   └── services/
│       ├── socketService.ts     # Socket.io client
│       ├── apiService.ts        # REST API client
│       └── authService.ts       # Authentication service
└── logs/                        # Application logs
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h
CLIENT_URL=http://localhost:5173
```

### 3. Start the Application

#### Development Mode (Recommended)
Run both backend and frontend concurrently:
```bash
npm run dev
```

This starts:
- Backend server on `http://localhost:3001`
- Frontend development server on `http://localhost:5173`

#### Production Mode
Build the frontend and start the backend:
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
All API endpoints (except `/health`) require JWT authentication via `Authorization: Bearer <token>` header.

### Available Endpoints

#### `GET /api/health`
Health check endpoint that returns system status and statistics.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 3600,
  "environment": "development",
  "version": "1.0.0",
  "stats": {
    "totalSessions": 5,
    "activeSessions": 2,
    "totalAgents": 3,
    "availableAgents": 1
  }
}
```

#### `POST /api/start-session`
Creates a new chat session and assigns an available agent.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "session": {
    "id": "session_1640995200000_abc123",
    "userId": "john",
    "agentId": "agent1",
    "status": "active",
    "createdAt": "2024-01-01T12:00:00.000Z"
  }
}
```

#### `GET /api/messages/:sessionId`
Retrieves all messages for a specific session.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "sessionId": "session_1640995200000_abc123",
  "messages": [
    {
      "id": "1640995200001",
      "content": "Hello, I need help",
      "sender": "john",
      "senderRole": "user",
      "timestamp": "2024-01-01T12:00:01.000Z"
    }
  ]
}
```

#### `POST /api/end-session/:sessionId`
Terminates a chat session.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Session ended successfully"
}
```

## Socket.io Events

### Client → Server Events

#### `request_session`
Request a new chat session (users only).
```javascript
socket.emit('request_session', (response) => {
  console.log(response.session);
});
```

#### `join_session`
Join an assigned session (agents only).
```javascript
socket.emit('join_session', sessionId, (response) => {
  console.log(response.messages);
});
```

#### `send_message`
Send a message to a session.
```javascript
socket.emit('send_message', { sessionId, content }, (response) => {
  console.log(response.success);
});
```

#### `typing_start` / `typing_stop`
Typing indicators.
```javascript
socket.emit('typing_start', { sessionId });
socket.emit('typing_stop', { sessionId });
```

### Server → Client Events

#### `new_message`
Broadcast when a new message is sent.
```javascript
socket.on('new_message', (message) => {
  console.log(`${message.sender}: ${message.content}`);
});
```

#### `session_assigned`
Notify agents of new session assignments.
```javascript
socket.on('session_assigned', (data) => {
  console.log(`New session assigned: ${data.session.id}`);
});
```

#### `agent_stats`
Real-time agent statistics updates.
```javascript
socket.on('agent_stats', (stats) => {
  console.log(`Active sessions: ${stats.activeSessions}`);
});
```

#### `user_typing`
Typing indicator notifications.
```javascript
socket.on('user_typing', (data) => {
  console.log(`${data.username} is typing...`);
});
```

## Usage Guide

### For Users
1. **Login**: Select "User" role and enter a username
2. **Start Chat**: Click "Start New Chat" to begin a session
3. **Chat**: Send messages in real-time with assigned agent
4. **End Session**: Click "End Session" when finished

### For Agents
1. **Login**: Select "Agent" role and enter a username
2. **Dashboard**: View statistics and assigned sessions
3. **Handle Sessions**: Click on sessions to join and respond
4. **Multi-tasking**: Handle up to 2 concurrent sessions

## System Constraints

### Agent Capacity
- Each agent can handle maximum 2 concurrent users
- Automatic load balancing assigns users to available agents
- Users are queued if no agents are available

### Session Management
- Sessions are stored in memory (will reset on server restart)
- Each session corresponds to one Socket.io room
- Only authorized users can access their respective sessions

### Authentication
- JWT tokens for API authentication
- Socket.io authentication middleware
- Role-based access control (user vs agent)

## Logging

The application uses Winston for comprehensive logging:

### Log Levels
- **INFO**: General application flow
- **DEBUG**: Detailed debugging information
- **WARN**: Warning conditions
- **ERROR**: Error conditions

### Log Outputs
- **Console**: Colored, formatted logs for development
- **File**: Structured JSON logs in `logs/app.log`
- **Error File**: Error-only logs in `logs/error.log`

### Log Rotation
- Maximum file size: 5MB
- Maximum files: 5 (automatic rotation)

## Development Tips

### Testing Authentication
Demo usernames for testing:
- **Users**: john, jane, mike
- **Agents**: agent1, agent2, support

### Monitoring
- Use `GET /api/health` to monitor system status
- Check `logs/app.log` for detailed application logs
- Monitor browser console for frontend debugging

### Database Integration
To add MongoDB integration:
1. Install `mongoose`: `npm install mongoose`
2. Replace in-memory storage in `sessionManager.js`
3. Create models for Session and Message persistence
4. Update environment variables with MongoDB connection string

## Troubleshooting

### Common Issues

#### "No agents available" Error
- Ensure at least one user is logged in as an agent
- Check that agents haven't reached their capacity (2 sessions each)

#### Socket Connection Issues
- Verify backend server is running on port 3001
- Check CORS configuration in server settings
- Ensure JWT token is valid and not expired

#### Messages Not Appearing
- Check browser console for Socket.io errors
- Verify user is properly authenticated
- Ensure session is active and not ended

### Performance Considerations

#### Memory Usage
- Current implementation stores all data in memory
- For production, implement database persistence
- Consider implementing session cleanup for old sessions

#### Scalability
- Current version supports single server instance
- For horizontal scaling, implement Redis for session storage
- Use Redis adapter for Socket.io clustering

## Security Considerations

### Authentication
- JWT tokens expire after 24 hours
- Tokens are stored in localStorage (consider httpOnly cookies for production)
- Server validates all socket connections with JWT

### Session Access
- Users can only access their own sessions
- Agents can only access assigned sessions
- All API endpoints implement authorization checks

### Input Validation
- Message length limited to 500 characters
- Username validation on login
- Session ID validation for all operations

## Future Enhancements

### Potential Features
- [ ] MongoDB integration for persistence
- [ ] File upload and sharing
- [ ] Agent availability status
- [ ] Session rating and feedback
- [ ] Chat history search
- [ ] Push notifications
- [ ] Mobile app support
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

### Performance Optimizations
- [ ] Database indexing for fast queries
- [ ] Redis caching for session data
- [ ] CDN for static assets
- [ ] WebSocket connection pooling
- [ ] Message pagination for large histories

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.# Chat-Appllication
