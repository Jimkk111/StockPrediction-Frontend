import { useCallback } from 'react'
import {
  getTrainingList,
  deleteTraining,
} from '../../services/trainingApi'
import {
  TRAINING_STATUS_MAP,
  DATA_FILES,
} from '../../constants/trainingConstants'
import { usePaginatedList, useDeleteConfirm } from '../../hooks/usePaginatedList'
import './TrainingPanel.css'

/**
 * 模型列表页面
 * 展示所有历史模型，点击卡片跳转到详情
 */
function ModelListPage({ onSelectModel }) {
  const { list, total, loading, error, fetchList } = usePaginatedList(getTrainingList)

  const onDeleteSuccess = useCallback(() => {
    fetchList()
  }, [fetchList])

  const { deletingId, handleDelete } = useDeleteConfirm(deleteTraining, {
    onSuccess: onDeleteSuccess,
    confirmMsg: '确定删除此训练记录？关联的模型文件也会被删除。',
  })

  if (loading && list.length === 0) {
    return <div className="history-loading">加载中...</div>
  }

  if (error) {
    return (
      <div className="history-error">
        加载失败: {error}
        <button className="retry-btn" onClick={fetchList}>重试</button>
      </div>
    )
  }

  return (
    <div className="model-list-page">
      <div className="section-header">
        <h4 className="section-title">全部模型 ({total})</h4>
        <button className="refresh-btn" onClick={fetchList} title="刷新列表">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
          </svg>
        </button>
      </div>

      {list.length === 0 ? (
        <div className="history-empty">暂无模型，训练模型后将在此显示</div>
      ) : (
        <div className="history-list">
          {list.map((item) => {
            const statusInfo = TRAINING_STATUS_MAP[item.status] || {}
            const fileLabel =
              DATA_FILES.find((f) => f.value === item.data_filename)?.label ||
              item.data_filename
            return (
              <div
                className="history-item training-history-item"
                key={item.id}
                onClick={() => onSelectModel(item.id)}
              >
                <div className="history-item-header">
                  <div className="history-item-header-left">
                    <span className="history-strategy">{fileLabel}</span>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor: `${statusInfo.color}15`,
                        color: statusInfo.color,
                      }}
                    >
                      {statusInfo.label || item.status}
                    </span>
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
                    Epochs: {item.epochs} · Batch: {item.batch_size} · Window:{' '}
                    {item.sequence_length}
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
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ModelListPage
