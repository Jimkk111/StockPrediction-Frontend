/**
 * 预测相关格式化工具
 * 提取自 PredictionRunPage 和 PredictionListPage 的重复定义
 */

/** 预测方向 → 中文标签 */
export const directionLabel = (d) => d === 1 ? '看涨' : d === -1 ? '看跌' : '持平'

/** 预测方向 → 图标字符 */
export const directionIcon = (d) => d === 1 ? '▲' : d === -1 ? '▼' : '—'

/** 预测方向 → 颜色 */
export const directionColor = (d) => d === 1 ? '#ef4444' : d === -1 ? '#22c55e' : '#9ca3af'

/** 交易信号 → 中文标签 */
export const signalLabel = (s) => s === 1 ? '买入' : s === -1 ? '卖出' : '持有'

/** 交易信号 → 颜色 */
export const signalColor = (s) => s === 1 ? '#ef4444' : s === -1 ? '#22c55e' : '#9ca3af'
