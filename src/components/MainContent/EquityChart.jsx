import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts'

/**
 * 资产净值曲线图 —— 策略 vs 基准
 */
function EquityChart({ snapshots }) {
  if (!snapshots || snapshots.length === 0) return null

  const data = snapshots.map((s) => ({
    date: s.date_label,
    portfolio: s.portfolio_value,
    benchmark: s.benchmark_value,
  }))

  return (
    <div className="chart-card">
      <h4 className="chart-title">资产净值曲线</h4>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            formatter={(value) => [`¥${value.toLocaleString()}`, '']}
            labelFormatter={(label) => `日期: ${label}`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="portfolio"
            name="策略净值"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="benchmark"
            name="基准净值"
            stroke="#94a3b8"
            strokeWidth={1.5}
            dot={false}
            strokeDasharray="5 5"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default EquityChart
