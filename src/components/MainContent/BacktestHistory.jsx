import { getBacktestList } from '../../services/backtestApi'
import { usePaginatedList } from '../../hooks/usePaginatedList'
import { STRATEGY_MAP } from '../../constants/strategies'

/**
 * 回测历史列表 —— 展示所有已执行的回测记录
 */
function BacktestHistory({ onSelect, refreshTrigger }) {
  const { list, total, loading, error } = usePaginatedList(getBacktestList, {
    refreshTrigger,
  })

  if (loading && list.length === 0) {
    return <div className="history-loading">加载历史记录...</div>
  }

  if (error) {
    return <div className="history-error">加载失败: {error}</div>
  }

  if (list.length === 0) {
    return <div className="history-empty">暂无回测记录，运行回测后将在此显示</div>
  }

  return (
    <div className="history-section">
      <h4 className="section-title">回测历史 ({total})</h4>
      <div className="history-list">
        {list.map((item) => {
          const strategyInfo = STRATEGY_MAP[item.strategy_type]
          return (
            <div
              className="history-item"
              key={item.id}
              onClick={() => onSelect(item.id)}
            >
              <div className="history-item-header">
                <span className="history-strategy">
                  {strategyInfo?.label || item.strategy_type}
                </span>
                <span className="history-id">#{item.id}</span>
              </div>
              <div className="history-item-stats">
                <span className={`history-return ${item.total_return > 0 ? 'positive' : 'negative'}`}>
                  {(item.total_return * 100).toFixed(2)}%
                </span>
                <span className="history-meta">
                  {item.n_trades}笔交易 · 胜率{(item.win_rate * 100).toFixed(0)}%
                </span>
              </div>
              <div className="history-date">
                {new Date(item.created_at).toLocaleString('zh-CN')}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default BacktestHistory
