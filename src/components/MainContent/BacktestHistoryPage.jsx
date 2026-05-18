import './MainContent.css'
import BacktestHistory from './BacktestHistory'

/**
 * 回测历史独立页面
 * 点击某条记录 → 加载详情并跳转到运行回测视图展示
 */
function BacktestHistoryPage({ onSelect, refreshTrigger }) {
  return (
    <div className="backtest-history-page">
      <div className="page-title-row">
        <h3 className="page-title">回测历史</h3>
      </div>
      <BacktestHistory
        onSelect={onSelect}
        refreshTrigger={refreshTrigger}
      />
    </div>
  )
}

export default BacktestHistoryPage
