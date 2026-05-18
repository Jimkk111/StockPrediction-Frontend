import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { login as apiLogin, register as apiRegister, getMe } from '../services/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  // 初始化：有 token 时自动获取用户信息
  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    getMe(token)
      .then((u) => setUser(u))
      .catch(() => {
        // token 失效，清除
        localStorage.removeItem('token')
        setToken(null)
      })
      .finally(() => setLoading(false))
  }, [token])

  const login = useCallback(async ({ username, password }) => {
    const data = await apiLogin({ username, password })
    const newToken = data.access_token
    localStorage.setItem('token', newToken)
    setToken(newToken)
    const u = await getMe(newToken)
    setUser(u)
    return u
  }, [])

  const register = useCallback(async ({ username, email, password }) => {
    await apiRegister({ username, email, password })
    // 注册成功后自动登录
    await login({ username, password })
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
