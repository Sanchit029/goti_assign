// Mock Apollo Client for demo purposes

// Create a simple state management for messages
let mockMessages = [
  {
    id: '1',
    content: 'Hello! How can I help you today?',
    is_user: false,
    created_at: new Date(Date.now() - 300000).toISOString(),
    chat_id: '1'
  },
  {
    id: '2',
    content: 'Hi there! I need some help.',
    is_user: true,
    created_at: new Date(Date.now() - 240000).toISOString(),
    chat_id: '1'
  },
  {
    id: '3',
    content: 'Sure! What can I assist you with?',
    is_user: false,
    created_at: new Date(Date.now() - 180000).toISOString(),
    chat_id: '1'
  }
]

let mockChats = [
  {
    id: '1',
    title: 'Demo Chat',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    messages: []
  },
  {
    id: '2',
    title: 'Another Chat',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    messages: []
  }
]

// Add a listener system for real-time updates
const messageListeners = new Set()

function notifyMessageListeners() {
  messageListeners.forEach(listener => listener())
}

export function useQuery(query, options) {
  // Check which query is being called
  const queryString = query?.loc?.source?.body || ''
  
  if (queryString.includes('GetMessages')) {
    // Filter messages for the specific chat - always return fresh data
    const chatId = options?.variables?.chatId || '1'
    const chatMessages = [...mockMessages.filter(msg => msg.chat_id === chatId)]
    
    console.log(`useQuery GetMessages for chat ${chatId}:`, chatMessages.length, 'messages')
    
    return {
      data: {
        messages: chatMessages
      },
      loading: false,
      error: null,
      refetch: () => {
        // Return updated data when refetch is called
        const updatedMessages = [...mockMessages.filter(msg => msg.chat_id === chatId)]
        console.log('Refetch called, returning', updatedMessages.length, 'messages')
        return Promise.resolve({
          data: {
            messages: updatedMessages
          }
        })
      }
    }
  }
  
  // Default response for GET_CHATS query
  return {
    data: {
      chats: mockChats.map(chat => ({
        ...chat,
        messages: mockMessages.filter(msg => msg.chat_id === chat.id).slice(0, 1) // Latest message preview
      }))
    },
    loading: false,
    error: null,
    refetch: () => Promise.resolve()
  }
}

export function useMutation(mutation) {
  const mutationFn = async (options) => {
    console.log('Mock mutation called:', options)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const mutationString = mutation?.loc?.source?.body || ''
    
    if (mutationString.includes('InsertMessage')) {
      // Add the new message to our mock state
      const newMessage = {
        id: `msg_${Date.now()}`,
        content: options.variables?.content || 'Message',
        is_user: options.variables?.isUser || true,
        created_at: new Date().toISOString(),
        chat_id: options.variables?.chatId || '1'
      }
      
      mockMessages.push(newMessage)
      notifyMessageListeners()
      
      return {
        data: {
          insert_messages_one: newMessage
        }
      }
    }
    
    if (mutationString.includes('SendMessage')) {
      console.log('SendMessage mutation called with:', options.variables)
      
      // Mock AI response after a delay
      setTimeout(() => {
        const aiResponse = {
          id: `ai_${Date.now()}`,
          content: generateAIResponse(options.variables?.content),
          is_user: false,
          created_at: new Date().toISOString(),
          chat_id: options.variables?.chatId || '1'
        }
        
        console.log('Adding AI response to mockMessages:', aiResponse)
        mockMessages.push(aiResponse)
        console.log('Total messages now:', mockMessages.length)
        notifyMessageListeners()
        console.log('Mock AI response generated:', aiResponse.content)
      }, 1500)
      
      return {
        data: {
          sendMessage: {
            success: true,
            message: 'Message sent successfully',
            messageId: `action_${Date.now()}`
          }
        }
      }
    }
    
    if (mutationString.includes('CreateChat')) {
      const newChat = {
        id: `chat_${Date.now()}`,
        title: options.variables?.title || 'New Chat',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      mockChats.push(newChat)
      
      return {
        data: {
          insert_chats_one: newChat
        }
      }
    }
    
    // Default response
    return {
      data: {
        success: true
      }
    }
  }

  return [
    mutationFn,
    {
      loading: false,
      error: null
    }
  ]
}

// Simple AI response generator
function generateAIResponse(userMessage) {
  const responses = [
    "That's interesting! Can you tell me more about that?",
    "I understand. How can I help you with that?",
    "Great question! Let me think about that for a moment.",
    "I see what you mean. Here's what I think...",
    "That's a good point. Have you considered this approach?",
    "Thanks for sharing that with me. Here's my suggestion:",
    "I appreciate you bringing this up. Let me help you with that.",
    "That makes sense. Here's what I would recommend:"
  ]
  
  return responses[Math.floor(Math.random() * responses.length)]
}

export function useSubscription(subscription, options) {
  const chatId = options?.variables?.chatId || '1'
  const chatMessages = [...mockMessages.filter(msg => msg.chat_id === chatId)]
  
  console.log(`useSubscription for chat ${chatId}:`, chatMessages.length, 'messages')
  
  return {
    data: {
      messages: chatMessages
    },
    loading: false,
    error: null
  }
}
