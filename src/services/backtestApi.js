import { handleResponse } from './apiClient'

const API_BASE = '/api/backtest'

/**
 * 运行回测
 * POST /api/backtest/run
 */
export async function runBacktest({ strategy_type, strategy_params, initial_capital, commission_rate, training_job_id, data_filename }) {
  const body = { strategy_type, strategy_params, initial_capital, commission_rate }
  if (training_job_id != null) body.training_job_id = training_job_id
  if (data_filename) body.data_filename = data_filename
  const res = await fetch(`${API_BASE}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return handleResponse(res, '回测运行失败')
}

/**
 * 获取回测列表
 * GET /api/backtest/list?skip=0&limit=20
 */
export async function getBacktestList(skip = 0, limit = 20) {
  const res = await fetch(`${API_BASE}/list?skip=${skip}&limit=${limit}`)
  return handleResponse(res, '获取回测列表失败')
}

/**
 * 获取回测详情
 * GET /api/backtest/{id}
 */
export async function getBacktestDetail(id) {
  const res = await fetch(`${API_BASE}/${id}`)
  return handleResponse(res, '获取回测详情失败')
}
