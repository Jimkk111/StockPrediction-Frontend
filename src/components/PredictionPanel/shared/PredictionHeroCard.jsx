import { directionLabel, directionIcon, directionColor, signalLabel, signalColor } from '../../../utils/formatters'
import '../PredictionPanel.css'

/** 预测英雄卡片（核心：次日预测） */
function PredictionHeroCard({ data, onMatch }) {
  if (!data) return null

  // 涨跌幅
  const change = data.last_close && data.predicted_price
    ? ((data.predicted_price - data.last_close) / data.last_close * 100)
    : null
  const isUp = data.predicted_direction === 1

  return (
    <div className={`prediction-hero ${isUp ? 'hero-up' : data.predicted_direction === -1 ? 'hero-down' : 'hero-flat'}`}>
      <div className="hero-top">
        <div className="hero-title">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span>次日预测</span>
          {data.stock_name && <span className="hero-stock">{data.stock_name}</span>}
          {data.stock_code && <span className="hero-code">{data.stock_code}</span>}
        </div>
        {!data.is_matched && (
          <button className="match-btn" onClick={onMatch} title="次日收盘后，填入实际价验证预测">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            验证预测
          </button>
        )}
      </div>

      <div className="hero-body">
        <div className="hero-price-section">
          <div className="hero-price">
            {data.predicted_price?.toFixed(2) ?? '—'}
          </div>
          {change !== null && (
            <div className={`hero-change ${isUp ? 'change-up' : 'hero-down'}`}>
              {isUp ? '+' : ''}{change.toFixed(2)}%
            </div>
          )}
        </div>

        <div className="hero-baseline">
          基准收盘价 <strong>{data.last_close?.toFixed(2) ?? '—'}</strong>
        </div>

        <div className="hero-signals">
          <div className="hero-signal-item" style={{ borderColor: directionColor(data.predicted_direction) }}>
            <span className="hero-signal-icon" style={{ color: directionColor(data.predicted_direction) }}>
              {directionIcon(data.predicted_direction)}
            </span>
            <span className="hero-signal-label">预测方向</span>
            <span className="hero-signal-value" style={{ color: directionColor(data.predicted_direction) }}>
              {directionLabel(data.predicted_direction)}
            </span>
          </div>
          <div className="hero-signal-item" style={{ borderColor: signalColor(data.predicted_signal) }}>
            <span className="hero-signal-icon" style={{ color: signalColor(data.predicted_signal) }}>
              {data.predicted_signal === 1 ? '🟢' : data.predicted_signal === -1 ? '🔴' : '⚪'}
            </span>
            <span className="hero-signal-label">交易信号</span>
            <span className="hero-signal-value" style={{ color: signalColor(data.predicted_signal) }}>
              {signalLabel(data.predicted_signal)}
            </span>
          </div>
        </div>
      </div>

      {data.is_matched && (
        <div className={`hero-verify ${data.predicted_direction === data.actual_direction ? 'verify-correct' : 'verify-wrong'}`}>
          <div className="verify-left">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>验证完成</span>
          </div>
          <div className="verify-right">
            <span className="verify-actual">实际价 {data.actual_price?.toFixed(2)}</span>
            <span className={`verify-verdict ${data.predicted_direction === data.actual_direction ? 'correct' : 'wrong'}`}>
              {data.predicted_direction === data.actual_direction ? '预测正确 ✓' : '预测错误 ✗'}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export default PredictionHeroCard
