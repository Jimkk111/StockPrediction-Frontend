/**
 * 视图枚举常量
 * 消除 activeView 的魔术字符串
 */
export const VIEWS = Object.freeze({
  BACKTEST_RUN:     'backtest-run',
  BACKTEST_HISTORY: 'backtest-history',
  MODEL_TRAINING:   'model-training',
  MODEL_LIST:       'model-list',
  DATASET_FETCH:    'dataset-fetch',
  DATASET_LIST:     'dataset-list',
  PREDICTION_RUN:   'prediction-run',
  PREDICTION_LIST:  'prediction-list',
})

/** 视图分组：用于判断子菜单高亮 */
export const VIEW_GROUPS = Object.freeze({
  PREDICTION: [VIEWS.PREDICTION_RUN, VIEWS.PREDICTION_LIST],
  BACKTEST:   [VIEWS.BACKTEST_RUN, VIEWS.BACKTEST_HISTORY],
  MODEL:      [VIEWS.MODEL_TRAINING, VIEWS.MODEL_LIST],
  DATASET:    [VIEWS.DATASET_FETCH, VIEWS.DATASET_LIST],
})

/** 判断视图是否属于某分组 */
export const isViewInGroup = (view, group) => VIEW_GROUPS[group]?.includes(view) ?? false
