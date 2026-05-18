import { useState, useCallback } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import LeftSidebar from './components/LeftSidebar'
import MainContent from './components/MainContent'
import RightSidebar from './components/RightSidebar'
import Header from './components/MainContent/Header'
import BacktestHistoryPage from './components/MainContent/BacktestHistoryPage'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TrainingContent from './components/TrainingPanel/TrainingContent'
import TrainingRightPanel from './components/TrainingPanel/TrainingRightPanel'
import ModelListPage from './components/TrainingPanel/ModelListPage'
import DataFetchPage from './components/DatasetPanel/DataFetchPage'
import DatasetListPage from './components/DatasetPanel/DatasetListPage'
import PredictionRunPage from './components/PredictionPanel/PredictionRunPage'
import PredictionListPage from './components/PredictionPanel/PredictionListPage'
import './components/MainContent/MainContent.css'
import { VIEWS, isViewInGroup } from './constants/views'
import { useBacktest } from './hooks/useBacktest'
import { useTraining } from './hooks/useTraining'
import './App.css'

function DashboardLayout() {
  // ===== 视图状态 =====
  const [activeView, setActiveView] = useState(VIEWS.PREDICTION_LIST)

  // ===== 回测逻辑（Hook） =====
  const backtest = useBacktest()

  // ===== 训练逻辑（Hook） =====
  const training = useTraining()

  // ===== 公共状态 =====
  const [mobileLeftOpen, setMobileLeftOpen] = useState(false)
  const [mobileRightOpen, setMobileRightOpen] = useState(false)

  // 合并两个 hook 的 error 到全局
  const globalError = backtest.error || training.error

  // ===== 视图切换 =====
  const handleViewChange = useCallback((view) => {
    setActiveView(view)
    if (view !== VIEWS.MODEL_TRAINING) {
      training.setSelectedModelId(null)
    }
    backtest.setError(null)
    training.setError(null)
  }, [backtest, training])

  const closeMobileSidebars = useCallback(() => {
    setMobileLeftOpen(false)
    setMobileRightOpen(false)
  }, [])

  const mobileOverlay = mobileLeftOpen || mobileRightOpen
  const isBacktestRun = activeView === VIEWS.BACKTEST_RUN
  const isBacktestHistory = activeView === VIEWS.BACKTEST_HISTORY
  const isModelTraining = activeView === VIEWS.MODEL_TRAINING
  const isModelList = activeView === VIEWS.MODEL_LIST
  const isModelView = isViewInGroup(activeView, 'MODEL')
  const isDatasetFetch = activeView === VIEWS.DATASET_FETCH
  const isDatasetList = activeView === VIEWS.DATASET_LIST
  const isDatasetView = isViewInGroup(activeView, 'DATASET')
  const isPredictionRun = activeView === VIEWS.PREDICTION_RUN
  const isPredictionList = activeView === VIEWS.PREDICTION_LIST
  const isPredictionView = isViewInGroup(activeView, 'PREDICTION')

  return (
    <div className="app-container">
      <LeftSidebar
        className={mobileLeftOpen ? 'mobile-open' : ''}
        activeView={activeView}
        onViewChange={handleViewChange}
      />

      {isBacktestRun ? (
        /* ===== 运行回测视图（三栏） ===== */
        <MainContent
          backtestResult={backtest.backtestResult}
          onHistorySelect={backtest.handleBacktestHistorySelect}
          onClearResult={() => backtest.setBacktestResult(null)}
          refreshTrigger={backtest.refreshTrigger}
          onToggleLeftSidebar={() => setMobileLeftOpen((v) => !v)}
          onToggleRightSidebar={() => setMobileRightOpen((v) => !v)}
          mobileOverlay={mobileOverlay}
          onOverlayClick={closeMobileSidebars}
        />
      ) : isBacktestHistory ? (
        /* ===== 回测历史视图（双栏） ===== */
        <main className="main-content training-layout">
          <Header
            activeView={activeView}
            onViewChange={handleViewChange}
            selectedModelId={null}
            onToggleLeftSidebar={() => setMobileLeftOpen((v) => !v)}
          />
          <div className="content-body training-body">
            <BacktestHistoryPage
              onSelect={(id) => {
                backtest.handleBacktestHistorySelect(id)
                setActiveView(VIEWS.BACKTEST_RUN)
              }}
              refreshTrigger={backtest.refreshTrigger}
            />
          </div>
          {mobileOverlay && <div className="mobile-overlay" onClick={closeMobileSidebars} />}
        </main>
      ) : isModelView ? (
        /* ===== 模型管理视图 ===== */
        <main className="main-content training-layout">
          <Header
            activeView={activeView}
            onViewChange={handleViewChange}
            selectedModelId={training.selectedModelId}
            onToggleLeftSidebar={() => setMobileLeftOpen((v) => !v)}
            onToggleRightSidebar={isModelTraining ? () => setMobileRightOpen((v) => !v) : undefined}
            showRightToggle={isModelTraining}
          />
          <div className="content-body training-body">
            {isModelTraining && (
              <TrainingContent
                trainingResult={training.trainingResult}
                onClearDetail={training.handleClearDetail}
                liveTraining={training.liveTraining}
                onCancelTraining={training.handleCancelTraining}
              />
            )}
            {isModelList && (
              <ModelListPage onSelectModel={(id) => {
                training.handleSelectModel(id)
                setActiveView(VIEWS.MODEL_TRAINING)
              }} />
            )}
          </div>
          {mobileOverlay && <div className="mobile-overlay" onClick={closeMobileSidebars} />}
        </main>
      ) : isDatasetView ? (
        /* ===== 数据集管理视图 ===== */
        <main className="main-content training-layout">
          <Header
            activeView={activeView}
            onViewChange={handleViewChange}
            selectedModelId={null}
            onToggleLeftSidebar={() => setMobileLeftOpen((v) => !v)}
          />
          <div className="content-body training-body">
            {isDatasetFetch && <DataFetchPage />}
            {isDatasetList && <DatasetListPage />}
          </div>
          {mobileOverlay && <div className="mobile-overlay" onClick={closeMobileSidebars} />}
        </main>
      ) : isPredictionView ? (
        /* ===== 模拟实战视图 ===== */
        <main className="main-content training-layout">
          <Header
            activeView={activeView}
            onViewChange={handleViewChange}
            selectedModelId={null}
            onToggleLeftSidebar={() => setMobileLeftOpen((v) => !v)}
          />
          <div className="content-body training-body">
            {isPredictionRun && <PredictionRunPage />}
            {isPredictionList && <PredictionListPage />}
          </div>
          {mobileOverlay && <div className="mobile-overlay" onClick={closeMobileSidebars} />}
        </main>
      ) : null}

      {globalError && (
        <div className="error-toast" onClick={() => { backtest.setError(null); training.setError(null) }}>
          <span>{globalError}</span>
          <button className="toast-close">✕</button>
        </div>
      )}

      {isModelTraining && (
        <TrainingRightPanel
          trainingParams={training.trainingParams}
          onParamsChange={training.setTrainingParams}
          onRunTraining={training.handleRunTraining}
          isTraining={training.isTraining}
          className={mobileRightOpen ? 'mobile-open' : ''}
        />
      )}

      {isBacktestRun && (
        <RightSidebar
          selectedStrategy={backtest.selectedStrategy}
          onStrategyChange={backtest.handleStrategyChange}
          strategyParams={backtest.strategyParams}
          onParamsChange={backtest.setStrategyParams}
          onRunBacktest={backtest.handleRunBacktest}
          isRunning={backtest.isRunningBacktest}
          className={mobileRightOpen ? 'mobile-open' : ''}
          selectedModelId={backtest.backtestModelId}
          onModelChange={backtest.setBacktestModelId}
          selectedDataFile={backtest.backtestDataFile}
          onDataFileChange={backtest.setBacktestDataFile}
        />
      )}
    </div>
  )
}

/** 已登录用户访问 /login 或 /register 时自动跳转首页 */
function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <ErrorBoundary>
              <DashboardLayout />
            </ErrorBoundary>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
