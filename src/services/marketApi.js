import { getAuthHeaders, throwIfAuthError, handleResponse } from './apiClient'

const API_BASE = '/api/market'

/**
 * 搜索股票（代码或名称模糊匹配）
 * GET /api/market/search?keyword=茅台&limit=20
 */
export async function searchStock(keyword, limit = 20) {
  const params = new URLSearchParams({ keyword, limit: String(limit) })
  const res = await fetch(`${API_BASE}/search?${params}`, {
    headers: getAuthHeaders(),
  })
  return handleResponse(res, '搜索股票失败')
}

/**
 * 获取内置特征列表
 * GET /api/market/features?type=stock
 */
export async function getMarketFeatures(type = 'stock') {
  const params = new URLSearchParams({ type })
  const res = await fetch(`${API_BASE}/features?${params}`, {
    headers: getAuthHeaders(),
  })
  return handleResponse(res, '获取特征列表失败')
}

/**
 * 预览 K 线行情
 * GET /api/market/kline?symbol=600519&period=daily&...
 */
export async function getKline({ symbol, period, start_date, end_date, adjust, columns }) {
  const params = new URLSearchParams()
  params.set('symbol', symbol)
  if (period) params.set('period', period)
  if (start_date) params.set('start_date', start_date)
  if (end_date) params.set('end_date', end_date)
  if (adjust) params.set('adjust', adjust)
  if (columns?.length) params.set('columns', columns.join(','))

  const res = await fetch(`${API_BASE}/kline?${params}`, {
    headers: getAuthHeaders(),
  })
  return handleResponse(res, '获取 K 线数据失败')
}
