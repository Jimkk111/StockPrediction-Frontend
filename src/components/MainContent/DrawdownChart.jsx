import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

/**
 * 回撤图 —— 展示策略回撤幅度
 */
function DrawdownChart({ snapshots }) {
  if (!snapshots || snapshots.length === 0) return null

  const data = snapshots.map((s) => ({
    date: s.date_label,
    drawdown: s.drawdown,
  }))

  // 找到最大回撤
  const maxDd = data.reduce((min, d) => Math.min(min, d.drawdown), 0)

  return (
    <div className="chart-card">
      <h4 className="chart-title">
        回撤曲线
        <span className="chart-badge negative">
          最大回撤: {(maxDd * 100).toFixed(2)}%
        </span>
      </h4>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
          <YAxis
            tick={{ fontSize: 11 }}
            tickFormatter={(v) => `${(v * 100).toFixed(1)}%`}
            domain={['auto', 0]}
          />
          <Tooltip
            formatter={(value) => [`${(value * 100).toFixed(2)}%`, '回撤']}
            labelFormatter={(label) => `日期: ${label}`}
          />
          <Area
            type="monotone"
            dataKey="drawdown"
            stroke="#ef4444"
            fill="#fef2f2"
            strokeWidth={1.5}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default DrawdownChart
