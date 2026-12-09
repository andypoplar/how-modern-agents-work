import type { InterviewBrief } from '@/types/theater';

export const P01_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '现代 Agent 执行引擎的核心难题不在 30 行 while 循环，而在并发输入、流式工具延迟、断电/崩溃一致性与可扩展边界。Claude Code 选了「双层拉式异步生成器 + 流式工具抢跑 + 内部错误扣留」，把单机 CLI 的响应速度和模型容错做到极致；DeepSeek Harness 选了「三角色解耦 + 三态机/事件溯源 Inbox + Append-only 流水账与 Surface 双视图 + 三域事件插件化」，把多端平台级 Runtime 的确定性、可重放性与热插拔做到极致。',
  tradeoffs: [
    {
      question: '1. 为什么 Claude Code 用 async function*（拉式流），而 DeepSeek Harness 用推式事件 + 状态机？',
      answer:
        'Claude Code 只有一个核心消费者（QueryEngine），async function* 天然自带背压（下游没消费完上游不乱推）且 7 个 continue site 可以直接用线性 state = {...}; continue 写清楚；而 DeepSeek Harness 是多端平台（Web/Desktop/SDK/ACP + 400+ 插件），必须由内部 kick() 驱动并通过三域事件广播给多路订阅者，再用隔离 try/catch 的零分配派发器防旁路插件拖垮主循环。',
    },
    {
      question: '2. 为什么 DeepSeek Harness 内部需要 maintenance 态，却故意对外把 agent.status 折叠成 idle？',
      answer:
        '在两轮对话空档跑 /compact（耗时 5 秒）时，如果没锁住，用户第 2 秒发新消息会抢跑进未压缩历史导致撞车；所以内部必须有 maintenance 排他锁，把新消息放进 Inbox 并贴上 wakeRequested=true 便签。但如果把 maintenance 算作 running，所有监听 running → idle 判断“一轮对话结束”的插件（如 Goal 续跑、子代理结算）都会误触发！所以对外折叠为 idle，维护进度走专属 compaction/* 事件。',
    },
    {
      question: '3. 工具跑到一半取消，和模型吐字到一半取消，为什么处理方式截然不同？',
      answer:
        '模型吐字到一半点停止时，assistant/message 还没落盘，DSH 用 live.interruptedBlocks() 直接丢弃未派发的 tool_call、只保留非空文本存成 interrupted: true，避免下轮缺 tool_result 报 400；而工具已经开跑时，带着 c1/c2/c3 的 assistant/message 已经写死进 Append-only 日志改不了了，此时必须靠 ToolCallRecovery 记账员给缺失配对的孤儿 tool_call 补写兜底 tool/result 把账平掉。',
    },
    {
      question: '4. Append-only 流水账一字不删，怎么同时满足「模型看压缩摘要」和「人类看完整原文」？',
      answer:
        '靠 Surface 表层序号数组（surface.nodes）。平时追加消息往 nodes 末尾推 seq；触发 /compact 压缩 2..5 时，旧行一字不动，只在末尾追加一条 seq 7 并带 surfaceOp: { op: "replace", startSeq: 2, endSeq: 5 }。大模型通过 deriveMessages() 读 nodes 看到 [0, 7, 6]；人类界面只认 isAppendSurfaceEvent()，照样完整渲染 [2, 3, 4, 5, 6] 原文。',
    },
    {
      question: '5. Claude Code 的「错误扣留（Withholding）」解决了什么实际工程痛点？',
      answer:
        '当出现 max_output_tokens 或 prompt_too_long 这类可恢复错误时，如果立刻 yield error 给上层，SDK 消费者（桌面端/Bridge）收到 error 后可能直接终止会话监听，导致后端后续升级 64K 或自动续写白干。扣留策略把错误先压在内部跑完恢复尝试，恢复成功前端零感知，全部失败才真正向上暴露。',
    },
  ],
  comparison: [
    {
      dimension: '控制流范式',
      claudeCode: '拉式双层 async function*，天然背压 + 线性 continue',
      deepseekHarness: '推式三态机 (idle/maintenance/running) + 事件溯源双队列 Inbox',
    },
    {
      dimension: '工具执行时机',
      claudeCode: 'StreamingToolExecutor：边流式吐字边提前抢跑只读工具',
      deepseekHarness: '强顺序先落盘 assistant/message 拿 seq，再批量并发执行工具',
    },
    {
      dimension: '状态与持久化真源',
      claudeCode: '内存 mutableMessages + JSONL transcript，读时折叠',
      deepseekHarness: 'Append-only .jsonl.zstd 唯一真源 + Surface 双视图 + 投影缓存',
    },
    {
      dimension: '错误与中断恢复',
      claudeCode: '错误扣留 (Withholding) + 7 个内置 Continue Sites + Bash 级联取消',
      deepseekHarness: 'interruptedBlocks 剔除 + ToolCallRecovery 平账 + Waterfall 插件重试',
    },
    {
      dimension: '主循环可扩展性',
      claudeCode: 'query.ts (1,729 行) 固定双层循环 + 编译期 feature() 树摇',
      deepseekHarness: 'agent.ts (727 行) 极简核心，三域事件外挂，甚至循环本身可整块替换',
    },
    {
      dimension: '格式演进与检索',
      claudeCode: '单终端会话聚焦，按需演进 transcript 字段',
      deepseekHarness: 'v0→v4 相邻接力迁移 + Worker 校验不删旧档 + SQLite FTS5 秒搜',
    },
    {
      dimension: '最适用场景',
      claudeCode: '单一形态垂直编程工具，追求极致首字延迟与工具重叠加速',
      deepseekHarness: '多端平台级 Runtime（Web/Desktop/SDK/ACP），追求插件解耦与严格可重放',
    },
  ],
};
