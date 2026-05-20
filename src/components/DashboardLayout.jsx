import { useState, useCallback } from 'react'
import LeftSidebar from './LeftSidebar'
import MainContent from './MainContent'
import RightSidebar from './RightSidebar'
import Header from './MainContent/Header'
import BacktestHistoryPage from './MainContent/BacktestHistoryPage'
import TrainingContent from './TrainingPanel/TrainingContent'
import TrainingRightPanel from './TrainingPanel/TrainingRightPanel'
import ModelListPage from './TrainingPanel/ModelListPage'
import DataFetchPage from './DatasetPanel/DataFetchPage'
import DatasetListPage from './DatasetPanel/DatasetListPage'
import PredictionRunPage from './PredictionPanel/PredictionRunPage'
import PredictionListPage from './PredictionPanel/PredictionListPage'
import './MainContent/MainContent.css'
import { VIEWS, isViewInGroup } from '../constants/views'
import { useBacktest } from '../hooks/useBacktest'
import { useTraining } from '../hooks/useTraining'
import '../App.css'

function DashboardLayout() {
  const [activeView, setActiveView] = useState(VIEWS.PREDICTION_LIST)

  const backtest = useBacktest()
  const training = useTraining()

  const [mobileLeftOpen, setMobileLeftOpen] = useState(false)
  const [mobileRightOpen, setMobileRightOpen] = useState(false)

  const globalError = backtest.error || training.error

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

export default DashboardLayout
