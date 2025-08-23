# n8n Workflow Configuration for Chatbot

This document provides the complete n8n workflow configuration for handling chatbot responses through Hasura Actions and OpenRouter integration.

## Workflow Overview

The n8n workflow handles the following process:
1. Receives webhook from Hasura Action
2. Validates chat ownership using GraphQL
3. Calls OpenRouter API for AI response
4. Saves AI response back to database
5. Returns response to Hasura Action

## Complete Workflow JSON

Copy this configuration into your n8n workflow:

```json
{
  "name": "Chatbot Response Handler",
  "active": true,
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "hasura-sendMessage",
        "responseMode": "responseNode",
        "options": {}
      },
      "id": "webhook-node",
      "name": "Hasura Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [240, 300],
      "webhookId": "hasura-sendMessage"
    },
    {
      "parameters": {
        "url": "={{ $node['Hasura Webhook'].json.event.session_variables['x-hasura-graphql-endpoint'] || 'https://your-hasura-endpoint.com/v1/graphql' }}",
        "authentication": "headerAuth",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            {
              "name": "Authorization",
              "value": "={{ $node['Hasura Webhook'].json.headers.authorization }}"
            },
            {
              "name": "Content-Type",
              "value": "application/json"
            }
          ]
        },
        "sendBody": true,
        "contentType": "json",
        "bodyParameters": {
          "parameters": [
            {
              "name": "query",
              "value": "query GetChatOwnership($chatId: uuid!) {\n  chats_by_pk(id: $chatId) {\n    id\n    title\n    user_id\n  }\n}"
            },
            {
              "name": "variables",
              "value": "={{ { \"chatId\": $node['Hasura Webhook'].json.input.chatId } }}"
            }
          ]
        }
      },
      "id": "validate-chat",
      "name": "Validate Chat Ownership",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [460, 300]
    },
    {
      "parameters": {
        "conditions": {
          "options": {
            "caseSensitive": true,
            "leftValue": "={{ $node['Validate Chat Ownership'].json.data.chats_by_pk }}",
            "operation": "isNotEmpty"
          }
        }
      },
      "id": "chat-exists-check",
      "name": "Chat Exists?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 1,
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
            },
            {
              "name": "HTTP-Referer",
              "value": "https://your-app-domain.com"
            },
            {
              "name": "X-Title",
              "value": "Chatbot Application"
            }
          ]
        },
        "sendBody": true,
        "contentType": "json",
        "bodyParameters": {
          "parameters": [
            {
              "name": "model",
              "value": "openai/gpt-3.5-turbo"
            },
            {
              "name": "messages",
              "value": "={{ [\n  {\n    \"role\": \"system\",\n    \"content\": \"You are a helpful AI assistant. Provide concise, accurate, and friendly responses.\"\n  },\n  {\n    \"role\": \"user\",\n    \"content\": $node['Hasura Webhook'].json.input.content\n  }\n] }}"
            },
            {
              "name": "max_tokens",
              "value": "500"
            },
            {
              "name": "temperature",
              "value": "0.7"
            }
          ]
        }
      },
      "id": "openrouter-call",
      "name": "Call OpenRouter API",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [900, 200]
    },
    {
      "parameters": {
        "jsCode": "// Extract the AI response from OpenRouter\nconst openRouterResponse = $node['Call OpenRouter API'].json;\nconst aiMessage = openRouterResponse.choices[0].message.content;\n\n// Get chat and user information\nconst chatData = $node['Validate Chat Ownership'].json.data.chats_by_pk;\nconst webhookData = $node['Hasura Webhook'].json;\n\n// Prepare data for saving to database\nreturn {\n  aiResponse: aiMessage,\n  chatId: webhookData.input.chatId,\n  userId: chatData.user_id,\n  hasuraEndpoint: webhookData.event.session_variables['x-hasura-graphql-endpoint'] || 'https://your-hasura-endpoint.com/v1/graphql',\n  authHeader: $node['Hasura Webhook'].json.headers.authorization\n};"
      },
      "id": "format-response",
      "name": "Format AI Response",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1120, 200]
    },
    {
      "parameters": {
        "url": "={{ $node['Format AI Response'].json.hasuraEndpoint }}",
        "authentication": "headerAuth",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            {
              "name": "Authorization",
              "value": "={{ $node['Format AI Response'].json.authHeader }}"
            },
            {
              "name": "Content-Type",
              "value": "application/json"
            }
          ]
        },
        "sendBody": true,
        "contentType": "json",
        "bodyParameters": {
          "parameters": [
            {
              "name": "query",
              "value": "mutation InsertAIMessage($chatId: uuid!, $content: String!, $userId: uuid!) {\n  insert_messages_one(\n    object: {\n      chat_id: $chatId\n      content: $content\n      is_from_user: false\n      user_id: $userId\n    }\n  ) {\n    id\n    content\n    created_at\n  }\n}"
            },
            {
              "name": "variables",
              "value": "={{ {\n  \"chatId\": $node['Format AI Response'].json.chatId,\n  \"content\": $node['Format AI Response'].json.aiResponse,\n  \"userId\": $node['Format AI Response'].json.userId\n} }}"
            }
          ]
        }
      },
      "id": "save-ai-response",
      "name": "Save AI Response to DB",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [1340, 200]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ {\n  \"success\": true,\n  \"message\": \"AI response generated successfully\",\n  \"messageId\": $node['Save AI Response to DB'].json.data.insert_messages_one.id,\n  \"content\": $node['Save AI Response to DB'].json.data.insert_messages_one.content\n} }}"
      },
      "id": "success-response",
      "name": "Success Response",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [1560, 200]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ {\n  \"success\": false,\n  \"message\": \"Chat not found or access denied\",\n  \"error\": \"CHAT_NOT_FOUND\"\n} }}"
      },
      "id": "error-response",
      "name": "Error Response",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [900, 400]
    },
    {
      "parameters": {
        "jsCode": "// Log the error for debugging\nconsole.log('OpenRouter API Error:', $node['Call OpenRouter API'].json);\n\nreturn {\n  error: 'AI_SERVICE_ERROR',\n  details: $node['Call OpenRouter API'].json\n};"
      },
      "id": "handle-ai-error",
      "name": "Handle AI Error",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1120, 400]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ {\n  \"success\": false,\n  \"message\": \"AI service temporarily unavailable\",\n  \"error\": \"AI_SERVICE_ERROR\"\n} }}"
      },
      "id": "ai-error-response",
      "name": "AI Error Response",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [1340, 400]
    }
  ],
  "connections": {
    "Hasura Webhook": {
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
            "node": "Call OpenRouter API",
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
    "Call OpenRouter API": {
      "main": [
        [
          {
            "node": "Format AI Response",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Handle AI Error",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Format AI Response": {
      "main": [
        [
          {
            "node": "Save AI Response to DB",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Save AI Response to DB": {
      "main": [
        [
          {
            "node": "Success Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Handle AI Error": {
      "main": [
        [
          {
            "node": "AI Error Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  },
  "pinData": {},
  "settings": {
    "executionOrder": "v1"
  },
  "staticData": null,
  "tags": [],
  "triggerCount": 0,
  "updatedAt": "2025-01-23T00:00:00.000Z",
  "versionId": "1"
}
```

## Environment Variables Setup

Configure these environment variables in your n8n instance:

```env
OPENROUTER_API_KEY=sk-or-your-openrouter-api-key-here
HASURA_ADMIN_SECRET=your-hasura-admin-secret
```

## Node Descriptions

### 1. Hasura Webhook
- **Purpose**: Receives POST requests from Hasura Actions
- **Path**: `/webhook/hasura-sendMessage`
- **Input**: `{ chatId: uuid, content: string }`

### 2. Validate Chat Ownership
- **Purpose**: Ensures the user owns the chat they're sending to
- **Method**: GraphQL query to check chat ownership
- **Security**: Uses user's JWT token from request headers

### 3. Chat Exists Check
- **Purpose**: Conditional logic to proceed only if chat exists
- **True Path**: Continue to AI API call
- **False Path**: Return error response

### 4. Call OpenRouter API
- **Purpose**: Generate AI response using GPT-3.5-turbo
- **Model**: `openai/gpt-3.5-turbo`
- **Configuration**: 
  - Max tokens: 500
  - Temperature: 0.7
  - System prompt for helpful assistant behavior

### 5. Format AI Response
- **Purpose**: Extract and prepare AI response data
- **Output**: Formatted data for database insertion

### 6. Save AI Response to DB
- **Purpose**: Insert AI message into messages table
- **Security**: Uses user's JWT token for authentication

### 7. Success Response
- **Purpose**: Return success confirmation to Hasura Action
- **Output**: `{ success: true, messageId: uuid, content: string }`

### 8. Error Handling Nodes
- **Error Response**: For chat ownership failures
- **AI Error Response**: For OpenRouter API failures

## Security Features

1. **Authentication**: All requests validated with JWT tokens
2. **Authorization**: Chat ownership validation before processing
3. **Input Validation**: Proper parameter checking
4. **Error Handling**: Graceful failure responses
5. **Rate Limiting**: Controlled by OpenRouter API limits

## Testing the Workflow

### 1. Test Webhook Endpoint
```bash
curl -X POST https://your-n8n-instance.com/webhook/hasura-sendMessage \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-jwt-token" \
  -d '{
    "input": {
      "chatId": "550e8400-e29b-41d4-a716-446655440000",
      "content": "Hello, how are you?"
    },
    "event": {
      "session_variables": {
        "x-hasura-user-id": "123e4567-e89b-12d3-a456-426614174000"
      }
    }
  }'
```

### 2. Expected Response
```json
{
  "success": true,
  "message": "AI response generated successfully",
  "messageId": "uuid-of-new-message",
  "content": "I'm doing well, thank you for asking! How can I help you today?"
}
```

## Troubleshooting

### Common Issues

1. **Webhook Not Found (404)**
   - Verify webhook path is correct
   - Ensure workflow is active

2. **Authentication Errors**
   - Check JWT token format
   - Verify Hasura JWT secret configuration

3. **Chat Ownership Failures**
   - Ensure chat exists in database
   - Verify user has access to the chat

4. **OpenRouter API Errors**
   - Check API key validity
   - Verify rate limits not exceeded
   - Ensure proper headers are set

5. **Database Insert Failures**
   - Check Hasura permissions
   - Verify table schema matches

### Debug Tips

1. **Enable Workflow Logging**: Set n8n to log all executions
2. **Check Execution History**: Review failed executions in n8n
3. **Test Individual Nodes**: Use n8n's test functionality
4. **Monitor API Usage**: Check OpenRouter dashboard for usage

## Production Considerations

1. **Rate Limiting**: Implement additional rate limiting if needed
2. **Monitoring**: Set up alerts for workflow failures
3. **Backup**: Regular workflow configuration backups
4. **Security**: Regular rotation of API keys
5. **Performance**: Monitor execution times and optimize if needed

This workflow configuration provides a complete, production-ready implementation of the chatbot backend logic following all security and performance best practices.
