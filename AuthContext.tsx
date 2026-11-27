import { apiFetch } from '@/lib/api'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { getSession, loginUser, logoutUser, promoteLocalAdmin, registerUser, elevateWithCode, type User } from '@/lib/auth'

type RegisterInput = Omit<User, 'id' | 'createdAt' | 'progress'> & { password: string; captchaId?:string;captcha?:string }

type AuthContextValue = {
  user: User | null
  login: (email: string, password: string, challenge?: any) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => void
  promoteToAdmin: () => void
  elevate: (code: string) => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getSession)

  // Verify server session on mount
  useEffect(() => {
    const current = getSession()
    if (current) {
      apiFetch('/api/auth/me')
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data?.user) {
            setUser(data.user)
            localStorage.setItem('bionova_session_v1', JSON.stringify(data.user))
          } else { logoutUser(); setUser(null) }
        })
        .catch(() => {})
    }
  }, [])

  const login = async (email: string, password: string, challenge?: any) => {
    const u = await loginUser(email, password, challenge)
    setUser(u)
  }

  const register = async (input: RegisterInput) => {
    const u = await registerUser(input)
    setUser(u)
  }

  const logout = () => {
    logoutUser()
    setUser(null)
  }

  const promoteToAdmin = () => {
    if (user) {
      setUser(promoteLocalAdmin(user.id))
    }
  }

  const elevate = async (code: string) => {
    if (!user) throw new Error('لطفاً ابتدا وارد حساب خود شوید.')
    const upgraded = await elevateWithCode(user.email, code)
    setUser(upgraded)
  }

  const refreshUser = async () => {
    if (user) {
      const res = await apiFetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        if (data.user) {
          setUser(data.user)
          localStorage.setItem('bionova_session_v1', JSON.stringify(data.user))
        }
      }
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, promoteToAdmin, elevate, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth باید داخل AuthProvider استفاده شود.')
  return context
}
