import { useState } from 'react'
import ChatList from './chat/ChatList.jsx'
import ChatMessages from './chat/ChatMessages.jsx'
import { useAuth } from '../hooks/useAuth.js'

const ChatIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 10C8 8.89543 8.89543 8 10 8H22C23.1046 8 24 8.89543 24 10V18C24 19.1046 23.1046 20 22 20H12L8 24V10Z" 
          stroke="currentColor" strokeWidth="2" fill="none"/>
    <circle cx="12" cy="14" r="1" fill="currentColor"/>
    <circle cx="16" cy="14" r="1" fill="currentColor"/>
    <circle cx="20" cy="14" r="1" fill="currentColor"/>
  </svg>
)

export default function Layout() {
  const [selectedChatId, setSelectedChatId] = useState('1') // Set default chat ID
  const { user, signOut } = useAuth()

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        {/* Header with Logo and Title */}
        <div className="sidebar-header" style={{
          background: 'linear-gradient(to right, #2563eb, #9333ea)',
          padding: '16px',
          borderRight: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: 'white' }}>
              <ChatIcon />
            </div>
            <div>
              <h1 style={{ 
                fontSize: '20px', 
                fontWeight: 'bold', 
                color: 'white',
                margin: 0
              }}>ChatBot AI</h1>
              <p style={{ 
                fontSize: '14px', 
                color: '#dbeafe',
                margin: 0
              }}>Intelligent Conversations</p>
            </div>
          </div>
        </div>
        
        <div className="sidebar-title">
          <h2>Chats</h2>
          <button 
            className="new-chat-btn"
            onClick={() => {
              // This would trigger the ChatList's new chat form
              const chatList = document.querySelector('.chat-list');
              if (chatList) {
                const event = new CustomEvent('showNewChatForm');
                chatList.dispatchEvent(event);
              }
            }}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
        
        <div className="chat-list">
          <ChatList
            selectedChatId={selectedChatId}
            onSelectChat={setSelectedChatId}
          />
        </div>
        
        {/* User info and logout */}
        <div className="user-info">
          <div className="user-details">
            <p className="user-email">
              {user?.email}
            </p>
            <p className="user-status">
              Online
            </p>
          </div>
          <button
            onClick={signOut}
            className="logout-btn"
            title="Sign out"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="main-area">
        <ChatMessages chatId={selectedChatId} />
      </div>
    </div>
  )
}
