const API_BASE = '/api/auth'

/**
 * 用户注册
 * POST /api/auth/register
 */
export async function register({ username, email, password }) {
  const res = await fetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `注册失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 用户登录
 * POST /api/auth/login
 * 注意：请求体使用 form-urlencoded 格式
 */
export async function login({ username, password }) {
  const body = new URLSearchParams()
  body.append('username', username)
  body.append('password', password)

  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `登录失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
export async function getMe(token) {
  const res = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error(`获取用户信息失败 (${res.status})`)
  }
  return res.json()
}
