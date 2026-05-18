import { VIEWS } from '../../constants/views'

/**
 * 统一 Header 组件（面包屑仅展示路径，无导航跳转）
 * - 执行预测：模拟实战 / 执行预测
 * - 预测列表：模拟实战 / 预测列表
 * - 运行回测：交易回测 / 运行回测
 * - 回测历史：交易回测 / 回测历史
 * - 模型训练：模型管理 / 模型训练
 * - 模型训练详情：模型管理 / 模型训练 / 训练详情
 * - 模型列表：模型管理 / 模型列表
 * - 数据获取：数据集管理 / 数据获取
 * - 数据集列表：数据集管理 / 数据集列表
 */
function Header({ activeView, selectedModelId, onToggleLeftSidebar, onToggleRightSidebar, showRightToggle }) {
  // 面包屑路径映射：[parent, leaf]
  const breadcrumbMap = {
    [VIEWS.PREDICTION_RUN]:  ['模拟实战', '执行预测'],
    [VIEWS.PREDICTION_LIST]: ['模拟实战', '预测列表'],
    [VIEWS.BACKTEST_RUN]:    ['交易回测', '运行回测'],
    [VIEWS.BACKTEST_HISTORY]:['交易回测', '回测历史'],
    [VIEWS.MODEL_TRAINING]:  ['模型管理', selectedModelId ? '训练详情' : '模型训练'],
    [VIEWS.MODEL_LIST]:      ['模型管理', '模型列表'],
    [VIEWS.DATASET_FETCH]:   ['数据集管理', '数据获取'],
    [VIEWS.DATASET_LIST]:    ['数据集管理', '数据集列表'],
  }

  const getBreadcrumb = () => {
    const crumbs = breadcrumbMap[activeView]
    if (!crumbs) {
      return <span className="breadcrumb-item active">模拟实战</span>
    }
    return (
      <>
        <span className="breadcrumb-item">{crumbs[0]}</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-item active">{crumbs[1]}</span>
      </>
    )
  }

  return (
    <header className="header">
      <div className="header-left">
        <button className="action-btn mobile-menu-btn" onClick={onToggleLeftSidebar} title="菜单">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
          </svg>
        </button>
        <div className="breadcrumb">{getBreadcrumb()}</div>
      </div>
      <div className="header-actions">
        {showRightToggle && (
          <button className="action-btn mobile-filter-btn" onClick={onToggleRightSidebar} title="参数面板">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"/>
            </svg>
          </button>
        )}
        {/* 装饰性按钮 — 暂无实际功能 */}
        <button className="action-btn" title="GitHub" aria-label="GitHub（暂未实现）">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
        </button>
        <button className="action-btn" title="切换主题" aria-label="切换主题（暂未实现）">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 01-4.4 2.26 5.403 5.403 0 01-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/>
          </svg>
        </button>
        <button className="action-btn" title="切换语言" aria-label="切换语言（暂未实现）">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
          </svg>
        </button>
      </div>
    </header>
  )
}

export default Header
