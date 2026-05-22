# LSTM Stock Prediction - Frontend

基于 React 的量化交易前端，支持 **股票预测**、**交易回测**、**模型训练** 和 **数据集管理**。

## 关联仓库

| 端 | 仓库地址 |
|---|---|
| 后端 | [StockPrediction-Backend](https://github.com/Jimkk111/StockPrediction-Backend.git) |
| 前端（当前） | 本仓库 |

## 技术栈

- **React 19** + **Vite 8** (Rolldown)
- **Redux Toolkit** — 全局视图状态管理
- **React Router v7** — 路由
- **Recharts** — 回测结果可视化（权益曲线、回撤、指标卡片）
- **React Compiler** — 构建时自动 `useMemo` / `useCallback` / `React.memo` 优化
- **CSS Flexbox / Media Queries** — 响应式三栏布局，移动端侧边栏折叠 + 遮罩层
- **WebSocket** — 模型训练实时日志推送

## 功能模块

| 模块 | 说明 |
|---|---|
| 模拟实战 | 执行股票预测、查看历史预测记录 |
| 交易回测 | 多策略回测（均线交叉、RSI、MACD 等），可视化结果 |
| 模型管理 | 在线训练 LSTM 模型、WebSocket 实时监控训练进度、管理历史模型 |
| 数据集管理 | 在线获取股票数据、管理本地数据集 |

## 快速开始

### 环境要求

- Node.js >= 18
- 后端服务已启动（见 [StockPrediction-Backend](https://github.com/Jimkk111/StockPrediction-Backend.git)）

### 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

开发模式下，`/api` 请求自动代理到 `http://localhost:8000`（通过 Vite proxy 配置）。

### 后端配置

Vite 代理配置位于 `vite.config.js`：

```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
      ws: true,  // WebSocket 支持（训练日志推送）
    },
  },
}
```

如果后端地址不同，修改 `target` 字段即可。

## 项目结构

```
src/
├── components/
│   ├── DashboardLayout.jsx      # 主布局（Redux 驱动视图切换）
│   ├── ErrorBoundary.jsx        # 全局异常捕获 & 降级 UI
│   ├── LeftSidebar/             # 左侧导航菜单（Redux 读写 activeView）
│   ├── MainContent/             # 主内容区（Header、回测历史和结果展示）
│   ├── RightSidebar/            # 回测参数面板（策略 / 模型 / 数据选择）
│   ├── TrainingPanel/           # 模型训练（参数配置 / 实时日志 / 模型列表）
│   ├── DatasetPanel/            # 数据集管理（在线获取 / 本地列表）
│   └── PredictionPanel/         # 预测执行 & 预测列表
├── hooks/
│   ├── useBacktest.js           # 回测状态与逻辑
│   ├── useTraining.js           # 训练状态、WebSocket 管理
│   ├── useSearchDropdown.js     # 搜索防抖 + Portal 定位 + 点击外部关闭
│   └── usePaginatedList.js      # 通用分页列表加载
├── services/
│   ├── backtestApi.js           # 回测 API
│   ├── trainingApi.js           # 训练 API（含 WebSocket 创建）
│   ├── marketApi.js             # 股票搜索 API
│   ├── datasetApi.js            # 数据集 API
│   └── predictionApi.js         # 预测 API
├── store/
│   ├── index.js                 # Redux configureStore
│   ├── viewSlice.js             # activeView 状态切片
│   └── hooks.js                 # typed hooks
├── constants/
│   ├── views.js                 # 视图枚举 & 分组
│   ├── strategies.js            # 回测策略定义
│   └── trainingConstants.js     # 训练参数 & 状态映射
├── App.jsx                      # 根组件（Provider + Router + ErrorBoundary）
└── index.css                    # rem 基准 & 全局响应式媒体查询
```

## 架构设计要点

### 响应式三栏布局

- **桌面端**：`display: flex`，左侧 15rem / 中间 flex:1 / 右侧 17.5rem
- **移动端 (≤767px)**：侧边栏变为 `position: fixed` overlay，通过 `transform: translateX` 实现滑动进出，叠加半透明遮罩层 (`z-index: 150`)
- 侧边栏 `z-index: 200`，`transition: 0.3s ease` 动画

### 全局异常捕获

`ErrorBoundary` 包裹整个 `<DashboardLayout />`，`getDerivedStateFromError` 捕获渲染异常，展示降级 UI（错误信息 + 重新加载按钮），防止组件级异常导致白屏。

### 搜索防抖 + Portal 浮层

`useSearchDropdown` Hook 封装：
- **300ms 防抖**：连续输入只发最后一次 API 请求
- **Portal 到 document.body**：避免父容器 `overflow: hidden` / `z-index` 层叠上下文裁切
- **getBoundingClientRect 定位**：下拉框 `position: fixed` 精确贴在输入框下方
- **scroll 事件跟踪**：页面滚动时自动重新定位
- **点击外部关闭**：`mousedown` 监听，点击输入框和下拉框之外的区域自动收起

### React Compiler 自动优化

通过 `@rolldown/plugin-babel` + `reactCompilerPreset()` 在 Vite 8 构建时自动对组件进行 memoization 和跳过不必要的重渲染，无需手动写 `useMemo` / `useCallback` / `React.memo`。
