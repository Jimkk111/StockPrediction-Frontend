import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceDot
} from 'recharts'
import '../PredictionPanel.css'

/** 聚合追踪图表：买卖信号 & 累计收益率 */
function SignalReturnChart({ predictions }) {
  const matched = (predictions || [])
    .filter((p) => p.is_matched && p.actual_price != null && p.last_close != null)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

  if (matched.length === 0) return null

  let cumulative = 1
  const chartData = matched.map((p) => {
    const actualChange = (p.actual_price - p.last_close) / p.last_close
    const strategyReturn = p.predicted_signal === 1
      ? actualChange
      : p.predicted_signal === -1
        ? -actualChange
        : 0
    cumulative *= (1 + strategyReturn)
    return {
      date: new Date(p.created_at).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }),
      cumulative_return: +((cumulative - 1) * 100).toFixed(2),
      signal: p.predicted_signal,
      strategy_return: +(strategyReturn * 100).toFixed(2),
      stock: p.stock_name || p.stock_code || '',
    }
  })

  const buyPoints = chartData.filter((d) => d.signal === 1)
  const sellPoints = chartData.filter((d) => d.signal === -1)

  return (
    <div className="chart-card">
      <h4 className="chart-title">交易信号 & 累计收益率</h4>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} width={60} />
          <Tooltip formatter={(value, name) => [`${value}%`, name]} labelFormatter={(label) => `日期: ${label}`} />
          <Legend />
          <Line type="monotone" dataKey="cumulative_return" name="累计收益率" stroke="#8b5cf6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          {buyPoints.map((point, i) => (
            <ReferenceDot key={`buy-${i}`} x={point.date} y={point.cumulative_return} r={5} fill="#ef4444" stroke="#fff" strokeWidth={2} />
          ))}
          {sellPoints.map((point, i) => (
            <ReferenceDot key={`sell-${i}`} x={point.date} y={point.cumulative_return} r={5} fill="#22c55e" stroke="#fff" strokeWidth={2} />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <div className="signal-legend">
        <span className="signal-legend-item"><span className="signal-dot buy" /> 买入信号</span>
        <span className="signal-legend-item"><span className="signal-dot sell" /> 卖出信号</span>
        <span className="signal-legend-item"><span className="signal-line-legend" style={{ background: '#8b5cf6' }} /> 累计收益率</span>
      </div>
    </div>
  )
}

export default SignalReturnChart
