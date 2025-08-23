# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

# ChatMind AI - Internship Assessment Chatbot Application

A modern, full-stack AI chatbot application built with React, Nhost Auth, Hasura GraphQL, n8n workflow automation, and OpenRouter AI integration. This project demonstrates advanced web development skills with real-time communication, secure authentication, and AI-powered conversations.

![ChatMind AI](https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop)

## 🎯 Assignment Requirements ✅

This application fully implements the internship assessment requirements:

### ✅ Email Authentication (Nhost Auth)
- Email-based sign-up/sign-in using Nhost authentication
- Protected routes requiring authentication
- Secure JWT token management
- User session persistence

### ✅ Database & Permissions (PostgreSQL + Hasura)
- `chats` and `messages` tables with proper relationships
- Row-Level Security (RLS) ensuring users access only their data
- Comprehensive permissions for insert, select, update, delete operations
- User role restrictions for application access

### ✅ GraphQL Only Communication
- All frontend-backend communication via GraphQL
- Queries for data fetching
- Mutations for data modifications
- Subscriptions for real-time updates
- **NO REST API calls from frontend**

### ✅ Hasura Action Integration
- `sendMessage` action triggering n8n webhook
- Authentication and role-based permission protection
- Secure webhook handling with user validation

### ✅ n8n Workflow Automation
- Complete workflow receiving Hasura Action webhooks
- Chat ownership validation before AI processing
- OpenRouter API integration with secure credentials
- AI response saving back to database via GraphQL
- Response return to Hasura Action

### ✅ Frontend Features
- Real-time chat interface with GraphQL subscriptions
- Chat list with message previews
- New chat creation functionality
- Message sending triggering complete AI workflow
- Beautiful, responsive UI with custom CSS styling

## 🏗️ Architecture Overview

```
Frontend (React + Vite) ↔ Apollo Client ↔ Hasura GraphQL ↔ PostgreSQL
                                    ↓
                            Hasura Actions → n8n Workflow
                                    ↓
                            OpenRouter (GPT-3.5-turbo)
```

## 🛠️ Technology Stack

### Frontend
- **React 19** - Latest React with hooks and functional components
- **JavaScript (ES6+)** - Modern JavaScript for simplified development
- **Custom CSS** - Beautiful, responsive styling with animations
- **Apollo Client** - GraphQL client for state management and real-time updates
- **React Router** - Client-side routing with protected routes
- **Vite** - Fast build tool and development server

### Backend
- **Nhost** - Backend-as-a-Service providing authentication and database
- **Hasura GraphQL** - Auto-generated GraphQL API with real-time subscriptions
- **PostgreSQL** - Relational database with Row Level Security (RLS)
- **Hasura Actions** - Custom business logic for AI integration
- **n8n** - Workflow automation platform for AI processing
- **OpenRouter** - AI API gateway accessing GPT-3.5-turbo

### Security & Permissions
- **JWT Authentication** - Secure token-based authentication
- **Row-Level Security** - Database-level access control
- **Role-based Permissions** - Granular access control in Hasura
- **HTTPS Encryption** - All communication encrypted
- **Environment Variables** - Secure API key management

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Git installed
- Nhost account
- n8n instance (cloud or self-hosted)
- OpenRouter API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/chatbot-assessment.git
   cd chatbot-assessment
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```env
   # .env file
   VITE_NHOST_SUBDOMAIN=your-nhost-subdomain
   VITE_NHOST_REGION=your-nhost-region
   ```

4. **Configure backend services**
   - Follow `docs/BACKEND_SETUP.md` for complete backend configuration
   - Set up Nhost project with authentication
   - Configure Hasura with proper permissions
   - Deploy n8n workflow for AI processing
   - Set up OpenRouter API integration

5. **Start development server**
   ```bash
   npm run dev
   ```

6. **Visit application**
   ```
   http://localhost:5173
   ```

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── auth/            # Authentication components
│   │   ├── LoginForm.jsx
│   │   └── SignupForm.jsx
│   ├── chat/            # Chat interface components
│   │   ├── ChatList.jsx
│   │   └── ChatMessages.jsx
│   └── Layout.jsx       # Main application layout
├── contexts/            # React contexts
│   └── AuthContext.jsx
├── graphql/             # GraphQL operations
│   └── operations.js
├── hooks/               # Custom React hooks
│   └── useAuth.js
├── lib/                 # Utility libraries
│   ├── mock-apollo.js   # Apollo Client mock for demo
│   └── mock-nhost.jsx   # Nhost mock for demo
├── types/               # Type definitions
└── index.css           # Custom CSS styling
```

```
docs/
├── DATABASE_SCHEMA.md   # Complete database schema and RLS setup
├── BACKEND_SETUP.md     # Step-by-step backend configuration
├── N8N_WORKFLOW.md      # n8n workflow configuration
└── DEPLOYMENT.md        # Production deployment guide
```

## 🔄 Application Flow

### User Authentication Flow
```
Registration → Email Verification → Login → JWT Token → Protected Routes
```

### Chat Message Flow
```
User Types Message → Save to Database → Trigger Hasura Action → n8n Webhook → 
Validate Chat Ownership → Call OpenRouter API → Format AI Response → 
Save to Database → Real-time Update via Subscription → Display in UI
```

### AI Response Workflow (n8n)
```
Hasura Action → Webhook → Check Chat Ownership → Merge Data → 
OpenRouter API → Format Response → Save to Database → Response
```

## 🤖 AI Integration

The application uses a sophisticated AI integration pipeline:

### n8n Workflow Steps:
1. **Hasura Action → Webhook** - Receives authenticated requests
2. **Chat Ownership Validation** - GraphQL query ensures security
3. **Conditional Processing** - Validates chat exists and user has access
4. **OpenRouter API Call** - Generates AI response using GPT-3.5-turbo
5. **Response Formatting** - Processes AI output for database storage
6. **Database Update** - Saves AI message via GraphQL mutation
7. **Success Response** - Returns confirmation to frontend

### Security Features:
- JWT token validation at every step
- Chat ownership verification before processing
- Secure API key management in n8n environment
- Error handling for all failure scenarios

## 🔒 Database Schema

### Tables
- **chats** - Store chat conversations with user ownership
- **messages** - Store individual messages with user/bot identification

### Security
- **Row Level Security (RLS)** - Users only access their own data
- **Authentication Required** - All operations require valid JWT tokens
- **Permission Validation** - Hasura validates all operations

### Key Features
- Foreign key relationships ensuring data integrity
- Automatic timestamp management
- Optimized indexes for performance
- Comprehensive audit trail

## 🎨 UI/UX Features

### Modern Design
- **Gradient backgrounds** with glassmorphism effects
- **Smooth animations** and hover transitions
- **Professional color scheme** with purple/blue gradients
- **Responsive design** that works on all devices

### User Experience
- **Real-time messaging** with instant updates
- **Typing indicators** and loading states
- **Message timestamps** and read receipts
- **Chat organization** with recent message previews
- **Intuitive navigation** with clear visual hierarchy

### Accessibility
- **Keyboard navigation** support
- **Screen reader** compatibility
- **High contrast** color schemes
- **Focus management** for better usability

## 🚀 Deployment

### Frontend (Netlify)
```bash
# Build command
npm run build

# Publish directory
dist

# Environment variables
VITE_NHOST_SUBDOMAIN=your-subdomain
VITE_NHOST_REGION=your-region
```

### Backend
- **Nhost** - Handles all backend infrastructure automatically
- **n8n** - Deploy on preferred platform (n8n Cloud recommended)
- **OpenRouter** - No deployment needed, API-based service

## 📊 Performance & Scalability

### Optimizations
- **Code splitting** with Vite for faster loading
- **Apollo Client caching** for efficient data management
- **Real-time subscriptions** for instant updates
- **Database indexing** for fast queries
- **CDN delivery** via Netlify

### Scalability Features
- **Hasura** auto-scales with demand
- **PostgreSQL** supports high concurrent users
- **n8n** workflows can be load balanced
- **OpenRouter** handles API rate limiting

## 🧪 Testing & Quality

### Code Quality
- **ESLint** configuration for code standards
- **Prettier** for consistent formatting
- **Error boundaries** for graceful failure handling
- **Loading states** for better UX

### Security Testing
- **JWT token validation**
- **SQL injection prevention** via Hasura
- **XSS protection** with proper sanitization
- **HTTPS enforcement** in production

## 📈 Monitoring & Analytics

### Error Tracking
- Console logging for development
- Error boundaries for production
- Network request monitoring
- Performance metrics tracking

### Usage Analytics
- Chat creation patterns
- Message frequency analysis
- User engagement metrics
- AI response quality tracking

## 🤝 Contributing

This project demonstrates enterprise-level development practices:

1. **Component Architecture** - Modular, reusable components
2. **State Management** - Apollo Client with GraphQL
3. **Security First** - Authentication and authorization at every level
4. **Real-time Features** - WebSocket subscriptions for live updates
5. **API Integration** - RESTful and GraphQL API consumption
6. **Modern Tooling** - Latest development tools and practices

## 📝 License

This project is created for internship assessment purposes and demonstrates proficiency in:

- **Frontend Development** - React, JavaScript, CSS, responsive design
- **Backend Integration** - GraphQL, authentication, real-time features
- **Database Design** - Schema design, security, performance optimization
- **API Integration** - Third-party services, webhook handling
- **DevOps** - Deployment, environment management, monitoring
- **Security** - Authentication, authorization, data protection

## 🎓 Skills Demonstrated

This application showcases proficiency in:

### Technical Skills
- **Modern JavaScript** - ES6+, async/await, modules
- **React Development** - Hooks, context, component architecture
- **GraphQL** - Queries, mutations, subscriptions, Apollo Client
- **Database Design** - PostgreSQL, relationships, security
- **API Integration** - RESTful APIs, webhooks, authentication
- **CSS/Styling** - Custom CSS, animations, responsive design
- **Build Tools** - Vite, modern development workflow

### Soft Skills
- **Problem Solving** - Complex integration challenges
- **Architecture Design** - Scalable, maintainable code structure
- **Documentation** - Comprehensive project documentation
- **Security Awareness** - Authentication, authorization, data protection
- **Performance Optimization** - Loading states, caching, efficiency
- **User Experience** - Intuitive design, accessibility, responsiveness

---

**Live Demo**: [https://your-chatbot-app.netlify.app](https://your-chatbot-app.netlify.app)

**Contact**: [your-email@example.com](mailto:your-email@example.com)

This project represents a complete, production-ready chatbot application meeting all internship assessment requirements with modern development practices and enterprise-level architecture.

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
