import { useState, useEffect, useRef, useCallback } from 'react'
import { searchStock } from '../services/marketApi'

/**
 * 股票搜索下拉 Portal Hook
 * 封装搜索状态、debounce、Portal 定位、点击外部关闭
 *
 * @param {Object} options
 * @param {Function} options.onAuthError - 登录过期回调（如跳转登录页）
 * @param {Function} options.onSelectStock - 选中股票后的额外回调
 * @returns {{
 *   keyword, setKeyword,
 *   searchResults, showDropdown, selectedStock,
 *   searching, searchError,
 *   inputRef, dropdownRef, dropdownStyle,
 *   handleSearchChange, handleSelectStock, setShowDropdown
 * }}
 */
export function useSearchDropdown({ onAuthError, onSelectStock } = {}) {
  const [keyword, setKeyword] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedStock, setSelectedStock] = useState(null)
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [dropdownStyle, setDropdownStyle] = useState({})

  const debounceRef = useRef(null)
  const inputRef = useRef(null)
  const dropdownRef = useRef(null)

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        inputRef.current && !inputRef.current.contains(e.target)
      ) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Portal 定位
  const updateDropdownPosition = useCallback(() => {
    if (!inputRef.current) return
    const rect = inputRef.current.getBoundingClientRect()
    setDropdownStyle({
      position: 'fixed',
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
    })
  }, [])

  useEffect(() => {
    if (showDropdown) updateDropdownPosition()
  }, [showDropdown, searchResults, searchError, updateDropdownPosition])

  useEffect(() => {
    if (!showDropdown) return
    const fn = () => updateDropdownPosition()
    window.addEventListener('scroll', fn, true)
    return () => window.removeEventListener('scroll', fn, true)
  }, [showDropdown, updateDropdownPosition])

  // 搜索（带 debounce）
  const handleSearchChange = useCallback((value) => {
    setKeyword(value)
    setSelectedStock(null)
    setSearchError('')
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!value.trim()) {
      setSearchResults([])
      setShowDropdown(false)
      return
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true)
      setSearchError('')
      try {
        const res = await searchStock(value.trim())
        setSearchResults(res.items || [])
        setShowDropdown(true)
      } catch (e) {
        if (e.message?.includes('登录已过期')) {
          onAuthError?.()
          return
        }
        setSearchResults([])
        setShowDropdown(true)
        setSearchError(e.message || '搜索失败，请稍后重试')
      } finally {
        setSearching(false)
      }
    }, 300)
  }, [onAuthError])

  // 选中股票
  const handleSelectStock = useCallback((stock) => {
    setSelectedStock(stock)
    setKeyword(`${stock.name} (${stock.code})`)
    setShowDropdown(false)
    onSelectStock?.(stock)
  }, [onSelectStock])

  return {
    keyword, setKeyword,
    searchResults, showDropdown, selectedStock, setSelectedStock,
    searching, searchError,
    inputRef, dropdownRef, dropdownStyle,
    handleSearchChange, handleSelectStock, setShowDropdown,
  }
}
