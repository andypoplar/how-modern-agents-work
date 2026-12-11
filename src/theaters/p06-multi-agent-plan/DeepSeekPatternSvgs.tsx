import { useId } from 'react';

export type DeepSeekPatternId =
  | 'tree-subagent'
  | 'external-bridge'
  | 'agent-team'
  | 'workflow-ptc'
  | 'inbox-autonomy';

interface PatternSvgProps {
  patternId: DeepSeekPatternId;
  className?: string;
}

export function DeepSeekPatternSvg({
  patternId,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: PatternSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `dsh-pat-arrow-${uid}`;
  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';

  return (
    <svg
      viewBox="0 0 640 520"
      className={className}
      role="img"
      aria-label={`DeepSeek Harness 多 Agent 模式拓扑图：${patternId}`}
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={brand} />
        </marker>
      </defs>

      {patternId === 'tree-subagent' && (
        <g>
          {/* Root Agent (lead) */}
          <rect x={180} y={18} width={280} height={66} rx={20} fill={brandSoft} stroke={brand} strokeWidth={1.6} />
          <text x={320} y={47} textAnchor="middle" fontSize="14" fontWeight={700} fill="var(--color-text-primary)">
            根 Agent（固定名 lead）
          </text>
          <text x={320} y={68} textAnchor="middle" fontSize="11" fontWeight={600} fill={brand}>
            默认毫秒级异步派发 · 树形路径寻址 reviewer/checker
          </text>

          {/* Split arrows */}
          <path d="M 250 84 L 250 110 L 166 110 L 166 132" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />
          <path d="M 390 84 L 390 110 L 474 110 L 474 132" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Spawn card */}
          <rect x={26} y={136} width={280} height={154} rx={20} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} strokeDasharray="6 4" />
          <text x={44} y={162} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            模式 A · spawn（空白起家）
          </text>
          <text x={44} y={182} fontSize="10.5" fill="var(--color-text-muted)">
            隔离大范围探索噪声，自由换角色
          </text>
          <rect x={42} y={196} width={248} height={38} rx={12} fill="var(--color-bg-surface)" />
          <text x={166} y={219} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">
            可指定只读 agentPreset 与轻量模型
          </text>
          <rect x={42} y={242} width={248} height={36} rx={12} fill="var(--color-bg-surface)" />
          <text x={166} y={264} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            动态提示父模型把背景写全
          </text>

          {/* Fork card */}
          <rect x={334} y={136} width={280} height={154} rx={20} fill={brandSoft} fillOpacity={0.22} stroke={brand} strokeOpacity={0.35} strokeWidth={1.1} />
          <text x={352} y={162} fontSize="12.5" fontWeight={700} fill={brand}>
            模式 B · fork（继承父级历史）
          </text>
          <text x={352} y={182} fontSize="10.5" fill="var(--color-text-secondary)">
            免复述长讨论，首轮直接命中热缓存
          </text>
          <rect x={350} y={196} width={248} height={38} rx={12} fill="var(--color-bg-nested)" />
          <text x={474} y={219} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">
            截断在上一个已完成轮次（不切半截）
          </text>
          <rect x={350} y={242} width={248} height={36} rx={12} fill="var(--color-bg-nested)" />
          <text x={474} y={264} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            禁止切换 agentPreset 保前缀逐字节一致
          </text>

          {/* Bottom 2 Governance Pillars */}
          <rect x={26} y={316} width={280} height={134} rx={20} fill="var(--color-bg-nested)" />
          <text x={166} y={344} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            反死锁硬上限（满额直拒不排队）
          </text>
          <text x={166} y={367} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            maxDepth = 1 ｜ 整树共享 8 槽池
          </text>
          <text x={166} y={390} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            槽满直返 ACTIVATION_LIMIT_REACHED
          </text>
          <text x={166} y={409} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            从根上杜绝“占槽父级等派生子级”环形死锁
          </text>
          <text x={166} y={430} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            完工自动投递父收件箱（已主动发信则免重报）
          </text>

          <rect x={334} y={316} width={280} height={134} rx={20} fill="var(--color-bg-nested)" />
          <text x={474} y={344} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            单点冷恢复 + 4 个树内控制工具
          </text>
          <text x={474} y={367} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            list / send / wait / interrupt
          </text>
          <text x={474} y={390} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            冷态释放内存与槽位 · 发信可原地复活并换模
          </text>
          <text x={474} y={409} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            干活中 Steer 插队 · wait 自动忽略已报旧消息
          </text>
          <text x={474} y={430} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            interrupt 严格按祖先辈分鉴权，禁同级互停
          </text>

          <rect x={26} y={468} width={588} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={490} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            本地子代理背后全是事件溯源日志：用完即冷不占槽，随时按名复活续聊
          </text>
        </g>
      )}

      {patternId === 'external-bridge' && (
        <g>
          {/* Left: Caller */}
          <rect x={22} y={178} width={132} height={124} rx={20} fill="var(--color-bg-nested)" />
          <text x={88} y={214} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            DeepSeek 主控
          </text>
          <text x={88} y={236} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            tool-subagent
          </text>
          <text x={88} y={258} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            统一调用
          </text>
          <text x={88} y={276} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            startActivation()
          </text>

          <path d="M 154 240 L 182 240" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Middle: Unified Seam Socket */}
          <rect x={186} y={136} width={144} height={208} rx={22} fill={brandSoft} stroke={brand} strokeWidth={1.6} />
          <text x={258} y={174} textAnchor="middle" fontSize="13.5" fontWeight={700} fill="var(--color-text-primary)">
            ctx.subagents
          </text>
          <text x={258} y={196} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            三角 Seam 统一插座
          </text>
          <rect x={200} y={214} width={116} height={36} rx={10} fill="var(--color-bg-nested)" />
          <text x={258} y={236} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">
            共享 8 槽与深度管控
          </text>
          <rect x={200} y={258} width={116} height={36} rx={10} fill="var(--color-bg-nested)" />
          <text x={258} y={280} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">
            统一收件箱回投通知
          </text>
          <text x={258} y={320} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
            换后端不改上层代码
          </text>

          {/* Branch arrows to 2 groups */}
          <path d="M 330 194 L 354 194 L 354 114 L 374 114" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />
          <path d="M 330 286 L 354 286 L 354 330 L 374 330" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Right Top: 2 In-Process Backends */}
          <rect x={378} y={28} width={240} height={164} rx={20} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} strokeDasharray="6 4" />
          <text x={396} y={53} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
            进程内 2 种（可追问 · 可冷恢复）
          </text>
          <rect x={394} y={68} width={208} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={498} y={90} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">
            spawn-in-process
          </text>
          <text x={498} y={108} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            空白上下文 · 可选独立 preset
          </text>
          <rect x={394} y={128} width={208} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={498} y={150} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">
            fork-in-process
          </text>
          <text x={498} y={168} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            继承已完成历史 · 复热缓存
          </text>

          {/* Right Bottom: 4 Out-of-Process Cross-Ecosystem Backends */}
          <rect x={378} y={210} width={240} height={240} rx={20} fill={brandSoft} fillOpacity={0.22} stroke={brand} strokeOpacity={0.35} strokeWidth={1.1} />
          <text x={396} y={235} fontSize="11.5" fontWeight={700} fill={brand}>
            进程外 4 种（一次性交回 · 跨生态）
          </text>

          <rect x={394} y={250} width={208} height={42} rx={12} fill="var(--color-bg-nested)" />
          <text x={498} y={269} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            subagent-claude-code
          </text>
          <text x={498} y={284} textAnchor="middle" fontSize="9.5" fill={brand}>
            经官方 Agent SDK 直派真实 Claude Code
          </text>

          <rect x={394} y={300} width={208} height={42} rx={12} fill="var(--color-bg-nested)" />
          <text x={498} y={319} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            subagent-codex
          </text>
          <text x={498} y={334} textAnchor="middle" fontSize="9.5" fill={brand}>
            经官方协议直派真实 Codex
          </text>

          <rect x={394} y={350} width={208} height={40} rx={12} fill="var(--color-bg-nested)" />
          <text x={498} y={374} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">
            dsh-sdk（独立进程外 Harness）
          </text>

          <rect x={394} y={398} width={208} height={40} rx={12} fill="var(--color-bg-nested)" />
          <text x={498} y={422} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">
            acp（Agent Client Protocol 远端）
          </text>

          <rect x={22} y={468} width={596} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={490} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            核心定位差异：不止跑自家子代理，而是能把外部异构 Agent 纳管进同一棵任务树
          </text>
        </g>
      )}

      {patternId === 'agent-team' && (
        <g>
          {/* Top Team Members sharing one checkout */}
          <rect x={24} y={18} width={592} height={106} rx={22} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} strokeDasharray="6 4" />
          <text x={42} y={41} fontSize="11.5" fontWeight={700} fill="var(--color-text-secondary)">
            Team 成员（共享同一代码检出目录 · 默认关闭）
          </text>
          <text x={598} y={41} textAnchor="end" fontSize="10" fontWeight={600} fill="var(--color-text-muted)">
            仅 lead 可强派 · 任务板静默不吵醒空闲队友
          </text>

          <rect x={42} y={54} width={164} height={54} rx={14} fill={brandSoft} stroke={brand} strokeWidth={1.4} />
          <text x={124} y={78} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">lead（牵头）</text>
          <text x={124} y={96} textAnchor="middle" fontSize="10" fill={brand}>建任务 / 指派 / 显式唤醒</text>

          <rect x={238} y={54} width={164} height={54} rx={14} fill="var(--color-bg-surface)" />
          <text x={320} y={78} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--color-text-primary)">队友 A</text>
          <text x={320} y={96} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">自主认领 / 释放 / 完工</text>

          <rect x={434} y={54} width={164} height={54} rx={14} fill="var(--color-bg-surface)" />
          <text x={516} y={78} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--color-text-primary)">队友 B</text>
          <text x={516} y={96} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">同毫秒并发抢单测试</text>

          {/* Arrows into Task Board */}
          <path d="M 124 124 L 124 152" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <path d="M 320 124 L 320 152" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />
          <path d="M 516 124 L 516 152" fill="none" stroke={brand} strokeWidth={1.6} markerEnd={`url(#${arrowId})`} />

          {/* Main Board Container */}
          <rect x={24} y={156} width={592} height={292} rx={24} fill={brandSoft} fillOpacity={0.22} stroke={brand} strokeOpacity={0.35} strokeWidth={1.1} />
          <text x={44} y={182} fontSize="12.5" fontWeight={700} fill={brand}>
            持久化共享任务板（agent-team · maxTasks: 256）
          </text>

          {/* Left Guard: Dual Locks */}
          <rect x={42} y={198} width={272} height={232} rx={18} fill="var(--color-bg-nested)" />
          <text x={178} y={226} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            双锁防并发抢单覆盖
          </text>

          <rect x={58} y={244} width={240} height={74} rx={14} fill="var(--color-bg-surface)" />
          <text x={178} y={268} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>
            第 1 锁 · journal.transact 串行链
          </text>
          <text x={178} y={288} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            同进程并发写入排成 Promise 单行道
          </text>
          <text x={178} y={305} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            独自完成读、校验、追加并 appendAndFlush
          </text>

          <rect x={58} y={330} width={240} height={82} rx={14} fill="var(--color-bg-surface)" />
          <text x={178} y={354} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>
            第 2 锁 · expectedRevision 乐观锁
          </text>
          <text x={178} y={374} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            A 先抢单升至 rev 2 · 后到的 B 带 rev 1
          </text>
          <text x={178} y={392} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            直返 TEAM_TASK_STALE_REVISION 重读换单
          </text>

          {/* Right Guards: DAG + Write Scopes */}
          <rect x={328} y={198} width={270} height={110} rx={18} fill="var(--color-bg-nested)" />
          <text x={463} y={226} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            DAG 依赖硬锁 + 环检测
          </text>
          <text x={463} y={250} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            blockedBy 前置未完 → TEAM_TASK_BLOCKED
          </text>
          <text x={463} y={271} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            建改依赖自动查环 → DEPENDENCY_CYCLE
          </text>
          <text x={463} y={292} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            从数据结构层保住任务推进拓扑顺序
          </text>

          <rect x={328} y={320} width={270} height={110} rx={18} fill="var(--color-bg-nested)" />
          <text x={463} y={348} textAnchor="middle" fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            writeScopes 文件重叠预警
          </text>
          <text x={463} y={372} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            不开 Worktree · 共享目录降合并成本
          </text>
          <text x={463} y={393} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            活跃任务路径重叠时主动发软预警提醒
          </text>
          <text x={463} y={414} textAnchor="middle" fontSize="9.5" fill={brand}>
            强依赖硬拦截 + 写范围软协同避让
          </text>

          <rect x={24} y={466} width={592} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            与 Claude Code 路线互补：不开物理工作树，用 CAS 任务板与范围预警轻量化协同
          </text>
        </g>
      )}

      {patternId === 'workflow-ptc' && (
        <g>
          {/* Top Entry */}
          <rect x={92} y={18} width={456} height={66} rx={20} fill={brandSoft} stroke={brand} strokeWidth={1.6} />
          <text x={320} y={47} textAnchor="middle" fontSize="14" fontWeight={700} fill="var(--color-text-primary)">
            workflow-ptc · 复用 PTC 沙箱的动态代码工作流
          </text>
          <text x={320} y={68} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            主 Agent 写一段编排脚本，一次并发派发几十上百个受管子代理
          </text>

          <path d="M 320 84 L 320 112" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Sandbox Container */}
          <rect x={24} y={116} width={592} height={242} rx={24} fill={brandSoft} fillOpacity={0.22} stroke={brand} strokeOpacity={0.35} strokeWidth={1.1} />
          <text x={44} y={142} fontSize="12" fontWeight={700} fill={brand}>
            独立 Node 沙箱（ptc-runtime-node · OS 文件沙箱 · 512 MiB 堆上限）
          </text>

          {/* 5 Primitives */}
          <rect x={42} y={158} width={174} height={82} rx={16} fill="var(--color-bg-nested)" />
          <text x={129} y={184} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">agent(prompt)</text>
          <text x={129} y={205} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">派发受管子代理</text>
          <text x={129} y={223} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">支持 Schema 结构化输出</text>

          <rect x={233} y={158} width={174} height={82} rx={16} fill="var(--color-bg-nested)" />
          <text x={320} y={184} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">parallel(thunks)</text>
          <text x={320} y={205} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">并发派发 · 单次限 4096</text>
          <text x={320} y={223} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">并发度默认按 CPU 核数</text>

          <rect x={424} y={158} width={174} height={82} rx={16} fill="var(--color-bg-nested)" />
          <text x={511} y={184} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">pipeline(items)</text>
          <text x={511} y={205} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">分阶段流式推进</text>
          <text x={511} y={223} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">阶段间传结构化对象</text>

          {/* Fan-out bar */}
          <rect x={42} y={258} width={556} height={82} rx={16} fill="var(--color-bg-nested)" />
          <text x={320} y={285} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            单点容错 + 过程噪声完全留在沙箱内
          </text>
          <text x={320} y={307} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            单个子代理失败返回 null，绝不拖垮整条并行批次；phase() / log() 只向界面报进度
          </text>
          <text x={320} y={326} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            子代理交完 structured_output 后由 ctx.tools.guard() 立刻锁死后续排队副作用
          </text>

          {/* Bottom 2 Guard Cards */}
          <rect x={24} y={376} width={286} height={74} rx={18} fill="var(--color-bg-nested)" />
          <text x={167} y={404} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            总派发上限 1,000 子代理
          </text>
          <text x={167} y={427} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            防止脚本死循环失控 · 中止时一键清理全部在途子级
          </text>

          <rect x={330} y={376} width={286} height={74} rx={18} fill="var(--color-bg-nested)" />
          <text x={473} y={404} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            与 PTC 共享同一底座
          </text>
          <text x={473} y={427} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            无需另建运行环境，只把最终汇总结果交回父对话
          </text>

          <rect x={24} y={468} width={592} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={490} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            将模型从繁琐的逐轮调度中解放：确定性控制流归脚本，复杂判断归叶子子代理
          </text>
        </g>
      )}

      {patternId === 'inbox-autonomy' && (
        <g>
          {/* Top 4 Orthogonal Plug-in Modules */}
          <rect x={20} y={20} width={292} height={154} rx={20} fill="var(--color-bg-nested)" stroke="var(--color-border-strong)" strokeWidth={1.1} strokeDasharray="6 4" />
          <text x={38} y={45} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            plan-mode · todo · ctx.jobs
          </text>
          <text x={38} y={63} fontSize="10" fill="var(--color-text-muted)">
            单会话规划、进度与慢命令异步化
          </text>
          <rect x={36} y={76} width={260} height={38} rx={12} fill="var(--color-bg-surface)" />
          <text x={166} y={99} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">
            plan-mode 只做软引导，不私自删工具
          </text>
          <rect x={36} y={122} width={260} height={38} rx={12} fill="var(--color-bg-surface)" />
          <text x={166} y={145} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">
            ctx.jobs 会话隔离 · 慢构建完后自动通知
          </text>

          <rect x={328} y={20} width={292} height={154} rx={20} fill={brandSoft} fillOpacity={0.22} stroke={brand} strokeOpacity={0.35} strokeWidth={1.1} />
          <text x={346} y={45} fontSize="12.5" fontWeight={700} fill={brand}>
            goal + goal-round-driver
          </text>
          <text x={346} y={63} fontSize="10" fill="var(--color-text-secondary)">
            状态层与驱动层解耦 · 全空闲自动续推
          </text>
          <rect x={344} y={76} width={260} height={38} rx={12} fill="var(--color-bg-nested)" />
          <text x={474} y={99} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">
            主子全 idle 投 &lt;goal_round&gt; · 人类优先
          </text>
          <rect x={344} y={122} width={260} height={38} rx={12} fill="var(--color-bg-nested)" />
          <text x={474} y={145} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            恢复 / fork 默认关闭自动续行防空烧
          </text>

          {/* Middle Wide Card: Host-Level Schedule */}
          <rect x={20} y={196} width={600} height={122} rx={22} fill="var(--color-bg-nested)" />
          <text x={40} y={224} fontSize="13" fontWeight={700} fill="var(--color-text-primary)">
            packages/schedule · Host 级持久化定时巡检（Cron / RRULE / every）
          </text>
          <rect x={38} y={240} width={178} height={60} rx={14} fill="var(--color-bg-surface)" />
          <text x={127} y={265} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">3 种会话目的地</text>
          <text x={127} y={285} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">session / new_once / new(≥60s)</text>

          <rect x={231} y={240} width={178} height={60} rx={14} fill="var(--color-bg-surface)" />
          <text x={320} y={265} textAnchor="middle" fontSize="11" fontWeight={600} fill={brand}>防关机补跑雪崩</text>
          <text x={320} y={285} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">漏跑多次重启仅补最近 1 次</text>

          <rect x={424} y={240} width={178} height={60} rx={14} fill="var(--color-bg-surface)" />
          <text x={513} y={265} textAnchor="middle" fontSize="11" fontWeight={600} fill="var(--color-text-primary)">编辑乐观锁校验</text>
          <text x={513} y={285} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">expectedUpdatedAt 防覆盖</text>

          {/* Converge arrows into Unified Inbox */}
          <path d="M 166 174 L 166 192" fill="none" stroke={brand} strokeWidth={1.5} strokeDasharray="4 3" />
          <path d="M 474 174 L 474 192" fill="none" stroke={brand} strokeWidth={1.5} strokeDasharray="4 3" />
          <path d="M 320 318 L 320 356" fill="none" stroke={brand} strokeWidth={2} markerEnd={`url(#${arrowId})`} />
          <rect x={224} y={327} width={192} height={20} rx={10} fill="var(--color-bg-surface)" />
          <rect x={224} y={327} width={192} height={20} rx={10} fill={brandSoft} />
          <text x={320} y={341} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>
            全部统一化为 follow-up 消息
          </text>

          {/* Unified Event-Sourced Inbox Base */}
          <rect x={20} y={362} width={600} height={86} rx={22} fill={brandSoft} stroke={brand} strokeWidth={1.6} />
          <text x={320} y={394} textAnchor="middle" fontSize="14" fontWeight={700} fill="var(--color-text-primary)">
            统一收件箱（Inbox）+ 事件溯源冷恢复主循环
          </text>
          <text x={320} y={418} textAnchor="middle" fontSize="11" fill="var(--color-text-secondary)">
            不管是后台 Job 完工、Goal 自动续推还是跨天定时触发，都无需另造调度循环
          </text>
          <text x={320} y={436} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            天然复用单会话主循环、并发锁存与冷态按需唤醒
          </text>

          <rect x={20} y={468} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={490} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            5 个独立插件包按需插拔：不绑死产品形态，把防空烧与防雪崩保护写进运行时底座
          </text>
        </g>
      )}
    </svg>
  );
}
