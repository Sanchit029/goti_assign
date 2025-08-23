import { useQuery, useMutation } from '../../lib/mock-apollo.js'
import { GET_CHATS, CREATE_CHAT } from '../../graphql/operations.js'
import { useState } from 'react'

export default function ChatList({ selectedChatId, onSelectChat }) {
  const [newChatTitle, setNewChatTitle] = useState('')
  const [showNewChatForm, setShowNewChatForm] = useState(false)

  const { data, loading, error, refetch } = useQuery(GET_CHATS)
  const [createChat, { loading: createLoading }] = useMutation(CREATE_CHAT)

  const handleCreateChat = async (e) => {
    e.preventDefault()
    if (!newChatTitle.trim()) return

    try {
      const result = await createChat({
        variables: { title: newChatTitle },
      })
      
      if (result.data?.insert_chats_one) {
        const newChatId = result.data.insert_chats_one.id
        onSelectChat(newChatId)
        setNewChatTitle('')
        setShowNewChatForm(false)
        refetch()
      }
    } catch (err) {
      console.error('Error creating chat:', err)
    }
  }

  if (loading) {
    return (
      <>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="loading-skeleton"></div>
        ))}
      </>
    )
  }

  if (error) {
    return (
      <div className="empty-state">
        <p style={{color: '#f56565'}}>Error loading chats</p>
        <button 
          onClick={() => refetch()} 
          className="btn-primary"
          style={{marginTop: '8px'}}
        >
          Try again
        </button>
      </div>
    )
  }

  const chats = data?.chats || []

  return (
    <>
      {showNewChatForm && (
        <form onSubmit={handleCreateChat} className="new-chat-form">
          <input
            type="text"
            placeholder="Chat title"
            value={newChatTitle}
            onChange={(e) => setNewChatTitle(e.target.value)}
            className="input-field"
            autoFocus
          />
          <div className="form-buttons">
            <button
              type="submit"
              disabled={createLoading || !newChatTitle.trim()}
              className="btn-primary"
            >
              {createLoading ? 'Creating...' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNewChatForm(false)
                setNewChatTitle('')
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {chats.length === 0 ? (
        <div className="empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.001 8.001 0 01-7.93-6.86c-.15-.62-.23-1.27-.23-1.94C5 8.448 8.448 5 12 5s7 3.448 7 7z" />
          </svg>
          <p>No chats yet</p>
          <p style={{fontSize: '14px'}}>Create your first chat to get started</p>
        </div>
      ) : (
        <>
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`chat-item ${selectedChatId === chat.id ? 'active' : ''}`}
            >
              <h3 className="chat-title">
                {chat.title}
              </h3>
              {chat.messages.length > 0 && (
                <p className="chat-preview">
                  {chat.messages[0].content}
                </p>
              )}
              <p className="chat-date">
                {new Date(chat.updated_at).toLocaleDateString()}
              </p>
            </button>
          ))}
        </>
      )}
      
      {!showNewChatForm && (
        <div style={{padding: '16px', borderTop: '1px solid rgba(0,0,0,0.1)'}}>
          <button
            onClick={() => setShowNewChatForm(true)}
            className="btn-primary"
            style={{width: '100%'}}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{width: '16px', height: '16px', marginRight: '8px'}}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Chat
          </button>
        </div>
      )}
    </>
  )
}
