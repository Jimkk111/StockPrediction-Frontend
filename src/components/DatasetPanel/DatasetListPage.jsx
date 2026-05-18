import { useState, useCallback } from 'react'
import {
  getDatasetList,
  downloadDataset,
  deleteDataset,
} from '../../services/datasetApi'
import { usePaginatedList, useDeleteConfirm } from '../../hooks/usePaginatedList'
import './DatasetPanel.css'

/** 数据集状态配置 */
const DATASET_STATUS_MAP = {
  pending: { label: '待下载', color: '#9ca3af', bgColor: '#f3f4f6' },
  downloaded: { label: '已就绪', color: '#16a34a', bgColor: '#f0fdf4' },
  failed: { label: '下载失败', color: '#dc2626', bgColor: '#fef2f2' },
}

/**
 * 数据集列表页面
 * 展示所有数据集，支持下载/刷新、删除
 */
function DatasetListPage() {
  const { list, setList, total, setTotal, loading, error, fetchList } = usePaginatedList(getDatasetList)
  const [downloadingIds, setDownloadingIds] = useState(new Set())

  const onDeleteSuccess = useCallback((id) => {
    setList((prev) => prev.filter((item) => item.id !== id))
    setTotal((prev) => prev - 1)
  }, [setList, setTotal])

  // DatasetListPage 用 Set 管理多删除，但 hook 只跟踪单个 deletingId
  // 这里自定义 handleDelete 以保持 Set 行为
  const [deletingIds, setDeletingIds] = useState(new Set())

  const handleDelete = useCallback(async (e, id) => {
    e.stopPropagation()
    if (!window.confirm('确定删除此数据集？')) return
    setDeletingIds((prev) => new Set(prev).add(id))
    try {
      await deleteDataset(id)
      setList((prev) => prev.filter((item) => item.id !== id))
      setTotal((prev) => prev - 1)
    } catch (err) {
      alert(err.message)
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }, [setList, setTotal])

  const handleDownload = useCallback(async (e, id) => {
    e.stopPropagation()
    setDownloadingIds((prev) => new Set(prev).add(id))
    try {
      const updated = await downloadDataset(id)
      setList((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
      )
    } catch (err) {
      alert(err.message)
    } finally {
      setDownloadingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }, [setList])

  if (loading && list.length === 0) {
    return <div className="history-loading">加载中...</div>
  }

  if (error) {
    return (
      <div className="history-error">
        加载失败: {error}
        <button className="retry-btn" onClick={fetchList}>重试</button>
      </div>
    )
  }

  return (
    <div className="dataset-list-page">
      <div className="section-header">
        <h4 className="section-title">全部数据集 ({total})</h4>
        <button className="refresh-btn" onClick={fetchList} title="刷新列表">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
          </svg>
        </button>
      </div>

      {list.length === 0 ? (
        <div className="history-empty">
          暂无数据集，前往"数据获取"创建第一个数据集
        </div>
      ) : (
        <div className="dataset-list-grid">
          {list.map((item) => {
            const statusInfo = DATASET_STATUS_MAP[item.status] || {
              label: item.status,
              color: '#888',
              bgColor: '#f5f5f5',
            }
            const isDownloading = downloadingIds.has(item.id)
            const isDeleting = deletingIds.has(item.id)
            const config = item.config || {}

            return (
              <div className="dataset-card" key={item.id}>
                <div className="dataset-card-header">
                  <div className="dataset-card-title-row">
                    <span className="dataset-card-name">{item.name}</span>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor: statusInfo.bgColor,
                        color: statusInfo.color,
                      }}
                    >
                      {statusInfo.label}
                    </span>
                  </div>
                  <div className="dataset-card-meta">
                    {config.symbol_name && (
                      <span className="dataset-meta-tag">
                        {config.symbol_name}({config.symbol})
                      </span>
                    )}
                    {config.period && (
                      <span className="dataset-meta-tag">
                        {config.period === 'daily' ? '日线' : config.period === 'weekly' ? '周线' : '月线'}
                      </span>
                    )}
                    {item.rows !== null && (
                      <span className="dataset-meta-tag">{item.rows} 行</span>
                    )}
                  </div>
                </div>

                {/* 数据集配置信息 */}
                <div className="dataset-card-body">
                  {config.columns && config.columns.length > 0 && (
                    <div className="dataset-columns">
                      {(item.columns_info || config.columns).map((col) => (
                        <span key={col} className="dataset-col-tag">{col}</span>
                      ))}
                    </div>
                  )}
                  {item.error_message && (
                    <div className="dataset-error-msg">
                      ✕ {item.error_message}
                    </div>
                  )}
                </div>

                {/* 操作栏 */}
                <div className="dataset-card-actions">
                  {/* 下载/刷新按钮 */}
                  {(item.status === 'pending' || item.status === 'failed' || item.status === 'downloaded') && (
                    <button
                      className="dataset-action-btn download-btn"
                      onClick={(e) => handleDownload(e, item.id)}
                      disabled={isDownloading}
                      title={
                        item.status === 'pending' ? '下载数据' :
                        item.status === 'failed' ? '重试下载' :
                        '刷新数据'
                      }
                    >
                      {isDownloading ? (
                        <span className="mini-spinner" />
                      ) : item.status === 'downloaded' ? (
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="23 4 23 10 17 10" />
                          <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                      )}
                      {item.status === 'pending' ? '下载' : item.status === 'failed' ? '重试' : '刷新'}
                    </button>
                  )}

                  {/* 删除按钮 */}
                  <button
                    className="dataset-action-btn delete-action-btn"
                    onClick={(e) => handleDelete(e, item.id)}
                    disabled={isDeleting}
                    title="删除"
                  >
                    {isDeleting ? (
                      <span className="mini-spinner" />
                    ) : (
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3,6 5,6 21,6" />
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                      </svg>
                    )}
                  </button>

                  <span className="dataset-card-date">
                    {new Date(item.created_at).toLocaleString('zh-CN')}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default DatasetListPage
