# Database Schema & Permissions Setup

This document outlines the complete database schema and Row-Level Security (RLS) configuration for the chatbot application.

## Tables Structure

### 1. Users Table (Managed by Nhost Auth)
```sql
-- This table is automatically managed by Nhost Auth
-- Contains user authentication data
```

### 2. Chats Table
```sql
CREATE TABLE public.chats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chats_pkey PRIMARY KEY (id),
    CONSTRAINT chats_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Add indexes for performance
CREATE INDEX chats_user_id_idx ON public.chats USING btree (user_id);
CREATE INDEX chats_updated_at_idx ON public.chats USING btree (updated_at DESC);
```

### 3. Messages Table
```sql
CREATE TABLE public.messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chat_id uuid NOT NULL,
    content text NOT NULL,
    is_from_user boolean NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_id uuid NOT NULL,
    CONSTRAINT messages_pkey PRIMARY KEY (id),
    CONSTRAINT messages_chat_id_fkey FOREIGN KEY (chat_id) REFERENCES public.chats(id) ON DELETE CASCADE,
    CONSTRAINT messages_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Add indexes for performance
CREATE INDEX messages_chat_id_idx ON public.messages USING btree (chat_id);
CREATE INDEX messages_created_at_idx ON public.messages USING btree (created_at DESC);
CREATE INDEX messages_user_id_idx ON public.messages USING btree (user_id);
```

## Row-Level Security (RLS) Policies

### Enable RLS on Tables
```sql
-- Enable RLS on chats table
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;

-- Enable RLS on messages table
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
```

### Chats Table Policies
```sql
-- Allow users to view only their own chats
CREATE POLICY "Users can view own chats" ON public.chats
    FOR SELECT USING (auth.uid() = user_id);

-- Allow users to insert their own chats
CREATE POLICY "Users can insert own chats" ON public.chats
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own chats
CREATE POLICY "Users can update own chats" ON public.chats
    FOR UPDATE USING (auth.uid() = user_id);

-- Allow users to delete their own chats
CREATE POLICY "Users can delete own chats" ON public.chats
    FOR DELETE USING (auth.uid() = user_id);
```

### Messages Table Policies
```sql
-- Allow users to view messages from their own chats
CREATE POLICY "Users can view own messages" ON public.messages
    FOR SELECT USING (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.chats 
            WHERE chats.id = messages.chat_id 
            AND chats.user_id = auth.uid()
        )
    );

-- Allow users to insert messages to their own chats
CREATE POLICY "Users can insert own messages" ON public.messages
    FOR INSERT WITH CHECK (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.chats 
            WHERE chats.id = chat_id 
            AND chats.user_id = auth.uid()
        )
    );

-- Allow users to update their own messages
CREATE POLICY "Users can update own messages" ON public.messages
    FOR UPDATE USING (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.chats 
            WHERE chats.id = messages.chat_id 
            AND chats.user_id = auth.uid()
        )
    );

-- Allow users to delete their own messages
CREATE POLICY "Users can delete own messages" ON public.messages
    FOR DELETE USING (
        auth.uid() = user_id AND 
        EXISTS (
            SELECT 1 FROM public.chats 
            WHERE chats.id = messages.chat_id 
            AND chats.user_id = auth.uid()
        )
    );
```

## Hasura Permissions Configuration

### User Role Permissions

#### Chats Table Permissions
```json
{
  "role": "user",
  "permission": {
    "columns": ["id", "title", "user_id", "created_at", "updated_at"],
    "filter": {
      "user_id": {
        "_eq": "X-Hasura-User-Id"
      }
    },
    "allow_aggregations": false
  }
}
```

#### Messages Table Permissions
```json
{
  "role": "user",
  "permission": {
    "columns": ["id", "chat_id", "content", "is_from_user", "created_at", "user_id"],
    "filter": {
      "_and": [
        {
          "user_id": {
            "_eq": "X-Hasura-User-Id"
          }
        },
        {
          "chat": {
            "user_id": {
              "_eq": "X-Hasura-User-Id"
            }
          }
        }
      ]
    },
    "allow_aggregations": false
  }
}
```

## Functions and Triggers

### Update Timestamp Function
```sql
-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for chats table
CREATE TRIGGER update_chats_updated_at 
    BEFORE UPDATE ON public.chats 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
```

### Chat Ownership Validation Function
```sql
-- Function to validate chat ownership before message operations
CREATE OR REPLACE FUNCTION validate_chat_ownership()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if the chat belongs to the current user
    IF NOT EXISTS (
        SELECT 1 FROM public.chats 
        WHERE id = NEW.chat_id 
        AND user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Chat does not belong to the current user';
    END IF;
    
    -- Ensure user_id matches the authenticated user
    NEW.user_id := auth.uid();
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for messages table
CREATE TRIGGER validate_message_chat_ownership 
    BEFORE INSERT ON public.messages 
    FOR EACH ROW 
    EXECUTE FUNCTION validate_chat_ownership();
```

## Hasura Actions Setup

### sendMessage Action
```yaml
# Action Definition
name: sendMessage
definition:
  kind: synchronous
  handler: https://your-n8n-instance.com/webhook/hasura-sendMessage
  forward_client_headers: true
  headers:
    - name: X-Hasura-Admin-Secret
      value_from_env: HASURA_ADMIN_SECRET
permissions:
  - role: user
comment: Sends a message and triggers AI response
```

### Action GraphQL Schema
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

## Environment Variables Required

```env
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Nhost Configuration
NHOST_SUBDOMAIN=your-subdomain
NHOST_REGION=your-region

# Hasura Configuration
HASURA_GRAPHQL_ENDPOINT=https://your-hasura-instance.com/v1/graphql
HASURA_ADMIN_SECRET=your-admin-secret
HASURA_GRAPHQL_JWT_SECRET={"type":"HS256","key":"your-jwt-secret"}

# n8n Configuration
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/hasura-sendMessage

# OpenRouter Configuration
OPENROUTER_API_KEY=sk-or-your-openrouter-api-key
```

## Security Considerations

1. **Authentication Required**: All operations require valid JWT tokens from Nhost
2. **Row-Level Security**: Users can only access their own data
3. **Permission Validation**: Hasura validates all operations against user permissions
4. **Chat Ownership**: Messages can only be added to chats owned by the user
5. **API Key Security**: OpenRouter API key is stored securely in n8n environment
6. **HTTPS Only**: All communication uses HTTPS encryption

## Testing Database Setup

```sql
-- Test user data (replace with actual user IDs from Nhost)
INSERT INTO public.chats (id, title, user_id) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'General Chat', '123e4567-e89b-12d3-a456-426614174000'),
('550e8400-e29b-41d4-a716-446655440001', 'Technical Discussion', '123e4567-e89b-12d3-a456-426614174000');

-- Test message data
INSERT INTO public.messages (chat_id, content, is_from_user, user_id) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'Hello, how are you?', true, '123e4567-e89b-12d3-a456-426614174000'),
('550e8400-e29b-41d4-a716-446655440000', 'I am doing well, thank you for asking! How can I help you today?', false, '123e4567-e89b-12d3-a456-426614174000');
```

This schema ensures complete data isolation between users while providing all the functionality required for the chatbot application.
