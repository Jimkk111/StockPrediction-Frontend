import { useState, useCallback } from 'react'
import { DEFAULT_PARAMS } from '../constants/strategies'
import { runBacktest, getBacktestDetail } from '../services/backtestApi'

/**
 * 回测相关状态与逻辑 Hook
 * 从 DashboardLayout 中拆分，封装回测策略/运行/历史选择
 */
export function useBacktest() {
  const [selectedStrategy, setSelectedStrategy] = useState('ema_cross')
  const [strategyParams, setStrategyParams] = useState({ ...DEFAULT_PARAMS.ema_cross })
  const [backtestResult, setBacktestResult] = useState(null)
  const [isRunningBacktest, setIsRunningBacktest] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [backtestModelId, setBacktestModelId] = useState(null)
  const [backtestDataFile, setBacktestDataFile] = useState(null)
  const [error, setError] = useState(null)

  const handleStrategyChange = useCallback((key) => {
    setSelectedStrategy(key)
    setStrategyParams({ ...DEFAULT_PARAMS[key] })
    setError(null)
  }, [])

  const handleRunBacktest = useCallback(async () => {
    setIsRunningBacktest(true)
    setError(null)
    try {
      const result = await runBacktest({
        strategy_type: selectedStrategy,
        strategy_params: strategyParams,
        training_job_id: backtestModelId,
        data_filename: backtestDataFile,
      })
      setBacktestResult(result)
      setRefreshTrigger((prev) => prev + 1)
    } catch (e) {
      setError(e.message)
    } finally {
      setIsRunningBacktest(false)
    }
  }, [selectedStrategy, strategyParams, backtestModelId, backtestDataFile])

  const handleBacktestHistorySelect = useCallback(async (id) => {
    try {
      const detail = await getBacktestDetail(id)
      setBacktestResult(detail)
      setSelectedStrategy(detail.strategy_type)
      setStrategyParams(detail.strategy_params || DEFAULT_PARAMS[detail.strategy_type])
    } catch (e) {
      setError(e.message)
    }
  }, [])

  return {
    selectedStrategy, setSelectedStrategy,
    strategyParams, setStrategyParams,
    backtestResult, setBacktestResult,
    isRunningBacktest,
    refreshTrigger,
    backtestModelId, setBacktestModelId,
    backtestDataFile, setBacktestDataFile,
    error, setError,
    handleStrategyChange,
    handleRunBacktest,
    handleBacktestHistorySelect,
  }
}
