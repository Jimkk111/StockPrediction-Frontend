import { useState, useEffect, useRef, useCallback } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { createTrainingWebSocket } from '../../services/trainingApi'
import { TRAINING_STATUS_MAP } from '../../constants/trainingConstants'
import './TrainingPanel.css'

// ====== 训练结果统计卡片 ======
function TrainingStatsCards({ data }) {
  if (!data) return null

  const stats = [
    { label: '最终损失', value: data.final_loss !== null && data.final_loss !== undefined ? data.final_loss.toFixed(6) : '-' },
    { label: '最佳轮次', value: data.best_epoch !== null && data.best_epoch !== undefined ? `Epoch ${data.best_epoch}` : '-' },
    { label: '训练时间', value: data.training_time_seconds !== null && data.training_time_seconds !== undefined ? `${data.training_time_seconds.toFixed(1)}s` : '-' },
    { label: '训练样本数', value: data.total_train_samples?.toLocaleString() || '-' },
    { label: '测试样本数', value: data.total_test_samples?.toLocaleString() || '-' },
    {
      label: '训练状态',
      value: TRAINING_STATUS_MAP[data.status]?.label || data.status,
      status: data.status,
    },
  ]

  return (
    <div className="stats-cards">
      {stats.map((s) => (
        <div className={`stat-card neutral ${s.status ? `stat-${s.status}` : ''}`} key={s.label}>
          <div className="stat-label">{s.label}</div>
          <div className="stat-value">{s.value}</div>
        </div>
      ))}
    </div>
  )
}

// ====== Loss 曲线图 ======
function LossChart({ epochLogs, currentEpoch, totalEpochs }) {
  if (!epochLogs || epochLogs.length === 0) return null

  const data = epochLogs.map((log) => ({
    epoch: log.epoch,
    loss: log.loss,
    val_loss: log.val_loss,
  }))

  const hasValLoss = data.some((d) => d.val_loss !== null && d.val_loss !== undefined)

  return (
    <div className="chart-card">
      <h4 className="chart-title">
        训练损失曲线
        {currentEpoch !== undefined && totalEpochs !== undefined && (
          <span className="chart-title-epoch"> Epoch {currentEpoch}/{totalEpochs}</span>
        )}
      </h4>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="epoch" tick={{ fontSize: 11 }} label={{ value: 'Epoch', position: 'insideBottomRight', offset: -5, fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => v.toFixed(4)} width={70} />
          <Tooltip formatter={(value) => [value?.toFixed(6), '']} labelFormatter={(label) => `Epoch ${label}`} />
          <Legend />
          <Line type="monotone" dataKey="loss" name="训练损失" stroke="#2563eb" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
          {hasValLoss && (
            <Line type="monotone" dataKey="val_loss" name="验证损失" stroke="#f59e0b" strokeWidth={1.5} dot={false} strokeDasharray="5 5" />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ====== 网络结构展示 ======
function NetworkConfig({ networkConfig }) {
  if (!networkConfig || networkConfig.length === 0) return null

  const getLayerIcon = (type) => {
    switch (type) {
      case 'lstm': return '🔄'
      case 'dropout': return '💨'
      case 'dense': return '📦'
      default: return '❓'
    }
  }

  const getLayerDetail = (layer) => {
    switch (layer.type) {
      case 'lstm':
        return `${layer.neurons} neurons${layer.return_seq ? ' (return_seq)' : ''}${layer.input_timesteps ? ` · input: ${layer.input_timesteps}×${layer.input_dim}` : ''}`
      case 'dropout':
        return `rate: ${layer.rate}`
      case 'dense':
        return `${layer.neurons} neurons · ${layer.activation || 'linear'}`
      default:
        return ''
    }
  }

  return (
    <div className="chart-card">
      <h4 className="chart-title">网络结构</h4>
      <div className="network-layers">
        {networkConfig.map((layer, i) => (
          <div key={i} className="network-layer">
            <div className="layer-connector" />
            <div className="layer-node">
              <span className="layer-icon">{getLayerIcon(layer.type)}</span>
              <div className="layer-info">
                <span className="layer-type">{layer.type.toUpperCase()}</span>
                <span className="layer-detail">{getLayerDetail(layer)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ====== 实时训练进度面板 ======
function LiveTrainingPanel({
  jobId,
  epochLogs,
  currentEpoch,
  totalEpochs,
  bestEpoch,
  bestLoss,
  currentLoss,
  status,
  errorMessage,
  onCancel,
}) {
  const progressPercent = totalEpochs > 0 ? Math.round((currentEpoch / totalEpochs) * 100) : 0

  return (
    <div className="live-training-panel">
      <div className="live-training-header">
        <div className="live-training-title">
          <span className="live-pulse" />
          <span>训练进行中</span>
          <span className="live-job-id">#{jobId}</span>
        </div>
        <button className="cancel-training-btn" onClick={onCancel} title="取消训练">
          取消
        </button>
      </div>

      {/* 进度条 */}
      <div className="progress-bar-container">
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <span className="progress-bar-text">
          {currentEpoch} / {totalEpochs} epochs ({progressPercent}%)
        </span>
      </div>

      {/* 实时指标 */}
      <div className="live-metrics">
        <div className="live-metric">
          <span className="live-metric-label">当前 Loss</span>
          <span className="live-metric-value loss-value">
            {currentLoss !== null && currentLoss !== undefined ? currentLoss.toFixed(6) : '-'}
          </span>
        </div>
        <div className="live-metric">
          <span className="live-metric-label">最佳 Loss</span>
          <span className="live-metric-value best-value">
            {bestLoss !== null && bestLoss !== undefined ? bestLoss.toFixed(6) : '-'}
          </span>
        </div>
        <div className="live-metric">
          <span className="live-metric-label">最佳 Epoch</span>
          <span className="live-metric-value">
            {bestEpoch !== null && bestEpoch !== undefined ? bestEpoch : '-'}
          </span>
        </div>
      </div>

      {/* 实时 Loss 曲线 */}
      <LossChart
        epochLogs={epochLogs}
        currentEpoch={currentEpoch}
        totalEpochs={totalEpochs}
      />

      {/* 训练失败提示 */}
      {status === 'failed' && errorMessage && (
        <div className="training-error-banner">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <span>训练失败：{errorMessage}</span>
        </div>
      )}
    </div>
  )
}

// ====== 训练结果区域（已完成） ======
function TrainingResultArea({ trainingResult, onClearResult }) {
  if (!trainingResult) return null

  return (
    <div className="result-area">
      <div className="result-header">
        <button className="back-to-history-btn" onClick={onClearResult}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          返回训练
        </button>
        <span className="result-strategy-name">
          {trainingResult.data_filename} · Epochs {trainingResult.epochs}
        </span>
      </div>

      {trainingResult.status === 'failed' && trainingResult.error_message && (
        <div className="training-error-banner">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <span>训练失败：{trainingResult.error_message}</span>
        </div>
      )}

      <TrainingStatsCards data={trainingResult} />
      <LossChart epochLogs={trainingResult.epoch_logs} />
      <NetworkConfig networkConfig={trainingResult.network_config} />
    </div>
  )
}

// ====== 空状态占位 ======
function EmptyState() {
  return (
    <div className="training-empty-state">
      <div className="empty-icon">
        <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#ccc" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12l2 2 4-4" />
        </svg>
      </div>
      <p className="empty-text">配置参数后点击「开始训练」</p>
      <p className="empty-subtext">训练过程将在此处实时展示</p>
    </div>
  )
}

// ====== 模型训练主组件 ======
function TrainingContent({
  trainingResult,
  onClearDetail,
  // 实时训练相关 props
  liveTraining,
  onCancelTraining,
}) {
  // liveTraining 包含: { jobId, status, epochLogs, currentEpoch, totalEpochs, bestEpoch, bestLoss, currentLoss, errorMessage }
  const isLiveTraining = liveTraining && liveTraining.status === 'training'

  return (
    <div className="training-main">
      {/* 实时训练过程展示 */}
      {isLiveTraining && (
        <LiveTrainingPanel
          jobId={liveTraining.jobId}
          epochLogs={liveTraining.epochLogs}
          currentEpoch={liveTraining.currentEpoch}
          totalEpochs={liveTraining.totalEpochs}
          bestEpoch={liveTraining.bestEpoch}
          bestLoss={liveTraining.bestLoss}
          currentLoss={liveTraining.currentLoss}
          status={liveTraining.status}
          errorMessage={liveTraining.errorMessage}
          onCancel={onCancelTraining}
        />
      )}

      {/* 已完成的训练结果（从历史记录查看） */}
      {!isLiveTraining && trainingResult && (
        <TrainingResultArea
          trainingResult={trainingResult}
          onClearResult={onClearDetail}
        />
      )}

      {/* 空状态：既没有在训练，也没有结果 */}
      {!isLiveTraining && !trainingResult && (
        <EmptyState />
      )}
    </div>
  )
}

export default TrainingContent
