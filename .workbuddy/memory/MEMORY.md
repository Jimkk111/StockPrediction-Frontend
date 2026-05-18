# 项目记忆

## 项目概况
- 项目：LSTM 股票预测系统前端
- 技术栈：React 19 + Vite 8 + recharts + react-router-dom
- 布局：回测运行三栏（左导航 | 中间结果 | 右策略面板），回测历史双栏（左导航 | 中间列表），模型管理双栏，模拟实战双栏

## 后端 API
- 基础地址：/api/backtest（已配置 Vite 代理到 localhost:8000，ws: true）
- 回测接口：run（POST）、list（GET）、detail（GET /{id}）
- 训练接口：run（POST 异步，立即返回 {id, status:"training"}）、list（GET）、detail（GET /{id}）、delete（DELETE /{id}）
- 训练 WebSocket：WS /api/training/{id}/ws?token=xxx（实时推送 started/epoch/completed/failed/ping）
- 行情接口：/api/market/search（GET 搜索股票）、/api/market/features（GET 特征列表）、/api/market/kline（GET K线预览）
- 数据集接口：/api/dataset/create（POST 创建，status=pending）、/api/dataset/list（GET）、/api/dataset/{id}（GET 详情）、/api/dataset/{id}/download（POST 下载/刷新）、/api/dataset/{id}（DELETE）
- 鉴权接口：register（POST JSON）、login（POST form-urlencoded）、me（GET）
- 预测接口：/api/prediction/run（POST 执行预测）、/api/prediction/list（GET 列表）、/api/prediction/{id}（GET 详情含完整points）、/api/prediction/{id}/match（PUT 匹配实际价）、/api/prediction/{id}（DELETE 删除）
- 所有回测/训练/数据集/预测接口需 Authorization: Bearer <token>
- 401 时前端自动清除 token 并跳转登录页

## 视图状态架构
- `activeView` 使用 `VIEWS` 枚举常量（`src/constants/views.js`），不再使用魔术字符串
- `VIEW_GROUPS` + `isViewInGroup()` 用于判断视图所属分组
- `selectedModelId`：当前查看的模型ID（非空 = 详情模式）
- 默认视图为 `VIEWS.PREDICTION_LIST`
- 侧边栏菜单顺序：模拟实战 → 交易回测 → 模型管理 → 数据集管理

## 路由结构
- / — 主页（需登录，ProtectedRoute 守卫）
- /login — 登录页（PublicOnlyRoute，已登录则跳转首页）
- /register — 注册页（PublicOnlyRoute）

## 策略配置
- 三种策略：trend_rider（趋势追踪）、ema_cross（EMA交叉）、macd（MACD策略）
- 默认参数定义在 `src/constants/strategies.js`
- 参数元信息（标签、类型、范围）定义在 PARAM_META

## 模型训练配置
- 默认参数定义在 `src/constants/trainingConstants.js`
- DATA_FILES: nasdaq.csv / sp500.csv / sinewave.csv
- TRAINING_PARAM_META: 参数元信息（含 select/multi-select/bool/int/float 类型）
- **三种数据源**（由 `dataSourceType` 控制，优先级 dataset_id > data_filename > 默认）
- `buildTrainingBody()` 在 `src/hooks/useTraining.js` 中
- 训练接口异步返回，前端通过 WebSocket 接收实时进度
- liveTraining 状态管理实时训练过程：{ jobId, status, epochLogs[], currentEpoch, totalEpochs, bestEpoch, bestLoss, currentLoss, errorMessage }

## 鉴权架构
- AuthContext 提供全局鉴权状态（user, token, login, register, logout）
- Token 存储在 localStorage
- 初始化时自动用 token 调用 /api/auth/me 验证

## 响应式设计
- 全局使用 rem/em，边框保留 px
- 媒体查询断点：768px（平板）、480px（小屏手机）
- 移动端：左右侧边栏隐藏，通过 Header 汉堡菜单/策略按钮展开为覆盖层

## 重构后的架构（2025-04-25）

### API 层
- `src/services/apiClient.js` — 统一鉴权工具（getAuthHeaders / getToken / throwIfAuthError / handleResponse）
- 5 个 API 文件（backtest/training/market/dataset/prediction）均从 apiClient 导入，不再重复定义

### Hooks 层
- `src/hooks/useBacktest.js` — 回测状态与逻辑（策略切换、运行、历史选择）
- `src/hooks/useTraining.js` — 训练状态与逻辑（参数、异步运行、WebSocket、模型选择）
- `src/hooks/usePaginatedList.js` — 通用列表 Hook（usePaginatedList + useDeleteConfirm）
- `src/hooks/useSearchDropdown.js` — 搜索下拉 Portal Hook（搜索、定位、外部关闭）

### 工具层
- `src/utils/formatters.js` — 预测格式化（directionLabel/Icon/Color, signalLabel/Color）
- `src/constants/views.js` — 视图枚举（VIEWS / VIEW_GROUPS / isViewInGroup）

### 组件层
- `src/components/PredictionPanel/shared/` — 共享组件目录
  - PredictionHeroCard, PredictionTrackChart, SignalReturnChart, PredictionTrackCharts, MatchDialog, PredictionResult
- PredictionRunPage 和 PredictionListPage 均从 shared/ 导入共享组件
- DashboardLayout（App.jsx）使用 useBacktest + useTraining，不再包含 16 个 state

### 装饰性 UI 标注
- Header 的 GitHub/主题/语言按钮标注 `aria-label="xxx（暂未实现）"`
- SidebarMenu 搜索框标注 `aria-label` + `disabled`

## 文件结构
- `src/App.jsx` — 主布局，使用 useBacktest + useTraining Hook
- `src/services/` — 6 个 API 文件 + apiClient.js
- `src/hooks/` — useBacktest / useTraining / usePaginatedList / useSearchDropdown
- `src/utils/` — formatters.js
- `src/constants/` — strategies.js / trainingConstants.js / views.js
- `src/contexts/AuthContext.jsx` — 鉴权状态管理
- `src/components/ProtectedRoute.jsx` — 路由守卫
- `src/components/MainContent/` — 回测图表和结果展示 + Header + BacktestHistory
- `src/components/RightSidebar/` — 策略选择侧边栏
- `src/components/LeftSidebar/SidebarMenu.jsx` — 导航（含子菜单）
- `src/components/TrainingPanel/` — TrainingContent / TrainingRightPanel / ModelListPage
- `src/components/DatasetPanel/` — DataFetchPage / DatasetListPage
- `src/components/PredictionPanel/` — PredictionRunPage / PredictionListPage / shared/

## 预测执行流程设计决策
- 模拟实战场景下，数据源通过行情搜索 API 实时获取，不再手动选择 CSV/数据集
- 表单字段：训练模型（必填）→ 股票搜索（searchStock API，带 debounce 搜索下拉）→ 策略类型
- 选中股票后自动填充 stock_code 和 stock_name，发送给后端

## 预测结果展示设计决策
- 不展示回测拟合数据
- 聚合追踪图表（仅已验证预测参与）：预测价 vs 实际价 + 交易信号 & 累计收益率
- 收益率计算逻辑：信号=1(买入)→跟随涨跌，信号=-1(卖出)→反向，信号=0(持有)→0；累计=连乘(1+单次收益)
