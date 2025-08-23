import { gql } from '@apollo/client';

// Query to get all chats for the current user
export const GET_CHATS = gql`
  query GetChats {
    chats(order_by: { updated_at: desc }) {
      id
      title
      created_at
      updated_at
      messages(limit: 1, order_by: { created_at: desc }) {
        id
        content
        is_user
        created_at
      }
    }
  }
`;

// Query to get messages for a specific chat
export const GET_MESSAGES = gql`
  query GetMessages($chatId: uuid!) {
    messages(
      where: { chat_id: { _eq: $chatId } }
      order_by: { created_at: asc }
    ) {
      id
      content
      is_user
      created_at
      chat_id
    }
  }
`;

// Query to get a specific chat
export const GET_CHAT = gql`
  query GetChat($chatId: uuid!) {
    chats_by_pk(id: $chatId) {
      id
      title
      created_at
      updated_at
      user_id
    }
  }
`;

// Mutation to create a new chat
export const CREATE_CHAT = gql`
  mutation CreateChat($title: String!) {
    insert_chats_one(object: { title: $title }) {
      id
      title
      created_at
      updated_at
    }
  }
`;

// Mutation to insert a user message directly
export const INSERT_MESSAGE = gql`
  mutation InsertMessage($chatId: uuid!, $content: String!, $isUser: Boolean!) {
    insert_messages_one(object: { 
      chat_id: $chatId, 
      content: $content, 
      is_user: $isUser 
    }) {
      id
      content
      is_user
      created_at
      chat_id
    }
  }
`;

// Hasura Action to send a message (triggers n8n workflow for AI response)
export const SEND_MESSAGE = gql`
  mutation SendMessage($chatId: uuid!, $content: String!) {
    sendMessage(chatId: $chatId, content: $content) {
      success
      message
      messageId
    }
  }
`;

// Mutation to update chat title
export const UPDATE_CHAT_TITLE = gql`
  mutation UpdateChatTitle($chatId: uuid!, $title: String!) {
    update_chats_by_pk(
      pk_columns: { id: $chatId }
      _set: { title: $title }
    ) {
      id
      title
      updated_at
    }
  }
`;

// Mutation to delete a chat and its messages
export const DELETE_CHAT = gql`
  mutation DeleteChat($chatId: uuid!) {
    delete_messages(where: { chat_id: { _eq: $chatId } }) {
      affected_rows
    }
    delete_chats_by_pk(id: $chatId) {
      id
    }
  }
`;

// Subscription to listen for new messages in a specific chat
export const MESSAGES_SUBSCRIPTION = gql`
  subscription MessagesSubscription($chatId: uuid!) {
    messages(
      where: { chat_id: { _eq: $chatId } }
      order_by: { created_at: asc }
    ) {
      id
      content
      is_user
      created_at
      chat_id
    }
  }
`;

// Subscription to listen for all chats updates
export const CHATS_SUBSCRIPTION = gql`
  subscription ChatsSubscription {
    chats(order_by: { updated_at: desc }) {
      id
      title
      created_at
      updated_at
      messages(limit: 1, order_by: { created_at: desc }) {
        id
        content
        is_user
        created_at
      }
    }
  }
`;

// Subscription for real-time message updates in a chat
export const NEW_MESSAGE_SUBSCRIPTION = gql`
  subscription NewMessageSubscription($chatId: uuid!) {
    messages(
      where: { chat_id: { _eq: $chatId } }
      order_by: { created_at: desc }
      limit: 1
    ) {
      id
      content
      is_user
      created_at
      chat_id
    }
  }
`;

// Query to check if user owns a specific chat (for security)
export const CHECK_CHAT_OWNERSHIP = gql`
  query CheckChatOwnership($chatId: uuid!) {
    chats_by_pk(id: $chatId) {
      id
      user_id
    }
  }
`;

// Mutation to mark messages as read (optional feature)
export const MARK_MESSAGES_READ = gql`
  mutation MarkMessagesRead($chatId: uuid!) {
    update_messages(
      where: { 
        chat_id: { _eq: $chatId }
        is_user: { _eq: false }
      }
      _set: { read_at: "now()" }
    ) {
      affected_rows
    }
  }
`;

// Query to get user's chat statistics
export const GET_CHAT_STATS = gql`
  query GetChatStats {
    chats_aggregate {
      aggregate {
        count
      }
    }
    messages_aggregate {
      aggregate {
        count
      }
    }
    messages_aggregate(where: { is_user: { _eq: true } }) {
      aggregate {
        count
      }
    }
  }
`;

// Fragment for message fields (reusable)
export const MESSAGE_FRAGMENT = gql`
  fragment MessageFields on messages {
    id
    content
    is_user
    created_at
    chat_id
  }
`;

// Fragment for chat fields (reusable)
export const CHAT_FRAGMENT = gql`
  fragment ChatFields on chats {
    id
    title
    created_at
    updated_at
    user_id
  }
`;

// Query using fragments
export const GET_CHAT_WITH_MESSAGES = gql`
  ${CHAT_FRAGMENT}
  ${MESSAGE_FRAGMENT}
  query GetChatWithMessages($chatId: uuid!) {
    chats_by_pk(id: $chatId) {
      ...ChatFields
      messages(order_by: { created_at: asc }) {
        ...MessageFields
      }
    }
  }
`;

// Error handling helper for GraphQL operations
export const handleGraphQLError = (error) => {
  console.error('GraphQL Error:', error);
  
  if (error.networkError) {
    console.error('Network Error:', error.networkError);
    return 'Network error. Please check your connection.';
  }
  
  if (error.graphQLErrors && error.graphQLErrors.length > 0) {
    const firstError = error.graphQLErrors[0];
    console.error('GraphQL Error Details:', firstError);
    
    if (firstError.extensions?.code === 'permission-error') {
      return 'Permission denied. Please check your authentication.';
    }
    
    return firstError.message || 'An error occurred.';
  }
  
  return 'An unexpected error occurred.';
};

// Helper function to generate optimistic response for new messages
export const createOptimisticMessage = (content, chatId, isUser = true) => ({
  __typename: 'messages',
  id: `temp-${Date.now()}`,
  content,
  is_user: isUser,
  created_at: new Date().toISOString(),
  chat_id: chatId,
});

// Helper function to update Apollo cache after new message
export const updateCacheAfterMessage = (cache, { data }, chatId) => {
  try {
    const existingMessages = cache.readQuery({
      query: GET_MESSAGES,
      variables: { chatId },
    });

    if (existingMessages) {
      cache.writeQuery({
        query: GET_MESSAGES,
        variables: { chatId },
        data: {
          messages: [...existingMessages.messages, data.insert_messages_one],
        },
      });
    }
  } catch (error) {
    console.error('Error updating cache:', error);
  }
};
