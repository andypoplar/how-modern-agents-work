import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  AutonomyRuntimeSvg,
  DynamicWorkflowSvg,
  SubagentDelegationSvg,
  TeamCollaborationSvg,
} from './P06MultiAgentSvgs';

const SUBAGENT_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: 'AgentTool 的内置类型、FORK_AGENT，以及 coordinator 的工具白名单',
    points: [
      {
        label: 'Explore / Plan / general-purpose',
        text: '默认注册 general-purpose。feature(\'BUILTIN_EXPLORE_PLAN_AGENTS\') 打开后还有 Explore 和 Plan。Explore 的 disallowedTools 去掉 Agent、Edit、Write、NotebookEdit；外部构建 model 是 haiku，USER_TYPE === \'ant\' 时是 inherit，并设 omitClaudeMd。子代理工具先过 ALL_AGENT_DISALLOWED_TOOLS；fork 因 useExactTools 会绕过这一层，改由 filterParentToolsForFork 再滤一次。',
      },
      {
        label: 'FORK_AGENT',
        text: 'feature(\'FORK_SUBAGENT\') 打开、且不是 coordinator、也不是非交互会话时，省略 subagent_type 走 FORK_AGENT。子级使用父级已经渲染好的 system prompt，permissionMode 是内部模式 bubble，model 是 inherit。递归守卫看 querySource === \'agent:builtin:fork\'。coordinator 与这条 fork 路径互斥。',
      },
      {
        label: 'coordinator 与 worktree',
        text: 'feature(\'COORDINATOR_MODE\') 且 CLAUDE_CODE_COORDINATOR_MODE 打开后，applyCoordinatorToolFilter 只留 COORDINATOR_MODE_ALLOWED_TOOLS：Agent、TaskStop、SendMessage、SyntheticOutput，再加上名称以 subscribe_pr_activity / unsubscribe_pr_activity 结尾的 MCP。并行写可传 isolation: "worktree"。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '六个后端、maxDepth 与 maxActiveSubagents',
    points: [
      {
        label: '六个后端',
        text: '进程内是 subagent-spawn-in-process 和 subagent-fork-in-process。fork 截到父级上一个已完成轮次，并且不能换 agentPreset。进程外是 subagent-dsh-sdk、subagent-acp、subagent-claude-code、subagent-codex。面向模型的工具按 provider.inheritsParentContext 切换说明。',
      },
      {
        label: 'maxDepth 与 maxActiveSubagents',
        text: '工具默认 maxDepth = 1。整棵树共享 maxActiveSubagents，默认 8；根父级不占名额。新建和冷恢复在让出前预留名额，为选模型做的维护恢复不预留。满额返回 ACTIVATION_LIMIT_REACHED，接纳不排队。',
      },
      {
        label: '单点冷恢复与树控制工具',
        text: '完工退出后不占内存与槽位，发 send_message 即可原地复活（支持冷态换模），配合 list_agents、send_message、wait_agent 与按配置开启的 interrupt_agent（按辈分鉴权、内置默认关闭）协作。',
      },
    ],
  },
  {
    tag: '工程选型',
    tone: 'neutral',
    heading: 'spawn 换预设，fork 保持前缀一致',
    summary:
      'spawn 从空白上下文启动，可以换 agentPreset。fork 复制父级已完成轮次，不能换 agentPreset，这样系统提示、工具定义和顺序与父级一致。',
  },
];

const TEAM_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '任务文件锁、SendMessage 的 to，以及 cross-session-message',
    points: [
      {
        label: '文件级并发任务板',
        text: 'Team 即共享任务列表（每会话默认隐式团队），一任务一 JSON 文件并双向维护 blocks / blockedBy；改单任务仅锁单文件，新建分配 ID 才动用目录 .lock 与 .highwatermark 防 ID 复用。',
      },
      {
        label: 'SendMessage 的 to',
        text: '普通输出队友看不见，要调 SendMessage。to 可以是队友名、*、uds:、bridge:。feature(\'LAN_PIPES\') 打开时还可以是 tcp:。uds: 和 bridge: 的发现走 ListPeers。',
      },
      {
        label: 'cross-session-message',
        text: '入站包在 <cross-session-message> 里。feature(\'UDS_INBOX\') 打开时，发往 bridge: 的 checkPermissions 返回 ask，decisionReason.type 是 safetyCheck，classifierApprovable: false。tcp: 在 feature(\'LAN_PIPES\') 下同样处理。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '共享目录 + DAG 依赖、双锁 CAS 认领与 writeScopes 重叠预警',
    points: [
      {
        label: 'DAG 前置依赖硬锁',
        text: '成员共享同一目录，根会话开启 Team 模式激活共享任务板（上限 256 任务）；blockedBy 未全完成时拒绝认领（TEAM_TASK_BLOCKED），变更依赖实时做环检测。',
      },
      {
        label: '双锁防并发认领覆盖',
        text: '同进程内先经 journal.transact 排成 Promise 串行链独占读写，再凭 expectedRevision 乐观锁（CAS）校验版本，版本落后立刻报 TEAM_TASK_STALE_REVISION 重读改领。',
      },
      {
        label: '路径重叠软预警与安静通知',
        text: 'pending 或进行中任务与其他进行中任务的 writeScopes 路径重叠时返回软警告（不阻认领，已完成/已删除不触发）；仅 lead 可强派，任务板变动不主动唤醒空闲队友。',
      },
    ],
  },
  {
    tag: '对比取舍',
    tone: 'neutral',
    heading: '物理 Worktree 隔离 vs 路径重叠预警软协同',
    summary:
      '模块边界清晰、轻度分工时，共享目录配 CAS 任务板与 writeScopes 软预警省去了多份工作树维护成本；高频并行改相邻代码时，Git Worktree 物理隔离能彻底消除文件覆盖风险。',
  },
];

const WORKFLOW_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '共通模型',
    tone: 'neutral',
    heading: '五大编排原语、默认无屏障 pipeline 与 StructuredOutput 结构化交接',
    points: [
      {
        label: '默认 pipeline，慎用 parallel 屏障',
        text: '两者均提供 agent / parallel / pipeline / phase / log 原语，单次上限 4096 项、总计上限 1000 代理；pipeline 让每条项独立穿行、总耗时压到最慢单链，仅在全量去重、零发现跳过或跨项比对时设屏障。',
      },
      {
        label: '结构化交接与单点失败隔离',
        text: '传 JSON Schema 会注入 StructuredOutput / structured_output 工具在调用层强制校验返回结构；单点失败默认隔离为 null，不拖垮整批流程。',
      },
    ],
  },
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '叶子限权 + 断点续跑、硬 Token 预算与 Worktree 隔离',
    points: [
      {
        label: '并发上限与子代理工具',
        text: 'maxConcurrency 默认 3，硬顶 MAX_CONCURRENCY_CAP = 16。单次 parallel / pipeline 不超过 MAX_ITEMS_PER_CALL = 4096，整个 workflow 不超过 MAX_TOTAL_AGENTS = 1000。子代理工具集去掉 ALL_AGENT_DISALLOWED_TOOLS：TaskOutput、ExitPlanMode、EnterPlanMode、AskUserQuestion、TaskStop，以及非 ant 构建里的 Agent；WORKFLOW_SCRIPTS 打开时再去掉 Workflow。',
      },
      {
        label: '3 项重型长跑增强',
        text: 'journal.jsonl 按内容哈希断点续跑（禁用 Date.now / Math.random 保重放）；budget.remaining() 设硬 Token 预算天花板；支持 isolation: "worktree" 并行写隔离（/deep-research 即基于此打造）。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '复用 ptc-runtime-node 统一沙箱与可插拔子代理底座',
    points: [
      {
        label: '一套沙箱支撑双编排',
        text: '直接复用 ptc-runtime-node 隔离进程与 OS 文件沙箱，通过 ctx.subagents 驱动本地或外部代理；子代理结果由调用方直接收集（不发父完成通知），协作上限由 OS 策略与 PTC maxPendingCalls 兜底。',
      },
      {
        label: '长跑无总超时与级联回收',
        text: '向沙箱请求 timeoutMs: null 放开总时长，仅限首段同步 5000ms 防卡死；外部中止时立刻停沙箱并级联回收全部排队与活跃子代理。',
      },
    ],
  },
];

const AUTONOMY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '/goal 独立裁判、/loop 缓存感知排程与 /bg 按需本地守护进程',
    points: [
      {
        label: '/goal 独立无工具裁判',
        text: '会话级 Stop Hook 每轮将对话交高推理档无工具评估器，按 JSON Schema 判 ok / false / impossible（不轻信主代理自称“做不到”），进度落入 goal_status 可回放。',
      },
      {
        label: '/loop 固定定时与缓存感知自定节奏',
        text: '固定间隔走会话内 CronCreate（7 天过期、避开 :00/:30 整点并叠加抖动，≥1 小时优先提议云端 /schedule）；自定节奏调 ScheduleWakeup 按 5 分钟缓存 TTL 避开 300 秒踩坑（选 60–270 秒或 1200–1800 秒），禁止短间隔轮询后台任务。',
      },
      {
        label: '/bg 脱终端运行与交付红线',
        text: '关闭终端仍存活（attach 与 resume 互斥），按需启动本地守护进程负责健康检查、崩溃重生、低内存退休与孤儿收养；允许自动提交并开 Draft PR，严禁直推主分支、强推或合并。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: 'plan-mode、todo_write、jobs、goal-round-driver、schedule',
    points: [
      {
        label: '前期规划与后台任务',
        text: 'plan-mode 软引导出 Markdown 方案走审批闭环（不私自裁剪工具）；todo_write 跨轮投影待办；ctx.jobs 按会话严格隔离长耗时后台任务并完工通知。',
      },
      {
        label: 'goal-round-driver（无独立评估器）',
        text: '刻意不设独立评估模型，仅当主代理与全部子代理均空闲且目标活跃时投递 <goal_round>（仅入步轮次扣 maxGoalRounds，人类消息不计）；设三道保护——人类输入绝对优先、触限或写入失败停机、重启 / 恢复 / fork 后自动续行一律默认关闭防误消费。',
      },
      {
        label: '宿主级持久化定时 schedule',
        text: '宿主定时支持 cron、rrule、every。target 是 session、new_once 或 new；工具侧对应 this_session、new_once、new。new 的 newSessionIntervalSeconds 默认 60。一批到期消息只带每个任务最近一次错过的发生时点。编辑带 expectedUpdatedAt。',
      },
    ],
  },
  {
    tag: '架构收束',
    tone: 'neutral',
    heading: '子代理、任务板、workflow 和 goal / schedule 各管一块',
    summary:
      '子代理和 agent-team 管同时有多个人在改。workflow 用脚本调用 agent / parallel / pipeline。goal-round-driver 在主代理和子代理都空闲时投入 <goal_round>。schedule 到点往收件箱投一条消息。',
  },
];

export function P06MultiAgentView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="p06-subagent-delegation"
        numberLabel="11.1"
        shortLabel="AgentTool、FORK_AGENT 与六个后端"
        title="什么时候用 spawn，什么时候省略 subagent_type 走 FORK_AGENT，满额时为什么直接拒绝？"
        lead="Claude Code 用 AgentTool 派 Explore、Plan、general-purpose，或在 FORK_SUBAGENT 打开时走 FORK_AGENT。DeepSeek Harness 的 ctx.subagents 底下有 spawn、fork 和四个进程外后端。"
        isFirst
        figure={<SubagentDelegationSvg />}
        insights={SUBAGENT_INSIGHTS}
      />

      <VolumeTwoSection
        id="p06-team-collaboration"
        numberLabel="11.2"
        shortLabel="任务板、SendMessage 与 cross-session-message"
        title="多个 Agent 平级组队协作时，怎么保证认领任务不互相覆盖、跨会话通信不越权？"
        lead="升级为多成员共享任务板与横向互发消息后，核心难题落在两处：并发认领如何不互相覆盖，以及跨会话消息如何不冒充真人授权。"
        figure={<TeamCollaborationSvg />}
        insights={TEAM_INSIGHTS}
      />

      <VolumeTwoSection
        id="p06-dynamic-workflows"
        numberLabel="11.3"
        shortLabel="动态代码工作流：用确定性脚本编排批量子代理"
        title="面对几十上百个子任务，为什么不让模型边想边调度，而是让它写一段确定性编排脚本？"
        lead="批量审计或对抗复核时，让模型每轮临场派单既慢又不稳；两套系统不约而同采用“模型写确定性脚本、运行时按上限并发驱动子代理”的方案。"
        figure={<DynamicWorkflowSvg />}
        insights={WORKFLOW_INSIGHTS}
      />

      <VolumeTwoSection
        id="p06-autonomy-runtime"
        numberLabel="11.4"
        shortLabel="长任务自治、定时调度与后台运行"
        title="怎样让 Agent 在无人盯守时跨轮推进、按点巡检并脱离终端存活，同时避免失控超支？"
        lead="workflow 按 MAX_TOTAL_AGENTS 和 MAX_ITEMS_PER_CALL 跑脚本。goal-round-driver 与 schedule 决定空闲之后还要不要再开一轮。"
        figure={<AutonomyRuntimeSvg />}
        insights={AUTONOMY_INSIGHTS}
      />
    </div>
  );
}
