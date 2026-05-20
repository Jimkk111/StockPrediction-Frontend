/**
 * 统一 API 客户端工具
 */

/**
 * 通用响应处理：非 2xx 抛错
 * @param {Response} res - fetch Response 对象
 * @param {string} errorMsg - 业务错误提示前缀
 * @returns {Promise<object>} 解析后的 JSON
 */
export async function handleResponse(res, errorMsg) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `${errorMsg} (${res.status})`)
  }
  return res.json()
}
