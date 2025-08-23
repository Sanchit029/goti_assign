// Mock implementation for development/demo purposes
import { useState, createContext, useContext } from 'react'

// Create a context for mock authentication state
const MockAuthContext = createContext()

// Mock authentication provider
export function MockAuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const signIn = async (email, password) => {
    setIsLoading(true)
    console.log('Mock sign in:', email, password)
    
    // Simulate API call delay
    setTimeout(() => {
      setUser({ id: '1', email })
      setIsAuthenticated(true)
      setIsLoading(false)
    }, 1000)
    
    return { error: null, user: { id: '1', email } }
  }

  const signUp = async (email, password) => {
    setIsLoading(true)
    console.log('Mock sign up:', email, password)
    
    // Simulate API call delay
    setTimeout(() => {
      setUser({ id: '1', email })
      setIsAuthenticated(true)
      setIsLoading(false)
    }, 1000)
    
    return { error: null, user: { id: '1', email } }
  }

  const signOut = () => {
    setUser(null)
    setIsAuthenticated(false)
    console.log('Mock sign out')
  }

  return (
    <MockAuthContext.Provider value={{ 
      isAuthenticated, 
      user, 
      isLoading, 
      signIn, 
      signUp, 
      signOut 
    }}>
      {children}
    </MockAuthContext.Provider>
  )
}

function useMockAuth() {
  const context = useContext(MockAuthContext)
  if (!context) {
    throw new Error('useMockAuth must be used within MockAuthProvider')
  }
  return context
}

// Mock providers
export function NhostProvider({ children }) {
  return <MockAuthProvider>{children}</MockAuthProvider>
}

export function NhostApolloProvider({ children }) {
  return <>{children}</>
}

// Mock hooks using the context
export function useAuthenticationStatus() {
  const { isAuthenticated, isLoading } = useMockAuth()
  return { isAuthenticated, isLoading }
}

export function useUserData() {
  const { user } = useMockAuth()
  return user
}

export function useSignOut() {
  const { signOut } = useMockAuth()
  return { signOut }
}

export function useSignInEmailPassword() {
  const { signIn, isLoading } = useMockAuth()
  return {
    signInEmailPassword: signIn,
    isLoading,
    error: null
  }
}

export function useSignUpEmailPassword() {
  const { signUp, isLoading } = useMockAuth()
  return {
    signUpEmailPassword: signUp,
    isLoading,
    error: null
  }
}
