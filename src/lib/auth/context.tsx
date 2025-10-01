'use client'

import { useState, useEffect, useContext, createContext, ReactNode } from 'react'
import { authAPI } from './api'
import { User, AuthState, AuthTokens } from './types'

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    tokens: null,
    isLoading: true,
    isAuthenticated: false
  })

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    setAuthState(prev => ({ ...prev, isLoading: true }))

    try {
      const tokens = authAPI.getTokens()
      if (!tokens) {
        setAuthState(prev => ({ ...prev, isLoading: false }))
        return
      }

      // Check if token is expired
      if (authAPI.isTokenExpired(tokens.accessToken)) {
        try {
          // Try to refresh the token
          const newTokens = await authAPI.refreshTokens()
          await loadCurrentUser(newTokens)
        } catch (error) {
          // Refresh failed, clear auth
          await logout()
        }
      } else {
        // Token is valid, load user
        await loadCurrentUser(tokens)
      }
    } catch (error) {
      console.error('Auth initialization failed:', error)
      setAuthState(prev => ({ ...prev, isLoading: false }))
    }
  }

  const loadCurrentUser = async (tokens: AuthTokens) => {
    try {
      const user = await authAPI.getCurrentUser()
      setAuthState({
        user,
        tokens,
        isLoading: false,
        isAuthenticated: true
      })
    } catch (error) {
      console.error('Failed to load current user:', error)
      await logout()
    }
  }

  const login = async (email: string, password: string) => {
    setAuthState(prev => ({ ...prev, isLoading: true }))

    try {
      const response = await authAPI.login({ email, password })
      if (response.success) {
        setAuthState({
          user: response.data.user,
          tokens: response.data.tokens,
          isLoading: false,
          isAuthenticated: true
        })
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }))
      throw error
    }
  }

  const register = async (name: string, email: string, password: string) => {
    setAuthState(prev => ({ ...prev, isLoading: true }))

    try {
      const response = await authAPI.register({ name, email, password })
      if (response.success) {
        setAuthState({
          user: response.data.user,
          tokens: response.data.tokens,
          isLoading: false,
          isAuthenticated: true
        })
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }))
      throw error
    }
  }

  const logout = async () => {
    setAuthState(prev => ({ ...prev, isLoading: true }))

    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Logout failed:', error)
    } finally {
      setAuthState({
        user: null,
        tokens: null,
        isLoading: false,
        isAuthenticated: false
      })
    }
  }

  const refreshAuth = async () => {
    try {
      const newTokens = await authAPI.refreshTokens()
      const user = await authAPI.getCurrentUser()
      setAuthState(prev => ({
        ...prev,
        user,
        tokens: newTokens
      }))
    } catch (error) {
      console.error('Auth refresh failed:', error)
      await logout()
    }
  }

  const contextValue: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    refreshAuth
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Higher-order component for protecting routes
interface AuthGuardProps {
  children: ReactNode
  fallback?: ReactNode
  requireAuth?: boolean
}

export function AuthGuard({
  children,
  fallback = null,
  requireAuth = true
}: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (requireAuth && !isAuthenticated) {
    return fallback || (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Authentication required
          </h2>
          <p className="text-gray-600">Please sign in to access this page.</p>
        </div>
      </div>
    )
  }

  if (!requireAuth && isAuthenticated) {
    return fallback || <div>Already authenticated</div>
  }

  return <>{children}</>
}