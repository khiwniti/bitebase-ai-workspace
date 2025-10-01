'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { LoginForm } from './LoginForm'
import { RegisterForm } from './RegisterForm'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: (user: any) => void
  defaultMode?: 'login' | 'register'
}

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  defaultMode = 'login'
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode)

  const handleSuccess = (user: any) => {
    onSuccess?.(user)
    onClose()
  }

  const switchToRegister = () => setMode('register')
  const switchToLogin = () => setMode('login')

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="sr-only">
          {mode === 'login' ? 'Sign in to BiteBase' : 'Join BiteBase'}
        </DialogTitle>

        {mode === 'login' ? (
          <LoginForm
            onSuccess={handleSuccess}
            onRegisterClick={switchToRegister}
          />
        ) : (
          <RegisterForm
            onSuccess={handleSuccess}
            onLoginClick={switchToLogin}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}