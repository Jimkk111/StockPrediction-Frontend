import { getAuthHeaders, getToken } from './apiClient'

const API_BASE = '/api/training'

/**
 * 发起模型训练（异步）
 * POST /api/training/run — 立即返回 { id, status: "training" }
 * body 由调用方根据 dataSourceType 组装（dataset_id / data_filename / 空）
 */
export async function runTraining(body = {}) {
    const res = await fetch(`${API_BASE}/run`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    })
  if (res.status === 401) {
    localStorage.removeItem('token')
    window.location.href = '/login'
    return
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `模型训练失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 创建 WebSocket 连接，监听训练实时进度
 * WS /api/training/{id}/ws?token=xxx
 *
 * @param {number} jobId - 训练任务 ID
 * @param {object} handlers - 事件回调
 * @param {function} onStarted - 训练开始 { job_id, total_epochs }
 * @param {function} onEpoch - 每 epoch 推送 { epoch, total_epochs, loss, val_loss, best_epoch, best_loss }
 * @param {function} onCompleted - 训练完成 { job_id, final_loss, best_epoch, training_time_seconds, saved_model_path }
 * @param {function} onFailed - 训练失败 { job_id, error_message }
 * @returns {WebSocket} ws 实例
 */
export function createTrainingWebSocket(jobId, { onStarted, onEpoch, onCompleted, onFailed }) {
  const token = getToken()
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const wsUrl = `${protocol}//${window.location.host}/api/training/${jobId}/ws?token=${token}`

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
          // 心跳，无需处理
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
  const res = await fetch(`${API_BASE}/list?skip=${skip}&limit=${limit}`, {
    headers: getAuthHeaders(),
  })
  if (res.status === 401) {
    localStorage.removeItem('token')
    window.location.href = '/login'
    return { total: 0, items: [] }
  }
  if (!res.ok) {
    throw new Error(`获取训练列表失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 获取训练结果详情
 * GET /api/training/{training_id}
 */
export async function getTrainingDetail(trainingId) {
  const res = await fetch(`${API_BASE}/${trainingId}`, {
    headers: getAuthHeaders(),
  })
  if (res.status === 401) {
    localStorage.removeItem('token')
    window.location.href = '/login'
    return null
  }
  if (!res.ok) {
    throw new Error(`获取训练详情失败 (${res.status})`)
  }
  return res.json()
}

/**
 * 删除训练记录
 * DELETE /api/training/{training_id}
 */
export async function deleteTraining(trainingId) {
  const res = await fetch(`${API_BASE}/${trainingId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (res.status === 401) {
    localStorage.removeItem('token')
    window.location.href = '/login'
    return
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `删除训练记录失败 (${res.status})`)
  }
  return res.json()
}
