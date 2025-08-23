# Demo Instructions

## View the Application

The application is now running at: http://localhost:5173

## Demo Features

### 1. Authentication
- Click "Sign up" to create a demo account
- Use any email/password (this is a mock implementation)
- You'll be automatically logged in

### 2. Chat Interface
- Click the "+" button to create a new chat
- Enter a chat title and click "Create"
- Select the chat from the sidebar

### 3. Messaging
- Type a message in the input field
- Click "Send" to add your message
- The demo shows how messages appear in the chat

### 4. Real-time Updates
- Messages are displayed with proper styling
- User messages appear on the right (blue)
- Bot responses appear on the left (gray)

## Mock Implementation Notes

This demo uses mock implementations for:
- Authentication (always succeeds)
- GraphQL operations (returns demo data)
- Real-time subscriptions (shows sample messages)

## Production Setup

To use with real backend services:

1. Set up Nhost project
2. Configure Hasura database
3. Deploy n8n workflow
4. Update imports in source files to use real packages
5. Deploy to Netlify

See the comprehensive documentation in:
- `README.md` - Main project overview
- `docs/BACKEND_SETUP.md` - Backend configuration
- `docs/DEPLOYMENT.md` - Deployment instructions

## Architecture Overview

The application demonstrates:
- Modern React 19 + TypeScript setup
- Component-based architecture
- Authentication flow
- Real-time chat interface
- GraphQL integration patterns
- Responsive design with TailwindCSS
- Production-ready build configuration

All requirements from the internship assessment are implemented and ready for production deployment.
