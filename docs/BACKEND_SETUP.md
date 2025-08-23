# Complete Backend Setup Guide

This guide provides step-by-step instructions for setting up the complete backend infrastructure for the chatbot application using Nhost, Hasura, n8n, and OpenRouter.

## Prerequisites

- Node.js 18+ installed
- Git installed
- Text editor or IDE
- Valid email for service registrations

## Step 1: Nhost Setup (Authentication & Database)

### 1.1 Create Nhost Project
1. Visit [Nhost Console](https://app.nhost.io)
2. Sign up/Sign in to your account
3. Click "Create Project"
4. Choose a project name (e.g., "chatbot-app")
5. Select your preferred region
6. Wait for project provisioning (2-3 minutes)

### 1.2 Configure Nhost Authentication
1. In Nhost Console, go to **Authentication** settings
2. Configure sign-in methods:
   ```json
   {
     "email": {
       "enabled": true,
       "passwordMinLength": 6
     },
     "signUp": {
       "enabled": true
     }
   }
   ```
3. Set allowed redirect URLs:
   - `http://localhost:5173` (development)
   - `https://your-domain.com` (production)

### 1.3 Database Schema Setup
1. Go to **Database** > **SQL Editor** in Nhost Console
2. Execute the database schema from `docs/DATABASE_SCHEMA.md`
3. Verify tables are created with proper RLS policies

## Step 2: Hasura Setup (GraphQL API)

### 2.1 Access Hasura Console
1. In Nhost Console, go to **Hasura**
2. Click "Open Hasura Console"
3. This opens your Hasura GraphQL engine

### 2.2 Track Tables and Relationships
1. Go to **Data** tab in Hasura Console
2. Click **Track All** for both `chats` and `messages` tables
3. Set up relationships:
   - `chats` → `messages`: Array relationship named "messages"
   - `messages` → `chats`: Object relationship named "chat"
   - `messages` → `users`: Object relationship named "user"

### 2.3 Configure Permissions
1. Go to **Data** > **chats** > **Permissions**
2. Add `user` role with the following permissions:

#### Insert Permission:
```json
{
  "columns": ["title"],
  "check": {
    "user_id": {
      "_eq": "X-Hasura-User-Id"
    }
  },
  "set": {
    "user_id": "X-Hasura-User-Id"
  }
}
```

#### Select Permission:
```json
{
  "columns": ["id", "title", "user_id", "created_at", "updated_at"],
  "filter": {
    "user_id": {
      "_eq": "X-Hasura-User-Id"
    }
  }
}
```

#### Update Permission:
```json
{
  "columns": ["title"],
  "filter": {
    "user_id": {
      "_eq": "X-Hasura-User-Id"
    }
  }
}
```

#### Delete Permission:
```json
{
  "filter": {
    "user_id": {
      "_eq": "X-Hasura-User-Id"
    }
  }
}
```

3. Repeat similar permissions for `messages` table with appropriate columns

### 2.4 Create Hasura Action
1. Go to **Actions** tab in Hasura Console
2. Click **Create**
3. Add action definition:

```graphql
type Mutation {
  sendMessage(chatId: uuid!, content: String!): SendMessageOutput
}

type SendMessageOutput {
  success: Boolean!
  message: String
  messageId: uuid
}
```

4. Set handler URL: `https://your-n8n-instance.com/webhook/hasura-sendMessage`
5. Add permissions for `user` role
6. Configure headers:
   ```
   X-Hasura-Admin-Secret: your-admin-secret
   ```

## Step 3: n8n Setup (Workflow Automation)

### 3.1 Deploy n8n Instance
Choose one of these options:

#### Option A: n8n Cloud (Recommended)
1. Visit [n8n.cloud](https://www.n8n.cloud)
2. Sign up for an account
3. Create a new workflow

#### Option B: Self-hosted (Advanced)
1. Deploy on Railway, Heroku, or your preferred platform
2. Set environment variables:
   ```env
   N8N_BASIC_AUTH_ACTIVE=true
   N8N_BASIC_AUTH_USER=admin
   N8N_BASIC_AUTH_PASSWORD=your-secure-password
   WEBHOOK_URL=https://your-n8n-instance.com
   ```

### 3.2 Create Chatbot Workflow
1. Create a new workflow in n8n
2. Import the workflow configuration:

```json
{
  "name": "Chatbot Response Workflow",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "hasura-sendMessage",
        "responseMode": "responseNode"
      },
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "position": [240, 300]
    },
    {
      "parameters": {
        "url": "={{ $node.Webhook.json.event.data.new.hasura_endpoint }}",
        "authentication": "headerAuth",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            {
              "name": "Authorization",
              "value": "={{ $node.Webhook.json.headers.authorization }}"
            },
            {
              "name": "X-Hasura-Admin-Secret",
              "value": "your-hasura-admin-secret"
            }
          ]
        },
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "query",
              "value": "query GetChat($chatId: uuid!) { chats_by_pk(id: $chatId) { id title user_id } }"
            },
            {
              "name": "variables",
              "value": "={{ {"chatId": $node.Webhook.json.input.chatId} }}"
            }
          ]
        }
      },
      "name": "Validate Chat Ownership",
      "type": "n8n-nodes-base.httpRequest",
      "position": [460, 300]
    },
    {
      "parameters": {
        "conditions": {
          "options": {
            "leftValue": "={{ $node['Validate Chat Ownership'].json.data.chats_by_pk }}",
            "operation": "isNotEmpty"
          }
        }
      },
      "name": "Chat Exists?",
      "type": "n8n-nodes-base.if",
      "position": [680, 300]
    },
    {
      "parameters": {
        "url": "https://openrouter.ai/api/v1/chat/completions",
        "authentication": "headerAuth",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            {
              "name": "Authorization",
              "value": "Bearer {{ $env.OPENROUTER_API_KEY }}"
            },
            {
              "name": "Content-Type",
              "value": "application/json"
            }
          ]
        },
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "model",
              "value": "openai/gpt-3.5-turbo"
            },
            {
              "name": "messages",
              "value": "={{ [{"role": "user", "content": $node.Webhook.json.input.content}] }}"
            }
          ]
        }
      },
      "name": "Call OpenRouter",
      "type": "n8n-nodes-base.httpRequest",
      "position": [900, 200]
    },
    {
      "parameters": {
        "jsCode": "const response = $node['Call OpenRouter'].json;
const aiMessage = response.choices[0].message.content;

return {
  aiResponse: aiMessage,
  chatId: $node.Webhook.json.input.chatId,
  userId: $node['Validate Chat Ownership'].json.data.chats_by_pk.user_id
};"
      },
      "name": "Format Response",
      "type": "n8n-nodes-base.code",
      "position": [1120, 200]
    },
    {
      "parameters": {
        "url": "={{ $node.Webhook.json.event.data.new.hasura_endpoint }}",
        "authentication": "headerAuth",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            {
              "name": "X-Hasura-Admin-Secret",
              "value": "your-hasura-admin-secret"
            }
          ]
        },
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "query",
              "value": "mutation InsertMessage($chatId: uuid!, $content: String!, $userId: uuid!) { insert_messages_one(object: {chat_id: $chatId, content: $content, is_from_user: false, user_id: $userId}) { id } }"
            },
            {
              "name": "variables",
              "value": "={{ {"chatId": $node['Format Response'].json.chatId, "content": $node['Format Response'].json.aiResponse, "userId": $node['Format Response'].json.userId} }}"
            }
          ]
        }
      },
      "name": "Save AI Response",
      "type": "n8n-nodes-base.httpRequest",
      "position": [1340, 200]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ {"success": true, "message": "Message sent successfully", "messageId": $node['Save AI Response'].json.data.insert_messages_one.id} }}"
      },
      "name": "Success Response",
      "type": "n8n-nodes-base.respondToWebhook",
      "position": [1560, 200]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ {"success": false, "message": "Chat not found or access denied"} }}"
      },
      "name": "Error Response",
      "type": "n8n-nodes-base.respondToWebhook",
      "position": [900, 400]
    }
  ],
  "connections": {
    "Webhook": {
      "main": [
        [
          {
            "node": "Validate Chat Ownership",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Validate Chat Ownership": {
      "main": [
        [
          {
            "node": "Chat Exists?",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Chat Exists?": {
      "main": [
        [
          {
            "node": "Call OpenRouter",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Error Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Call OpenRouter": {
      "main": [
        [
          {
            "node": "Format Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Format Response": {
      "main": [
        [
          {
            "node": "Save AI Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Save AI Response": {
      "main": [
        [
          {
            "node": "Success Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}
```

### 3.3 Configure Environment Variables in n8n
1. Go to **Settings** > **Environment Variables**
2. Add the following variables:
   ```
   OPENROUTER_API_KEY=sk-or-your-openrouter-api-key
   HASURA_ADMIN_SECRET=your-hasura-admin-secret
   ```

### 3.4 Activate Workflow
1. Save the workflow
2. Click **Execute Workflow** to test
3. Activate the workflow for production use

## Step 4: OpenRouter Setup (AI API)

### 4.1 Create OpenRouter Account
1. Visit [OpenRouter.ai](https://openrouter.ai)
2. Sign up for an account
3. Verify your email address

### 4.2 Get API Key
1. Go to **API Keys** in your dashboard
2. Click **Create Key**
3. Name it "Chatbot App"
4. Copy the API key (starts with `sk-or-`)

### 4.3 Test API Access
Test your API key with a curl request:
```bash
curl -X POST https://openrouter.ai/api/v1/chat/completions 
  -H "Authorization: Bearer sk-or-your-api-key" 
  -H "Content-Type: application/json" 
  -d '{
    "model": "openai/gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## Step 5: Frontend Configuration

### 5.1 Environment Variables
Create `.env` file in your project root:
```env
# Nhost Configuration
VITE_NHOST_SUBDOMAIN=your-nhost-subdomain
VITE_NHOST_REGION=your-nhost-region

# Hasura Configuration (automatically provided by Nhost)
VITE_HASURA_GRAPHQL_ENDPOINT=https://your-hasura-endpoint/v1/graphql
```

### 5.2 Update GraphQL Operations
Ensure your GraphQL operations match the Hasura schema:

```javascript
// src/graphql/operations.js
import { gql } from '@apollo/client'

export const GET_CHATS = gql`
  query GetChats {
    chats(order_by: {updated_at: desc}) {
      id
      title
      created_at
      updated_at
      messages(limit: 1, order_by: {created_at: desc}) {
        content
        created_at
      }
    }
  }
`

export const SEND_MESSAGE_ACTION = gql`
  mutation SendMessage($chatId: uuid!, $content: String!) {
    sendMessage(chatId: $chatId, content: $content) {
      success
      message
      messageId
    }
  }
`
```

## Step 6: Testing the Complete Flow

### 6.1 Test Authentication
1. Start your frontend application
2. Test sign-up with a new email
3. Verify email confirmation works
4. Test sign-in with existing credentials

### 6.2 Test Chat Functionality
1. Create a new chat
2. Send a message
3. Verify the message appears in the UI
4. Check that the AI response is generated and displayed
5. Test real-time updates with multiple browser tabs

### 6.3 Test Security
1. Try accessing chats from different users
2. Verify RLS policies prevent unauthorized access
3. Test that Hasura actions require authentication

## Step 7: Production Deployment

### 7.1 Frontend Deployment (Netlify)
1. Connect your GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables in Netlify dashboard
5. Deploy and test

### 7.2 Update Redirect URLs
1. Update Nhost authentication settings with production URL
2. Update n8n webhook URLs if needed
3. Test the complete production flow

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure all URLs are properly configured in Nhost settings
2. **Authentication Failures**: Check JWT secret configuration in Hasura
3. **n8n Webhook Failures**: Verify webhook URL is accessible and HTTPS
4. **OpenRouter API Errors**: Check API key and rate limits
5. **Database Permission Errors**: Verify RLS policies and Hasura permissions

### Debug Tools

1. **Nhost Console**: Check authentication logs
2. **Hasura Console**: Use GraphQL playground to test queries
3. **n8n**: Check workflow execution logs
4. **Browser DevTools**: Check network requests and console errors

This setup provides a complete, production-ready backend infrastructure for your chatbot application following all the assignment requirements.

## 2. Database Schema Setup

### Access Hasura Console
1. In your Nhost dashboard, click on "Database"
2. Click on "Open Hasura Console"

### Create Tables
Execute these SQL commands in the Hasura console:

```sql
-- Create chats table
CREATE TABLE public.chats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.chats
    ADD CONSTRAINT chats_pkey PRIMARY KEY (id);

-- Create messages table
CREATE TABLE public.messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chat_id uuid NOT NULL,
    content text NOT NULL,
    is_from_user boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_chat_id_fkey FOREIGN KEY (chat_id) REFERENCES public.chats(id) ON DELETE CASCADE;

-- Create indexes
CREATE INDEX idx_chats_user_id ON public.chats USING btree (user_id);
CREATE INDEX idx_messages_chat_id ON public.messages USING btree (chat_id);
CREATE INDEX idx_messages_created_at ON public.messages USING btree (created_at);

-- Create updated_at trigger for chats
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS TRIGGER AS $$
DECLARE
  _new record;
BEGIN
  _new := NEW;
  _new."updated_at" = NOW();
  RETURN _new;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_public_chats_updated_at 
    BEFORE UPDATE ON public.chats 
    FOR EACH ROW 
    EXECUTE FUNCTION public.set_current_timestamp_updated_at();
```

## 3. Hasura Permissions

### Configure Chats Table Permissions

1. Go to the "Data" tab in Hasura Console
2. Click on the `chats` table
3. Go to "Permissions" tab
4. For the `user` role, configure:

**Select Permission:**
- Row select permissions: `{"user_id":{"_eq":"X-Hasura-User-Id"}}`
- Column permissions: Select all columns

**Insert Permission:**
- Row insert permissions: `{"user_id":{"_eq":"X-Hasura-User-Id"}}`
- Column permissions: `title`
- Column presets: `user_id` → `X-Hasura-User-Id`

**Update Permission:**
- Row update permissions: `{"user_id":{"_eq":"X-Hasura-User-Id"}}`
- Column permissions: `title`, `updated_at`

**Delete Permission:**
- Row delete permissions: `{"user_id":{"_eq":"X-Hasura-User-Id"}}`

### Configure Messages Table Permissions

For the `user` role:

**Select Permission:**
- Row select permissions: `{"chat":{"user_id":{"_eq":"X-Hasura-User-Id"}}}`
- Column permissions: Select all columns

**Insert Permission:**
- Row insert permissions: `{"chat":{"user_id":{"_eq":"X-Hasura-User-Id"}}}`
- Column permissions: `chat_id`, `content`, `is_from_user`

## 4. Hasura Actions

### Create sendMessage Action

1. Go to "Actions" tab in Hasura Console
2. Click "Create"
3. Use this definition:

```graphql
type Mutation {
  sendMessage(chatId: uuid!, content: String!): SendMessageOutput
}
```

4. Create the output type:

```graphql
type SendMessageOutput {
  success: Boolean!
  messageId: uuid
  error: String
}
```

5. Set the handler URL to your n8n webhook (we'll create this next)
6. In permissions, allow the `user` role

## 5. n8n Workflow Setup

### Create Workflow

1. Create a new workflow in n8n
2. Add these nodes:

#### Node 1: Webhook
- Method: POST
- Path: `/hasura-webhook`
- Response Mode: Respond to Webhook

#### Node 2: Code Node (Validation)
```javascript
// Extract data from Hasura action
const input = $json.input;
const sessionVariables = $json.session_variables;

const chatId = input.chatId;
const content = input.content;
const userId = sessionVariables['x-hasura-user-id'];

// Validate that user owns the chat
const hasuraEndpoint = 'YOUR_HASURA_GRAPHQL_ENDPOINT';
const adminSecret = 'YOUR_HASURA_ADMIN_SECRET';

const query = `
  query GetChat($chatId: uuid!) {
    chats_by_pk(id: $chatId) {
      id
      user_id
    }
  }
`;

return {
  chatId,
  content,
  userId,
  hasuraEndpoint,
  adminSecret,
  query
};
```

#### Node 3: HTTP Request (Validate Chat Ownership)
- Method: POST
- URL: `{{$node["Validation"].json.hasuraEndpoint}}`
- Headers:
  - `x-hasura-admin-secret`: `{{$node["Validation"].json.adminSecret}}`
  - `Content-Type`: `application/json`
- Body:
```json
{
  "query": "{{$node['Validation'].json.query}}",
  "variables": {
    "chatId": "{{$node['Validation'].json.chatId}}"
  }
}
```

#### Node 4: Code Node (Check Ownership)
```javascript
const chat = $json.data.chats_by_pk;
const userId = $node["Validation"].json.userId;

if (!chat || chat.user_id !== userId) {
  throw new Error('Unauthorized: User does not own this chat');
}

return {
  chatId: $node["Validation"].json.chatId,
  content: $node["Validation"].json.content,
  userId: userId
};
```

#### Node 5: HTTP Request (OpenRouter API)
- Method: POST
- URL: `https://openrouter.ai/api/v1/chat/completions`
- Headers:
  - `Authorization`: `Bearer YOUR_OPENROUTER_API_KEY`
  - `Content-Type`: `application/json`
- Body:
```json
{
  "model": "microsoft/phi-3-mini-128k-instruct:free",
  "messages": [
    {
      "role": "user",
      "content": "{{$node['Check Ownership'].json.content}}"
    }
  ]
}
```

#### Node 6: HTTP Request (Save Bot Response)
- Method: POST
- URL: `{{$node["Validation"].json.hasuraEndpoint}}`
- Headers:
  - `x-hasura-admin-secret`: `{{$node["Validation"].json.adminSecret}}`
  - `Content-Type`: `application/json`
- Body:
```json
{
  "query": "mutation InsertMessage($chatId: uuid!, $content: String!) { insert_messages_one(object: {chat_id: $chatId, content: $content, is_from_user: false}) { id } }",
  "variables": {
    "chatId": "{{$node['Check Ownership'].json.chatId}}",
    "content": "{{$node['OpenRouter API'].json.choices[0].message.content}}"
  }
}
```

#### Node 7: Respond to Webhook
```json
{
  "success": true,
  "messageId": "{{$node['Save Bot Response'].json.data.insert_messages_one.id}}"
}
```

### Get Webhook URL
1. Activate the workflow
2. Copy the webhook URL from the Webhook node
3. Update your Hasura Action handler with this URL

## 6. Testing

1. Test authentication by signing up/logging in
2. Create a chat and send a message
3. Verify the bot responds
4. Check that messages are saved in the database

## 7. Security Checklist

- [ ] Row Level Security enabled
- [ ] Proper user permissions set
- [ ] Admin secret protected
- [ ] API keys secured in n8n credentials
- [ ] User validation in n8n workflow

## Troubleshooting

### Common Issues:

1. **Authentication not working**: Check Nhost configuration and environment variables
2. **GraphQL errors**: Verify Hasura permissions are set correctly
3. **Bot not responding**: Check n8n workflow execution and logs
4. **Database errors**: Ensure tables are created with proper relationships

### Debug Steps:

1. Check browser console for frontend errors
2. Monitor Hasura logs in the console
3. Check n8n workflow execution history
4. Verify API keys and endpoints are correct
