# PILLAR_BLUEPRINT.md — 00 基座 + 七大核心柱子分镜蓝图

> 本文件是全部 **8 座剧场（00~07）** 的总编剧大纲，统一基于本地三份源码级拆解真源：
> - Claude Code：`how-claude-code-works` + `claude-code-learnings`
> - DeepSeek Harness：`how-deepseek-harness-works`（`0.2.3-alpha.4`）
> - LangGraph：`how-langgraph-works/internals.md`（`@langchain/langgraph@1.2.2`）

---

## 00 · 架构哲学基座 (Architectural Foundations)
- **核心命题**：同样是构建 Agent，为什么三家在“第 1 行代码”上就走向了三条截然不同的世界观？
- **专属舞台装置**：「**三方内核装配台（Kernel Assembly Bench）**」
- **支持视角**：`all` | `claude-code` | `deepseek-harness` | `langgraph`
- **分镜四拍**：
  1. `baseline`：**从 20 行 ReAct 循环出发** — 一个模型、一个工具表、一个循环，看似都能跑。
  2. `wall`：**规模膨胀后的三类撕裂** — 需求爆炸：要多端部署/热插拔？要强确定性合规？还是要极致的单机开发体感？
  3. `evolution`：**三条分叉的架构基因** — 同屏动态组装：
     - **Claude Code**：极致打磨的一体化单主循环（`QueryEngine` + `query.ts`），用最少抽象换最低延迟与最佳模型直觉；
     - **DeepSeek Harness**：Cordis 微内核「一切皆插件」，演示 `Profile → Bundle → Patch` 声明式叠加成一棵插件树，且每个插件的 `ctx.effect()` 卸载即自动干净回滚；
     - **LangGraph**：编译态直接消解“图和边”，在内存里展开为纯粹的 `this.channels`（实体信箱）+ `this.nodes`（`PregelNode` 触发器与投信器）。
  4. `sandbox`：**场景选型路由器** — 拨动业务特征开关（有编译器硬裁判 / 需跨天审批 / 需多端热插拔与远端 SSH），高亮推荐架构与 Trade-off。

---

## 01 · 执行引擎与状态持久化 (Execution Engine & State Persistence)
- **核心命题**：主循环怎么跑？并发节点怎么不乱序？进程挂了或重启后，状态如何无损续跑？
- **专属舞台装置**：「**回合心跳轨道 + 落盘透视双层台**」（上半场看循环脉冲，下半场实时透视磁盘/数据库写入）
- **支持视角**：`all` | `claude-code` | `deepseek-harness` | `langgraph`
- **分镜四拍**：
  1. `baseline`：**内存里的朴素 `while` 循环** — 请求发给 LLM → 解析工具 → 执行 → 塞回数组。
  2. `wall`：**真实世界的三重暴击** — 工具并发返回乱序、进程中途崩溃历史丢失、大数组每次全量存盘把数据库打爆。
  3. `evolution`：**三家落盘与执行绝技** —
     - **Claude Code**：`StreamingToolExecutor` 流式抢跑——模型还在吐字，只读工具已并发先跑；
     - **DeepSeek Harness**：铁律 `Model-visible ⟺ logged`，展示追加式 Session JSONL（成功写 `assistant/message`，失败重试写 `assistant/attempt` 不污染模型历史）+ `v0→v4` 无损邻接迁移 + `ctx.sessionProjections` 纯函数折叠；
     - **LangGraph**：`PregelLoop` 三阶段回合制（Plan 比对 `channel_versions > versions_seen` → Execute 并发跑写草稿 → Update 同步屏障按 `task.path` 排死顺序结算）；同时透视 **Postgres 3 张真表**（`checkpoints` 轻目录链 / `checkpoint_blobs` 按版本去重 / `checkpoint_writes` 草稿暂存）。
  4. `sandbox`：**故障注入实验室** — 点一下「让并行节点 B 在第 3 秒崩溃」，亲眼看 LangGraph 重试时从表 3 `checkpoint_writes` 捞出节点 A 的结果**直接跳过 A，只重跑 B**；切到 DSH 看 `assistant/attempt` 如何隔离脏记录。

---

## 02 · 上下文工程与成本控制 (Context Engineering & Cost Control)
- **核心命题**：窗口有限、账单昂贵、注意力会稀释——如何在不失忆、不爆窗的前提下把 KV Cache 命中率拉满？
- **专属舞台装置**：「**Context 水位竖井 + KV Cache 热力条 + 五道液压压缩闸**」
- **支持视角**：`all` | `claude-code` | `deepseek-harness`
- **分镜四拍**：
  1. `baseline`：**无节制追加的对话流** — System Prompt + 历史对话 + 工具全文返回一股脑拼接。
  2. `wall`：**双线崩溃** — 一边在 System Prompt 头部塞了个动态时间戳导致整段 KV Cache 全红重算（TTFT 和费用暴涨）；另一边一次 `grep/read` 吐出 4 万 Token 直接把窗口顶红。
  3. `evolution`：**三层防线依次落闸** —
     - **防线 1（前缀锁定）**：静态指令置顶、动态上下文后置，KV Cache 热力条瞬间 90% 翻绿；
     - **防线 2（大结果溢写 Spill）**：DSH 将超大工具输出自动溢写到外部文件，上下文里只留摘要指针；
     - **防线 3（五级压缩流水线）**：随着水位跨越阈值，逐级落下 5 道液压阀（清理陈旧工具结果 → 局部折叠 → Auto-Compact 全局摘要归档 → 紧急兜底），同时展示防死循环 Guard 介入。
  4. `sandbox`：**成本与水位模拟器** — 拖动“是否破坏前缀缓存”开关、“注入 30KB 报错日志”按钮，实时观察水位百分比、KV Cache 命中率与单轮成本曲线。

---

## 03 · 工具系统与扩展编排 (Tool System & Orchestration)
- **核心命题**：工具越来越多、调用链越来越长，如何安全并发、统一接入外部生态，并打破“每调一次工具都要往返一次 LLM”的瓶颈？
- **专属舞台装置**：「**串行 Tool Call vs PTC 编程式调用双道赛跑 + 三角 Seam 切换器**」
- **支持视角**：`all` | `claude-code` | `deepseek-harness`
- **分镜四拍**：
  1. `baseline`：**经典单步 Tool Calling** — 读文件 → 回传 LLM → 查依赖 → 回传 LLM → 批量改 5 个文件……
  2. `wall`：**RTT 延迟与上下文膨胀** — 6 步复合操作跑出 6 次 LLM 往返，中间产物把窗口塞满，且本地 Shell 工具换到远端 SSH 容器全线瘫痪。
  3. `evolution`：**双维度跃迁** —
     - **执行速度跃迁（DSH PTC）**：模型直接生成一段编排脚本送进 `ptc-runtime` 沙箱，一次循环批量调用 6 个工具并过滤出精炼结果，一轮回传 LLM（左右赛道计时器与 Token 计数实时拉爆差距）；
     - **生态解耦跃迁（三角能力 Seam + MCP）**：能力拆成 `Definition / Provider / Consumer`，点击切换 Provider（Local → SSH Remote / Sandbox），上层 Bash/FS/LSP/MCP 工具零改动自动迁移。
  4. `sandbox`：**任务步数滑块 & 环境切换器** — 调大工具调用次数（N = 2..12）实时比较原生 Tool Call 与 PTC 的延迟/Token 曲线；一键切换 Local/SSH Seam。

---

## 04 · 安全防线与可控执行 (Safety Guardrails & HITL)
- **核心命题**：Agent 手握终端、文件、数据库与扣款权限——如何防止闯祸？需要人类审批时，服务怎么做到不占内存、跨天复活？
- **专属舞台装置**：「**高危指令安检流水线 + `interrupt()` 25 行真源码冰冻复活台**」
- **支持视角**：`all` | `claude-code` | `deepseek-harness` | `langgraph`
- **分镜四拍**：
  1. `baseline`：**裸奔执行** — 模型吐出一条 `rm -rf` 或数据库批量更新指令，直接直通执行。
  2. `wall`：**两个致命困境** — 困境 A：不拦就删库闯祸；困境 B：用内存 `Promise` 死等人工确认，10 分钟后 HTTP 超时、容器重启或负载均衡漂移，流程彻底死掉。
  3. `evolution`：**三层安全闸口 + 跨天冰冻复活** —
     - **前置拦截**：Claude Code 的 `PreToolUse` Hook + 权限分类器（Auto Mode）vs DSH 的 OS 级沙箱隔离 + `ctx.tools.guard()` 一票否决红线；
     - **核心重头戏（LangGraph `interrupt()` 25 行真相）**：逐帧演活第 1 趟 `throw new GraphInterrupt` 硬炸出函数 → `__interrupt__` 写入 Postgres 表 3 并彻底释放后端内存 → 跨天用户点击确认 → 第 2 趟解冻现场、`nullResume` 就位，**从节点第 1 行重跑**并在 `interrupt()` 处直接返回用户决定继续往下走。
  4. `sandbox`：**生产踩坑实验台** — 故意点开两个致命陷阱开关：①「在 `interrupt()` 前写了一句扣款/写库代码」（亲眼看恢复时扣了 2 遍款！）；②「用 `try/catch` 包住 `interrupt()`」（亲眼看异常被吞、审批直接失效）。

---

## 05 · 记忆、知识检索与技能 (Memory, Retrieval & Skills)
- **核心命题**：每次新开会话都是“失忆白纸”？把所有规范和历史全塞进 Prompt 又爆窗？如何做到“轻量索引、按需唤醒、过期自检”？
- **专属舞台装置**：「**双层档案索引柜 + 技能卡槽按需插拔台**」
- **支持视角**：`all` | `claude-code` | `deepseek-harness`
- **分镜四拍**：
  1. `baseline`：**全量塞入 vs 彻底失忆** — 要么把 20 份技能规范和历史聊天全塞进 System Prompt（开局即半满），要么每次重新教。
  2. `wall`：**注意力稀释与过期幻觉** — 无关技能干扰决策；更可怕的是上个月记下的“某函数在 A 文件”已经重构搬家，Agent 盲信旧记忆疯狂报错。
  3. `evolution`：**渐进式加载与新鲜度防线** —
     - **双层记忆索引**：Claude Code 先读极简 `MEMORY.md` 目录（封闭分类法），再定向按需读取具体卡片，并在命中陈旧记录时弹出 **Staleness Warning** 强制核验源码；DSH 结合 **SQLite FTS** 实现跨会话血缘检索；
     - **Skills 按需插拔**：平时上下文仅保留极短的 Skill 元数据清单，任务命中瞬间再动态将完整指令注入卡槽。
  4. `sandbox`：**记忆老化滑块** — 拖动时间轴模拟仓库代码演进，观察记忆卡片新鲜度衰减与核验触发。

---

## 06 · 多 Agent 协作与长任务编排 (Multi-Agent & Long-Horizon Autonomy)
- **核心命题**：单 Agent 上下文很快被探索噪声污染，长程复杂任务如何分工、隔离上下文、并在无人值守下持续推进？
- **专属舞台装置**：「**父子上下文分叉树 + 依赖 DAG 任务推进板**」
- **支持视角**：`all` | `claude-code` | `deepseek-harness` | `langgraph`
- **分镜四拍**：
  1. `baseline`：**单兵作战一条路走到黑** — 读 30 个文件查 Bug、写代码、跑测试全堆在主对话窗口。
  2. `wall`：**上下文污染与深度失控** — 探索废料淹没主线目标；如果胡乱互相派生子 Agent，又会出现无限递归嵌套与文件写冲突。
  3. `evolution`：**分治隔离与长程自治** —
     - **隔离分叉**：Claude Code 的 Subagent 独立上下文 + Git Worktree 文件隔离 + Agent Teams；DSH 的统一 Subagent 抽象（进程内 Fork/Spawn + 跨生态桥接 Claude Code / Codex）+ 并发/深度上限治理；LangGraph 的 `Send("worker", payload)` 动态折扇并发扇出与汇聚 `NamedBarrierValue`；
     - **长程推进**：Task 依赖 DAG（Blocked → Ready → Done）、Plan / Goal 循环与定时自治调度。
  4. `sandbox`：**并发与深度治理调节器** — 模拟 10 个子任务同时扇出或嵌套深度超限，直观观察限流队列、Worktree 隔离与汇聚屏障（Barrier）如何等到全员到齐才开闸。

---

## 07 · 可观测性、测试与评测 (Observability, Testing & Evals)
- **核心命题**：Agent 是非确定性黑盒——出了问题怎么复盘？发版前改了 10 行 Prompt，怎么敢保证没把线上改崩，还不用每次烧一堆真实 API 费用？
- **专属舞台装置**：「**OTel Span 瀑布流 + 隐私脱敏红线闸 + 无密钥录屏回放机**」
- **支持视角**：`all` | `claude-code` | `deepseek-harness`
- **分镜四拍**：
  1. `baseline`：**黑盒 `console.log` 盲飞** — 只知道“Agent 跑了 40 秒最后答错了”，完全不知慢在哪一步、工具返回了什么。
  2. `wall`：**两类线上事故** — 事故 A：全量上报 Trace 时不小心把用户的私密日记/API Key 裸奔发到了外网遥测平台；事故 B：CI 跑端到端测试每次烧真模型，既贵又不稳定（Flaky）。
  3. `evolution`：**可控观测 + 确定性测试工程** —
     - **双轨观测与隐私防线**：Span 树展开每个 LLM / Tool / Compaction 耗时，敏感载荷在出口经过脱敏/阻断闸口；
     - **无密钥快照确定性回放（DSH `test:snapshot`）**：将真实会话录制成快照磁带，CI 零 API Key 离线精准回放整条发行 Profile，叠加 `per-file 100%` 覆盖率门禁。
  4. `sandbox`：**脱敏策略与快照回放控制台** — 切换“明文上报 vs 脱敏拦截”查看遥测载荷变化；点击“注入一条 Prompt 改动”跑无密钥回放 Diff，立刻抓出行为回归。
