'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/form-input'
import { Button } from '@/components/ui/button'
import { authAPI } from '@/lib/auth/api'
import { AuthError, LoginCredentials } from '@/lib/auth/types'

interface LoginFormProps {
  onSuccess?: (user: any) => void
  onRegisterClick?: () => void
  className?: string
}

export function LoginForm({ onSuccess, onRegisterClick, className }: LoginFormProps) {
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    try {
      const response = await authAPI.login(credentials)
      if (response.success) {
        onSuccess?.(response.data.user)
      }
    } catch (error: any) {
      const authError = error as AuthError
      if (authError.field) {
        setErrors({ [authError.field]: authError.error })
      } else {
        setErrors({ general: authError.error || 'Login failed. Please try again.' })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof LoginCredentials) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCredentials(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  return (
    <div className={`w-full max-w-md space-y-6 ${className}`}>
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Sign in to BiteBase</h2>
        <p className="mt-2 text-gray-600">
          Access your Bangkok F&B market intelligence
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.general && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
            {errors.general}
          </div>
        )}

        <Input
          label="Email address"
          type="email"
          value={credentials.email}
          onChange={handleInputChange('email')}
          error={errors.email}
          placeholder="Enter your email"
          required
          autoComplete="email"
        />

        <Input
          label="Password"
          type="password"
          value={credentials.password}
          onChange={handleInputChange('password')}
          error={errors.password}
          placeholder="Enter your password"
          required
          autoComplete="current-password"
        />

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading || !credentials.email || !credentials.password}
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onRegisterClick}
            className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  )
}