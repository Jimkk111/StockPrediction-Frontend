/**
 * 回测结果统计卡片
 */
function StatsCards({ data }) {
  if (!data) return null

  const stats = [
    {
      label: '总收益',
      value: `${(data.total_return * 100).toFixed(2)}%`,
      positive: data.total_return > 0,
    },
    {
      label: '年化收益',
      value: `${(data.annual_return * 100).toFixed(2)}%`,
      positive: data.annual_return > 0,
    },
    {
      label: '最大回撤',
      value: `${(data.max_drawdown * 100).toFixed(2)}%`,
      positive: false,
      negative: true,
    },
    {
      label: '交易次数',
      value: data.n_trades,
      neutral: true,
    },
    {
      label: '胜率',
      value: `${(data.win_rate * 100).toFixed(1)}%`,
      positive: data.win_rate > 0.5,
    },
    {
      label: '基准收益',
      value: `${(data.benchmark_total_return * 100).toFixed(2)}%`,
      positive: data.total_return > data.benchmark_total_return,
      sub: `年化: ${(data.benchmark_annual * 100).toFixed(2)}%`,
    },
  ]

  return (
    <div className="stats-cards">
      {stats.map((s) => (
        <div className={`stat-card ${s.neutral ? 'neutral' : s.positive ? 'positive' : 'negative'}`} key={s.label}>
          <div className="stat-label">{s.label}</div>
          <div className="stat-value">{s.value}</div>
          {s.sub && <div className="stat-sub">{s.sub}</div>}
        </div>
      ))}
    </div>
  )
}

export default StatsCards
