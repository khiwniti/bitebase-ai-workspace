'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LoginForm } from '@/components/auth/LoginForm'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { useAuth } from '@/lib/auth/context'

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/lab') // Redirect to main app after auth
    }
  }, [isAuthenticated, router])

  const handleAuthSuccess = () => {
    router.push('/lab')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (isAuthenticated) {
    return null // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* BiteBase Logo/Brand */}
        <div className="text-center">
          <div className="mx-auto h-12 w-auto flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-600">🥂</span>
            <span className="ml-2 text-2xl font-bold text-gray-900">BiteBase</span>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Bangkok F&B Market Intelligence Platform
          </p>
        </div>

        {/* Auth Forms */}
        <div className="bg-white py-8 px-6 shadow-lg rounded-lg">
          {mode === 'login' ? (
            <LoginForm
              onSuccess={handleAuthSuccess}
              onRegisterClick={() => setMode('register')}
            />
          ) : (
            <RegisterForm
              onSuccess={handleAuthSuccess}
              onLoginClick={() => setMode('login')}
            />
          )}
        </div>

        {/* Features Preview */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            What you'll get access to:
          </h3>
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-lg">🔬</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">BiteBase Lab</p>
                <p className="text-sm text-gray-600">AI-powered data research and web scraping</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-lg">📊</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Analytics Notebook</p>
                <p className="text-sm text-gray-600">Market research with 4Ps framework</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-lg">🏗️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Bangkok F&B Data</p>
                <p className="text-sm text-gray-600">Comprehensive restaurant and café insights</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}