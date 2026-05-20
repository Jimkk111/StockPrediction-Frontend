import { handleResponse } from './apiClient'

const API_BASE = '/api/dataset'

/**
 * 创建数据集（懒加载，status=pending）
 * POST /api/dataset/create
 */
export async function createDataset({ name, type, config }) {
  const res = await fetch(`${API_BASE}/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, type, config }),
  })
  return handleResponse(res, '创建数据集失败')
}

/**
 * 获取数据集列表
 * GET /api/dataset/list?skip=0&limit=20
 */
export async function getDatasetList(skip = 0, limit = 20) {
  const res = await fetch(`${API_BASE}/list?skip=${skip}&limit=${limit}`)
  return handleResponse(res, '获取数据集列表失败')
}

/**
 * 获取数据集详情
 * GET /api/dataset/{id}
 */
export async function getDatasetDetail(id) {
  const res = await fetch(`${API_BASE}/${id}`)
  return handleResponse(res, '获取数据集详情失败')
}

/**
 * 手动下载/刷新数据集
 * POST /api/dataset/{id}/download
 */
export async function downloadDataset(id) {
  const res = await fetch(`${API_BASE}/${id}/download`, {
    method: 'POST',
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
  })
  return handleResponse(res, '删除数据集失败')
}
