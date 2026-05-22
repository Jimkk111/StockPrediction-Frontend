import { VIEWS, isViewInGroup } from '../../constants/views'
import { useAppSelector, useAppDispatch } from '../../store/hooks'
import { selectActiveView, setActiveView } from '../../store/viewSlice'

/**
 * 侧边栏菜单
 * - 模拟实战（含子菜单：执行预测 / 预测列表）
 * - 交易回测（含子菜单：运行回测 / 回测历史）
 * - 模型管理（含子菜单：模型训练 / 模型列表）
 * - 数据集管理（含子菜单：数据获取 / 数据集列表）
 */
export default function SidebarMenu() {
  const dispatch = useAppDispatch()
  const activeView = useAppSelector(selectActiveView)

  const onViewChange = (view) => dispatch(setActiveView(view))

  const hasPredictionSubmenuOpen = isViewInGroup(activeView, 'PREDICTION')
  const hasBacktestSubmenuOpen = isViewInGroup(activeView, 'BACKTEST')
  const hasModelSubmenuOpen = isViewInGroup(activeView, 'MODEL')
  const hasDatasetSubmenuOpen = isViewInGroup(activeView, 'DATASET')

  return (
    <div className="sidebar-menu">
      <nav className="menu-nav">
        <div className="menu-title">菜单</div>
        <ul>
          {/* 模拟实战 — 带子菜单 */}
          <li className={`menu-item has-submenu ${hasPredictionSubmenuOpen ? 'active' : ''}`}>
            <div
              className="menu-item-header"
              onClick={() => onViewChange(hasPredictionSubmenuOpen ? activeView : VIEWS.PREDICTION_RUN)}
            >
              <div className="menu-item-label">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.5rem', flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                模拟实战
              </div>
              <svg
                className={`submenu-arrow ${hasPredictionSubmenuOpen ? 'rotate' : ''}`}
                viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {hasPredictionSubmenuOpen && (
              <ul className="submenu">
                <li
                  className={`submenu-item ${activeView === VIEWS.PREDICTION_RUN ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.PREDICTION_RUN)}
                >
                  执行预测
                </li>
                <li
                  className={`submenu-item ${activeView === VIEWS.PREDICTION_LIST ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.PREDICTION_LIST)}
                >
                  预测列表
                </li>
              </ul>
            )}
          </li>

          {/* 交易回测 — 带子菜单 */}
          <li className={`menu-item has-submenu ${hasBacktestSubmenuOpen ? 'active' : ''}`}>
            <div
              className="menu-item-header"
              onClick={() => onViewChange(hasBacktestSubmenuOpen ? activeView : VIEWS.BACKTEST_RUN)}
            >
              <div className="menu-item-label">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.5rem', flexShrink: 0 }}>
                  <path d="M3 3v18h18" />
                  <path d="M7 16l4-6 4 4 5-8" />
                </svg>
                交易回测
              </div>
              <svg
                className={`submenu-arrow ${hasBacktestSubmenuOpen ? 'rotate' : ''}`}
                viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {hasBacktestSubmenuOpen && (
              <ul className="submenu">
                <li
                  className={`submenu-item ${activeView === VIEWS.BACKTEST_RUN ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.BACKTEST_RUN)}
                >
                  运行回测
                </li>
                <li
                  className={`submenu-item ${activeView === VIEWS.BACKTEST_HISTORY ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.BACKTEST_HISTORY)}
                >
                  回测历史
                </li>
              </ul>
            )}
          </li>

          {/* 模型管理 — 带子菜单 */}
          <li className={`menu-item has-submenu ${hasModelSubmenuOpen ? 'active' : ''}`}>
            <div
              className="menu-item-header"
              onClick={() => onViewChange(hasModelSubmenuOpen ? activeView : VIEWS.MODEL_TRAINING)}
            >
              <div className="menu-item-label">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.5rem', flexShrink: 0 }}>
                  <path d="M12 2a4 4 0 014 4v2a4 4 0 01-8 0V6a4 4 0 014-4z" />
                  <path d="M6 10v1a6 6 0 0012 0v-1" />
                  <path d="M12 17v5" />
                  <path d="M8 22h8" />
                </svg>
                模型管理
              </div>
              <svg
                className={`submenu-arrow ${hasModelSubmenuOpen ? 'rotate' : ''}`}
                viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {hasModelSubmenuOpen && (
              <ul className="submenu">
                <li
                  className={`submenu-item ${activeView === VIEWS.MODEL_TRAINING ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.MODEL_TRAINING)}
                >
                  模型训练
                </li>
                <li
                  className={`submenu-item ${activeView === VIEWS.MODEL_LIST ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.MODEL_LIST)}
                >
                  模型列表
                </li>
              </ul>
            )}
          </li>

          {/* 数据集管理 — 带子菜单 */}
          <li className={`menu-item has-submenu ${hasDatasetSubmenuOpen ? 'active' : ''}`}>
            <div
              className="menu-item-header"
              onClick={() => onViewChange(hasDatasetSubmenuOpen ? activeView : VIEWS.DATASET_FETCH)}
            >
              <div className="menu-item-label">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.5rem', flexShrink: 0 }}>
                  <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
                数据集管理
              </div>
              <svg
                className={`submenu-arrow ${hasDatasetSubmenuOpen ? 'rotate' : ''}`}
                viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {hasDatasetSubmenuOpen && (
              <ul className="submenu">
                <li
                  className={`submenu-item ${activeView === VIEWS.DATASET_FETCH ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.DATASET_FETCH)}
                >
                  数据获取
                </li>
                <li
                  className={`submenu-item ${activeView === VIEWS.DATASET_LIST ? 'submenu-active' : ''}`}
                  onClick={() => onViewChange(VIEWS.DATASET_LIST)}
                >
                  数据集列表
                </li>
              </ul>
            )}
          </li>
        </ul>
      </nav>
    </div>
  )
}
