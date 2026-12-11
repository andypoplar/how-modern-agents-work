import type { InterviewBrief } from '@/types/theater';

export const P01_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '现代 Agent 执行引擎的难点不在基础 while 循环，而在并发输入、工具执行延迟、崩溃一致性和可扩展性。Claude Code 采用“外层 QueryEngine 管理会话 + 内层 query() 推理循环”的双层异步生成器结构，在流式生成期间并发执行只读工具，并在内部扣留可恢复错误进行重试；DeepSeek Harness 拆分为 AgentRegistry、AgentLoop 与 727 行 ReactLoopAgent 三层，所有状态从追加式事件日志派生，重试、压缩和结束前检查通过三域事件中间件扩展，更适合多端平台架构。',
  tradeoffs: [
    {
      question: '1. 为什么 Claude Code 用 async function* 按需返回结果，而 DeepSeek Harness 用事件广播？',
      summary:
        '核心取决于调用方数量：单一调用方追求线性可读与天然按需控制，多端平台则必须支持多路独立订阅与异常隔离。',
      claudeCode: [
        {
          title: '单一调用方天然适配 async function*',
          detail:
            '内层 query() 只有一个核心调用方（外层 QueryEngine）。每次 yield 产出事件后原地暂停，等外层消费完再拉取下一条，天然避免事件堆积。',
        },
        {
          title: '终止与状态流转极简',
          detail:
            '外层在 for await 中发现超出 maxBudgetUsd 直接 return 即可立刻终止内层循环；7 处继续点直接用整体替换 State + continue 线性表达。',
        },
      ],
      deepseekHarness: [
        {
          title: '多端与多插件并行订阅',
          detail:
            '需要同时服务 Web、桌面端、SDK 与数百个 Cordis 插件，必须由内部驱动并通过三域事件（agent/*、session/*、tools/*）统一广播。',
        },
        {
          title: '监听器隔离与中间件接管',
          detail:
            '对旁路监听器单独做异常隔离防止拖垮主循环；关键节点（pre-step、request-error）采用 Waterfall 中间件允许外部插件拦截或接管重试。',
        },
      ],
    },
    {
      question: '2. 会话维护（如 /compact）或取消收尾时用户又发来新消息，两家如何防止并发撞车？',
      summary:
        '并发竞态常发生在“正在压缩 / 刚点停止还没收尾”的瞬间，两家分别用单会话顺序调用与三态机锁存来解决。',
      claudeCode: [
        {
          title: 'QueryEngine 单会话串行门控',
          detail:
            '每个终端会话由独立 QueryEngine 实例承接 submitMessage()，本地命令（如 /compact、/clear）在入口预处理阶段顺序执行完毕后再决定是否进入 query()。',
        },
        {
          title: '中断信号与清理收口',
          detail:
            '通过 AbortController 取消流式生成与排队工具，并在外层与内层结束时回收工具结果与预算状态。',
        },
      ],
      deepseekHarness: [
        {
          title: '内部三态、对外两态（maintenance 折叠为 idle）',
          detail:
            '执行 /compact 时内部独占 maintenance 态并挂独立 AbortController 拦住新 Turn 撞车；对外 agent.status 故意折叠为 idle，防止监听 running → idle 的结束插件误触发。',
        },
        {
          title: 'Inbox 双队列 + wakeRequested 锁存',
          detail:
            '维护期或旧 Turn 取消收尾期收到新消息时，写入 Inbox（若旧活动已 abort 则强制路由到 next-turn）并置位 wakeRequested = true，旧活动退出瞬间立刻拉起新一轮。',
        },
      ],
    },
    {
      question: '3. 工具执行时机与中途取消恢复，为什么两家走出了完全不同的取舍？',
      summary:
        '所有 Agent 都必须严守“绝不向模型提交缺失 tool_result 的孤儿 tool_call”底线，差异在于先追求低延迟还是先追求确定性日志边界。',
      claudeCode: [
        {
          title: 'StreamingToolExecutor 与流式生成重叠',
          detail:
            '不等模型说完，每闭合一个只读 tool_use 块即并发开跑，把只读 I/O 延迟藏进流式窗口；写文件与 Bash 串行独占，Bash 失败时用 siblingAbortController 级联取消兄弟命令。',
        },
        {
          title: '降级墓碑 + 中断补齐',
          detail:
            '流式期间若降级切换模型，先发 tombstone 作废残缺消息并 discard() 重建执行器；流式或工具中断时在收尾阶段合成缺失 tool_result 维持协议合法。',
        },
      ],
      deepseekHarness: [
        {
          title: '强顺序先落盘再执行',
          detail:
            '先调用 live.settle() 将完整 assistant/message 写入 Session Log 获取永久 seq，再按屏障并发执行工具，换取 100% 确定日志边界与无 API Key 快照确定性回放。',
        },
        {
          title: '流式丢弃 vs 工具期 ToolCallRecovery 补齐',
          detail:
            '流式未落盘前取消由 interruptedBlocks() 直接删掉未派发 tool-call、只留非空文本标记 interrupted: true；落盘后执行期失败则由 ToolCallRecovery 在 catch 中自动补写失败 tool/result。',
        },
      ],
    },
    {
      question: '4. 对话状态持久化与压缩数据源怎么存，才能同时兼顾模型省 Token 和用户看完整原文？',
      summary:
        '模型需要精简后的低成本视图，人类和审计需要完整历史轨迹，两家在内存驱动与事件溯源上选择了不同数据源。',
      claudeCode: [
        {
          title: '内存 mutableMessages 主驱 + JSONL transcript',
          detail:
            '会话期内以内存数组为主驱，同步追加落盘 JSONL 记录；压缩后插入 compact_boundary，仅将边界之后的消息发给模型，前端可继续回溯历史记录。',
        },
        {
          title: '投影过滤叠加在内存数组上',
          detail:
            'History Snip 与 Context Collapse 在发请求前通过 projectSnippedView / projectView 过滤或叠加折叠视图，不破坏原始记录。',
        },
      ],
      deepseekHarness: [
        {
          title: 'Append-only .jsonl.zstd 唯一数据源',
          detail:
            '不只是对话消息，连 Inbox 队列与模型选择都只追加不改旧行，通过事件溯源投影还原状态，崩溃恢复只需截断尾部残缺帧。',
        },
        {
          title: 'Surface 轻量序号数组一源双视图',
          detail:
            '压缩 seq 2..5 时旧行不动，只追加 seq 7 带 surfaceOp: replace(2..5)，surface.nodes 变为 [0, 7, 6]；模型调用 deriveMessages() 读压缩视图并经 WeakSet 增量 deepFreeze，前端读追加流原文一字不丢。',
        },
      ],
    },
    {
      question: '5. 遇到 413 超窗、输出截断或需要扩展结束前检查时，两家如何做错误恢复与扩展？',
      summary:
        '把可恢复错误在内部静默自愈、并给外部策略留出续跑入口，是区分玩具脚本与生产 Runtime 的关键分水岭。',
      claudeCode: [
        {
          title: '流式错误扣留（Withholding）+ 6+1 内置继续点',
          detail:
            '遇到 413 或 max_output_tokens 先在内部扣留不抛给外层调用方，防止客户端提前断开监听；在无工具分支依次走完 collapse 排水、Reactive Compact、升窗 64K、续写 3 次、Stop Hook 与 Token 预算续写，全失败才报错。',
        },
        {
          title: '编译期 feature() 裁剪',
          detail:
            '核心策略集中在 2,057 行 query.ts 内统一维护，面向外部发布时通过 Bun 编译期 feature() 宏做 tree-shaking 静态裁剪。',
        },
      ],
      deepseekHarness: [
        {
          title: 'Waterfall 中间件接管重试与压缩',
          detail:
            'ReactLoopAgent 精简至 727 行，请求失败先落盘 assistant/attempt，再交 agent/request-error 中间件做退避重试、图片卸载或超窗压缩后返回 retry。',
        },
        {
          title: 'agent/turn-stopping 与 Data decides 协商续跑',
          detail:
            '结束前多插件不靠布尔返回值互相覆盖，反对结束的插件直接调用 agent.steer() 往 next-step 队列写指令，主循环只看队列是否为空做最终裁决。',
        },
      ],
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
      dimension: '状态与持久化数据源',
      claudeCode: '内存 mutableMessages 主驱 + JSONL transcript 持久化，请求前梯度压缩',
      deepseekHarness: 'Append-only .jsonl.zstd 唯一数据源 + Surface 投影视图 + 投影缓存',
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
