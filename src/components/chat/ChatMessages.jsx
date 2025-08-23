import { useQuery, useSubscription, useMutation } from '../../lib/mock-apollo.js'
import { GET_MESSAGES, MESSAGES_SUBSCRIPTION, SEND_MESSAGE, INSERT_MESSAGE } from '../../graphql/operations.js'
import { useState, useRef, useEffect } from 'react'

const ChatIcon = () => (
  <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 25C20 22.2386 22.2386 20 25 20H55C57.7614 20 60 22.2386 60 25V45C60 47.7614 57.7614 50 55 50H30L20 60V25Z" 
          stroke="currentColor" strokeWidth="3" fill="none"/>
    <circle cx="30" cy="35" r="2.5" fill="currentColor"/>
    <circle cx="40" cy="35" r="2.5" fill="currentColor"/>
    <circle cx="50" cy="35" r="2.5" fill="currentColor"/>
  </svg>
)

export default function ChatMessages({ chatId }) {
  const [newMessage, setNewMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const messagesEndRef = useRef(null)

  const { data, loading, error, refetch } = useQuery(GET_MESSAGES, {
    variables: { chatId },
    skip: !chatId,
  })

  const { data: subscriptionData } = useSubscription(MESSAGES_SUBSCRIPTION, {
    variables: { chatId },
    skip: !chatId,
  })

  const [sendMessage] = useMutation(SEND_MESSAGE)
  const [insertMessage] = useMutation(INSERT_MESSAGE)

  // Force refresh every 1 second to show new messages
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1)
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [data, subscriptionData, refreshTrigger])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !chatId || isSubmitting) return

    const messageContent = newMessage.trim()
    setNewMessage('')
    setIsSubmitting(true)

    try {
      // First, insert the user message directly
      await insertMessage({
        variables: {
          chatId,
          content: messageContent,
          isUser: true,
        },
      })

      // Force refresh to show the new message immediately
      setRefreshTrigger(prev => prev + 1)

      // Then trigger the chatbot via Hasura Action
      await sendMessage({
        variables: {
          chatId,
          content: messageContent,
        },
      })
      
      // Force another refresh for AI response
      setTimeout(() => {
        setRefreshTrigger(prev => prev + 1)
      }, 2000)
      
    } catch (err) {
      console.error('Error sending message:', err)
      // Restore the message if there was an error
      setNewMessage(messageContent)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="welcome-message">
        <div className="loading-spinner"></div>
        <p>Loading messages...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="welcome-message">
        <p style={{color: '#f56565'}}>Error loading messages</p>
        <p style={{fontSize: '14px', marginTop: '4px'}}>{error.message}</p>
      </div>
    )
  }

  if (!chatId) {
    return (
      <div className="welcome-message" style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          marginBottom: '24px',
          color: '#9ca3af'
        }}>
          <ChatIcon />
        </div>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          background: 'linear-gradient(to right, #2563eb, #9333ea)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '16px'
        }}>
          ChatBot AI
        </h1>
        <h3>Welcome to ChatBot AI!</h3>
        <p>Experience intelligent conversations powered by advanced AI technology.</p>
        <p style={{ fontSize: '14px', color: '#6b7280' }}>Select a chat from the sidebar or create a new one to start chatting!</p>
      </div>
    )
  }

  const chat = data?.chat
  const messages = subscriptionData?.messages || data?.messages || chat?.messages || []

  return (
    <>
      {/* Chat Header */}
      {chat && (
        <div className="chat-header">
          <h1>{chat.title}</h1>
          <p className="chat-date-info">
            Created {new Date(chat.created_at).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="welcome-message">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message-row ${message.is_from_user ? 'user' : 'bot'}`}
              >
                <div className={`message-bubble ${message.is_from_user ? 'user' : 'bot'}`}>
                  <div className="message-content">{message.content}</div>
                  <div className="message-time">
                    {new Date(message.created_at).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="message-input-container">
        <form onSubmit={handleSubmit} className="message-form">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="message-input"
            disabled={isSubmitting}
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || isSubmitting}
            className="send-btn"
          >
            {isSubmitting ? (
              <div className="loading-spinner"></div>
            ) : (
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </form>
      </div>
    </>
  )
}
