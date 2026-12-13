# How Modern Agents Work

> **Interactive Agent Architecture** — 超越静态文档，用交互式分镜演进拆解 **Claude Code × DeepSeek Harness** 的真实运行过程。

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

**How Modern Agents Work** 以现代 Agent 的核心架构模块为主轴，按每个模块的技术本质匹配三种自然叙事方式：
1. **真实过程拆帧**（01 / 04 / 07）：直接跑真系统，逐帧解剖运行状态、落盘与异常恢复，用破坏开关验证红线；
2. **压力递增演进**（02 / 05 / 06）：随真实负载升高自然逼近红线，亲眼看压缩、溢写、索引与多 Agent 分治逐级激活；
3. **同题横向对照**（00 / 03）：把同一个真实任务丢进不同架构路线同屏实跑，一眼看穿延迟、成本与设计 Trade-off；
4. **学习与面试双栖**：内置快捷键驱动的分步控制器，以及可一键呼出的「面试速答与 Trade-off 抽屉」。

---

## 🏛️ 架构地图：上篇 LLM 演进史（L1–L4）+ 下篇 Agent 七大柱子（00–07） {#architecture-pillars}

### 上篇 · 大模型历史与底层原理（2017–2026）

| 编号 | 模块 | 交互图解装置 | 覆盖核心里程碑 | 状态 |
| :---: | :--- | :--- | :--- | :---: |
| **L1** | **从 RNN 到 Transformer** | 串行衰减对比 + 7 步推演机 + RoPE 旋转盘 + 掩码矩阵 | RNN 局限 · BPE · Q/K/V · KV Cache · RoPE · Decoder-only 胜出 | ✅ 已完成 |
| **L2** | **训练力学、规模法则与 GPT** | 四步闭环 + Temperature 实时滑块 + Chinchilla 算力天平 | 前向 Loss · Backprop · Scaling Laws · GPT-1/2/3 与三大局限 | ✅ 已完成 |
| **L3** | **对齐革命、开源与长上下文** | RLHF 三步流 + PPO/DPO/GRPO 显存消融 + SRAM 分块图 | InstructGPT / ChatGPT · DPO · FlashAttention · LLaMA / 原生多模态 | ✅ 已完成 |
| **L4** | **稀疏提效、推理时代与 Agent** | MoE 路由 + MLA 压缩 + 思考预算拨盘 + 十年全景时间轴 | Sparse MoE · GQA/MLA · o1 / DeepSeek-R1 (GRPO/RLVR) · MCP 衔接 | ✅ 已完成 |

### 下篇 · 现代 Agent 工程架构（Claude Code × DeepSeek Harness）

| 编号 | 模块 | 交互演进形式 | 双方案源码对照焦点 | 状态 |
| :---: | :--- | :--- | :--- | :---: |
| **00** | **架构哲学基座** | 双内核装配台 | CC 单机一体化 · DSH Cordis「一切皆插件」与可逆副作用 | ✅ 已完成 |
| **01** | **执行引擎与状态持久化** | 双引擎过程解剖台 | CC 双层生成器 & 流式抢跑 & 错误扣留 · DSH 三态机 & 事件溯源 Surface & 三域事件 | ✅ 已完成 |
| **02** | **上下文工程与成本控制** | 水位警报 + KV Cache 热力图 + 五道压缩闸 | CC 五级压缩 & 静态前缀锁 · DSH 溢写 (Spill) + 防死循环 Guard | ✅ 已完成 |
| **03** | **工具系统与扩展编排** | 串行调用 vs PTC 赛跑 + Seam 切换器 | CC 并发工具管道 · DSH 三角能力 Seam + PTC 沙箱编排 + MCP | ✅ 已完成 |
| **04** | **安全防线与可控执行 (HITL)** | 高危命令安检流水线与沙盒防线 | CC 权限分类器 & Hook · DSH OS 沙箱 & `guard()` 一票否决 | ✅ 已完成 |
| **05** | **记忆、知识检索与技能** | 双层索引档案柜 + 技能卡槽热插拔 | CC `MEMORY.md` 封闭分类与新鲜度告警 · DSH SQLite FTS5 跨会话检索 + Skills / Preset | ✅ 已完成 |
| **06** | **多 Agent 协作与长任务编排** | 父子上下文分叉树 + 依赖 DAG 推进板 | CC Subagent / Worktree / Teams · DSH Fork/Spawn & 桥接 CC/Codex | ✅ 已完成 |
| **07** | **可观测性、测试与评测** | Span 瀑布流 + 隐私脱敏闸 + 无密钥快照回放 | CC 隐私脱敏边界 · DSH OTel 遥测 + 无 API Key 录屏确定性回放 + 100% 覆盖门禁 | ✅ 已完成 |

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
- **Deployment**: 纯前端静态站点，零后端依赖；内置 CI 校验工作流与手动触发的 GitHub Pages 部署工作流（仓库公开后按需开启自动部署）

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
