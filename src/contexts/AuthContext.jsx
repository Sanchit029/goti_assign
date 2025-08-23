import { createContext } from 'react'
import { useAuthenticationStatus, useUserData, useSignOut } from '../lib/mock-nhost.jsx'

const AuthContext = createContext()

export { AuthContext }

export function AuthProvider({ children }) {
  const { isAuthenticated, isLoading } = useAuthenticationStatus()
  const user = useUserData()
  const { signOut } = useSignOut()

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
