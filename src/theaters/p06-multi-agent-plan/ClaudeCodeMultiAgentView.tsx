import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ClaudeCodePatternSvg, type ClaudeCodePatternId } from './ClaudeCodePatternSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface PatternKeyPoint {
  heading: string;
  body: string;
}

export interface ClaudeCodePatternSpec {
  id: ClaudeCodePatternId;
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

export const CLAUDE_CODE_PATTERNS: ClaudeCodePatternSpec[] = [
  {
    id: 'subagent-fork',
    code: '01',
    shortLabel: '子 Agent / Fork',
    title: '一对一主从委派：空白子代理隔噪声，Fork 复用父级热缓存',
    whenToUse:
      '单个独立子任务、隔离大范围代码搜索噪声，或在长讨论基础上延续分析且希望省掉重复背景 Token 时选用。',
    orchestrator: '主 Agent（模型）',
    topology: '一对一主从 · 派发返回',
    isolation: '克隆状态 / Git Worktree',
    keyPoints: [
      {
        heading: '三层角色与四层工具过滤，按职责守住最小权限',
        body: '内建 Explore（只读 + Haiku + omitClaudeMd 省海量规则 Token）、Plan（只读 + 继承强模型）和 general-purpose，加上自定义 .claude/agents/*.md 与插件角色。独立组装工具池后经四层过滤：先剔元工具、限自定义角色、异步走白名单、再扣角色禁用表。',
      },
      {
        heading: '默认隔离上下文 + Fork 字节级复热缓存',
        body: 'createSubagentContext() 默认克隆 readFileState 与 contentReplacementState，用 WeakRef 子 AbortController 做到父停带停子、子败不连坐父，唯独共享 setAppStateForTasks 防后台 Bash 变僵尸。Fork 直接复用父级已渲染系统提示词并给每个 tool_use 填统一占位文本，让多个并行 Fork 命中同一热 Prompt Cache。',
      },
      {
        heading: '120 秒自动后台化 + Git Worktree 物理防冲突',
        body: '同步运行超 120 秒自动转后台，通过带原子去重与安全分类器的 <task-notification> 回传；并行改代码开启 isolation: "worktree" 分配独立工作树（node_modules 用符号链接），无改动自动删除。',
      },
    ],
    file: 'builtin-tools/.../AgentTool.tsx · src/utils/forkedAgent.ts · worktree.ts',
    codeSnippet:
      'Agent({ prompt, subagent_type?, isolation: "worktree" }) // 省略类型进 Fork 共享前缀缓存',
  },
  {
    id: 'coordinator',
    code: '02',
    shortLabel: '协调器模式',
    title: '中心辐射纯编排：主模型剥离读写工具，只管拆解、综合与派活',
    whenToUse:
      '跨模块复杂需求，需要先并行调研多处代码、集中消化对齐方案，再分批实施和独立验证时选用。',
    orchestrator: '纯编排主模型',
    topology: '中心辐射 · 1 对 N 叶子',
    isolation: '角色工具硬分离 + Scratchpad',
    keyPoints: [
      {
        heading: '硬剥离读写工具，防止退化为单 Agent',
        body: '协调器工具集严格限制为 Agent、SendMessage、TaskStop（及 PR 订阅），禁止直接调用 Read / Edit / Bash。如果允许它自己改文件，模型往往倾向于“自己顺手干了”，从而丧失并行编排价值。',
      },
      {
        heading: '严禁“基于你的发现”懒惰委托，强制消化综合',
        body: '提示词明确禁止写 "based on your findings"——协调器必须先消化研究 Worker 的结果，再写出包含精确文件路径、行号和修改细节的自包含实施指令；需要传递原始长发现时可借助 Scratchpad 共享目录减少转述失真。',
      },
      {
        heading: '阶段并发规则与 Continue / Spawn 决策',
        body: '研究阶段自由并行、实施按文件集串行、验证独立复测。已读目标文件或修单测失败时用 SendMessage 续聊复用上下文；而验证他人代码或上次方向彻底走偏时必须 Spawn 新 Worker，防止错误历史造成认知锚定。',
      },
    ],
    file: 'src/coordinator/coordinatorMode.ts',
    codeSnippet:
      'Coordinator = [Agent, SendMessage, TaskStop] // 禁止直接读写 · 综合精确行号再下发实施',
  },
  {
    id: 'agent-teams',
    code: '03',
    shortLabel: 'Agent Teams 团队',
    title: '网状对等协作：共享文件级任务板，划清跨会话权限边界与跨机安全底线',
    whenToUse:
      '需要多名队友并行分工、自主从任务板认领工作，并且成员之间需要直接横向沟通或跨会话协同推进时选用。',
    orchestrator: 'Lead + 成员对等自主',
    topology: '网状互发 + 共享 TaskList',
    isolation: '双粒度文件锁 + 跨会话安全闸',
    keyPoints: [
      {
        heading: 'Team = TaskList：一任务一 JSON + 双粒度锁 + 三层监听',
        body: '每个任务独立存为 ~/.claude/tasks/{team}/{id}.json，维护 blocks / blockedBy 双向依赖，并用 .highwatermark 防止删除后编号重用。更新单任务只锁该文件，分配 ID 和带忙碌检查认领走目录级 .lock；靠内存信号、fs.watch 和 5 秒轮询同步状态。',
      },
      {
        heading: 'SendMessage 四层寻址 + 团队记忆双向同步',
        body: '队友普通文本输出彼此不可见，必须显式调 SendMessage：支持队友名点对点、"*" 全队广播、"uds:" 同机跨会话与 "bridge:" 跨机远程会话；底层支持 Tmux / iTerm2 / InProcess（AsyncLocalStorage）后端。teamMemorySync 双向同步团队记忆并自动跳过密钥。',
      },
      {
        heading: '平级会话不具备用户授权效力 + 跨机不可豁免 safetyCheck',
        body: '外部会话消息裹在 <cross-session-message> 中，规则明确它不是真人用户授权、不可解开 Auto Mode 的 SOFT BLOCK，转发被拒动作直接按“跨会话权限洗白”拦死。出站发往 bridge: 的跨机消息在 checkPermissions 设 type: "safetyCheck"（排在 bypassPermissions 之前），全自动免审模式也无法绕过。',
      },
    ],
    file: 'src/utils/tasks.ts · builtin-tools/.../SendMessageTool.ts:585 · teamMemorySync/',
    codeSnippet:
      'SendMessage(name | * | uds: | bridge:) // 外部消息 ≠ 用户授权 · bridge 设 bypass-immune 闸',
  },
  {
    id: 'dynamic-workflows',
    code: '04',
    shortLabel: '动态脚本工作流',
    title: '确定性 JS 脚本指挥代理舰队：大规模并发派发、结构化输出校验与断点续跑',
    whenToUse:
      '几十到几百个文件/候选的批量迁移、全仓多维度审查、或需要对抗式多票复核的深度研究（如 /deep-research）时选用。',
    orchestrator: '确定性 JS 脚本',
    topology: 'pipeline 无屏障 / parallel 屏障',
    isolation: '叶子禁再派发 + Journal 续跑',
    keyPoints: [
      {
        heading: '默认用 pipeline() 省墙钟时间，仅跨项聚合才用 parallel() 屏障',
        body: '模型现写以 export const meta 开头的纯 JS 脚本（禁 Date.now / Math.random 保可重放）。pipeline() 让每条 item 独立穿过所有阶段，总耗时等于最慢单项链；只有全量去重或跨项比对才用 parallel() 齐步等待。单点抛错隔离成 null，不拖垮整批。',
      },
      {
        heading: 'StructuredOutput 强校验结构化输出 + 叶子代理防再派发',
        body: '给 agent(prompt, { schema }) 传 JSON Schema 时，运行时自动给子代理注入 StructuredOutput 工具强制按 Schema 交出校验过的对象，彻底告别正则解析纯文本；且子代理工具集直接摘除 Agent / Workflow / ScheduleWakeup，只能当叶子执行。',
      },
      {
        heading: '三道硬上限、预算天花板与 Journal 哈希断点续跑',
        body: '运行时锁死并发上限 min(16, cores - 2)、单批 4096 项、生命周期总数 1000 个代理，并暴露 budget.remaining() 动态控费。每次 agent() 调用按内容哈希写入 journal.jsonl，中断后带 resumeFromRunId 重跑直接复用已完成前缀，无需重头再来。',
      },
    ],
    file: 'docs/19-dynamic-workflows.md · Workflow 工具 · journal.jsonl',
    codeSnippet:
      'await pipeline(items, x => agent(p1, { schema: S1 }), r => agent(p2, { schema: S2 })) // 哈希续跑',
  },
  {
    id: 'autonomy-fleet',
    code: '05',
    shortLabel: '自治与后台舰队',
    title: '时间轴续跑 + 脱终端常驻监管：让长任务脱离人工值守与终端绑定',
    whenToUse:
      '需要盯住验收条件自动跑到达成、按固定/动态节奏定时巡检，或关掉终端后让多条长会话在后台持续推进并自动提 PR 时选用。',
    orchestrator: '裁判 Hook / 定时器 / 本地 Daemon',
    topology: '时间轴循环 + 脱终端多会话舰队',
    isolation: '独占接管 + 严禁直推主干红线',
    keyPoints: [
      {
        heading: '/goal：Stop Hook 驱动独立无工具裁判，防死循环与草率认输',
        body: '每回合结束把条件与对话发给高推理档无工具裁判，API 层用 output_config 强约束输出 { ok, reason, impossible }：未达成带着缺失证据继续干；且严令“主代理自称不可能不算铁证”，须独立确认才允许判 impossible 刹车。',
      },
      {
        heading: '/loop：固定 Cron 与事件自定节奏，禁止无效短轮询',
        body: '带间隔走 CronCreate（会话内不落盘、7 天自动过期，且先立即执行一次；≥1 小时或日级先引导转云端 /schedule）；无间隔走 Monitor 事件监听加 ScheduleWakeup（引导设 1200s+ 长兜底，严禁短间隔轮询本就会自动通知的后台任务）。',
      },
      {
        heading: '/bg 与 claude agents：按需本地 Daemon 监管脱终端舰队',
        body: '/bg 把会话从终端摘离常驻后台，由 claude agents 总表统一巡视并通过 attach 独占接管（与 --resume 互斥）。背后由按需启停的本地 Daemon 负责健康检查、崩溃确认重生、孤儿收编与预热池；完工后自主提交功能分支并开 draft PR，但严禁直推 main、force-push 或自动 merge。',
      },
    ],
    file: 'docs/17-autonomy-goal-loop.md · docs/21-background-fleet.md',
    codeSnippet:
      '/goal(独立裁判) · /loop(Cron / ScheduleWakeup) · /bg → claude agents(On-demand Daemon 监管)',
  },
];

export function ClaudeCodeMultiAgentView() {
  const [activeId, setActiveId] = useState<ClaudeCodePatternId>('subagent-fork');
  const currentIdx = CLAUDE_CODE_PATTERNS.findIndex((p) => p.id === activeId);
  const pattern = CLAUDE_CODE_PATTERNS[currentIdx] ?? CLAUDE_CODE_PATTERNS[0];

  const handleStep = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(CLAUDE_CODE_PATTERNS.length - 1, currentIdx + delta));
    setActiveId(CLAUDE_CODE_PATTERNS[nextIdx].id);
  };

  return (
    <div className="w-full space-y-5">
      {/* Pattern Selector Pills (5 distinct multi-agent modes, no fake playback) */}
      <div className="flex flex-wrap items-center gap-2">
        {CLAUDE_CODE_PATTERNS.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--color-brand-claude)' : 'var(--color-bg-surface)',
                color: active ? '#FFFFFF' : 'var(--color-text-secondary)',
              }}
            >
              <span className="font-mono-num opacity-80">{item.code}</span>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Dedicated Pattern Topology SVG (Left) + Mode Breakdown (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:h-[640px] lg:grid-cols-12">
        {/* LEFT: Dedicated Topology Canvas */}
        <div className="surface-outer flex flex-col p-5 md:p-7 lg:col-span-7 lg:h-full lg:min-h-0">
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-brand-claude-soft)',
                  color: 'var(--color-brand-claude)',
                }}
              >
                Claude Code · 模式 {pattern.code}
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {pattern.shortLabel}
              </span>
            </div>

            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {currentIdx + 1} / {CLAUDE_CODE_PATTERNS.length} 种协作模式
            </span>
          </div>

          <motion.div
            key={pattern.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="flex flex-1 min-h-0 items-center justify-center"
          >
            <ClaudeCodePatternSvg patternId={pattern.id} />
          </motion.div>

          <div className="mt-3 flex shrink-0 items-center justify-between pt-2">
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              注：Plan 模式（两阶段系统级只读审批）可叠加于以上任意协作模式之前
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => handleStep(-1)}
                aria-label="上一种模式"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={currentIdx >= CLAUDE_CODE_PATTERNS.length - 1}
                onClick={() => handleStep(1)}
                aria-label="下一种模式"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Mode Spec & Source Mechanisms (Transparent Panel) */}
        <div className="flex min-w-0 flex-col p-5 lg:col-span-5 lg:h-full lg:min-h-0">
          <motion.div
            key={pattern.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-w-0 flex-1 min-h-0 flex-col"
          >
            <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pb-1 pr-1">
              <div>
                <h3
                  className="text-lg font-semibold leading-snug tracking-tight"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  <GlossaryText text={pattern.title} />
                </h3>
                <p
                  className="mt-1.5 text-[13px] leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <span className="font-semibold" style={{ color: 'var(--color-brand-claude)' }}>
                    适用场景：
                  </span>
                  <GlossaryText text={pattern.whenToUse} />
                </p>
              </div>

              {/* 3 Compact Meta Cells */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl px-3 py-2" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                  <div className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    编排主体
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                    {pattern.orchestrator}
                  </div>
                </div>
                <div className="rounded-xl px-3 py-2" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                  <div className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    协作拓扑
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                    {pattern.topology}
                  </div>
                </div>
                <div className="rounded-xl px-3 py-2" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                  <div className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    隔离手段
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                    {pattern.isolation}
                  </div>
                </div>
              </div>

              {/* Core Mechanisms */}
              <div className="space-y-2">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  核心实现机制
                </div>
                <ul className="space-y-2">
                  {pattern.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed"
                      style={{
                        backgroundColor: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        <span
                          className="font-mono-num text-[11px] font-bold"
                          style={{ color: 'var(--color-brand-claude)' }}
                        >
                          0{i + 1}
                        </span>
                        <span>
                          <GlossaryText text={pt.heading} />
                        </span>
                      </div>
                      <p
                        className="mt-1 text-[12px] leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <GlossaryText text={pt.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Source & Snippet */}
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span
                    className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    核心源码
                  </span>
                  <span
                    className="font-mono-num min-w-0 break-words text-[11px]"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {pattern.file}
                  </span>
                </div>
                <pre
                  className="font-mono-num max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-xl px-3.5 py-2.5 text-[11.5px] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--color-bg-subtle)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <code className="block whitespace-pre-wrap break-words">{pattern.codeSnippet}</code>
                </pre>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
