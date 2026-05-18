/**
 * 模型训练参数默认值
 */
export const DEFAULT_TRAINING_PARAMS = {
  // 数据源类型：'dataset'（数据集） | 'builtin'（内置CSV） | 'default'（默认）
  dataSourceType: 'builtin',
  // 选中的数据集 ID（dataSourceType === 'dataset' 时使用）
  dataset_id: null,
  // 内置 CSV 文件名（dataSourceType === 'builtin' 时使用）
  data_filename: 'nasdaq.csv',
  // 特征列（始终使用）
  data_columns: ['Close', 'Volume'],
  sequence_length: 50,
  train_test_split: 0.85,
  normalise: true,
  epochs: 100,
  batch_size: 32,
  loss: 'mse',
  optimizer: 'adam',
  layers: null,
}

/**
 * 数据源类型选项
 */
export const DATA_SOURCE_TYPES = [
  { value: 'dataset', label: '数据集' },
  { value: 'builtin', label: '内置文件' },
  { value: 'default', label: '默认' },
]

/**
 * 可选的内置数据文件
 */
export const DATA_FILES = [
  { value: 'nasdaq.csv', label: 'NASDAQ 综合指数' },
  { value: 'sp500.csv', label: 'S&P 500 指数' },
  { value: 'sinewave.csv', label: '正弦波模拟数据' },
]

/**
 * 可选的损失函数
 */
export const LOSS_OPTIONS = [
  { value: 'mse', label: 'MSE (均方误差)' },
  { value: 'mae', label: 'MAE (平均绝对误差)' },
  { value: 'huber', label: 'Huber Loss' },
]

/**
 * 可选的优化器
 */
export const OPTIMIZER_OPTIONS = [
  { value: 'adam', label: 'Adam' },
  { value: 'sgd', label: 'SGD' },
  { value: 'rmsprop', label: 'RMSprop' },
]

/**
 * 参数的中文标签、输入类型和约束
 */
export const TRAINING_PARAM_META = {
  data_filename: {
    label: '内置数据文件',
    type: 'select',
    options: DATA_FILES,
  },
  data_columns: {
    label: '特征列',
    type: 'multi-select',
    options: [
      { value: 'Close', label: '收盘价 (Close)' },
      { value: 'Volume', label: '成交量 (Volume)' },
      { value: 'Open', label: '开盘价 (Open)' },
      { value: 'High', label: '最高价 (High)' },
      { value: 'Low', label: '最低价 (Low)' },
    ],
  },
  sequence_length: {
    label: '时间序列窗口',
    type: 'int',
    min: 5,
    max: 500,
    step: 1,
  },
  train_test_split: {
    label: '训练集比例',
    type: 'float',
    min: 0.1,
    max: 1.0,
    step: 0.05,
  },
  normalise: {
    label: '归一化',
    type: 'bool',
  },
  epochs: {
    label: '训练轮数',
    type: 'int',
    min: 1,
    max: 1000,
    step: 1,
  },
  batch_size: {
    label: '批量大小',
    type: 'int',
    min: 1,
    max: 512,
    step: 1,
  },
  loss: {
    label: '损失函数',
    type: 'select',
    options: LOSS_OPTIONS,
  },
  optimizer: {
    label: '优化器',
    type: 'select',
    options: OPTIMIZER_OPTIONS,
  },
}

/**
 * 训练状态映射
 */
export const TRAINING_STATUS_MAP = {
  pending: { label: '等待中', color: '#f59e0b' },
  training: { label: '训练中', color: '#2563eb' },
  completed: { label: '已完成', color: '#22c55e' },
  failed: { label: '失败', color: '#ef4444' },
}
