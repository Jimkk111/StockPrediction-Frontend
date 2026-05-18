import { useState } from 'react'
import { matchPrediction } from '../../../services/predictionApi'
import '../PredictionPanel.css'

/** 匹配实际价对话框 */
function MatchDialog({ predictionId, onClose, onMatched }) {
  const [actualPrice, setActualPrice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const price = parseFloat(actualPrice)
    if (isNaN(price) || price <= 0) {
      setError('请输入有效的正数价格')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const result = await matchPrediction(predictionId, price)
      onMatched(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="match-dialog-overlay" onClick={onClose}>
      <div className="match-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="match-dialog-header">
          <h4>匹配实际价格</h4>
          <button className="match-dialog-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="match-dialog-body">
            <label className="match-label">次日实际收盘价</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="match-input"
              value={actualPrice}
              onChange={(e) => setActualPrice(e.target.value)}
              placeholder="请输入实际价格"
              autoFocus
            />
            {error && <div className="match-error">{error}</div>}
          </div>
          <div className="match-dialog-footer">
            <button type="button" className="match-cancel-btn" onClick={onClose}>取消</button>
            <button type="submit" className="match-submit-btn" disabled={submitting}>
              {submitting ? <span className="mini-spinner" /> : '确认匹配'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MatchDialog
