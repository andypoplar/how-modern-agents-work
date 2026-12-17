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
    heading: '空白隔离、Fork 热缓存复用、协调器模式与 Git Worktree 物理隔离',
    points: [
      {
        label: '空白子代理（AgentTool）',
        text: '内置 Explore（只读、外部默认 Haiku 且省略 CLAUDE.md）、Plan（只读继承模型输出关键文件）与 general-purpose；工具池经四层过滤，上下文默认克隆文件状态与替换记录，仅共享任务注册回调防僵尸进程。',
      },
      {
        label: 'Fork 共享热缓存',
        text: '字节复用父级已渲染系统提示词与完整消息历史，并为未完成调用填入统一占位 tool_result，使同批 Fork 仅末尾指令不同、缓存读省 90%；权限采用 bubble 冒泡，以 querySource 与历史标签双防递归。',
      },
      {
        label: '协调器与 Worktree 隔离',
        text: 'Coordinator 模式剥离 Read / Edit / Bash，仅留 Agent / SendMessage / TaskStop，强制综合发现后下发精确行号指令并决定继续原 Worker 或新派；并行写代码可开 isolation: "worktree" 独立目录，无变更自动清理。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '6 后端统一插座、防环形死锁硬上限与事件溯源单点冷恢复',
    points: [
      {
        label: '6 种可插拔后端',
        text: 'ctx.subagents 底下挂载进程内 spawn（空白可换预设）与 fork（截断至上一个配平轮次且禁换 agentPreset 保前缀一致），以及进程外 dsh-sdk、ACP 与直接桥接真实 Claude Code / Codex；工具措辞随继承关系自动切换。',
      },
      {
        label: '默认异步 + 双硬上限防死锁',
        text: '派发立即返回并设 maxDepth = 1、整树共享 maxActiveSubagents = 8（新建与冷恢复均预占名额，仅维护换模不占槽）；满额直接报 ACTIVATION_LIMIT_REACHED 拒绝绝不排队，杜绝父等子释放的环形死锁。',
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
    heading: '空白隔离 vs Fork 续聊的清晰边界',
    summary:
      '翻阅几十个文件、检索文档或跑单测等会产生大量中间输出的工作，一律选空白子代理把冗余上下文隔离在子会话用完即释；仅在需要承接长篇分析结论、分头验证方案时才用 Fork 复用热缓存。',
  },
];

const TEAM_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '一文件一任务双粒度锁、四层寻址与跨会话零信任安全闸门',
    points: [
      {
        label: '文件级并发任务板',
        text: 'Team 即共享任务列表（每会话默认隐式团队），一任务一 JSON 文件并双向维护 blocks / blockedBy；改单任务仅锁单文件，新建分配 ID 才动用目录 .lock 与 .highwatermark 防 ID 复用。',
      },
      {
        label: 'SendMessage 四层寻址',
        text: '普通输出队友不可见，须显式发送：支持同队按名私聊、* 全队广播（线性开销）、同机跨会话 uds: 与跨机远控 bridge:。',
      },
      {
        label: '跨会话零信任与共享记忆',
        text: '入站 <cross-session-message> 绝不代表用户权威，拦截“跨会话权限洗白”；出站 bridge: 绑定不可绕过 safetyCheck（classifierApprovable: false，bypassPermissions 亦须确认）；共享记忆双向同步自动解冲突并跳过密钥。',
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
        label: '并发与叶子限权',
        text: '并发夹在 min(16, CPU 核数 - 2)，子代理摘除 Agent / Workflow / ScheduleWakeup / TaskOutput 仅作纯执行叶子节点，杜绝二次扇出。',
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
    heading: '5 个正交模块接入统一收件箱，重启默认关续行与定时防雪崩',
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
        text: '支持 cron / rrule / every，到期投递普通收件箱消息触发冷恢复；提供 session / new_once / new（≥60 秒防误配），关机错过多次仅补跑最近 1 次防雪崩，带 expectedUpdatedAt 乐观锁防并发覆盖。',
      },
    ],
  },
  {
    tag: '架构收束',
    tone: 'neutral',
    heading: '空间扇出、时间续跑与脱终端存活构成了生产自治三根轴',
    summary:
      '现代 Agent 的长任务能力由三根正交轴支撑：空间轴靠子代理、任务板与脚本并发拆解，时间轴靠目标续行与定时唤醒跨轮推进，生命周期靠守护进程或冷恢复打破终端绑定；叠加硬上限、权限隔离与重启关停保护，长程运行才可控可审计。',
  },
];

export function P06MultiAgentView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="p06-subagent-delegation"
        numberLabel="11.1"
        shortLabel="子代理委派、上下文隔离与跨生态桥接"
        title="什么时候该空白启动隔噪声，什么时候该 Fork 共享缓存，以及如何防止无限递归死锁？"
        lead="单个 Agent 处理大型复杂需求易遇上下文污染、费用攀升与串行耗时；两套系统均提供「空白隔离」与「Fork 共享热缓存」双轨委派，并各自补齐了跨生态桥接与防死锁边界。"
        isFirst
        figure={<SubagentDelegationSvg />}
        insights={SUBAGENT_INSIGHTS}
      />

      <VolumeTwoSection
        id="p06-team-collaboration"
        numberLabel="11.2"
        shortLabel="多代理团队协作、任务板防冲突与跨会话安全"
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
        lead="动态工作流解决空间轴并行扇出，长任务自治则解决时间轴持续推进与脱离终端存活，并把防死循环、防缓存浪费与防重启误消费写进运行时护栏。"
        figure={<AutonomyRuntimeSvg />}
        insights={AUTONOMY_INSIGHTS}
      />
    </div>
  );
}
