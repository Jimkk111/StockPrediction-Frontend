import { useState, useEffect } from 'react'
import { STRATEGY_MAP, DEFAULT_PARAMS, PARAM_META } from '../../constants/strategies'
import { getTrainingList } from '../../services/trainingApi'
import { getDatasetList } from '../../services/datasetApi'
import './RightSidebar.css'

function RightSidebar({
  selectedStrategy,
  onStrategyChange,
  strategyParams,
  onParamsChange,
  onRunBacktest,
  isRunning,
  className,
  // 模型 & 数据文件选择（受控）
  selectedModelId,
  onModelChange,
  selectedDataFile,
  onDataFileChange,
}) {
  const [isVisible, setIsVisible] = useState(true)
  // 记录哪个策略卡片被展开了（默认都不展开）
  const [expandedStrategy, setExpandedStrategy] = useState(null)

  // 可用模型列表 & 数据集列表
  const [models, setModels] = useState([])
  const [datasets, setDatasets] = useState([])
  const [loadingModels, setLoadingModels] = useState(false)
  const [loadingDatasets, setLoadingDatasets] = useState(false)

  // 挂载时异步加载模型列表（从训练列表过滤 completed）和数据集列表
  useEffect(() => {
    setLoadingModels(true)
    getTrainingList(0, 100)
      .then((res) => {
        const items = res?.items || []
        const completed = items.filter((m) => m.status === 'completed')
        setModels(completed)
      })
      .catch(() => setModels([]))
      .finally(() => setLoadingModels(false))

    setLoadingDatasets(true)
    getDatasetList(0, 100)
      .then((res) => setDatasets(res?.items || []))
      .catch(() => setDatasets([]))
      .finally(() => setLoadingDatasets(false))
  }, [])

  const handleParamChange = (key, value) => {
    onParamsChange({ ...strategyParams, [key]: value })
  }

  const handleResetParams = () => {
    onParamsChange({ ...DEFAULT_PARAMS[selectedStrategy] })
  }

  const handleStrategyToggle = (key) => {
    if (expandedStrategy === key) {
      // 再次点击：收起
      setExpandedStrategy(null)
    } else {
      // 点击新策略：选中 + 展开
      onStrategyChange(key)
      setExpandedStrategy(key)
    }
  }

  return (
    <>
      <button
        className={`sidebar-toggle ${!isVisible ? 'collapsed' : ''}`}
        onClick={() => setIsVisible(!isVisible)}
        title={isVisible ? '隐藏侧边栏' : '显示侧边栏'}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        </svg>
      </button>
      <aside className={`right-sidebar ${!isVisible ? 'hidden' : ''} ${className || ''}`}>
        <div className="sidebar-header">
          <h3>交易策略</h3>
        </div>
        <div className="sidebar-body">
          {/* ===== 模型 & 数据文件选择 ===== */}
          <div className="model-select-section">
            {/* 模型选择 */}
            <div className="select-field">
              <label className="select-label">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                LSTM 模型
              </label>
              <select
                className="select-input"
                value={selectedModelId ?? ''}
                onChange={(e) => onModelChange(e.target.value === '' ? null : Number(e.target.value))}
                disabled={loadingModels}
              >
                <option value="">自动（最新模型）</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    #{m.id} {m.name || m.data_filename || ''}
                    {m.final_loss != null ? ` · loss ${m.final_loss.toFixed(4)}` : ''}
                  </option>
                ))}
              </select>
              {loadingModels && <span className="select-hint">加载中...</span>}
              {!loadingModels && models.length === 0 && (
                <span className="select-hint warning">暂无可用模型，将使用默认</span>
              )}
            </div>

            {/* 数据集选择 */}
            <div className="select-field">
              <label className="select-label">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                数据集
              </label>
              <select
                className="select-input"
                value={selectedDataFile ?? ''}
                onChange={(e) => onDataFileChange(e.target.value === '' ? null : e.target.value)}
                disabled={loadingDatasets}
              >
                <option value="">自动（config 默认）</option>
                {datasets.map((ds) => (
                  <option key={ds.id} value={ds.filename || ds.name}>
                    {ds.name || ds.filename}
                    {ds.status ? ` (${ds.status})` : ''}
                  </option>
                ))}
              </select>
              {loadingDatasets && <span className="select-hint">加载中...</span>}
              {!loadingDatasets && datasets.length === 0 && (
                <span className="select-hint warning">暂无数据集，将使用默认</span>
              )}
            </div>
          </div>

          <div className="section-divider" />

          {/* 策略手风琴列表 */}
          <div className="strategy-list">
            {Object.entries(STRATEGY_MAP).map(([key, { label, description }]) => {
              const isExpanded = expandedStrategy === key
              return (
                <div
                  key={key}
                  className={`strategy-item ${isExpanded ? 'active expanded' : ''}`}
                >
                  {/* 策略头部：点击展开/收起 */}
                  <div
                    className="strategy-item-header"
                    onClick={() => handleStrategyToggle(key)}
                  >
                    <div className="strategy-info">
                      <div className="strategy-name">{label}</div>
                      <div className="strategy-desc">{description}</div>
                    </div>
                    <svg
                      className={`expand-icon ${isExpanded ? 'rotate' : ''}`}
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </div>

                  {/* 参数面板：仅展开时显示 */}
                  {isExpanded && (
                    <div className="params-panel">
                      <div className="params-header">
                        <span className="params-title">参数设置</span>
                        <button className="reset-btn" onClick={handleResetParams} title="重置为默认值">
                          重置
                        </button>
                      </div>
                      <div className="params-list">
                        {Object.entries(DEFAULT_PARAMS[key]).map(([paramKey]) => {
                          const meta = PARAM_META[paramKey]
                          if (!meta) return null
                          const value = strategyParams[paramKey] ?? DEFAULT_PARAMS[key][paramKey]
                          return (
                            <div className="param-item" key={paramKey}>
                              <label className="param-label">{meta.label}</label>
                              <div className="param-input-row">
                                <input
                                  type="range"
                                  min={meta.min}
                                  max={meta.max}
                                  step={meta.step}
                                  value={value}
                                  onChange={(e) => handleParamChange(paramKey, meta.type === 'int' ? parseInt(e.target.value) : parseFloat(e.target.value))}
                                  className="param-slider"
                                />
                                <input
                                  type="number"
                                  min={meta.min}
                                  max={meta.max}
                                  step={meta.step}
                                  value={value}
                                  onChange={(e) => handleParamChange(paramKey, meta.type === 'int' ? parseInt(e.target.value) : parseFloat(e.target.value))}
                                  className="param-number"
                                />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* 运行回测按钮 — 固定底部 */}
        <div className="sidebar-footer">
          <button
            className="run-btn"
            onClick={onRunBacktest}
            disabled={isRunning}
          >
            {isRunning ? (
              <>
                <span className="spinner" />
                运行中...
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
                运行回测
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  )
}

export default RightSidebar
