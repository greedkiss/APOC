# API PoC Lab — Cloud API Risk Verifier

一个用于演示「云 API 风险验证」工作流的前端应用：上传 API 风险报告（JSON）→ 由模拟的 AI 生成验证计划 → 把不确定的扫描结果转化为可复现的安全证据。

包含两部分：

- **营销落地页**（`/`）：介绍产品价值、痛点、能力与支持的风险类型。
- **演示工作台**（`/analyses`、`/analyses/[analysisId]`）：上传报告、查看分析历史、在风险图谱中探索 Finding 之间的组合威胁链。

> ⚠️ 这是一个**纯前端 Demo**，没有真实后端。所有分析结果都来自 `lib/mock-data.ts` 中精心构造的样例数据，并持久化到浏览器 `localStorage`。上传文件只用于读取文件名/大小与预览标题，不会被真正“分析”。

---

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | [Next.js 14](https://nextjs.org/)（App Router） |
| 语言 | TypeScript 5.5（`strict` 模式） |
| UI | React 18 + [Tailwind CSS](https://tailwindcss.com/) 3.4 |
| 图谱 | [React Flow](https://reactflow.dev/)（`reactflow` 11） |
| 字体 | `next/font` 加载 Inter / JetBrains Mono |
| 数据 | Mock 数据 + 浏览器 `localStorage`（键名 `apoc.analyses.v1`） |

---

## 环境要求

- **Node.js ≥ 18**（推荐 18 或 20+；本项目在 Node 22 下验证通过）
- npm（或 pnpm / yarn / bun，命令自行替换即可）

本项目**不需要任何环境变量**，也不需要 `.env` 文件或外部服务，开箱即用。

---

## 安装

在项目根目录（含 `package.json` 的目录）执行：

```bash
npm install
```

---

## 运行

### 开发模式（热重载）

```bash
npm run dev
```

启动后访问 [http://localhost:3000](http://localhost:3000)。

### 生产构建与启动

```bash
npm run build   # 产物输出到 .next/
npm run start   # 默认监听 3000 端口
```

### 代码检查

```bash
npm run lint
```

> 修改端口：`npm run dev -- -p 4000` 或 `npm run start -- -p 4000`。

---

## 可用脚本

| 脚本 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器（默认 `http://localhost:3000`） |
| `npm run build` | 生产构建 |
| `npm run start` | 启动已构建的生产服务（需先 `build`） |
| `npm run lint` | 运行 Next.js / ESLint 检查 |

---

## 页面与路由

| 路由 | 文件 | 说明 |
| --- | --- | --- |
| `/` | `app/page.tsx` | 营销落地页（Hero / Metrics / 功能 / 上传面板等） |
| `/analyses` | `app/analyses/page.tsx` | 分析历史列表 |
| `/analyses/[analysisId]` | `app/analyses/[analysisId]/page.tsx` | 单次分析工作台（Finding 列表 + 风险图谱 + 详情面板） |

---

## 使用说明

1. 打开首页 `/`，滚动到 **Upload JSON** 面板。
2. 拖拽或选择一个 JSON 文件（也可使用面板内置的示例数据）。受支持的格式：
   - 直接是 finding 数组：`[ {...}, {...} ]`
   - 或带包裹键的对象：`{ "findings": [...] }`（也支持 `results` / `items` / `data`）
3. 触发「分析」后会播放一段模拟的 AI 验证阶段动画，并创建一条分析记录，自动跳转到对应工作台。
4. 在工作台中：
   - 查看按严重程度 / 状态分类的 Finding；
   - 在 **风险图谱** 中查看 Finding 之间的关联边（权限链、资源暴露、控制面链、数据外泄链等），点击节点或边查看组合威胁与验证建议。
5. 在 `/analyses` 可查看历史记录。首次访问会自动播种一条示例分析（`gcp_cloudsql_iam_findings.json`）。

> 重置数据：删除浏览器对应站点的 `localStorage`（键 `apoc.analyses.v1`），或在代码中调用 `resetDemoData()`（见 `lib/mock-analysis-store.ts`）。

---

## 项目结构

```
.
├── app/                      # Next.js App Router 路由
│   ├── layout.tsx            # 根布局、字体与全局 metadata
│   ├── page.tsx              # 营销落地页
│   ├── globals.css           # 全局样式（Tailwind 入口）
│   └── analyses/             # 分析历史与工作台路由
├── components/               # 所有 React 组件（落地页区块 + 工作台 + 图谱）
├── lib/
│   ├── mock-data.ts          # 核心样例数据（findings / graph / chains）
│   ├── mock-analysis-store.ts# localStorage 持久化与 CRUD
│   ├── mock.ts               # 上传文件解析与分析阶段文案
│   ├── graph-layout.ts       # 风险图谱布局算法
│   └── types.ts              # 落地页相关类型
├── types/analysis.ts         # 工作台领域模型（Finding / RiskGraph / RiskChain 等）
├── tailwind.config.ts        # Tailwind 主题配置
├── next.config.mjs           # Next.js 配置
└── tsconfig.json             # TypeScript 配置（路径别名 @/*）
```

路径别名：`@/*` 映射到项目根目录（见 `tsconfig.json`），例如 `@/components/Hero`。

---

## 说明与限制

- 无真实后端：每次“分析”都会用同一份 mock 数据生成记录，仅文件名、大小与时间戳不同。
- 数据仅存于浏览器本地，不会上传到任何服务器；清除浏览器数据即丢失历史。
- 适合作为 UI / 交互演示与产品原型，不可用于真实的云安全评估。
