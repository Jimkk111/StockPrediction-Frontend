import { useState, useCallback, useRef } from 'react'
import { DEFAULT_TRAINING_PARAMS } from '../constants/trainingConstants'
import { runTraining, getTrainingDetail, createTrainingWebSocket } from '../services/trainingApi'

/** 根据 dataSourceType 构建训练请求体 */
function buildTrainingBody(params) {
  const { dataSourceType, dataset_id, data_filename, data_columns, sequence_length,
    train_test_split, normalise, epochs, batch_size, loss, optimizer, layers } = params

  const config = {
    data_columns,
    sequence_length,
    train_test_split,
    normalise,
    epochs,
    batch_size,
    loss,
    optimizer,
    ...(layers ? { layers } : {}),
  }

  if (dataSourceType === 'dataset' && dataset_id) {
    return { dataset_id, ...config }
  }
  if (dataSourceType === 'builtin' && data_filename) {
    return { data_filename, ...config }
  }
  return config
}

/**
 * 训练相关状态与逻辑 Hook
 * 从 DashboardLayout 中拆分，封装训练参数/运行/WebSocket/模型选择
 */
export function useTraining() {
  const [trainingParams, setTrainingParams] = useState({ ...DEFAULT_TRAINING_PARAMS })
  const [trainingResult, setTrainingResult] = useState(null)
  const [isTraining, setIsTraining] = useState(false)
  const [trainingRefreshTrigger, setTrainingRefreshTrigger] = useState(0)
  const [liveTraining, setLiveTraining] = useState(null)
  const [selectedModelId, setSelectedModelId] = useState(null)
  const [error, setError] = useState(null)
  const wsRef = useRef(null)

  const handleRunTraining = useCallback(async () => {
    setIsTraining(true)
    setError(null)
    setTrainingResult(null)

    try {
      const body = buildTrainingBody(trainingParams)
      const { id } = await runTraining(body)

      setLiveTraining({
        jobId: id,
        status: 'training',
        epochLogs: [],
        currentEpoch: 0,
        totalEpochs: trainingParams.epochs || 100,
        bestEpoch: null,
        bestLoss: null,
        currentLoss: null,
        errorMessage: null,
      })

      const ws = createTrainingWebSocket(id, {
        onStarted: (msg) => {
          setLiveTraining((prev) => prev ? {
            ...prev,
            totalEpochs: msg.total_epochs,
          } : prev)
        },
        onEpoch: (msg) => {
          setLiveTraining((prev) => prev ? {
            ...prev,
            currentEpoch: msg.epoch,
            totalEpochs: msg.total_epochs,
            currentLoss: msg.loss,
            bestEpoch: msg.best_epoch,
            bestLoss: msg.best_loss,
            epochLogs: [...prev.epochLogs, {
              epoch: msg.epoch,
              loss: msg.loss,
              val_loss: msg.val_loss,
            }],
          } : prev)
        },
        onCompleted: async (msg) => {
          setLiveTraining(null)
          setIsTraining(false)
          setSelectedModelId(null)
          setTrainingRefreshTrigger((prev) => prev + 1)
          try {
            const detail = await getTrainingDetail(id)
            setTrainingResult(detail)
          } catch {
            setTrainingResult({
              id,
              status: 'completed',
              final_loss: msg.final_loss,
              best_epoch: msg.best_epoch,
              training_time_seconds: msg.training_time_seconds,
              data_filename: trainingParams.data_filename,
              epochs: trainingParams.epochs,
              epoch_logs: [],
              network_config: [],
            })
          }
        },
        onFailed: (msg) => {
          setLiveTraining((prev) => prev ? {
            ...prev,
            status: 'failed',
            errorMessage: msg.error_message,
          } : prev)
          setIsTraining(false)
          setTrainingResult({
            id,
            status: 'failed',
            error_message: msg.error_message,
            data_filename: trainingParams.data_filename,
            epochs: trainingParams.epochs,
          })
          setTrainingRefreshTrigger((prev) => prev + 1)
        },
      })

      wsRef.current = ws

      ws.onerror = () => {
        setError('WebSocket 连接失败，请检查网络')
        setIsTraining(false)
        setLiveTraining(null)
      }

      ws.onclose = () => {
        wsRef.current = null
      }
    } catch (e) {
      setError(e.message)
      setIsTraining(false)
      setLiveTraining(null)
    }
  }, [trainingParams])

  const handleCancelTraining = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    setIsTraining(false)
    setLiveTraining(null)
  }, [])

  const handleSelectModel = useCallback(async (id) => {
    try {
      const detail = await getTrainingDetail(id)
      setTrainingResult(detail)
      setSelectedModelId(id)
    } catch (e) {
      setError(e.message)
    }
  }, [])

  const handleClearDetail = useCallback(() => {
    setTrainingResult(null)
    setSelectedModelId(null)
  }, [])

  return {
    trainingParams, setTrainingParams,
    trainingResult, setTrainingResult,
    isTraining,
    trainingRefreshTrigger,
    liveTraining, setLiveTraining,
    selectedModelId, setSelectedModelId,
    error, setError,
    handleRunTraining,
    handleCancelTraining,
    handleSelectModel,
    handleClearDetail,
  }
}
