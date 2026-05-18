import PredictionHeroCard from './PredictionHeroCard'
import PredictionTrackCharts from './PredictionTrackCharts'
import '../PredictionPanel.css'

/** 预测结果展示 */
function PredictionResult({ result, onMatch, trackRefreshKey }) {
  if (!result) return null

  return (
    <div className="prediction-result-area">
      <PredictionHeroCard data={result} onMatch={onMatch} />
      <PredictionTrackCharts refreshKey={trackRefreshKey} />
    </div>
  )
}

export default PredictionResult
