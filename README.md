# How Modern Agents Work

> **Modern Agent Runtime Theater** — 超越静态文档，用可操控的「分镜演进剧场」解剖 **Claude Code × DeepSeek Harness × LangGraph** 的真实运行过程。

[![License: MIT](https://img.shields.io/badge/License-MIT-0f172a.svg?style=flat-square)](./LICENSE)
[![Stack](https://img.shields.io/badge/Stack-React_19_+_TypeScript_+_Vite-2563eb.svg?style=flat-square)](#tech-stack)
[![Architecture](https://img.shields.io/badge/Pillars-Base_+_7_Core_Pillars-0d9488.svg?style=flat-square)](#architecture-pillars)

---

## 为什么做这个项目？

传统技术博客和静态 Mermaid 流程图是**印刷术时代的遗产**——它们把历经无数工程权衡才演化出的复杂系统拍扁成终态框图，剥离了最核心的**真实执行过程**：

- 看不见上下文窗口如何一轮轮被工具输出塞爆，再被五道压缩闸门逐级压降；
- 看不见 `interrupt()` 如何靠 `throw GraphInterrupt` 冰冻整张图、落盘 Postgres 三张表、跨天复活后再从节点第 1 行重跑；
- 看不见为什么把动态时间戳塞进 System Prompt 头部会导致整段 KV Cache 全线雪崩；
- 看不见传统串行 Tool Calling 与 DeepSeek Harness 的 **PTC（编程式工具调用）** 在延迟与 Token 上的数量级差距。

**How Modern Agents Work** 以 **现代 Agent 七大核心柱子** 为统一主轴，为每一根柱子定制一座**专属的交互式分镜演进剧场**：
1. **先撞墙，再长架构**：每一座剧场都遵循「朴素起点 → 撞墙翻车 → 核心机制演进 → 自由拨弄（What-If）」四拍节奏；
2. **一柱一装置，拒绝模板化**：不为所有模块硬套同一种框线图，每根柱子都有最贴合其底层机理的可视化机械装置；
3. **三家工业级源码同台对照**：随时切换/对照 **Claude Code**、**DeepSeek Harness (`dsh`)**、**LangGraph** 的真实工程抉择；
4. **学习与面试双栖**：内置快捷键驱动的剧场播放器，以及可一键呼出的「面试速答与 Trade-off 抽屉」。

---

## 🏛️ 架构地图：00 基座 + 七大核心柱子 {#architecture-pillars}

| 编号 | 模块 | 专属分镜剧场装置 | 三方源码对照焦点 | 状态 |
| :---: | :--- | :--- | :--- | :---: |
| **00** | **架构哲学基座** | 积木装配与内核解剖台 | CC 单机一体化 · DSH Cordis「一切皆插件」· LG 编译消解图边 (`channels + nodes`) | 🚧 规划完成 |
| **01** | **执行引擎与状态持久化** | 回合心跳轨道 + 落盘解剖透视 | CC `StreamingToolExecutor` · DSH 事件溯源 JSONL (`Model-visible ⟺ logged`) · LG Pregel 回合制 + Postgres 3 表 | 🚧 规划完成 |
| **02** | **上下文工程与成本控制** | 水位警报 + KV Cache 热力图 + 五道压缩闸 | CC 五级压缩 & 静态前缀锁 · DSH 溢写 (Spill) + 防死循环 Guard | 🚧 规划完成 |
| **03** | **工具系统与扩展编排** | 串行调用 vs PTC 代码编排赛跑 + Seam 切换 | CC 并发工具管道 · DSH 三角能力 Seam + PTC 沙箱编排 + MCP | 🚧 规划完成 |
| **04** | **安全防线与可控执行 (HITL)** | 高危命令安检流水线 + `interrupt()` 冰冻复活 | CC 权限分类器 & Hook · DSH OS 沙箱 & `guard()` 一票否决 · LG `interrupt()` 抛异常暂停与重跑 | 🚧 规划完成 |
| **05** | **记忆、知识检索与技能** | 双层索引档案柜 + 技能卡槽热插拔 | CC `MEMORY.md` 封闭分类与新鲜度告警 · DSH SQLite FTS 跨会话检索 + Skills / Preset | 🚧 规划完成 |
| **06** | **多 Agent 协作与长任务编排** | 父子上下文分叉树 + 依赖 DAG 推进板 | CC Subagent / Worktree / Teams · DSH Fork/Spawn & 桥接 CC/Codex · LG `Send` 折扇并发 | 🚧 规划完成 |
| **07** | **可观测性、测试与评测** | Span 瀑布流 + 隐私脱敏闸 + 无密钥快照回放 | CC 隐私脱敏边界 · DSH OTel 遥测 + 无 API Key 录屏确定性回放 + 100% 覆盖门禁 | 🚧 规划完成 |

---

## 📐 仓库规范体系（开发必读）

本项目所有设计决策与剧场实现均受以下唯一真值源规范约束：

- [**AGENTS.md**](./AGENTS.md) — 仓库工程宪章、AI 协作铁律与验收门禁
- [**docs/specs/THEATER_SPEC.md**](./docs/specs/THEATER_SPEC.md) — 分镜剧场编排规范、四拍叙事法与统一 DSL 协议
- [**docs/specs/DESIGN_SYSTEM.md**](./docs/specs/DESIGN_SYSTEM.md) — 视觉与动效设计规范（Precision Editorial Lab 风格、双主题与三家品牌色）
- [**docs/specs/PILLAR_BLUEPRINT.md**](./docs/specs/PILLAR_BLUEPRINT.md) — 00 基座 + 01~07 七大柱子的详细分镜蓝图与源码事实锚点

---

## 🛠️ 技术栈与本地运行 {#tech-stack}

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion (`motion/react`) + Lucide Icons
- **Deployment**: 纯前端静态站点，零后端依赖，内置 GitHub Actions 自动部署至 GitHub Pages

```bash
# 安装依赖
pnpm install

# 启动本地开发剧场
pnpm dev

# 类型检查与生产构建
pnpm typecheck && pnpm build
```

---

## ⌨️ 全局剧场快捷键

| 按键 | 作用 |
| :--- | :--- |
| `←` / `→` | 上一幕 / 下一幕 |
| `Space` | 自动演进播放 / 暂停 |
| `R` | 重置当前剧场到第 1 幕 |
| `1` / `2` / `3` / `0` | 切换三家架构视角（Claude Code / DeepSeek Harness / LangGraph / 综合对比） |
| `I` | 打开 / 关闭「面试速答与 Trade-off」抽屉 |
| `T` | 切换日间纸白 / 夜间实验室主题 |

---

## License

MIT © 2026
