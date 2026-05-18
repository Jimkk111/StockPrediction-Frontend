import './MainContent.css'
import Header from './Header'
import StatsCards from './StatsCards'
import EquityChart from './EquityChart'
import DrawdownChart from './DrawdownChart'
import TradeChart from './TradeChart'

function MainContent({ backtestResult, onHistorySelect, onClearResult, refreshTrigger, onToggleLeftSidebar, onToggleRightSidebar, mobileOverlay, onOverlayClick }) {
  const hasResult = backtestResult !== null

  return (
    <main className="main-content">
      <Header
        onToggleLeftSidebar={onToggleLeftSidebar}
        onToggleRightSidebar={onToggleRightSidebar}
      />
      <div className="content-body">
        {hasResult ? (
          <div className="result-area">
            {/* 返回按钮 */}
            <div className="result-header">
              <button className="back-to-history-btn" onClick={onClearResult}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5" />
                  <path d="M12 19l-7-7 7-7" />
                </svg>
               返回
              </button>
              <span className="result-strategy-name">{backtestResult.strategy_name}</span>
            </div>

            {/* 统计卡片 */}
            <StatsCards data={backtestResult} />

            {/* 资产净值曲线 */}
            <EquityChart snapshots={backtestResult.portfolio_snapshots} />

            {/* 价格与交易信号 */}
            <TradeChart
              snapshots={backtestResult.portfolio_snapshots}
              tradeRecords={backtestResult.trade_records}
            />

            {/* 回撤曲线 */}
            <DrawdownChart snapshots={backtestResult.portfolio_snapshots} />
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 3v18h18" />
                <path d="M7 16l4-6 4 4 5-8" />
              </svg>
            </div>
            <h3>选择策略并运行回测</h3>
            <p>在右侧面板选择交易策略、调整参数后，点击"运行回测"查看结果</p>
          </div>
        )}
      </div>
      {/* 移动端遮罩层 */}
      {mobileOverlay && <div className="mobile-overlay" onClick={onOverlayClick} />}
    </main>
  )
}

export default MainContent
