import { getAuthHeaders, throwIfAuthError, handleResponse } from './apiClient'

const API_BASE = '/api/dataset'

/**
 * 创建数据集（懒加载，status=pending）
 * POST /api/dataset/create
 */
export async function createDataset({ name, type, config }) {
  const res = await fetch(`${API_BASE}/create`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ name, type, config }),
  })
  return handleResponse(res, '创建数据集失败')
}

/**
 * 获取数据集列表
 * GET /api/dataset/list?skip=0&limit=20
 */
export async function getDatasetList(skip = 0, limit = 20) {
  const res = await fetch(`${API_BASE}/list?skip=${skip}&limit=${limit}`, {
    headers: getAuthHeaders(),
  })
  throwIfAuthError(res)
  if (!res.ok) {
    throw new Error(`获取数据集列表失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 获取数据集详情
 * GET /api/dataset/{id}
 */
export async function getDatasetDetail(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    headers: getAuthHeaders(),
  })
  throwIfAuthError(res)
  if (!res.ok) {
    throw new Error(`获取数据集详情失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 手动下载/刷新数据集
 * POST /api/dataset/{id}/download
 */
export async function downloadDataset(id) {
  const res = await fetch(`${API_BASE}/${id}/download`, {
    method: 'POST',
    headers: getAuthHeaders(),
  })
  return handleResponse(res, '下载数据集失败')
}

/**
 * 删除数据集
 * DELETE /api/dataset/{id}
 */
export async function deleteDataset(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  return handleResponse(res, '删除数据集失败')
}
