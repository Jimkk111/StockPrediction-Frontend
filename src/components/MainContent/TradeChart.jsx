import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

/**
 * 价格与交易记录图
 * 柱形表示交易（买入/卖出），线形表示价格走势
 */
function TradeChart({ snapshots, tradeRecords }) {
  if (!snapshots || snapshots.length === 0) return null

  // 构建 tradeMap，以 date_index 为 key
  const tradeMap = {}
  if (tradeRecords) {
    tradeRecords.forEach((t) => {
      tradeMap[t.date_index] = {
        trade_type: t.trade_type,
        trade_price: t.price,
      }
    })
  }

  const data = snapshots.map((s) => {
    const trade = tradeMap[s.date_index]
    return {
      date: s.date_label,
      price: s.price,
      buy: trade && trade.trade_type === 'BUY' ? trade.trade_price : null,
      sell: trade && trade.trade_type === 'SELL' ? trade.trade_price : null,
    }
  })

  return (
    <div className="chart-card">
      <h4 className="chart-title">价格走势与交易信号</h4>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
          <YAxis yAxisId="price" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
          <YAxis yAxisId="trade" orientation="right" hide />
          <Tooltip
            formatter={(value, name) => {
              if (name === '价格') return [`¥${value?.toLocaleString()}`, name]
              return [`¥${value?.toLocaleString()}`, name]
            }}
            labelFormatter={(label) => `日期: ${label}`}
          />
          <Legend />
          <Line
            yAxisId="price"
            type="monotone"
            dataKey="price"
            name="价格"
            stroke="#1a1a1a"
            strokeWidth={1.5}
            dot={false}
          />
          <Bar
            yAxisId="price"
            dataKey="buy"
            name="买入"
            fill="#22c55e"
            barSize={6}
            radius={[2, 2, 0, 0]}
          />
          <Bar
            yAxisId="price"
            dataKey="sell"
            name="卖出"
            fill="#ef4444"
            barSize={6}
            radius={[2, 2, 0, 0]}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export default TradeChart
