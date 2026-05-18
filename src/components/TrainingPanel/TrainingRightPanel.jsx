import { useState, useEffect } from 'react'
import { DEFAULT_TRAINING_PARAMS, TRAINING_PARAM_META, DATA_SOURCE_TYPES } from '../../constants/trainingConstants'
import { getDatasetList } from '../../services/datasetApi'
import './TrainingPanel.css'

// ====== 数据集选择器 ======
function DatasetSelector({ datasets, loading, value, onChange }) {
  return (
    <div className="param-item">
      <label className="param-label">选择数据集</label>
      {loading ? (
        <div className="dataset-loading">
          <span className="mini-spinner" />
          <span>加载中...</span>
        </div>
      ) : datasets.length === 0 ? (
        <div className="dataset-empty">
          <span>暂无数据集，请先</span>
          <a href="/#dataset-fetch" className="dataset-link">获取数据</a>
        </div>
      ) : (
        <select
          className="param-select"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value ? parseInt(e.target.value) : null)}
        >
          <option value="">— 选择数据集 —</option>
          {datasets.map((ds) => (
            <option key={ds.id} value={ds.id}>
              {ds.name} ({ds.type}) · {ds.status}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}

// ====== 内置文件选择器 ======
function BuiltinSelector({ value, onChange }) {
  const options = TRAINING_PARAM_META.data_filename.options
  return (
    <div className="param-item">
      <label className="param-label">内置数据文件</label>
      <select
        className="param-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

// ====== 参数渲染器（通用类型） ======
function renderParam(key, value, onChange) {
  const meta = TRAINING_PARAM_META[key]
  if (!meta) return null

  if (meta.type === 'select') {
    return (
      <div className="param-item" key={key}>
        <label className="param-label">{meta.label}</label>
        <select
          className="param-select"
          value={value}
          onChange={(e) => onChange(key, e.target.value)}
        >
          {meta.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    )
  }

  if (meta.type === 'multi-select') {
    const selectedValues = Array.isArray(value) ? value : []
    const toggleValue = (optValue) => {
      if (optValue === 'Close') return
      const next = selectedValues.includes(optValue)
        ? selectedValues.filter((v) => v !== optValue)
        : [...selectedValues, optValue]
      onChange(key, next)
    }
    return (
      <div className="param-item" key={key}>
        <label className="param-label">{meta.label}</label>
        <div className="multi-select-options">
          {meta.options.map((opt) => {
            const isRequired = opt.value === 'Close'
            const isChecked = selectedValues.includes(opt.value)
            return (
              <label
                key={opt.value}
                className={`checkbox-label${isRequired ? ' checkbox-required' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={isRequired}
                  onChange={() => toggleValue(opt.value)}
                />
                {opt.label}
                {isRequired && <span className="required-badge">必选</span>}
              </label>
            )
          })}
        </div>
      </div>
    )
  }

  if (meta.type === 'bool') {
    return (
      <div className="param-item param-item--bool" key={key}>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(key, e.target.checked)}
          />
          {meta.label}
        </label>
      </div>
    )
  }

  // int / float — slider + number
  const numValue = typeof value === 'number' ? value : parseFloat(value) || 0
  return (
    <div className="param-item" key={key}>
      <label className="param-label">{meta.label}</label>
      <div className="param-input-row">
        <input
          type="range"
          min={meta.min}
          max={meta.max}
          step={meta.step || (meta.type === 'int' ? 1 : 0.01)}
          value={numValue}
          onChange={(e) =>
            onChange(
              key,
              meta.type === 'int' ? parseInt(e.target.value) : parseFloat(e.target.value)
            )
          }
          className="param-slider"
        />
        <input
          type="number"
          min={meta.min}
          max={meta.max}
          step={meta.step || (meta.type === 'int' ? 1 : 0.01)}
          value={numValue}
          onChange={(e) =>
            onChange(
              key,
              meta.type === 'int' ? parseInt(e.target.value) : parseFloat(e.target.value)
            )
          }
          className="param-number"
        />
      </div>
    </div>
  )
}

// ====== 参数变更处理器 ======
function buildHandleParamChange(trainingParams, onParamsChange) {
  return (key, value) => {
    const next = { ...trainingParams, [key]: value }

    // 数据源切换时互斥清除
    if (key === 'dataSourceType') {
      if (value === 'dataset') {
        next.data_filename = DEFAULT_TRAINING_PARAMS.data_filename
        next.dataset_id = null
      } else if (value === 'builtin') {
        next.dataset_id = null
      } else if (value === 'default') {
        next.dataset_id = null
        next.data_filename = DEFAULT_TRAINING_PARAMS.data_filename
      }
    }

    onParamsChange(next)
  }
}

// ====== 主组件 ======
function TrainingRightPanel({ trainingParams, onParamsChange, onRunTraining, isTraining, className }) {
  const [isVisible, setIsVisible] = useState(true)
  const [datasets, setDatasets] = useState([])
  const [datasetsLoading, setDatasetsLoading] = useState(false)

  // 挂载时加载数据集列表
  useEffect(() => {
    setDatasetsLoading(true)
    getDatasetList()
      .then((data) => setDatasets(data.items || []))
      .catch(() => setDatasets([]))
      .finally(() => setDatasetsLoading(false))
  }, [])

  const handleParamChange = buildHandleParamChange(trainingParams, onParamsChange)

  const handleReset = () => {
    onParamsChange({ ...DEFAULT_TRAINING_PARAMS })
  }

  const dataSourceType = trainingParams.dataSourceType ?? DEFAULT_TRAINING_PARAMS.dataSourceType

  // 排除 data_filename（由数据源类型控制，不再走通用 renderParam）
  const generalKeys = Object.keys(DEFAULT_TRAINING_PARAMS).filter(
    (k) => k !== 'dataSourceType' && k !== 'dataset_id' && k !== 'data_filename'
  )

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
      <aside className={`right-sidebar training-sidebar ${!isVisible ? 'hidden' : ''} ${className || ''}`}>
        <div className="sidebar-header">
          <h3>训练参数</h3>
        </div>
        <div className="sidebar-body">
          <div className="params-list">
            {/* ====== 数据源类型切换 ====== */}
            <div className="param-section-header">
              <span className="section-label">数据源</span>
              <div className="data-source-tabs">
                {DATA_SOURCE_TYPES.map((opt) => (
                  <button
                    key={opt.value}
                    className={`source-tab${dataSourceType === opt.value ? ' active' : ''}`}
                    onClick={() => handleParamChange('dataSourceType', opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ====== 数据集选择（dataSourceType === 'dataset'） ====== */}
            {dataSourceType === 'dataset' && (
              <DatasetSelector
                datasets={datasets}
                loading={datasetsLoading}
                value={trainingParams.dataset_id}
                onChange={(val) => handleParamChange('dataset_id', val)}
              />
            )}

            {/* ====== 内置文件选择（dataSourceType === 'builtin'） ====== */}
            {dataSourceType === 'builtin' && (
              <BuiltinSelector
                value={trainingParams.data_filename}
                onChange={(val) => handleParamChange('data_filename', val)}
              />
            )}

            {/* ====== 默认提示（dataSourceType === 'default'） ====== */}
            {dataSourceType === 'default' && (
              <div className="data-source-hint">
                将使用默认 nasdaq.csv 文件
              </div>
            )}

            {/* ====== 分隔线 ====== */}
            <div className="param-divider" />

            {/* ====== 其他训练参数 ====== */}
            {generalKeys.map((key) =>
              renderParam(key, trainingParams[key], handleParamChange)
            )}
          </div>
        </div>
        <div className="sidebar-footer">
          <button className="reset-btn" onClick={handleReset} title="重置为默认值">
            重置
          </button>
          <button className="run-btn" onClick={onRunTraining} disabled={isTraining}>
            {isTraining ? (
              <>
                <span className="spinner" />
                训练中...
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
                开始训练
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  )
}

export default TrainingRightPanel
