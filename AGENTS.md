# AGENTS.md — 仓库工程宪章与开发铁律

> 本文件是 `how-modern-agents-work` 仓库的最高工程规范。任何人类贡献者或 AI Agent 在新增剧场、修改架构、调整样式或重构代码前，**必须完整阅读本文件及 `docs/specs/` 下的三份专项规范**。

---

## 1. 项目核心使命与反模式红线

### 核心使命
用**交互式分镜演进剧场（Interactive Storyboard Theater）**呈现现代 Agent Runtime（**Claude Code**、**DeepSeek Harness**、**LangGraph**）的**真实运行过程**，覆盖 `00 架构基座 + 01~07 七大核心柱子`。

### 严格禁止的反模式 (Anti-Patterns)
1. ❌ **严禁退化成静态图文博客**：页面主体必须是“会动的、可操控的过程机械装置”，绝不能用大段文字 + 静态 Mermaid 图敷衍。
2. ❌ **严禁千篇一律的框线模板**：8 座剧场不得复用同一套“左文右通用流程图”。每一座剧场必须有自己专属的物理/工程视觉隐喻（见 `docs/specs/PILLAR_BLUEPRINT.md`）。
3. ❌ **严禁凭空编造源码事实**：涉及三家框架的机制、类名、表结构、事件名、文件名时，必须核验真实源码或经过核验的笔记事实，严禁脑补不存在的 API。
4. ❌ **严禁硬编码颜色与给按钮/Tab 加边框**：所有色彩必须引用 `src/styles/tokens.css` 中的语义 CSS 变量；全站所有按钮与 Tab 切换器严格执行 **0 边框铁律**（靠 `--color-bg-subtle` / `--color-bg-surface` 底色明度区分层级）。
5. ❌ **严禁堆砌黑话或使用拟人/口水化修辞**：文案必须平实、准确、克制——既不甩令人发懵的生僻术语（须直白解释机制），也不使用“瘦身 / 管家 / 专心 / 偷偷 / 顺手 / 老实排队”等冗余拟人词；直接用准确的技术动词（如“压缩上下文”“内部拦截重试”“并行执行只读工具”）。

---

## 2. 目录结构与职责边界

```text
how-modern-agents-work/
├── AGENTS.md                        # 本文件：最高工程宪章
├── README.md                        # 项目门面与全景进度
├── docs/
│   └── specs/
│       ├── THEATER_SPEC.md          # 分镜剧场编排法、交互协议与 DSL 契约
│       ├── DESIGN_SYSTEM.md         # 视觉、色彩、排版、动效与无障碍规范
│       └── PILLAR_BLUEPRINT.md      # 00~07 八座剧场详细分镜与三方源码锚点
├── src/
│   ├── main.tsx                     # 应用入口
│   ├── App.tsx                      # 路由与主题上下文（HashRouter 兼容 GitHub Pages）
│   ├── styles/
│   │   ├── tokens.css               # 全局唯一视觉真值源（色彩、圆角、阴影、动效时长）
│   │   └── global.css               # 基础样式、字体、Reduced Motion 守卫
│   ├── types/
│   │   └── theater.ts               # 剧场模块、幕次、三方对比、面试卡片的 TS 契约
│   ├── data/
│   │   └── pillars.ts               # 00~07 柱子注册表（全站导航与总览唯一真源）
│   ├── components/
│   │   ├── layout/                  # TopNav、ThemeToggle、AppShell
│   │   └── theater/                 # 统一剧场壳层（TheaterShell、PlaybackBar、VariantTabs、InterviewDrawer）
│   ├── theaters/                    # 每一座独立剧场的专属实现目录
│   │   ├── p00-foundation/          # 00. 架构哲学基座
│   │   ├── p01-execution-state/     # 01. 执行引擎与状态持久化
│   │   ├── p02-context-cost/        # 02. 上下文工程与成本控制
│   │   ├── p03-tools-orchestration/ # 03. 工具系统与扩展编排
│   │   ├── p04-safety-hitl/         # 04. 安全防线与可控执行
│   │   ├── p05-memory-skills/       # 05. 记忆、知识检索与技能
│   │   ├── p06-multi-agent-plan/    # 06. 多 Agent 协作与长任务编排
│   │   └── p07-observability-eval/  # 07. 可观测性、测试与评测
│   └── pages/
│       ├── HomePage.tsx             # 首页总览（00~07 模块卡片目录）
│       └── PillarPage.tsx           # 单柱剧场装载页
└── .github/workflows/deploy.yml     # GitHub Pages 自动部署
```

---

## 3. 新增/打磨一座剧场的 6 步标准流程

开发任何一座剧场（如 `src/theaters/p01-execution-state/`）时，严格按以下顺序执行：

1. **核对蓝图与真源**：阅读 `docs/specs/PILLAR_BLUEPRINT.md` 中该柱子的分镜设计，必要时查阅对应源码/笔记核实细节。
2. **编写分镜脚本 (`script.ts`)**：按 `docs/specs/THEATER_SPEC.md` 匹配该模块最自然的叙事模式（`walkthrough` 真实过程拆帧 / `escalation` 压力递增演进 / `comparison` 同题横向对照），并补全 `interviewBrief`（30 秒口述 + Trade-off 追问 + 三方对照表）。
3. **实现专属舞台装置 (`Stage.tsx`)**：只接收当前 `actIndex`、`activeVariant`、`sandboxState` 与回调，纯声明式驱动该柱子专属的 SVG / Canvas / HTML 动画装置。
4. **注入 What-If 交互控件**：在 `sandbox` 幕（或全程关键节点）提供至少 1~2 个真实的故障注入或机制开关（例如“关闭 KV Cache 前缀锁”、“在节点 B 注入崩溃”、“在 `interrupt()` 前写入非幂等扣款”），让读者眼见为实。
5. **注册接入**：在 `src/theaters/registry.ts` 注册该剧场，并更新 `src/data/pillars.ts` 与 `README.md` 的状态标记。
6. **强制自检门禁**：
   - 运行 `pnpm typecheck` 零报错；
   - 运行 `pnpm build` 零警告/零报错；
   - 在日间 / 夜间双主题、桌面端 (`1440px`) 与窄屏 (`1024px` / `768px`) 下检查无溢出、无文字裁切；
   - 验证键盘快捷键（`←/→`、`Space`、`R`、`I`、`1/2/3/0`）全部生效；
   - 验证 `prefers-reduced-motion: reduce` 下动画平稳降级。

---

## 4. 浏览器兼容与现代 Web 策略

- **Browser Support Policy**：面向现代桌面/平板浏览器（Chrome/Edge/Safari/Firefox 最新 2 个大版本，Baseline 2024+）。
- 优先使用原生现代 Web 能力（`<dialog>` 抽屉/弹窗、CSS 逻辑属性、CSS 变量与语义主题、`tabular-nums`、`prefers-reduced-motion`），不引入重型过时依赖。
- 路由采用 `HashRouter`（或 Vite `base: './'`），确保部署在任意 GitHub Pages 子路径下刷新永不 404。
