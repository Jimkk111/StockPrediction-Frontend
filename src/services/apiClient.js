/**
 * 统一 API 客户端工具
 * 提取自 5 个 API 文件的重复 getAuthHeaders() / throwIfAuthError()
 */

/** 从 localStorage 读取 token，返回带鉴权的请求头 */
export function getAuthHeaders() {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

/** 获取纯 token 字符串（用于 WebSocket 等场景） */
export function getToken() {
  return localStorage.getItem('token')
}

/**
 * 401 拦截：抛出描述性错误
 * 全局 401 拦截在 AuthContext 层处理，API 层只需抛错即可
 */
export function throwIfAuthError(res) {
  if (res.status === 401) {
    throw new Error('登录已过期，请重新登录')
  }
}

/**
 * 通用响应处理：401 拦截 + 非 2xx 抛错
 * @param {Response} res - fetch Response 对象
 * @param {string} errorMsg - 业务错误提示前缀
 * @returns {Promise<object>} 解析后的 JSON
 */
export async function handleResponse(res, errorMsg) {
  throwIfAuthError(res)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `${errorMsg} (${res.status})`)
  }
  return res.json()
}
