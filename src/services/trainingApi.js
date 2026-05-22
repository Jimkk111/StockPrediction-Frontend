import { handleResponse } from './apiClient'

const API_BASE = '/api/training'

/**
 * 发起模型训练（异步）
 * POST /api/training/run — 立即返回 { id, status: "training" }
 */
export async function runTraining(body = {}) {
  const res = await fetch(`${API_BASE}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return handleResponse(res, '模型训练失败')
}

/**
 * 创建 WebSocket 连接，监听训练实时进度
 * WS /api/training/{id}/ws
 */
export function createTrainingWebSocket(jobId, { onStarted, onEpoch, onCompleted, onFailed }) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const host = import.meta.env.DEV ? 'localhost:8000' : window.location.host
  const wsUrl = `${protocol}//${host}/api/training/${jobId}/ws`

  const ws = new WebSocket(wsUrl)

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data)
      switch (msg.type) {
        case 'started':
          onStarted?.(msg)
          break
        case 'epoch':
          onEpoch?.(msg)
          break
        case 'completed':
          onCompleted?.(msg)
          ws.close()
          break
        case 'failed':
          onFailed?.(msg)
          ws.close()
          break
        case 'ping':
          break
        default:
          break
      }
    } catch {
      // 忽略无法解析的消息
    }
  }

  return ws
}

/**
 * 获取训练记录列表
 * GET /api/training/list?skip=0&limit=20
 */
export async function getTrainingList(skip = 0, limit = 20) {
  const res = await fetch(`${API_BASE}/list?skip=${skip}&limit=${limit}`)
  return handleResponse(res, '获取训练列表失败')
}

/**
 * 获取训练结果详情
 * GET /api/training/{training_id}
 */
export async function getTrainingDetail(trainingId) {
  const res = await fetch(`${API_BASE}/${trainingId}`)
  return handleResponse(res, '获取训练详情失败')
}

/**
 * 删除训练记录
 * DELETE /api/training/{training_id}
 */
export async function deleteTraining(trainingId) {
  const res = await fetch(`${API_BASE}/${trainingId}`, {
    method: 'DELETE',
  })
  return handleResponse(res, '删除训练记录失败')
}
