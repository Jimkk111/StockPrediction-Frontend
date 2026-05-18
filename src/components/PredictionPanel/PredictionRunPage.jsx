import { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { runPrediction } from '../../services/predictionApi'
import { getTrainingList } from '../../services/trainingApi'
import { STRATEGY_MAP } from '../../constants/strategies'
import { useSearchDropdown } from '../../hooks/useSearchDropdown'
import { PredictionResult, MatchDialog } from './shared'
import './PredictionPanel.css'

// ====== 执行预测主组件 ======
function PredictionRunPage({ onPredictionDone }) {
  const [models, setModels] = useState([])
  const [modelsLoading, setModelsLoading] = useState(false)

  // 表单状态
  const [trainingJobId, setTrainingJobId] = useState('')
  const [strategyType, setStrategyType] = useState('ema_cross')

  // 股票搜索（useSearchDropdown Hook）
  const {
    keyword, setKeyword,
    searchResults, showDropdown, selectedStock, setSelectedStock,
    searching, searchError,
    inputRef, dropdownRef, dropdownStyle,
    handleSearchChange, handleSelectStock, setShowDropdown,
  } = useSearchDropdown({
    onAuthError: () => { localStorage.removeItem('token'); window.location.href = '/login' },
  })

  // 运行状态
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [showMatchDialog, setShowMatchDialog] = useState(false)
  const [trackRefreshKey, setTrackRefreshKey] = useState(0)

  // 加载模型
  useEffect(() => {
    setModelsLoading(true)
    getTrainingList(0, 100)
      .then((data) => setModels((data.items || []).filter((m) => m.status === 'completed')))
      .catch(() => setModels([]))
      .finally(() => setModelsLoading(false))
  }, [])

  // ===== 执行预测 =====
  const handleRun = async () => {
    if (!trainingJobId) {
      setError('请选择训练模型（必填）')
      return
    }
    setRunning(true)
    setError(null)
    setResult(null)

    const body = {
      training_job_id: parseInt(trainingJobId),
      strategy_type: strategyType,
    }

    // 股票信息：来自搜索选择
    if (selectedStock) {
      body.stock_code = selectedStock.code
      body.stock_name = selectedStock.name
    }

    try {
      const res = await runPrediction(body)
      setResult(res)
      setTrackRefreshKey((k) => k + 1)
      onPredictionDone?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setRunning(false)
    }
  }

  const handleMatched = (updated) => {
    setResult(updated)
    setShowMatchDialog(false)
    setTrackRefreshKey((k) => k + 1)
  }

  return (
    <div className="prediction-run-page">
      {/* 左：配置表单 */}
      <div className="prediction-form-area">
        <div className="model-form-card">
          <div className="form-card-header">
            <div className="form-card-title">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              预测配置
            </div>
          </div>
          <div className="form-card-body">
            <div className="form-params-grid">
              {/* 训练模型（必填） */}
              <div className="form-param-item">
                <label className="form-param-label">
                  训练模型 <span className="required-star">*</span>
                </label>
                {modelsLoading ? (
                  <div className="dataset-loading"><span className="mini-spinner" /> 加载中...</div>
                ) : models.length === 0 ? (
                  <div className="dataset-empty">暂无已完成的模型，请先训练</div>
                ) : (
                  <select
                    className="param-select"
                    value={trainingJobId}
                    onChange={(e) => setTrainingJobId(e.target.value)}
                  >
                    <option value="">— 选择模型 —</option>
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>
                        #{m.id} · {m.data_filename} · Loss: {m.final_loss?.toFixed(4)}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* 股票搜索 */}
              <div className="form-param-item">
                <label className="form-param-label">选择股票</label>
                <div className="pred-search-wrapper" ref={inputRef}>
                  <svg className="pred-search-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    className="pred-search-input"
                    placeholder="输入股票代码或名称搜索"
                    value={keyword}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onFocus={() => { if (searchResults.length > 0) setShowDropdown(true) }}
                  />
                  {searching && <span className="mini-spinner" />}
                  {selectedStock && (
                    <button
                      className="pred-search-clear"
                      onClick={() => {
                        setSelectedStock(null)
                        setKeyword('')
                        setSearchResults([])
                      }}
                      title="清除"
                    >✕</button>
                  )}
                </div>
                {/* 选中提示 */}
                {selectedStock && (
                  <div className="pred-stock-selected">
                    <span className="pred-stock-tag">{selectedStock.name}</span>
                    <span className="pred-stock-code-tag">{selectedStock.code}</span>
                    <span className="pred-stock-hint">将使用该股票最新行情数据</span>
                  </div>
                )}
                {/* 搜索下拉 */}
                {showDropdown && createPortal(
                  <ul className="pred-search-dropdown" ref={dropdownRef} style={dropdownStyle}>
                    {searchResults.length > 0 ? (
                      searchResults.map((item) => (
                        <li
                          key={item.code}
                          className={`pred-search-item ${selectedStock?.code === item.code ? 'pred-search-item-active' : ''}`}
                          onMouseDown={(e) => { e.preventDefault(); handleSelectStock(item) }}
                        >
                          <span className="pred-si-name">{item.name}</span>
                          <span className="pred-si-code">{item.code}</span>
                        </li>
                      ))
                    ) : !searching && keyword.trim() ? (
                      searchError ? (
                        <li className="pred-search-error">
                          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="15" y1="9" x2="9" y2="15" />
                            <line x1="9" y1="9" x2="15" y2="15" />
                          </svg>
                          {searchError}
                        </li>
                      ) : (
                        <li className="pred-search-empty">未找到匹配的股票</li>
                      )
                    ) : null}
                  </ul>,
                  document.body
                )}
              </div>

              {/* 策略类型 */}
              <div className="form-param-item">
                <label className="form-param-label">策略类型</label>
                <select
                  className="param-select"
                  value={strategyType}
                  onChange={(e) => setStrategyType(e.target.value)}
                >
                  {Object.entries(STRATEGY_MAP).map(([key, info]) => (
                    <option key={key} value={key}>{info.label} — {info.description}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button
                className="run-btn prediction-run-btn"
                onClick={handleRun}
                disabled={running || !trainingJobId}
              >
                {running ? (
                  <><span className="spinner" /> 预测中...</>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    执行预测
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="training-error-banner">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* 预测结果 + 聚合图表 */}
      <PredictionResult
        result={result}
        onMatch={() => setShowMatchDialog(true)}
        trackRefreshKey={trackRefreshKey}
      />

      {/* 匹配对话框 */}
      {showMatchDialog && result && (
        <MatchDialog
          predictionId={result.id}
          onClose={() => setShowMatchDialog(false)}
          onMatched={handleMatched}
        />
      )}

      {/* 空状态 */}
      {!result && !error && !running && (
        <div className="training-empty-state">
          <div className="empty-icon">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#ccc" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <p className="empty-text">选择模型和股票后点击「执行预测」</p>
          <p className="empty-subtext">系统将获取最新行情数据进行预测</p>
        </div>
      )}
    </div>
  )
}

export default PredictionRunPage
