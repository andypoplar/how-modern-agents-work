import type { InterviewBrief } from '@/types/theater';

export const P06_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '多 Agent 架构不是一条单向流水线，而是按任务规模演进出的 5 种并列协作模式：单兵子代理与 Fork（隔噪声或复热缓存）、中心编排与跨生态桥接、对等团队共享任务板、确定性脚本大规模并发派发（Dynamic Workflows / workflow-ptc），以及时间轴与脱终端的无人值守自治。Claude Code 胜在纵深一体化体验（Git Worktree 物理防写冲突、跨会话防权限洗白、内容哈希断点续跑与本地 Daemon 后台舰队）；DeepSeek Harness 胜在平台开放与运行时硬防线（6 种可插拔后端直连 Claude Code 与 Codex、满额即拒防死锁、单点冷恢复、CAS 双锁任务板，以及重启默认关续行与防雪崩定时投递）。',
  tradeoffs: [
    {
      question: '1. 生产级多 Agent 到底有哪几种核心模式？碰到具体业务需求时，怎么决定用子代理、协调器、团队还是脚本工作流？',
      summary:
        '选型的本质是回答两个问题：“需不需要成员之间横向沟通？”以及“调度控制流是靠模型临场判断，还是写死成确定性脚本？”',
      claudeCode: [
        {
          title: '5 档递增演进：Subagent/Fork → Coordinator → Teams → Workflow → 后台舰队',
          detail:
            '单次独立探索用 Subagent（空白隔噪声）或 Fork（复用父级热缓存）；复杂多步需先调研再综合实施用 Coordinator（硬剥离读写工具）；多人并行抢单与横向互发用 Agent Teams；几十上百个文件批量迁移或对抗式复核用 Dynamic Workflows 确定性 JS 脚本；通宵跑条件或关终端常驻用 /goal、/loop 与 /bg 舰队。',
        },
      ],
      deepseekHarness: [
        {
          title: '5 类独立可插拔能力包：按业务自由组合',
          detail:
            '单点委托用树形 spawn / fork（满额直拒防死锁 + 冷恢复）；跨生态调用专项工具链用 6 后端 Seam 桥接（直连 Claude Code / Codex）；共享目录多人协同开启 agent-team 双锁任务板；大规模批量并发切 workflow-ptc；长程与跨天任务挂载 plan / jobs / goal / schedule 独立插件包，全部汇入统一收件箱。',
        },
      ],
    },
    {
      question: '2. 为什么需要“脚本当协调器”（Dynamic Workflows / workflow-ptc）？它和模型当协调器（Coordinator）有什么本质区别？',
      summary:
        '模型当协调器适合探索性强、每步要临场调整的 3~5 路任务；面对几十到几百个子任务的批量活，让模型一轮轮临场调度既慢又不稳定，必须把控制流交给确定性脚本。',
      claudeCode: [
        {
          title: '默认无屏障 pipeline() + StructuredOutput + 内容哈希续跑',
          detail:
            '模型现写纯 JS 脚本（禁 Date.now / Math.random），默认用 pipeline() 让每条 item 独立穿过阶段（总耗时 = 最慢单项链，只有跨项去重才用 parallel 屏障）；传 schema 自动注入 StructuredOutput 强校验结构化输出；每次调用按内容哈希落盘 journal.jsonl，跑到一半挂了带 resumeFromRunId 跳过已完成前缀，并压死并发 min(16, cores-2)、4096/1000 上限与 budget 硬预算。',
        },
      ],
      deepseekHarness: [
        {
          title: '复用 PTC OS 沙箱底座 + 单点失败隔离 + 硬守卫封尾',
          detail:
            'workflow-ptc 直接跑在 ptc-runtime-node 沙箱（512 MiB 堆限）里，提供 agent / parallel（上限 4096）/ pipeline / phase / log 原语，总派发上限 1,000 个子代理。单个子代理失败自动隔离返回 null 不拖垮整批，phase/log 只报界面不污染父对话；子代理交完 structured_output 后由 ctx.tools.guard() 立刻拦死后续排队工具。',
        },
      ],
    },
    {
      question: '3. 同样是派生子代理与复用热缓存，Fork 怎么做才不打碎 Prompt Cache？并发派发怎么防嵌套死锁？',
      summary:
        'Fork 的核心是“前缀逐字节一致”；防并发失控的关键则是把深度和槽位上限与反死锁机制焊死在运行时。',
      claudeCode: [
        {
          title: '精确前缀字节复用 + 统一占位块 + 单向故障隔离',
          detail:
            'Fork 直接复用父级已渲染的系统提示词字节（不重算），克隆父级 assistant 消息后给所有 tool_use 填完全一致的占位 tool_result，并克隆 contentReplacementState 防止替换决策分叉；运行时用 querySource 与消息标记双防递归 Fork，WeakRef 子 AbortController 做到父停带停子、子败不连坐父。',
        },
      ],
      deepseekHarness: [
        {
          title: '截断已完成轮次 + 满额直拒不排队防死锁 + 单点冷恢复',
          detail:
            'fork 严格截取父级上一个已配平完成的轮次并禁止更换 agentPreset，保证首轮直吃热缓存；maxDepth(1) + 共享 8 槽池耗尽时立刻报 ACTIVATION_LIMIT_REACHED 绝不排队，杜绝“占槽父级等派生子级、子级又等空槽位”的环形死锁；完工进入冷态释放槽位，后续发信可单点原地复活甚至冷态换模。',
        },
      ],
    },
    {
      question: '4. 多队友并行改同一个仓库，如何防“并发抢单覆盖”“同时写坏文件”以及“跨会话越权”？',
      summary:
        '团队协作要拆清三道边界：任务认领靠并发锁、代码并发写靠物理或软隔离、跨会话通信必须守住用户授权底线。',
      claudeCode: [
        {
          title: '一任务一文件双锁 + Git Worktree 物理隔离 + 跨会话权限防线',
          detail:
            'Team = TaskList 采用一任务一 JSON 文件 + .highwatermark + 任务/目录双锁；并行写代码用 isolation: "worktree" 分配独立工作树物理防冲突。一旦消息跨会话/跨机流转，规则明确外部会话不具备用户授权效力、拦截“跨会话权限洗白”，出站 bridge: 发信设排在 bypassPermissions 之前的不可豁免 safetyCheck。',
        },
      ],
      deepseekHarness: [
        {
          title: 'Promise 串行链 + expectedRevision CAS 双锁 + writeScopes 软预警',
          detail:
            'agent-team 共享同一仓库目录以省去分支合并开销：所有任务板写入经 journal.transact 排队落盘，再靠 expectedRevision 乐观锁（CAS）拦截并发抢单覆盖；blockedBy 前置未完硬性挡回并自动查环；多个活跃任务写路径重叠时通过 writeScopes 主动发出软预警；中断严格按祖先辈分鉴权。',
        },
      ],
    },
    {
      question: '5. 让 Agent 无人值守跑通宵或跨天定时巡检，如何防止死循环、重启后半夜空烧额度以及关机漏跑雪崩？',
      summary:
        '自治循环最难的不是“让它一直跑”，而是建立客观的停机验收、重启安全默认关与防雪崩的定时恢复策略。',
      claudeCode: [
        {
          title: '独立无工具裁判 /goal + /loop 长兜底 + /bg 按需 Daemon 监管',
          detail:
            '/goal 靠 Stop Hook 调高推理档无工具裁判，API 层用 output_config 强制输出 { ok, reason, impossible }（严令主代理自称不可能不算铁证）；/loop 用 7 天会话 Cron 或 Monitor + 1200s+ 长兜底禁止无效短轮询；/bg 脱终端后由按需 Daemon 监管崩溃重生与孤儿收编，完工仅自动提 draft PR、严禁直推 main。',
        },
      ],
      deepseekHarness: [
        {
          title: '重启/fork 默认关续行 + Host 定时漏跑仅补 1 次',
          detail:
            'goal-round-driver 在主子全空闲时自动投 <goal_round>，但人类输入绝对优先，且会话恢复、重启或 fork 后自动续行一律默认关闭，防止半夜重启悄悄空烧账单；Host 级 Schedule 到期直投收件箱复用冷恢复，关机错过多次触发时重启绝不连续补跑 N 次，只补最近 1 次防雪崩。',
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '多 Agent 模式谱系',
      claudeCode: 'Subagent/Fork → Coordinator → Agent Teams → Dynamic Workflows → /goal·/loop·/bg 舰队',
      deepseekHarness: '树形 spawn/fork → 6 后端跨生态桥接 → agent-team → workflow-ptc → 收件箱组合自治',
    },
    {
      dimension: '子代理生态与 Fork 缓存',
      claudeCode: '自家内建三角色 + 四层过滤；Fork 复用已渲染前缀字节 + 统一占位 tool_result',
      deepseekHarness: '6 种可插拔后端（含直连 Claude Code / Codex）；fork 截断已完成轮次且禁换 preset',
    },
    {
      dimension: '递归治理与防死锁',
      claudeCode: '只读角色禁 AgentTool + Fork 双防线 + WeakRef 单向 Abort + 120 秒自动后台化',
      deepseekHarness: 'maxDepth(1) + 共享 8 槽池满额直拒不排队防环形死锁 + 单点冷恢复支持冷态换模',
    },
    {
      dimension: '并行改代码与任务板',
      claudeCode: 'Git Worktree 物理隔离目录 + 一任务一 JSON 双粒度文件锁 + .highwatermark',
      deepseekHarness: '共享目录 + writeScopes 重叠软预警 + Promise 串行链与 expectedRevision CAS 双锁',
    },
    {
      dimension: '大规模脚本编排',
      claudeCode: 'Dynamic Workflows：无屏障 pipeline + StructuredOutput + 内容哈希 journal 断点续跑',
      deepseekHarness: 'workflow-ptc：复用 PTC 沙箱 + 5 原语 + 单点失败返 null + guard 封死多余副作用',
    },
    {
      dimension: '跨会话与团队安全',
      claudeCode: 'SendMessage 四层寻址 + 外部会话不具用户授权效力 + bridge 不可豁免 safetyCheck',
      deepseekHarness: '树内 4 工具封闭通信（Steer 插队 / 冷唤醒）+ 严格按祖先辈分鉴权中断',
    },
    {
      dimension: '长程自治与定时防失控',
      claudeCode: '/goal 独立无工具裁判 + /loop 防短轮询 + /bg 按需 Daemon 监管（禁直推 main）',
      deepseekHarness: 'Goal 恢复/fork 默认关闭防空烧 + Host 级定时（关机漏跑仅补 1 次防雪崩）',
    },
  ],
};
