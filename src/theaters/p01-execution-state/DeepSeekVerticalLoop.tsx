import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface GrowthStage {
  id: string;
  order: number;
  label: string;
  title: string;
  file: string;
  summary: string;
  keyPoints: string[];
  codeSnippet: string;
}

const STAGES: GrowthStage[] = [
  {
    id: 'input',
    order: 1,
    label: '01 · 入口与三角色门面',
    title: '消息经门面入场：followup / steer / inject 三语义',
    file: 'packages/core/agent/src/index.ts',
    summary: '全仓库 400+ 包只依赖 AgentRegistry 抽象门面，零依赖循环实现；连主循环本身都可以按插件整块替换。',
    keyPoints: [
      'followup（排进 next-turn）、steer（中途抢方向盘插队 next-step）、inject（静默塞纸条不唤醒）',
      'AgentHandle 对象能力隔离：dispose() 不挂在 Agent 接口上，防止第三方插件越权销毁会话',
    ],
    codeSnippet: 'const { agent, dispose } = await ctx.agents.create(sessionId)',
  },
  {
    id: 'inbox-phase',
    order: 2,
    label: '02 · Inbox 双队列与三态机',
    title: 'maintenance 排他锁 + wakeRequested 便签防撞车',
    file: 'packages/core/agent-loop/src/agent.ts:52-60',
    summary: '驱动器维护 idle / maintenance / running 三态机与事件溯源双队列 Inbox，彻底堵死压缩期与取消期发消息撞车。',
    keyPoints: [
      '/compact 等维护任务独占 maintenance 态，但对外 agent.status 故意折叠为 idle，防止误触发监听插件',
      '维护或 abort 收尾期间来了新消息：先入 Inbox 并贴便签 wakeRequested=true，解锁瞬间自动拉起',
      '连 Inbox 队列本身也记为 agent/inbox/spliced 流水账，断电重启 100% 还原排队消息',
    ],
    codeSnippet: "type Phase = 'idle' | 'maintenance' | 'running' // + wakeRequested",
  },
  {
    id: 'prestep',
    order: 3,
    label: '03 · preStep 快照与洋葱门',
    title: '调模型前锁死配置快照，过 agent/pre-step 中间件',
    file: 'packages/core/agent-loop/src/agent.ts:286-312',
    summary: '在花钱调模型和写正式对话历史前，先把本步的模型、工具名单和系统提示词锁死，再交给外部插件审查。',
    keyPoints: [
      'ToolStep.capture() 抄一份固定工具名单，防止插件中途热插拔造成发给模型与实际执行的名单漂移',
      'agent/pre-step（Waterfall 洋葱门）：支持事前压缩、改写或直接 reject 拦截（不退回队头防死循环）',
      'RuntimeContextProjection 仅在工作目录等环境真变化时附带纸条，没变就不重复发省 Token',
    ],
    codeSnippet: 'ToolStep.capture() → systemPrompt.assemble() → waterfall("agent/pre-step")',
  },
  {
    id: 'surface',
    order: 4,
    label: '04 · 落盘与 Surface 读视图',
    title: '铁律 Model-visible ⟺ logged，一账读两面',
    file: 'packages/core/session-store/src/surface.ts',
    summary: '写盘只追加不删改，发给模型的 messages 必须由 session.deriveMessages() 现场从持久化账本读出并套只读锁。',
    keyPoints: [
      'Append-only 流水账旧行一字不动，/compact 只在末尾追加带 replace(start..end) 的摘要事件',
      '模型读 surface.nodes 看到压缩瘦身版，人类界面只认 isAppendSurfaceEvent() 完整保留历史原文',
      '用 WeakSet 增量 deepFreeze 冻结消息防下游插件篡改，且不阻碍压缩后的垃圾回收',
    ],
    codeSnippet: 'const messages = session.deriveMessages() // 按 surface.nodes 投影',
  },
  {
    id: 'stream-commit',
    order: 5,
    label: '05 · 流式吐字与先落盘拿 seq',
    title: 'AssistantStreamAttempt 一鱼三吃，强顺序先写盘再结束',
    file: 'packages/core/agent-loop/src/assistant-stream.ts',
    summary: '流式接收期间同步推前端打字机、组装块、攒时间戳；结束后强顺序先写盘拿永久 seq，再通知前端 committed。',
    keyPoints: [
      '杜绝“屏幕上答完了，一刷新凭空消失”的幽灵消息',
      '吐字中途点停止：interruptedBlocks() 丢弃未派发的 tool_call，保留非空文字标 interrupted: true 防下轮 400',
      '接口报 429/超长：写不进上下文的 assistant/attempt，抛给 agent/request-error 插件原地重试（不重复写 user/message）',
    ],
    codeSnippet: 'const seq = session.append("assistant/message", msg) → emit(committed)',
  },
  {
    id: 'tools-recovery',
    order: 6,
    label: '06 · 工具管道与孤儿平账',
    title: 'ctx.tools.execute() 批量并发，ToolCallRecovery 自动平账',
    file: 'packages/core/agent-loop/src/agent.ts:568-586',
    summary: '拿稳日志边界后再派发工具管道按屏障并发执行；若半路崩溃或取消，自动为缺失配对的孤儿 tool_call 补账。',
    keyPoints: [
      '牺牲极小预执行窗口，换取 100% 确定的日志顺序与无 API Key 确定性回放能力',
      '因 assistant/message 已落盘改不了，ToolCallRecovery 在 catch 里自动补写失败 tool/result 保持协议闭合',
      '工具附带的 additionalContexts 塞入 next-step 队列，即使部分工具报错也能抢救已跑完的上下文',
    ],
    codeSnippet: 'ctx.tools.execute(calls, toolStep) // catch → ToolCallRecovery.fill()',
  },
  {
    id: 'stopping-end',
    order: 7,
    label: '07 · 守门判定、回流与投影存档',
    title: 'Data decides 决定续跑或写 turn/end 刷新投影缓存',
    file: 'packages/session/session-projection-cache',
    summary: '准备收工前先问一遍 agent/turn-stopping 守门插件；确认无新数据才写 turn/end、刷存档点并退回 idle。',
    keyPoints: [
      'Data decides：反对收工的插件不靠返回 false 吵架，直接调 agent.steer() 往 next-step 塞数据即可自动续跑',
      'session-projection-cache 按「日志领先，缓存跟随」落存档点，叠加两道 Object.is 闸门秒开 200+ 历史列表',
      '底层持久化采用 Zstd 帧 + v0→v4 相邻无损接力迁移 + 独立 Worker 校验，永不删改旧代文件',
    ],
    codeSnippet: 'await dispatch.serial("agent/turn-stopping"); if (!nextStep.length) break',
  },
];

const MAX_STEP = STAGES.length;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

const OVERVIEW = {
  badge: '架构总览',
  file: 'agent-loop/src/agent.ts + session/',
  title: '事件溯源 + 三域事件微内核架构',
  summary:
    'DeepSeek Harness 将主循环压缩到 727 行核心代码：一切状态从 Append-only 流水账派生，重试、压缩、守门全部外挂在三域事件插件上，主循环本身也可整块热替换。',
  pillars: [
    {
      name: '三角色解耦 + 三态机',
      desc: '门面 / 工厂 / 驱动器彻底拆开；maintenance 排他锁配合 wakeRequested 便签堵死并发与取消竞态。',
    },
    {
      name: '一账读两面（Surface）',
      desc: '底层 .jsonl.zstd 永不删改；模型按 surface.nodes 看压缩瘦身版，人类界面完整保留原始对话。',
    },
    {
      name: '三域事件 + 统一投影管家',
      desc: 'Session / Agent / Capability 三域划清持久与瞬态边界；两道 Object.is 闸门与存档点支撑秒开历史列表。',
    },
  ],
  flowSummary: '入口门面 → Inbox 三态机 → ReactLoopAgent（preStep → 落盘 Surface → 流式拿 seq → 工具平账 → 守门回流）→ turn/end',
};

export function DeepSeekVerticalLoop() {
  const [step, setStep] = useState<number>(MAX_STEP);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isFullOverview = step === MAX_STEP && !isPlaying;

  useEffect(() => {
    if (!isPlaying) return;
    if (step >= MAX_STEP) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStep((prev) => {
        const next = Math.min(MAX_STEP, prev + 1);
        setSelectedId(STAGES[next - 1].id);
        return next;
      });
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [isPlaying, step]);

  const handlePlayToggle = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (step >= MAX_STEP) {
      setStep(1);
      setSelectedId(STAGES[0].id);
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
  }, [isPlaying, step]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setStep(MAX_STEP);
    setSelectedId(null);
  }, []);

  const handleStepDelta = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      if (step === MAX_STEP) {
        if (selectedId === null) {
          setSelectedId(delta > 0 ? STAGES[0].id : STAGES[STAGES.length - 1].id);
          return;
        }
        const curIdx = STAGES.findIndex((s) => s.id === selectedId);
        const nextIdx = Math.max(0, Math.min(STAGES.length - 1, (curIdx === -1 ? 0 : curIdx) + delta));
        setSelectedId(STAGES[nextIdx].id);
        return;
      }
      setStep((prev) => {
        const next = Math.max(1, Math.min(MAX_STEP, prev + delta));
        setSelectedId(STAGES[next - 1].id);
        return next;
      });
    },
    [selectedId, step],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepDelta(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepDelta(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleStepDelta]);

  const isVisible = (order: number) => step >= order;
  const isCurrent = (order: number, id: string) =>
    isPlaying ? step === order : selectedId !== null && selectedId === id;

  const activeStage = selectedId ? STAGES.find((s) => s.id === selectedId) ?? null : null;
  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';

  const nodeTransition = (shown: boolean, extraDelay = 0) => ({
    duration: shown ? 0.75 : 0.4,
    delay: shown ? extraDelay : 0,
    ease: EASE_SOFT,
  });

  const pathTransition = (shown: boolean, duration = 0.7) => ({
    duration: shown ? duration : 0.35,
    ease: EASE_SOFT,
  });

  return (
    <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-12">
      {/* LEFT: Top-to-Bottom DeepSeek Harness Architecture Canvas */}
      <div className="surface-outer relative flex flex-col p-5 md:p-6 lg:col-span-7">
        {/* Top Bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="font-mono-num rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: brandSoft, color: brand }}
            >
              DeepSeek Harness
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {isPlaying
                ? `演进中 ${step}/${MAX_STEP}`
                : isFullOverview
                  ? '完整架构'
                  : `定格 ${step}/${MAX_STEP}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlayToggle}
              className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: brand }}
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
              <span>{isPlaying ? '暂停' : step >= MAX_STEP ? '播放' : '继续'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="重置到初始状态"
              title="重置到初始状态"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>

        {/* Clean Top-to-Bottom SVG Diagram (Zero Borders on Steps, Smooth Fade-In) */}
        <div className="flex flex-1 items-center justify-center">
          <svg
            viewBox="0 0 600 620"
            className="h-auto max-h-[68vh] w-full max-w-[580px] select-none"
            role="img"
            aria-label="DeepSeek Harness 纵向主循环与事件溯源架构图"
          >
            <defs>
              <marker
                id="dsh-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={brand} />
              </marker>
              <marker
                id="dsh-arrow-warn"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-warning)" />
              </marker>
            </defs>

            {/* ================= OUTER SCOPE: AgentRegistry / AgentLoop (Step 2+) ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(2) ? 1 : 0 }}
              transition={nodeTransition(isVisible(2), 0.1)}
              style={{ pointerEvents: 'none' }}
            >
              <rect
                x={20}
                y={82}
                width={560}
                height={446}
                rx={28}
                fill="var(--color-bg-nested)"
                stroke="var(--color-border-strong)"
                strokeWidth={1.1}
                strokeDasharray="6 4"
              />
              <text
                x={40}
                y={106}
                fontSize="11.5"
                fontWeight={700}
                fill="var(--color-text-secondary)"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                ReactLoopAgent
              </text>
            </motion.g>

            {/* ================= INNER LOOP BOX: Turn / Step Loop (Step 3+) ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(3) ? 1 : 0 }}
              transition={nodeTransition(isVisible(3), 0.1)}
              style={{ pointerEvents: 'none' }}
            >
              <rect
                x={42}
                y={170}
                width={344}
                height={336}
                rx={16}
                fill="var(--color-bg-surface)"
                stroke={brand}
                strokeOpacity={0.35}
                strokeWidth={1.25}
              />
              <text
                x={58}
                y={192}
                fontSize="11"
                fontWeight={700}
                fill={brand}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Turn / Step 循环
              </text>
            </motion.g>

            {/* ================= RIGHT COMPANION: Append-only Session Log & Surface (Step 4+) ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(4) ? 1 : 0, x: isVisible(4) ? 0 : 8 }}
              transition={nodeTransition(isVisible(4), 0.18)}
              onClick={() => isVisible(4) && setSelectedId('surface')}
              style={{ cursor: isVisible(4) ? 'pointer' : 'default', pointerEvents: isVisible(4) ? 'auto' : 'none' }}
            >
              <rect
                x={412}
                y={170}
                width={148}
                height={336}
                rx={16}
                fill={isCurrent(4, 'surface') ? brandSoft : 'var(--color-bg-surface)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={486}
                y={202}
                textAnchor="middle"
                fontSize="12"
                fontWeight={700}
                fill={brand}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                Session Log
              </text>

              {/* Stacked immutable ledger blocks */}
              {[
                { y: 222, label: 'Append-only' },
                { y: 274, label: 'Surface 视图' },
                { y: 326, label: 'seq 落盘确认' },
                { y: 378, label: '工具事件平账' },
                { y: 430, label: '投影缓存快照' },
              ].map((row, idx) => (
                <g key={row.label}>
                  <rect
                    x={428}
                    y={row.y}
                    width={116}
                    height={36}
                    rx={12}
                    fill="var(--color-bg-nested)"
                    stroke="none"
                  />
                  <text
                    x={486}
                    y={row.y + 22}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={600}
                    fill={
                      (idx === 1 && isCurrent(4, 'surface')) ||
                      (idx === 2 && isCurrent(5, 'stream-commit')) ||
                      (idx === 3 && isCurrent(6, 'tools-recovery')) ||
                      (idx === 4 && isCurrent(7, 'stopping-end'))
                        ? brand
                        : 'var(--color-text-secondary)'
                    }
                    style={{ transition: 'fill 350ms ease' }}
                  >
                    {row.label}
                  </text>
                </g>
              ))}
            </motion.g>

            {/* ================= STEP 1: Entry Facade ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedId('input')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={108}
                y={14}
                width={212}
                height={40}
                rx={20}
                fill={isCurrent(1, 'input') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={214}
                y={39}
                textAnchor="middle"
                fontSize="13"
                fontWeight={700}
                fill={isCurrent(1, 'input') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                入口门面 AgentRegistry
              </text>
            </motion.g>

            {/* Arrow 1 → 2 */}
            <motion.path
              d="M 214 54 L 214 112"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#dsh-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(2) ? 1 : 0,
                opacity: isVisible(2) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(2))}
            />

            {/* ================= STEP 2: Inbox + 3-Phase ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(2) ? 1 : 0, y: isVisible(2) ? 0 : -6 }}
              transition={nodeTransition(isVisible(2), 0.2)}
              onClick={() => isVisible(2) && setSelectedId('inbox-phase')}
              style={{ cursor: isVisible(2) ? 'pointer' : 'default', pointerEvents: isVisible(2) ? 'auto' : 'none' }}
            >
              <rect
                x={98}
                y={116}
                width={232}
                height={40}
                rx={16}
                fill={isCurrent(2, 'inbox-phase') ? brandSoft : 'var(--color-bg-surface)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={214}
                y={141}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={700}
                fill={isCurrent(2, 'inbox-phase') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                Inbox 双队列与三态机
              </text>
            </motion.g>

            {/* Arrow 2 → 3 */}
            <motion.path
              d="M 214 156 L 214 202"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#dsh-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(3) ? 1 : 0,
                opacity: isVisible(3) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(3))}
            />

            {/* ================= STEP 3: preStep ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(3) ? 1 : 0, y: isVisible(3) ? 0 : -6 }}
              transition={nodeTransition(isVisible(3), 0.22)}
              onClick={() => isVisible(3) && setSelectedId('prestep')}
              style={{ cursor: isVisible(3) ? 'pointer' : 'default', pointerEvents: isVisible(3) ? 'auto' : 'none' }}
            >
              <rect
                x={98}
                y={206}
                width={232}
                height={42}
                rx={16}
                fill={isCurrent(3, 'prestep') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={214}
                y={232}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={700}
                fill={isCurrent(3, 'prestep') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                preStep 快照与洋葱门
              </text>
            </motion.g>

            {/* Arrow 3 → 4 */}
            <motion.path
              d="M 214 248 L 214 272"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#dsh-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(4) ? 1 : 0,
                opacity: isVisible(4) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(4))}
            />

            {/* ================= STEP 4: 落盘与 Surface 读视图 ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(4) ? 1 : 0, y: isVisible(4) ? 0 : -6 }}
              transition={nodeTransition(isVisible(4), 0.22)}
              onClick={() => isVisible(4) && setSelectedId('surface')}
              style={{ cursor: isVisible(4) ? 'pointer' : 'default', pointerEvents: isVisible(4) ? 'auto' : 'none' }}
            >
              <rect
                x={98}
                y={276}
                width={232}
                height={42}
                rx={16}
                fill={isCurrent(4, 'surface') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={214}
                y={302}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={700}
                fill={isCurrent(4, 'surface') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                落盘日志与 Surface 读视图
              </text>
            </motion.g>

            {/* Horizontal Sync Line 4 ↔ Session Log */}
            <motion.path
              d="M 330 297 L 410 297"
              fill="none"
              stroke={brand}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              initial={false}
              animate={{
                pathLength: isVisible(4) ? 1 : 0,
                opacity: isVisible(4) ? 0.75 : 0,
              }}
              transition={pathTransition(isVisible(4))}
            />

            {/* Arrow 4 → 5 */}
            <motion.path
              d="M 214 318 L 214 342"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#dsh-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(5) ? 1 : 0,
                opacity: isVisible(5) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(5))}
            />

            {/* ================= STEP 5: 流式吐字 & 先落盘拿 seq ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(5) ? 1 : 0, y: isVisible(5) ? 0 : -6 }}
              transition={nodeTransition(isVisible(5), 0.22)}
              onClick={() => isVisible(5) && setSelectedId('stream-commit')}
              style={{ cursor: isVisible(5) ? 'pointer' : 'default', pointerEvents: isVisible(5) ? 'auto' : 'none' }}
            >
              <rect
                x={98}
                y={346}
                width={232}
                height={42}
                rx={16}
                fill={isCurrent(5, 'stream-commit') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={214}
                y={372}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={700}
                fill={isCurrent(5, 'stream-commit') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                流式吐字与先落盘拿 seq
              </text>
            </motion.g>

            {/* Horizontal Sync Line 5 → Session Log */}
            <motion.path
              d="M 330 367 L 410 367"
              fill="none"
              stroke={brand}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              initial={false}
              animate={{
                pathLength: isVisible(5) ? 1 : 0,
                opacity: isVisible(5) ? 0.75 : 0,
              }}
              transition={pathTransition(isVisible(5))}
            />

            {/* Left Plugin Retry Edge (5 → 4) */}
            <motion.path
              d="M 98 367 L 64 367 L 64 297 L 94 297"
              fill="none"
              stroke="var(--color-warning)"
              strokeWidth={1.7}
              strokeDasharray="4 3"
              markerEnd="url(#dsh-arrow-warn)"
              initial={false}
              animate={{
                pathLength: isVisible(5) ? 1 : 0,
                opacity: isVisible(5) ? 0.9 : 0,
              }}
              transition={{
                duration: isVisible(5) ? 0.85 : 0.35,
                delay: isVisible(5) ? 0.3 : 0,
                ease: EASE_SOFT,
              }}
            />

            {/* Arrow 5 → 6 */}
            <motion.path
              d="M 214 388 L 214 412"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#dsh-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(6) ? 1 : 0,
                opacity: isVisible(6) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(6))}
            />

            {/* ================= STEP 6: 工具管道与孤儿平账 ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(6) ? 1 : 0, y: isVisible(6) ? 0 : -6 }}
              transition={nodeTransition(isVisible(6), 0.22)}
              onClick={() => isVisible(6) && setSelectedId('tools-recovery')}
              style={{ cursor: isVisible(6) ? 'pointer' : 'default', pointerEvents: isVisible(6) ? 'auto' : 'none' }}
            >
              <rect
                x={98}
                y={416}
                width={232}
                height={42}
                rx={16}
                fill={isCurrent(6, 'tools-recovery') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={214}
                y={442}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={700}
                fill={isCurrent(6, 'tools-recovery') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                工具管道与孤儿平账
              </text>
            </motion.g>

            {/* Horizontal Sync Line 6 → Session Log */}
            <motion.path
              d="M 330 437 L 410 437"
              fill="none"
              stroke={brand}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              initial={false}
              animate={{
                pathLength: isVisible(6) ? 1 : 0,
                opacity: isVisible(6) ? 0.75 : 0,
              }}
              transition={pathTransition(isVisible(6))}
            />

            {/* Main Loop Back-Edge (6 → 3 via Right Inner Channel) */}
            <motion.path
              d="M 330 437 L 368 437 L 368 227 L 334 227"
              fill="none"
              stroke={brand}
              strokeWidth={2}
              strokeDasharray="6 4"
              markerEnd="url(#dsh-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(6) ? 1 : 0,
                opacity: isVisible(6) ? 1 : 0,
              }}
              transition={{
                duration: isVisible(6) ? 1.0 : 0.35,
                delay: isVisible(6) ? 0.35 : 0,
                ease: EASE_SOFT,
              }}
            />

            {/* Arrow 6 → 7 (Exiting Loop to turn/end) */}
            <motion.path
              d="M 214 458 L 214 554"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#dsh-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(7) ? 1 : 0,
                opacity: isVisible(7) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(7))}
            />

            {/* ================= STEP 7: 守门判定与 turn/end ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(7) ? 1 : 0, y: isVisible(7) ? 0 : -6 }}
              transition={nodeTransition(isVisible(7), 0.22)}
              onClick={() => isVisible(7) && setSelectedId('stopping-end')}
              style={{ cursor: isVisible(7) ? 'pointer' : 'default', pointerEvents: isVisible(7) ? 'auto' : 'none' }}
            >
              <rect
                x={98}
                y={558}
                width={232}
                height={42}
                rx={21}
                fill={isCurrent(7, 'stopping-end') ? 'var(--color-success-soft)' : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={214}
                y={584}
                textAnchor="middle"
                fontSize="13"
                fontWeight={700}
                fill={isCurrent(7, 'stopping-end') ? 'var(--color-success)' : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                守门判定与 turn/end 归档
              </text>
            </motion.g>
          </svg>
        </div>
      </div>

      {/* RIGHT: Default Architecture Overview OR Selected Node Details */}
      <div className="flex flex-col justify-between gap-4 lg:col-span-5">
        {activeStage === null ? (
          <motion.div
            key="dsh-overview"
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="surface-outer flex flex-1 flex-col p-6"
          >
            <div className="flex items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {OVERVIEW.badge}
              </span>
            </div>

            <h2 className="mt-3 text-lg font-bold tracking-tight">{OVERVIEW.title}</h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {OVERVIEW.summary}
            </p>

            <div className="mt-5 space-y-2.5">
              {OVERVIEW.pillars.map((item, i) => (
                <div key={item.name} className="surface-inner p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="font-mono-num" style={{ color: brand }}>
                      0{i + 1}
                    </span>
                    <span>{item.name}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  主干流向
                </span>
                <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  {OVERVIEW.file}
                </span>
              </div>
              <div
                className="font-mono-num px-3.5 py-2.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--color-bg-nested)',
                  borderRadius: 'var(--radius-strip)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {OVERVIEW.flowSummary}
              </div>
            </div>

            <div
              className="mt-auto flex items-center justify-between pt-5 text-xs"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <span>点击左侧任意节点查看细节，或点击「播放」看完整过程</span>
              <button
                type="button"
                onClick={() => handleStepDelta(1)}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-bg-nested)',
                  color: 'var(--color-text-primary)',
                }}
              >
                逐层查看 →
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeStage.id}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="surface-outer flex flex-1 flex-col p-6"
          >
            <div className="flex items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {activeStage.label}
              </span>
            </div>

            <h2 className="mt-3 text-lg font-bold tracking-tight">{activeStage.title}</h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {activeStage.summary}
            </p>

            <div className="mt-5 space-y-2.5">
              {activeStage.keyPoints.map((pt, i) => (
                <div
                  key={i}
                  className="surface-inner flex items-start gap-2.5 p-3.5 text-xs leading-relaxed"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  <span className="font-mono-num shrink-0 font-bold" style={{ color: brand }}>
                    0{i + 1}
                  </span>
                  <span>{pt}</span>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  核心源码
                </span>
                <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  {activeStage.file}
                </span>
              </div>
              <code
                className="font-mono-num block overflow-x-auto px-3.5 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--color-bg-nested)',
                  borderRadius: 'var(--radius-strip)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {activeStage.codeSnippet}
              </code>
            </div>

            <div className="mt-auto pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  点击左侧任意节点或按 ← → 浏览
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono-num px-1.5 text-xs"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {activeStage.order} / {MAX_STEP}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepDelta(-1)}
                    disabled={step === MAX_STEP ? activeStage.order <= 1 : step <= 1}
                    aria-label="上一步"
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepDelta(1)}
                    disabled={step === MAX_STEP ? activeStage.order >= MAX_STEP : step >= MAX_STEP}
                    aria-label="下一步"
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
