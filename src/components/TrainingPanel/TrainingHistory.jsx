import { useState, useEffect, useCallback } from 'react'
import { getTrainingList, deleteTraining } from '../../services/trainingApi'
import { TRAINING_STATUS_MAP, DATA_FILES } from '../../constants/trainingConstants'
import './TrainingPanel.css'

/**
 * 模型训练历史列表
 */
function TrainingHistory({ onSelect, refreshTrigger }) {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const fetchList = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getTrainingList(0, 50)
      setList(res.items || [])
      setTotal(res.total || 0)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchList()
  }, [fetchList, refreshTrigger])

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!window.confirm('确定删除此训练记录？关联的模型文件也会被删除。')) return
    setDeletingId(id)
    try {
      await deleteTraining(id)
      fetchList()
    } catch (err) {
      alert(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const getDataFileLabel = (filename) => {
    const found = DATA_FILES.find((f) => f.value === filename)
    return found ? found.label : filename
  }

  const getStatusBadge = (status) => {
    const info = TRAINING_STATUS_MAP[status]
    if (!info) return <span className="status-badge">{status}</span>
    return (
      <span
        className="status-badge"
        style={{ backgroundColor: `${info.color}15`, color: info.color }}
      >
        {info.label}
      </span>
    )
  }

  if (loading && list.length === 0) {
    return <div className="history-loading">加载训练历史...</div>
  }

  if (error) {
    return <div className="history-error">加载失败: {error}</div>
  }

  if (list.length === 0) {
    return <div className="history-empty">暂无训练记录，训练模型后将在此显示</div>
  }

  return (
    <div className="history-section">
      <h4 className="section-title">训练历史 ({total})</h4>
      <div className="history-list">
        {list.map((item) => (
          <div
            className="history-item training-history-item"
            key={item.id}
            onClick={() => onSelect(item.id)}
          >
            <div className="history-item-header">
              <div className="history-item-header-left">
                <span className="history-strategy">
                  {getDataFileLabel(item.data_filename)}
                </span>
                {getStatusBadge(item.status)}
              </div>
              <div className="history-item-header-right">
                <span className="history-id">#{item.id}</span>
                <button
                  className="delete-btn"
                  onClick={(e) => handleDelete(e, item.id)}
                  disabled={deletingId === item.id}
                  title="删除"
                >
                  {deletingId === item.id ? (
                    <span className="mini-spinner" />
                  ) : (
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3,6 5,6 21,6" />
                      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div className="history-item-stats">
              <span className="history-meta">
                Epochs: {item.epochs} · Batch: {item.batch_size} · Window: {item.sequence_length}
              </span>
            </div>
            {item.final_loss !== null && (
              <div className="history-item-stats">
                <span className="history-meta">
                  Loss: {item.final_loss.toFixed(6)}
                  {item.best_epoch !== null && ` · Best: Epoch ${item.best_epoch}`}
                </span>
              </div>
            )}
            {item.training_time_seconds !== null && (
              <div className="history-item-stats">
                <span className="history-meta">
                  耗时: {item.training_time_seconds.toFixed(1)}s
                </span>
              </div>
            )}
            <div className="history-date">
              {new Date(item.created_at).toLocaleString('zh-CN')}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TrainingHistory
