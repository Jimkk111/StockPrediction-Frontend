import { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  getMarketFeatures,
  getKline,
} from '../../services/marketApi'
import { createDataset } from '../../services/datasetApi'
import { useSearchDropdown } from '../../hooks/useSearchDropdown'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import './DatasetPanel.css'

/** 行情周期选项 */
const PERIOD_OPTIONS = [
  { value: 'daily', label: '日线' },
  { value: 'weekly', label: '周线' },
  { value: 'monthly', label: '月线' },
]

/** 复权方式 */
const ADJUST_OPTIONS = [
  { value: '', label: '不复权' },
  { value: 'qfq', label: '前复权' },
  { value: 'hfq', label: '后复权' },
]

/**
 * 数据获取页面
 * 流程：搜索股票 → 设置参数 → 下拉选特征预览 → 创建数据集
 */
function DataFetchPage() {
  const navigate = useNavigate()

  const handleAuthError = useCallback(() => {
    localStorage.removeItem('token')
    navigate('/login', { replace: true })
  }, [navigate])

  // ===== 搜索状态（useSearchDropdown Hook） =====
  const {
    keyword, setKeyword,
    searchResults, showDropdown, selectedStock, setSelectedStock,
    searching, searchError,
    inputRef, dropdownRef, dropdownStyle,
    handleSearchChange: rawSearchChange, handleSelectStock: rawSelectStock, setShowDropdown,
  } = useSearchDropdown({ onAuthError: handleAuthError })

  // ===== 参数（必须在依赖它们的 useCallback 之前声明） =====
  const [period, setPeriod] = useState('daily')
  const [adjust, setAdjust] = useState('qfq')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // DataFetchPage 搜索时需要清除额外状态
  const handleSearchChange = useCallback((value) => {
    setKlineData(null)
    setSaveSuccess(null)
    rawSearchChange(value)
  }, [rawSearchChange])

  const handleSelectStock = useCallback((stock) => {
    rawSelectStock(stock)
    setKlineData(null)
    setKlineError(null)
    setSaveSuccess(null)
    setShowSavePanel(false)
    setActiveFeature('')
    setSelectedColumns([])
    const periodLabel = PERIOD_OPTIONS.find(p => p.value === period)?.label || '日线'
    setDatasetName(`${stock.name}${periodLabel}`)
  }, [rawSelectStock, period])

  // ===== 特征列表（来自后端 features 接口） =====
  const [features, setFeatures] = useState([])
  const [featuresLoaded, setFeaturesLoaded] = useState(false)

  // ===== 图表预览 =====
  const [activeFeature, setActiveFeature] = useState('')
  const [klineData, setKlineData] = useState(null)
  const [loadingKline, setLoadingKline] = useState(false)
  const [klineError, setKlineError] = useState(null)

  // ===== 创建数据集 =====
  const [showSavePanel, setShowSavePanel] = useState(false)
  const [selectedColumns, setSelectedColumns] = useState([])
  const [datasetName, setDatasetName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(null)
  const [saveError, setSaveError] = useState('')

  // ===== 加载特征列表 =====
  useEffect(() => {
    if (featuresLoaded) return
    getMarketFeatures('stock')
      .then((res) => {
        const feats = res.features || []
        setFeatures(feats)
        setFeaturesLoaded(true)
      })
      .catch(() => {})
  }, [featuresLoaded])

  // ===== 加载特征列表 =====
  const handleFeatureChange = useCallback(async (col) => {
    if (!selectedStock || !col) {
      setActiveFeature(col)
      setKlineData(null)
      return
    }
    setActiveFeature(col)
    setLoadingKline(true)
    setKlineError(null)
    setKlineData(null)

    try {
      const result = await getKline({
        symbol: selectedStock.code,
        period,
        start_date: startDate ? startDate.replace(/-/g, '') : undefined,
        end_date: endDate ? endDate.replace(/-/g, '') : undefined,
        adjust: adjust || undefined,
        columns: [col],
      })
      setKlineData(result)
    } catch (e) {
      if (e.message?.includes('登录已过期')) { handleAuthError(); return }
      setKlineError(e.message)
    } finally {
      setLoadingKline(false)
    }
  }, [selectedStock, period, startDate, endDate, adjust, handleAuthError])

  // ===== 创建数据集：切换列 =====
  const toggleColumn = (key) => {
    setSelectedColumns(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    )
    setSaveSuccess(null)
  }

  // ===== 保存数据集 =====
  const handleSaveDataset = async () => {
    if (!selectedStock || !datasetName.trim()) return
    setSaving(true)
    setSaveSuccess(null)
    setSaveError('')

    try {
      await createDataset({
        name: datasetName.trim(),
        type: 'stock',
        config: {
          symbol: selectedStock.code,
          symbol_name: selectedStock.name,
          period,
          start_date: startDate ? startDate.replace(/-/g, '') : '',
          end_date: endDate ? endDate.replace(/-/g, '') : '',
          adjust,
          columns: selectedColumns.length > 0 ? selectedColumns : undefined,
        },
      })
      setSaveSuccess(true)
    } catch (e) {
      if (e.message?.includes('登录已过期')) { handleAuthError(); return }
      setSaveSuccess(false)
      setSaveError(e.message)
    } finally {
      setSaving(false)
    }
  }

  // ===== 工具函数 =====
  const isVolumeLike = (key) => {
    const k = key.toLowerCase()
    return k.includes('volume') || k.includes('turnover') || k.includes('amount')
  }

  const getFeatureLabel = (key) => {
    const feat = features.find(f => f.key === key)
    return feat?.name || key
  }

  return (
    <div className="data-fetch-page">
      {/* ===== 搜索股票 ===== */}
      <div className="df-card">
        <div className="df-card-header">
          <div className="df-card-title">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            搜索股票
          </div>
          {selectedStock && <span className="df-step-done">✓ 已选择</span>}
        </div>
        <div className="df-card-body">
          <div className="df-search-wrapper" ref={inputRef}>
            <input
              type="text"
              className="df-search-input"
              placeholder="输入股票代码或名称，如 600519 或 茅台"
              value={keyword}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => { if (searchResults.length > 0) setShowDropdown(true) }}
            />
            {searching && <span className="df-search-spinner spinner" />}
          </div>
          {showDropdown && createPortal(
            <ul className="df-search-dropdown" ref={dropdownRef} style={dropdownStyle}>
              {searchResults.length > 0 ? (
                searchResults.map((item) => (
                  <li
                    key={item.code}
                    className={`df-search-item ${selectedStock?.code === item.code ? 'df-search-item-active' : ''}`}
                    onMouseDown={(e) => { e.preventDefault(); handleSelectStock(item) }}
                  >
                    <span className="df-stock-name">{item.name}</span>
                    <span className="df-stock-code">{item.code}</span>
                  </li>
                ))
              ) : !searching && keyword.trim() ? (
                searchError ? (
                  <li className="df-search-error">
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="15" y1="9" x2="9" y2="15" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                    {searchError}
                  </li>
                ) : (
                  <li className="df-search-empty">未找到匹配的股票</li>
                )
              ) : null}
            </ul>,
            document.body
          )}
          {selectedStock && (
            <div className="df-selected-stock">
              已选择：<strong>{selectedStock.name}</strong>
              <span className="df-stock-code-tag">{selectedStock.code}</span>
              <button
                className="df-clear-stock"
                onClick={() => {
                  setSelectedStock(null)
                  setKeyword('')
                  setKlineData(null)
                  setKlineError(null)
                  setSaveSuccess(null)
                  setActiveFeature('')
                  setShowSavePanel(false)
                  setSelectedColumns([])
                }}
                title="清除选择"
              >✕</button>
            </div>
          )}
        </div>
      </div>

      {/* ===== 选中股票后的操作区 ===== */}
      {selectedStock && (
        <div className="df-preview-area">
          {/* 参数 + 特征下拉 + 创建按钮 */}
          <div className="df-toolbar">
            <div className="df-toolbar-params">
              <div className="df-param-item">
                <label className="df-param-label">周期</label>
                <select className="df-param-select" value={period} onChange={(e) => setPeriod(e.target.value)}>
                  {PERIOD_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="df-param-item">
                <label className="df-param-label">复权</label>
                <select className="df-param-select" value={adjust} onChange={(e) => setAdjust(e.target.value)}>
                  {ADJUST_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="df-param-item">
                <label className="df-param-label">开始</label>
                <input type="date" className="df-param-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="df-param-item">
                <label className="df-param-label">结束</label>
                <input type="date" className="df-param-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>

            <div className="df-toolbar-actions">
              {/* 特征列下拉 */}
              <select
                className="df-feature-select-toolbar"
                value={activeFeature}
                onChange={(e) => handleFeatureChange(e.target.value)}
              >
                <option value="">选择特征预览</option>
                {features.map(f => (
                  <option key={f.key} value={f.key}>{f.name}</option>
                ))}
              </select>

              {/* 创建新数据集按钮 */}
              <button
                className={`df-create-btn ${showSavePanel ? 'df-create-btn-active' : ''}`}
                onClick={() => setShowSavePanel(v => !v)}
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                创建数据集
              </button>
            </div>
          </div>

          {/* 错误提示 */}
          {klineError && (
            <div className="df-error-banner">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              {klineError}
            </div>
          )}

          {/* 图表区域 */}
          {(klineData && klineData.data && klineData.data.length > 0) && (
            <div className="df-chart-area">
              <div className="df-chart-header">
                <div className="df-chart-info">
                  <span className="df-chart-title">{klineData.name || selectedStock.name}</span>
                  <span className="df-data-count">{klineData.count} 条数据</span>
                  <span className="df-chart-feature-tag">{getFeatureLabel(activeFeature)}</span>
                </div>
              </div>
              <div className="df-chart-container">
                {isVolumeLike(activeFeature) ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={klineData.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v?.slice(5) || v} />
                      <YAxis tick={{ fontSize: 11 }} width={60} />
                      <Tooltip contentStyle={{ fontSize: 12 }} labelFormatter={(v) => `日期: ${v}`} />
                      <Bar dataKey={activeFeature.toLowerCase()} name={getFeatureLabel(activeFeature)} fill="#2563eb" opacity={0.7} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={klineData.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v?.slice(5) || v} />
                      <YAxis tick={{ fontSize: 11 }} width={60} />
                      <Tooltip contentStyle={{ fontSize: 12 }} labelFormatter={(v) => `日期: ${v}`} />
                      <Line type="monotone" dataKey={activeFeature.toLowerCase()} name={getFeatureLabel(activeFeature)} stroke="#2563eb" dot={false} strokeWidth={1.5} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          )}

          {/* loading 状态 */}
          {loadingKline && (
            <div className="df-loading-hint">
              <span className="spinner" /> 正在加载 {getFeatureLabel(activeFeature)} ...
            </div>
          )}

          {/* 创建数据集面板 */}
          {showSavePanel && (
            <div className="df-save-panel">
              <div className="df-save-panel-header">
                <span className="df-save-panel-title">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                  新建数据集
                </span>
                <button className="df-save-panel-close" onClick={() => { setShowSavePanel(false); setSaveSuccess(null) }}>✕</button>
              </div>

              {/* 数据集名称 */}
              <div className="df-save-row">
                <input
                  type="text"
                  className="df-save-input"
                  placeholder="输入数据集名称"
                  value={datasetName}
                  onChange={(e) => { setDatasetName(e.target.value); setSaveSuccess(null) }}
                />
                <button className="df-save-btn" onClick={handleSaveDataset} disabled={!datasetName.trim() || saving}>
                  {saving ? <><span className="spinner" /> 保存中...</> : '保存'}
                </button>
              </div>

              {/* 配置摘要 */}
              <div className="df-save-config-summary">
                <span className="df-config-tag">{selectedStock.name}({selectedStock.code})</span>
                <span className="df-config-tag">{PERIOD_OPTIONS.find(p => p.value === period)?.label}</span>
                {adjust && <span className="df-config-tag">{ADJUST_OPTIONS.find(a => a.value === adjust)?.label}</span>}
                {startDate && <span className="df-config-tag">起 {startDate}</span>}
                {endDate && <span className="df-config-tag">止 {endDate}</span>}
              </div>

              {/* 特征列多选 */}
              <div className="df-save-columns-section">
                <div className="df-save-columns-label">
                  选择特征列
                  {selectedColumns.length > 0 && (
                    <span className="df-save-columns-count">已选 {selectedColumns.length} 项</span>
                  )}
                </div>
                {features.length > 0 ? (
                  <div className="df-save-columns-grid">
                    {features.map(feat => (
                      <label
                        key={feat.key}
                        className={`df-save-col-chip ${selectedColumns.includes(feat.key) ? 'df-save-col-chip-active' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedColumns.includes(feat.key)}
                          onChange={() => toggleColumn(feat.key)}
                        />
                        <span>{feat.name}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="df-save-columns-empty">加载特征列表中...</div>
                )}
              </div>

              {/* 保存结果 */}
              {saveSuccess === true && (
                <div className="df-save-msg success">✓ 数据集已创建，可在"数据集列表"中查看并下载数据</div>
              )}
              {saveSuccess === false && (
                <div className="df-save-msg error">✕ 保存失败：{saveError}</div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 空状态 */}
      {!selectedStock && !klineData && !klineError && !loadingKline && (
        <div className="df-empty-hint">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3v18h18" />
            <path d="M7 16l4-6 4 4 5-8" />
          </svg>
          <p>搜索并选择一只股票，然后从特征下拉中选择要预览的数据</p>
        </div>
      )}
    </div>
  )
}

export default DataFetchPage
