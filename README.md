# How Modern Agents Work

> **Interactive Illustrated Book** — 一本真正「会动」的交互式技术图册：从大模型底层运行原理出发，再对照 **Claude Code × DeepSeek Harness** 真实源码，逐章拆解现代 Agent 的核心架构。
>
> **在线阅读**：https://andypoplar.github.io/how-modern-agents-work/

[![License: MIT](https://img.shields.io/badge/License-MIT-171614.svg?style=flat-square)](./LICENSE)
[![Stack](https://img.shields.io/badge/Stack-React_19_+_TypeScript_+_Vite-b85a34.svg?style=flat-square)](#tech-stack)
[![Book](https://img.shields.io/badge/Chapters-12_Interactive_Chapters-355c8c.svg?style=flat-square)](#architecture-pillars)

---

## 为什么做这本交互式图册？

传统技术博客和静态 Mermaid 流程图把历经无数工程权衡才演化出的复杂系统拍扁成终态框图，剥离了最核心的**真实执行过程**：

- 看不见上下文窗口如何一轮轮被工具输出塞爆，再被五道压缩闸门逐级压降；
- 看不见静态前缀一旦被动态时间戳污染，为什么会导致整段 KV Cache 全线雪崩；
- 看不见传统串行 Tool Calling 与 DeepSeek Harness 的 **PTC（编程式工具调用）** 在延迟与 Token 上的数量级差距；
- 看不见高危终端命令如何穿过权限规则链、OS 沙箱与人工审批防线。

**How Modern Agents Work** 以**共 14 章的竖向交互图解书形式**组织全站：
1. **常驻章节与小节目录 + 悬浮圆角书页**：自动追踪当前章节小节与上次阅读位置，平滑手风琴展开；
2. **微暖黑白灰 + 暖陶土 × 雾靛蓝克制视觉**：全站 0 边框圆角极简风，全宽交互图解配无卡片纯文字解读；
3. **源码级双方案对照**：同屏拆解单体一体化（Claude Code）与插件微内核（DeepSeek Harness）的真实取舍；
4. **章末工程权衡与追问**：每章图解下方自然衔接核心概念速览与高频工程权衡问答。

---

## 📖 全书目录：共 14 章 {#architecture-pillars}

### 大模型底层运行原理（第 01–04 章）

| 章节 | 标题 | 交互图解装置 | 覆盖核心里程碑 | 状态 |
| :---: | :--- | :--- | :--- | :---: |
| **01** | **从 RNN 到 Transformer：注意力全解剖** | 串行衰减对比 + 8 步推演机 + RoPE 旋转盘 + 掩码矩阵 | RNN 局限 · BPE · Q/K/V · KV Cache · RoPE · Decoder-only 胜出 | ✅ 已完成 |
| **02** | **训练力学、规模法则与 GPT 演进** | 四步闭环 + Temperature 实时滑块 + Chinchilla 算力天平 | 前向 Loss · Backprop · Scaling Laws · GPT-1/2/3 与三大局限 | ✅ 已完成 |
| **03** | **对齐革命、开源崛起与长上下文** | RLHF 三步流 + PPO/DPO/GRPO 显存消融 + SRAM 分块图 | InstructGPT / ChatGPT · DPO · FlashAttention · LLaMA / 原生多模态 | ✅ 已完成 |
| **04** | **稀疏提效、推理时代与通往 Agent** | MoE 路由 + MLA 压缩 + 思考预算拨盘 + 十年全景时间轴 | Sparse MoE · GQA/MLA · o1 / DeepSeek-R1 (GRPO/RLVR) · MCP 衔接 | ✅ 已完成 |

### 现代 Agent 核心架构（第 05–14 章）

| 章节 | 标题 | 图解对照焦点 | 双方案源码对照焦点 | 状态 |
| :---: | :--- | :--- | :--- | :---: |
| **05** | **架构哲学** | 四大编排架构 + Model+Harness 分层 | Claude Code 垂直一体化 · DeepSeek Harness 平台化插件内核 | ✅ 已完成 |
| **06** | **执行循环与会话持久化** | 双主循环架构 + 会话存储 + 异常恢复 | Claude Code 双层生成器与流式并发 · DeepSeek Harness 三层解耦与只追加日志 | ✅ 已完成 |
| **07** | **上下文工程与成本控制** | 三层请求构建 + 前缀缓存与诊断 + 用量估算与消息规范化 + 分级压缩与熔断 | Claude Code 双断点缓存、消息规范化、5 级压缩与连败熔断 · DeepSeek Harness 首条锁定、增量更新、4 级插件与复用热缓存写摘要 | ✅ 已完成 |
| **08** | **工具系统与扩展编排** | 按需加载 + 原生 vs PTC + 跨环境与 MCP | Claude Code 流式并发管道 · DeepSeek Harness PTC 沙箱编排与跨环境抽象 | ✅ 已完成 |
| **09** | **权限控制与安全防线** | 权限禁止优先 + 命令/路径防绕过 + OS 沙箱 + 人工与跨天审批 + AI 自动审核 + 防提示注入 | Claude Code 语法解析、Seatbelt/bwrap 代理与 Auto Mode · DeepSeek Harness 跨平台沙箱、guard()、先读后改与凭据隔离 · LangGraph 跨天 HITL | ✅ 已完成 |
| **10** | **记忆、知识检索与技能** | 长期记忆边界 + 历史检索/RAG + 技能按需披露 | Claude Code `MEMORY.md` 封闭四类记忆 · DeepSeek Harness 内核外置与 FTS5 历史检索 | ✅ 已完成 |
| **11** | **文档分块与 RAG 检索流水线** | 版面解析 + 基础分块 + 父子/窗口 + 上下文补全 + 混合检索重排 + 工具分层 | MinerU/Docling 解析 · 父子分块/句子窗口 · Contextual Retrieval · BM25/向量 RRF + 重排 · PageIndex 目录树 | ✅ 已完成 |
| **12** | **多 Agent 协作与长任务编排** | 子 Agent 委派 + 团队防冲突 + 脚本流水线与长任务护栏 | Claude Code 角色子 Agent、Worktree 隔离与防拥堵 Cron · DeepSeek Harness 6 后端、CAS 任务板、workflow-ptc 与目标续行护栏 | ✅ 已完成 |
| **13** | **可观测性、测试与评测** | 四层追踪 + 出口脱敏 + 无密钥回放与发版门禁 | Claude Code 耗时拆分与编译期防泄密 · DeepSeek Harness 双通道 OTel、四端回放与 16 位结构哈希 | ✅ 已完成 |
| **14** | **端到端源码执行流程** | 双引擎两层源码执行架构图 | 按真实源码结构绘制 Claude Code 与 DeepSeek Harness 各 9 个关键节点、固定判断分支与退出条件，支持点击任意节点下钻查看内部子流程图、设计目的与核心逻辑 | ✅ 已完成 |

---

## 📐 仓库规范体系（开发必读）

本项目所有设计决策与剧场实现均受以下唯一真值源规范约束：

- [**AGENTS.md**](./AGENTS.md) — 仓库工程宪章、AI 协作铁律与验收门禁
- [**docs/specs/THEATER_SPEC.md**](./docs/specs/THEATER_SPEC.md) — 分镜剧场编排规范、四拍叙事法与统一 DSL 协议
- [**docs/specs/DESIGN_SYSTEM.md**](./docs/specs/DESIGN_SYSTEM.md) — 视觉与动效设计规范（Style B 极简交互图册、双主题与双方案对照色）
- [**docs/specs/PILLAR_BLUEPRINT.md**](./docs/specs/PILLAR_BLUEPRINT.md) — 00 基座 + 01~07 七大柱子的详细分镜蓝图与源码事实锚点

---

## 🛠️ 技术栈与本地运行 {#tech-stack}

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion (`motion/react`) + Lucide Icons
- **Deployment**: 纯前端静态站点，零后端依赖；推送至 `main` 后自动触发 GitHub Pages 构建与部署

```bash
# 安装依赖
pnpm install

# 启动本地开发服务
pnpm dev

# 类型检查与生产构建
pnpm typecheck && pnpm build
```

---

## ⌨️ 全局快捷键

| 按键 | 作用 |
| :--- | :--- |
| `←` / `→` | 上一幕 / 下一幕 |
| `Space` | 自动演进播放 / 暂停 |
| `R` | 重置当前模块到第 1 幕 |
| `0` / `1` / `2` | 切换视角（双方案对照 / Claude Code / DeepSeek Harness） |
| `I` | 打开 / 关闭「面试速答与 Trade-off」抽屉 |
| `T` | 切换日间纸白 / 夜间实验室主题 |

---

## License

MIT © 2026
