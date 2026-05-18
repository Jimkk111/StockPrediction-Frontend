/**
 * 策略配置映射
 */

export const STRATEGY_MAP = {
  trend_rider: {
    label: '趋势追踪',
    description: '基于EMA趋势确认的追踪策略',
  },
  ema_cross: {
    label: 'EMA交叉',
    description: '基于快慢EMA交叉信号策略',
  },
  macd: {
    label: 'MACD策略',
    description: '基于MACD指标的趋势策略',
  },
}

export const DEFAULT_PARAMS = {
  trend_rider: {
    trend_ema: 50,
    confirm_ema: 20,
    bull_trail: 0.15,
    bear_trail: 0.03,
    stop_loss_pct: 0.12,
    rsi_period: 14,
  },
  ema_cross: {
    fast_ema: 8,
    slow_ema: 21,
    bull_trail: 0.15,
    bear_trail: 0.03,
    stop_loss_pct: 0.12,
    rsi_period: 14,
  },
  macd: {
    trend_ema: 50,
    bull_trail: 0.15,
    bear_trail: 0.03,
    stop_loss_pct: 0.12,
    rsi_period: 14,
  },
}

/**
 * 参数的中文标签和输入类型
 */
export const PARAM_META = {
  trend_ema: { label: '趋势EMA周期', type: 'int', min: 5, max: 200, step: 1 },
  confirm_ema: { label: '确认EMA周期', type: 'int', min: 5, max: 100, step: 1 },
  fast_ema: { label: '快线EMA周期', type: 'int', min: 2, max: 50, step: 1 },
  slow_ema: { label: '慢线EMA周期', type: 'int', min: 10, max: 200, step: 1 },
  bull_trail: { label: '牛市追踪止损', type: 'float', min: 0.01, max: 0.5, step: 0.01 },
  bear_trail: { label: '熊市追踪止损', type: 'float', min: 0.01, max: 0.5, step: 0.01 },
  stop_loss_pct: { label: '止损比例', type: 'float', min: 0.01, max: 0.5, step: 0.01 },
  rsi_period: { label: 'RSI周期', type: 'int', min: 5, max: 50, step: 1 },
}
