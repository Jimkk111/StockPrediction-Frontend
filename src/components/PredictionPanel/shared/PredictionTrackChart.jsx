import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import '../PredictionPanel.css'

/** 聚合追踪图表：预测价 vs 实际价 */
function PredictionTrackChart({ predictions }) {
  const matched = (predictions || [])
    .filter((p) => p.is_matched && p.actual_price != null)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

  if (matched.length === 0) return null

  const chartData = matched.map((p) => ({
    date: new Date(p.created_at).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }),
    predicted_price: +p.predicted_price?.toFixed(2),
    actual_price: +p.actual_price?.toFixed(2),
    stock: p.stock_name || p.stock_code || '',
  }))

  return (
    <div className="chart-card">
      <h4 className="chart-title">预测价 vs 实际价</h4>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} width={70} />
          <Tooltip
            formatter={(value, name) => [value?.toFixed(2), name]}
            labelFormatter={(label) => `日期: ${label}`}
          />
          <Legend />
          <Line
            type="monotone" dataKey="predicted_price" name="预测价"
            stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }}
          />
          <Line
            type="monotone" dataKey="actual_price" name="实际价"
            stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default PredictionTrackChart
