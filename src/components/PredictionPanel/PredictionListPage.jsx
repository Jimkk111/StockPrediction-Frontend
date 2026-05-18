import { useState, useCallback } from 'react'
import {
  getPredictionList,
  getPredictionDetail,
  deletePrediction,
} from '../../services/predictionApi'
import { usePaginatedList, useDeleteConfirm } from '../../hooks/usePaginatedList'
import { PredictionResult, PredictionTrackChart, SignalReturnChart, MatchDialog } from './shared'
import { STRATEGY_MAP } from '../../constants/strategies'
import { directionLabel, directionColor, signalLabel, signalColor } from '../../utils/formatters'
import './PredictionPanel.css'

/**
 * 预测列表页面
 * 顶部：聚合追踪图表
 * 下方：所有预测记录卡片
 */
function PredictionListPage() {
  const { list, total, loading, error, fetchList } = usePaginatedList(getPredictionList)

  // 详情视图
  const [selectedId, setSelectedId] = useState(null)
  const [detailResult, setDetailResult] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [showMatchDialog, setShowMatchDialog] = useState(false)

  const handleSelect = useCallback(async (id) => {
    setSelectedId(id)
    setDetailLoading(true)
    try {
      const detail = await getPredictionDetail(id)
      setDetailResult(detail)
    } catch {
      setDetailResult(null)
    } finally {
      setDetailLoading(false)
    }
  }, [])

  const handleBack = useCallback(() => {
    setSelectedId(null)
    setDetailResult(null)
  }, [])

  // 删除成功后：如果删除的恰好是当前详情，清除详情
  const onDeleteSuccess = useCallback((id) => {
    if (selectedId === id) {
      setSelectedId(null)
      setDetailResult(null)
    }
    fetchList()
  }, [selectedId, fetchList])

  const { deletingId, handleDelete } = useDeleteConfirm(deletePrediction, {
    onSuccess: onDeleteSuccess,
    confirmMsg: '确定删除此预测记录？',
  })

  const handleMatched = useCallback((updated) => {
    setDetailResult(updated)
    setShowMatchDialog(false)
    fetchList()
  }, [fetchList])

  // 已验证的预测（用于聚合图表）
  const matchedList = list.filter((p) => p.is_matched && p.actual_price != null)

  // ====== 详情视图 ======
  if (selectedId) {
    return (
      <div className="prediction-list-page">
        <div className="result-header">
          <button className="back-to-history-btn" onClick={handleBack}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
            返回列表
          </button>
        </div>
        {detailLoading ? (
          <div className="history-loading">加载详情中...</div>
        ) : detailResult ? (
          <>
            <PredictionResult
              result={detailResult}
              onMatch={() => setShowMatchDialog(true)}
              trackRefreshKey={0}
            />
            {showMatchDialog && (
              <MatchDialog
                predictionId={detailResult.id}
                onClose={() => setShowMatchDialog(false)}
                onMatched={handleMatched}
              />
            )}
          </>
        ) : (
          <div className="history-error">加载详情失败</div>
        )}
      </div>
    )
  }

  // ====== 列表视图 ======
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
    <div className="prediction-list-page">
      <div className="section-header">
        <h4 className="section-title">全部预测 ({total})</h4>
        <button className="refresh-btn" onClick={fetchList} title="刷新列表">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
          </svg>
        </button>
      </div>

      {/* 聚合追踪图表 */}
      {matchedList.length > 0 && (
        <div className="prediction-track-charts">
          <PredictionTrackChart predictions={list} />
          <SignalReturnChart predictions={list} />
        </div>
      )}

      {list.length === 0 ? (
        <div className="history-empty">暂无预测记录，执行预测后将在此显示</div>
      ) : (
        <div className="history-list">
          {list.map((item) => {
            const strategyInfo = STRATEGY_MAP[item.strategy_type] || {}
            const change = item.last_close && item.predicted_price
              ? ((item.predicted_price - item.last_close) / item.last_close * 100)
              : null
            const isUp = item.predicted_direction === 1

            return (
              <div
                className="history-item prediction-history-item"
                key={item.id}
                onClick={() => handleSelect(item.id)}
              >
                <div className="history-item-header">
                  <div className="history-item-header-left">
                    <span className={`pred-price-badge ${isUp ? 'pred-up' : item.predicted_direction === -1 ? 'pred-down' : 'pred-flat'}`}>
                      {item.predicted_price?.toFixed(2)}
                      {change !== null && (
                        <span className="pred-change-inline">
                          {isUp ? '+' : ''}{change.toFixed(2)}%
                        </span>
                      )}
                    </span>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor: `${directionColor(item.predicted_direction)}15`,
                        color: directionColor(item.predicted_direction),
                      }}
                    >
                      {directionLabel(item.predicted_direction)}
                    </span>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor: `${signalColor(item.predicted_signal)}15`,
                        color: signalColor(item.predicted_signal),
                      }}
                    >
                      {signalLabel(item.predicted_signal)}
                    </span>
                  </div>
                  <div className="history-item-header-right">
                    {item.is_matched ? (
                      <span className="status-badge" style={{ backgroundColor: '#ecfdf5', color: '#059669' }}>
                        已验证
                      </span>
                    ) : (
                      <span className="status-badge" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
                        待验证
                      </span>
                    )}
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
                    {strategyInfo.label || item.strategy_type}
                    {item.stock_name && ` · ${item.stock_name}`}
                    {item.stock_code && ` (${item.stock_code})`}
                    {' · '}基准价 {item.last_close?.toFixed(2)}
                  </span>
                </div>
                {item.is_matched && item.actual_price != null && (
                  <div className="history-item-stats">
                    <span className="history-meta">
                      实际价 {item.actual_price?.toFixed(2)}
                      {' · '}
                      {item.predicted_direction === item.actual_direction ? (
                        <span style={{ color: '#059669' }}>预测正确</span>
                      ) : (
                        <span style={{ color: '#dc2626' }}>预测错误</span>
                      )}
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

export default PredictionListPage
