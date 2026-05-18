import { getAuthHeaders, throwIfAuthError, handleResponse } from './apiClient'

const API_BASE = '/api/prediction'

/**
 * 执行预测
 * POST /api/prediction/run
 */
export async function runPrediction(body = {}) {
  const res = await fetch(`${API_BASE}/run`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  })
  return handleResponse(res, '预测执行失败')
}

/**
 * 获取预测记录列表
 * GET /api/prediction/list?skip=0&limit=20
 */
export async function getPredictionList(skip = 0, limit = 20) {
  const res = await fetch(`${API_BASE}/list?skip=${skip}&limit=${limit}`, {
    headers: getAuthHeaders(),
  })
  throwIfAuthError(res)
  if (!res.ok) {
    throw new Error(`获取预测列表失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 获取预测详情（含完整 points）
 * GET /api/prediction/{id}
 */
export async function getPredictionDetail(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    headers: getAuthHeaders(),
  })
  throwIfAuthError(res)
  if (!res.ok) {
    throw new Error(`获取预测详情失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 匹配实际价
 * PUT /api/prediction/{id}/match
 */
export async function matchPrediction(id, actualPrice) {
  const res = await fetch(`${API_BASE}/${id}/match`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ actual_price: actualPrice }),
  })
  return handleResponse(res, '匹配实际价失败')
}

/**
 * 删除预测记录
 * DELETE /api/prediction/{id}
 */
export async function deletePrediction(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  return handleResponse(res, '删除预测记录失败')
}
