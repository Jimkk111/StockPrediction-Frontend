import { useState, useEffect, useCallback } from 'react'

/**
 * 通用分页列表 Hook
 * 封装 fetchList / list / total / loading / error 状态
 *
 * @param {Function} apiFn - 列表 API 函数，签名 (skip, limit) => { items, total }
 * @param {Object} options
 * @param {number} options.pageSize - 每页条数，默认 50
 * @param {*} options.refreshTrigger - 外部刷新触发器
 * @returns {{ list, total, loading, error, fetchList }}
 */
export function usePaginatedList(apiFn, { pageSize = 50, refreshTrigger } = {}) {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchList = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiFn(0, pageSize)
      setList(res.items || [])
      setTotal(res.total || 0)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [apiFn, pageSize])

  useEffect(() => {
    fetchList()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger])

  return { list, setList, total, setTotal, loading, error, fetchList }
}

/**
 * 通用删除确认 Hook
 * 封装 confirm → delete → refresh 流程
 *
 * @param {Function} deleteFn - 删除 API 函数，签名 (id) => void
 * @param {Function} onSuccess - 删除成功回调（如刷新列表）
 * @param {string} confirmMsg - confirm 弹窗文案
 * @returns {{ deletingId, handleDelete }}
 */
export function useDeleteConfirm(deleteFn, { onSuccess, confirmMsg = '确定删除？' } = {}) {
  const [deletingId, setDeletingId] = useState(null)

  const handleDelete = useCallback(async (e, id) => {
    e.stopPropagation()
    if (!window.confirm(confirmMsg)) return
    setDeletingId(id)
    try {
      await deleteFn(id)
      onSuccess?.(id)
    } catch (err) {
      alert(err.message)
    } finally {
      setDeletingId(null)
    }
  }, [deleteFn, onSuccess, confirmMsg])

  return { deletingId, handleDelete }
}
