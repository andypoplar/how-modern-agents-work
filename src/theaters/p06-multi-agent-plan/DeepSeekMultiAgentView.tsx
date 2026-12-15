import { AspectBookFlow } from '@/components/book/AspectBookFlow';
import { DeepSeekPatternSvg, type DeepSeekPatternId } from './DeepSeekPatternSvgs';

interface PatternKeyPoint {
  heading: string;
  body: string;
}

export interface DeepSeekPatternSpec {
  id: DeepSeekPatternId;
  code: string;
  shortLabel: string;
  title: string;
  whenToUse: string;
  orchestrator: string;
  topology: string;
  isolation: string;
  keyPoints: PatternKeyPoint[];
  file: string;
  codeSnippet: string;
}

export const DEEPSEEK_PATTERNS: DeepSeekPatternSpec[] = [
  {
    id: 'tree-subagent',
    code: '01',
    shortLabel: '树形子代理',
    title: '默认异步的树形委派：Spawn/Fork 分流、满额即拒防死锁与单点冷恢复',
    whenToUse:
      '隔离大范围代码阅读（空白 spawn），或在复杂长讨论基础上延续分析且想直接复用热缓存（fork）时选用。',
    orchestrator: '父 Agent（根名 lead）',
    topology: '树形路径寻址 · 默认异步',
    isolation: '深度/容量硬限 + 冷态释放槽位',
    keyPoints: [
      {
        heading: 'spawn 空白换预设 vs fork 截断已完成轮次保热缓存',
        body: 'spawn 从空白上下文启动，可自由切换只读 agentPreset 和轻量模型；fork 严格截断在父级上一个已配平完成的轮次（不切半截工具调用）且禁止换预设，确保前缀逐字节一致直吃热 KV Cache。tool-subagent 还会根据 inheritsParentContext 自动切换提示措辞。',
      },
      {
        heading: '深度 1 + 共享 8 槽硬边界，满额直拒不排队杜绝环形死锁',
        body: 'maxDepth 默认 1、整棵树共享 maxActiveSubagents 默认 8。槽位耗尽时立刻报 ACTIVATION_LIMIT_REACHED 绝不排队：若允许排队，占着槽位的子代理 A 等派生孙子 B，B 又等空槽位，就会陷入父子环形死锁。',
      },
      {
        heading: '事件日志单点冷恢复 + 4 个树内控制工具',
        body: '本地子代理完工退出内存进入冷态，立刻释放内存与容量槽；后续任意成员发 send_message 可在不唤醒中间父级的情况下原地复活目标节点，甚至支持冷态先切模型再唤醒。interrupt_agent 严格按祖先辈分鉴权，杜绝同级互停。',
      },
    ],
    file: 'packages/subagent/subagent/src/activation.ts · child-agent.ts · tool-subagent-control/',
    codeSnippet:
      'maxDepth = 1; maxActiveSubagents = 8 // 满额直返拒绝不排队 · 冷态发信原地复活可换模',
  },
  {
    id: 'external-bridge',
    code: '02',
    shortLabel: '跨生态外部桥接',
    title: '统一委派插座挂接 6 种后端：直接桥接真实 Claude Code 与 Codex',
    whenToUse:
      '希望在一个统一底座里同时调度自有代理与外部专业 Agent（如把专项编码任务交给 Claude Code 或 Codex）时选用。',
    orchestrator: 'DeepSeek 主 Agent',
    topology: '统一 Seam 插座 → 异构后端',
    isolation: '进程外一次性执行 · 共享容量池',
    keyPoints: [
      {
        heading: '一套 ctx.subagents 接口覆盖进程内外 6 种后端',
        body: '沿用三角 Seam 解耦，tool-subagent 只调 startActivation()，底层可自由切换进程内 2 种（spawn / fork，支持追问和冷恢复）与进程外 4 种（dsh-sdk、ACP 远端协议、subagent-claude-code、subagent-codex）。',
      },
      {
        heading: '直连真实 Claude Code 与 Codex 当子代理',
        body: '通过官方 Agent SDK 与协议桥接外部 Agent：作为进程外一次性执行器跑完交回最终答案，不接受后续追问；但照样受同一棵树的 8 槽容量池管控、统一走收件箱通知回传，中断时会永久终止外部进程。',
      },
    ],
    file: 'packages/subagent/README.zh.md · subagent-claude-code/ · subagent-codex/',
    codeSnippet:
      'ctx.subagents → [spawn, fork] | [subagent-claude-code, subagent-codex, dsh-sdk, acp]',
  },
  {
    id: 'agent-team',
    code: '03',
    shortLabel: '共享任务板团队',
    title: '双锁 CAS 持久化任务板：硬依赖防乱序，共享目录靠写范围软预警',
    whenToUse:
      '多队友围绕同一大需求拆解任务、按依赖自主抢单，希望避免多分支 Worktree 合并开销的轻量协作场景。',
    orchestrator: 'lead 建板 + 队友自主抢单',
    topology: '共享持久化任务板（上限 256）',
    isolation: '双锁 CAS + DAG + 写范围软预警',
    keyPoints: [
      {
        heading: '双锁防并发抢单覆盖：Promise 串行链 + expectedRevision CAS',
        body: '所有写入先进入 journal.transact 串行排队完成读取、校验与刷盘；同时要求携带读取时的 expectedRevision 版本号，先抢单者版本号递增，后到者比对不匹配立刻收到 TEAM_TASK_STALE_REVISION 重读换单。',
      },
      {
        heading: 'blockedBy 前置硬锁 + 自动依赖环检测',
        body: '前置任务未全完成时，任何认领直接拦回 TEAM_TASK_BLOCKED；创建或修改依赖关系自动查环，出现自环或循环依赖立即报 TEAM_TASK_DEPENDENCY_CYCLE。',
      },
      {
        heading: '共享目录 + writeScopes 重叠预警 + 静默协同',
        body: '队友共享同一检出目录，靠任务声明的 writeScopes 路径检测重叠并主动发软警告提醒错峰修改。仅 lead 可强制指派或改派；任务板变更不主动吵醒空闲队友，需开工时显式用 send_message 唤醒。',
      },
    ],
    file: 'packages/team/agent-team/src/journal.ts · task-board.ts:26, 129-253',
    codeSnippet:
      'journal.transact(串行) + expectedRevision(CAS) + blockedBy(查环) + writeScopes(重叠软预警)',
  },
  {
    id: 'workflow-ptc',
    code: '04',
    shortLabel: 'PTC 代码工作流',
    title: '复用 PTC 沙箱的动态工作流：一段 JS 脚本并发派发批量结构化子代理',
    whenToUse:
      '需要批量扫描几十个文件、多阶段流水线审查或大规模并发派发，且绝不想让中间过程噪声挤爆父对话时选用。',
    orchestrator: '沙箱 JS 编排脚本',
    topology: 'pipeline / parallel → 叶子并发派发',
    isolation: 'OS 文件沙箱 + 单点失败返回 null',
    keyPoints: [
      {
        heading: '复用 ptc-runtime-node 沙箱，5 个精炼编排原语',
        body: '通过 workflow 工具提供 agent()、parallel(thunks)（单次上限 4096）、pipeline()、phase() 与 log() 五个原语。进度日志仅向界面汇报，绝不污染父级上下文；并发数默认按 CPU 核数解析，总派发上限 1,000 个子代理。',
      },
      {
        heading: 'Schema 结构化输出 + 单点失败隔离 + 硬守卫封尾',
        body: 'agent() 支持传入 Schema 强校验结构化输出，单个任务异常自动隔离返回 null 不拖垮整批。子代理交完 structured_output 后由 ctx.tools.guard() 立刻拦死同轮后续排队工具；中止工作流时一键清理沙箱进程和全部在途子代理。',
      },
    ],
    file: 'packages/workflow/workflow-ptc/README.zh.md · packages/subagent/subagent/src/structured.ts',
    codeSnippet:
      'workflow({ code: "await parallel(items.map(x => () => agent(p, { schema })))" }) // 限 4096 / 总 1000',
  },
  {
    id: 'inbox-autonomy',
    code: '05',
    shortLabel: '收件箱自治与定时',
    title: '5 个独立长任务插件统一汇入收件箱：防重启空烧与防关机雪崩',
    whenToUse:
      '需要“先拟方案再动工”、后台跑 10 分钟慢构建、通宵推进单目标，或跨天按 Cron/RRULE 定期巡检时按需挂载。',
    orchestrator: '独立插件 → 统一事件溯源收件箱',
    topology: '事件驱动续推 + Host 级定时投递',
    isolation: '会话隔离 Jobs + 重启默认关续行',
    keyPoints: [
      {
        heading: 'plan-mode 软引导 + todo 持久清单 + 会话隔离 ctx.jobs',
        body: 'plan-mode 仅通过指引与 exit_plan_mode 评审方案，刻意不私自删工具（硬只读交由沙箱策略）；todo_write 经投影跨轮恢复；长耗时构建注册为 ctx.jobs 后台运行，完工自动通知且严格按会话隔离。',
      },
      {
        heading: 'goal-round-driver：全树空闲续推 + 三道防空烧保护',
        body: '当主 Agent 与所有子代理全部进入 idle、目标仍为 active 且未达 maxGoalRounds 时，自动投递 <goal_round> 唤醒下一轮。人类新消息到达立刻让行；会话恢复或 fork 后自动续行一律默认关闭，防止机器重启后半夜悄悄空烧额度。',
      },
      {
        heading: 'Host 级 Schedule：到期直投收件箱，关机漏跑仅补 1 次',
        body: '支持 cron / rrule / every 与 session / new_once / new（最小间隔 60 秒）三种投递目的地，天然复用冷恢复。宿主关机错过多次触发时重启绝不连续补跑，仅补最近 1 次防雪崩；并发编辑带 expectedUpdatedAt 乐观锁防覆盖。',
      },
    ],
    file: 'packages/plan/plan-mode/ · packages/goal/goal-round-driver/ · packages/schedule/schedule/',
    codeSnippet:
      'plan / jobs / goal-round-driver(重启默认关) / schedule(漏跑仅补 1 次) → 统一投递 Inbox',
  },
];

export function DeepSeekMultiAgentView() {
  return (
    <AspectBookFlow
      items={DEEPSEEK_PATTERNS.map((item) => ({
        id: item.id,
        code: item.code,
        shortLabel: item.shortLabel,
        title: item.title,
        lead: item.whenToUse,
        figure: <DeepSeekPatternSvg patternId={item.id} />,
        metaCells: [
          { label: '调度者', value: item.orchestrator },
          { label: '拓扑形态', value: item.topology },
          { label: '隔离机制', value: item.isolation },
        ],
        keyPoints: item.keyPoints,
        file: item.file,
        codeSnippet: item.codeSnippet,
      }))}
      accentColor="var(--color-brand-deepseek)"
      accentSoft="var(--color-brand-deepseek-soft)"
    />
  );
}
