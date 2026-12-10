import type { InterviewBrief } from '@/types/theater';

export const P01_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '现代 Agent 执行引擎的难点不在基础 while 循环，而在并发输入、工具执行延迟、崩溃一致性和可扩展性。Claude Code 采用“外层 QueryEngine 管理会话 + 内层 query() 推理循环”的双层异步生成器结构，在流式生成期间并发执行只读工具，并在内部扣留可恢复错误进行重试；DeepSeek Harness 拆分为 AgentRegistry、AgentLoop 与 727 行 ReactLoopAgent 三层，所有状态从追加式事件日志派生，重试、压缩和结束前检查通过三域事件中间件扩展，更适合多端平台架构。',
  tradeoffs: [
    {
      question: '1. 为什么 Claude Code 用 async function* 按需返回结果，而 DeepSeek Harness 用事件广播？',
      answer:
        'Claude Code 只有一个核心调用方（外层 QueryEngine）。用 async function* 实现内层循环时，内层每产出一条事件就暂停，等外层处理完再请求下一条，天然避免事件堆积，且各恢复路径可直接用 continue 线性表达。DeepSeek Harness 需要同时服务 Web、桌面端、SDK 和大量插件，必须由内部驱动并通过事件广播给多路订阅者，再对每个监听器单独做异常隔离，防止旁路插件报错影响主循环。',
    },
    {
      question: '2. 为什么 DeepSeek Harness 内部需要 maintenance 态，却故意对外把 agent.status 折叠成 idle？',
      answer:
        '在两轮对话空档执行 /compact（耗时约 5 秒）时，如果没有排他锁，用户中途发来的新消息会直接基于未压缩历史开启下一轮并引发冲突；因此内部必须通过 maintenance 态独占会话，把新消息先写入 Inbox 并置位 wakeRequested = true。若把 maintenance 暴露为 running，所有监听 running → idle 判断对话结束的插件（如目标驱动、子代理结算）都会误触发，所以对外折叠为 idle，维护进度改走专属 compaction/* 事件。',
    },
    {
      question: '3. 工具执行中途取消，与模型流式生成中途取消，为什么处理方式截然不同？',
      answer:
        '模型流式生成中途取消时，assistant/message 尚未落盘，DeepSeek Harness 通过 live.interruptedBlocks() 直接丢弃未派发的 tool-call，仅保留非空文本或思考块标记 interrupted: true，避免下轮缺 tool_result 报 400；而工具已开始执行时，包含 tool-call 的 assistant/message 已写入 Append-only 日志不可修改，此时由 step/start 阶段注册的 ToolCallRecovery 在 catch 中为缺失配对的 tool-call 自动补写失败 tool/result 保持协议完整。',
    },
    {
      question: '4. Append-only 日志不删改旧记录，如何同时支持“模型看压缩摘要”和“人类看完整原文”？',
      answer:
        '依赖 Surface 表层序号数组（surface.nodes）。正常追加消息时往数组末尾记录 seq；触发 /compact 压缩 2..5 时，旧记录不做修改，只在末尾追加一条 seq 7 并声明 surfaceOp: { op: "replace", startSeq: 2, endSeq: 5 }。模型通过 deriveMessages() 读取 nodes 得到 [0, 7, 6]；用户界面只读取 isAppendSurfaceEvent()，仍完整展示 [2, 3, 4, 5, 6] 原文。',
    },
    {
      question: '5. Claude Code 为什么要在内部拦截（Withholding）可恢复错误，而不是直接抛给上层？',
      answer:
        '当出现 max_output_tokens 或 prompt_too_long 这类可恢复错误时，如果立即向上层 yield 错误，SDK 消费者或桌面端收到 error 后可能直接终止当前会话监听，导致后续提升输出上限到 64K 或续写重试无法生效。内部拦截会在所有恢复尝试完成后再决定是否暴露错误，恢复成功时客户端不受中断。',
    },
  ],
  comparison: [
    {
      dimension: '控制流范式',
      claudeCode: '双层 async function* + yield 按需流转 + while (true) 显式状态机',
      deepseekHarness: '三层微内核（AgentRegistry / AgentLoop / ReactLoopAgent）+ 三态机 + 事件溯源队列',
    },
    {
      dimension: '工具执行时机',
      claudeCode: 'StreamingToolExecutor：与模型流式生成重叠，提前并发执行只读工具',
      deepseekHarness: '强顺序先落盘 assistant/message 获取 seq，再交 ctx.tools.execute() 并发执行',
    },
    {
      dimension: '状态与持久化真源',
      claudeCode: '内存 mutableMessages 主驱 + JSONL transcript 持久化，请求前梯度压缩',
      deepseekHarness: 'Append-only .jsonl.zstd 唯一真源 + Surface 投影视图 + 投影缓存',
    },
    {
      dimension: '错误与中断恢复',
      claudeCode: '错误扣留 (Withholding) + 6+1 内置继续点 + Bash 级联取消',
      deepseekHarness: 'interruptedBlocks 剔除 + ToolCallRecovery 结果补齐 + agent/request-error 中间件重试',
    },
    {
      dimension: '主循环可扩展性',
      claudeCode: 'query.ts (2,057 行) 内置循环 + 编译期 feature() 树摇裁剪',
      deepseekHarness: 'ReactLoopAgent (727 行) 精简核心，三域事件中间件扩展，AgentLoop 服务可整块替换',
    },
    {
      dimension: '格式演进与检索',
      claudeCode: '单终端会话聚焦，按需演进 transcript 字段',
      deepseekHarness: 'v0→v4 相邻接力迁移 + Worker 校验不删旧档 + SQLite FTS5 跨会话检索',
    },
    {
      dimension: '最适用场景',
      claudeCode: '单一形态垂直编程工具，追求低延迟与流式工具重叠加速',
      deepseekHarness: '多端平台级 Runtime（Web/Desktop/SDK/ACP），追求插件解耦与严格可重放',
    },
  ],
};
