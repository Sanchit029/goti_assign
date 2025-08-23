// Mock Apollo Client for demo purposes

export function useQuery(query, options) {
  // Check which query is being called based on the variables or query structure
  const queryString = query?.loc?.source?.body || ''
  
  if (queryString.includes('GetMessages')) {
    // Mock response for GET_MESSAGES query
    return {
      data: {
        messages: [
          {
            id: '1',
            content: 'Hello! How can I help you today?',
            is_user: false,
            created_at: new Date(Date.now() - 300000).toISOString(),
            chat_id: options?.variables?.chatId || '1'
          },
          {
            id: '2',
            content: 'Hi there! I need some help.',
            is_user: true,
            created_at: new Date(Date.now() - 240000).toISOString(),
            chat_id: options?.variables?.chatId || '1'
          },
          {
            id: '3',
            content: 'Sure! What can I assist you with?',
            is_user: false,
            created_at: new Date(Date.now() - 180000).toISOString(),
            chat_id: options?.variables?.chatId || '1'
          }
        ]
      },
      loading: false,
      error: null,
      refetch: () => Promise.resolve()
    }
  }
  
  // Default response for GET_CHATS query
  return {
    data: {
      chats: [
        {
          id: '1',
          title: 'Demo Chat',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          messages: [
            {
              id: '1',
              content: 'Welcome to the demo!',
              is_user: false,
              created_at: new Date().toISOString()
            }
          ]
        },
        {
          id: '2',
          title: 'Another Chat',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          updated_at: new Date(Date.now() - 86400000).toISOString(),
          messages: [
            {
              id: '4',
              content: 'Previous conversation',
              is_user: true,
              created_at: new Date(Date.now() - 86400000).toISOString()
            }
          ]
        }
      ]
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
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const mutationString = mutation?.loc?.source?.body || ''
    
    if (mutationString.includes('SendMessage')) {
      // Mock AI response after a delay
      setTimeout(() => {
        console.log('Mock AI response generated')
      }, 1000)
      
      return {
        data: {
          sendMessage: {
            success: true,
            message: 'Message sent successfully',
            messageId: Math.random().toString()
          }
        }
      }
    }
    
    if (mutationString.includes('InsertMessage')) {
      return {
        data: {
          insert_messages_one: {
            id: Math.random().toString(),
            content: options.variables?.content || 'Message',
            is_user: options.variables?.isUser || true,
            created_at: new Date().toISOString(),
            chat_id: options.variables?.chatId || '1'
          }
        }
      }
    }
    
    if (mutationString.includes('CreateChat')) {
      return {
        data: {
          insert_chats_one: {
            id: Math.random().toString(),
            title: options.variables?.title || 'New Chat',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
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

export function useSubscription(subscription, options) {
  // Mock subscription for real-time message updates
  return {
    data: {
      messages: [
        {
          id: '1',
          content: 'Hello! How can I help you today?',
          is_user: false,
          created_at: new Date(Date.now() - 300000).toISOString(),
          chat_id: options?.variables?.chatId || '1'
        },
        {
          id: '2',
          content: 'Hi there! I need some help.',
          is_user: true,
          created_at: new Date(Date.now() - 240000).toISOString(),
          chat_id: options?.variables?.chatId || '1'
        },
        {
          id: '3',
          content: 'Sure! What can I assist you with?',
          is_user: false,
          created_at: new Date(Date.now() - 180000).toISOString(),
          chat_id: options?.variables?.chatId || '1'
        }
      ]
    },
    loading: false,
    error: null
  }
}
