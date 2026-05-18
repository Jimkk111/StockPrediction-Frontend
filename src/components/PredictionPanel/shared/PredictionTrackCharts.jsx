import { useState, useEffect, useCallback } from 'react'
import { getPredictionList } from '../../../services/predictionApi'
import PredictionTrackChart from './PredictionTrackChart'
import SignalReturnChart from './SignalReturnChart'
import '../PredictionPanel.css'

/** 聚合图表容器（自加载列表数据） */
function PredictionTrackCharts({ refreshKey }) {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchPredictions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPredictionList(0, 100)
      setPredictions(res.items || [])
    } catch {
      // 静默失败
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPredictions()
  }, [fetchPredictions, refreshKey])

  const matched = predictions.filter((p) => p.is_matched && p.actual_price != null)

  if (loading && predictions.length === 0) return null

  if (matched.length === 0) {
    return (
      <div className="track-charts-empty">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v18h18" />
          <path d="M7 16l4-6 4 4 5-8" />
        </svg>
        <p>验证预测后，将在此展示追踪图表</p>
      </div>
    )
  }

  return (
    <div className="prediction-track-charts">
      <PredictionTrackChart predictions={predictions} />
      <SignalReturnChart predictions={predictions} />
    </div>
  )
}

export default PredictionTrackCharts
