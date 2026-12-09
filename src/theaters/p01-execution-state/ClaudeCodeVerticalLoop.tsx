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
    label: '01 · 用户输入',
    title: '消息进入：「帮我修 auth.ts 的登录 Bug」',
    file: 'CLI / SDK Entry',
    summary: '用户发出一条自然语言任务，请求进入外层会话管理外壳 QueryEngine。',
    keyPoints: [
      '支持普通提问、斜杠命令（/compact、/clear）与图片/文件附件',
      '本地命令直接提前返回，不浪费一次模型 API 调用',
    ],
    codeSnippet: 'queryEngine.submitMessage("帮我修 auth.ts 的登录 Bug")',
  },
  {
    id: 'engine',
    order: 2,
    label: '02 · QueryEngine 会话外壳',
    title: '外层接管：会话状态、文件去重缓存与成本守卫',
    file: 'src/QueryEngine.ts (1,295 行)',
    summary: 'QueryEngine 负责整个对话生命周期，把“会话管理”和“单次推理循环”清晰隔离开。',
    keyPoints: [
      'mutableMessages：持久化对话历史，同步写入磁盘 transcript',
      'readFileCache：未改动的文件返回 file_unchanged 存根，省下重复 Token',
      'orphanedPermission：重放上次崩溃遗留的权限授权，仅首次触发',
    ],
    codeSnippet: 'for await (const msg of query(params)) // 拉式背压消费内层循环',
  },
  {
    id: 'compact',
    order: 3,
    label: '03 · 防御性压缩流水线',
    title: '钻入 query() 主循环：先压瘦上下文再调模型',
    file: 'src/query.ts (1,729 行)',
    summary: '每次循环迭代调模型之前，消息列表先过一道防御性压缩漏斗，防止巨型工具输出把窗口撑爆。',
    keyPoints: [
      '依次执行：Tool Result Budget → History Snip → Microcompact → Context Collapse → Autocompact',
      '压缩连续失败 3 次触发熔断器，自动降级为 no-op 防止烧光 API 预算',
    ],
    codeSnippet: 'msgs = await applyToolResultBudget → microcompact → collapse',
  },
  {
    id: 'stream',
    order: 4,
    label: '04 · 流式调模型',
    title: '边拉取 Token 流，边后台并行预取记忆',
    file: 'src/query.ts · async function*',
    summary: 'query() 是异步生成器，边收流边向上层 yield stream_event，天然自带背压控制。',
    keyPoints: [
      '系统提示词静态前缀锁定，Git 状态等动态上下文后置，死守 Prompt Cache',
      'using pendingMemoryPrefetch：借助 TS 显式资源管理，任意退出路径自动清理',
    ],
    codeSnippet: 'using prefetch = startRelevantMemoryPrefetch(); callModel()',
  },
  {
    id: 'tools',
    order: 5,
    label: '05 · StreamingToolExecutor',
    title: '模型还没吐完字，只读工具已经并行抢跑',
    file: 'src/services/tools/StreamingToolExecutor.ts',
    summary: '只要流里闭合了一个完整 tool_use JSON 块就立刻分发执行，利用 5~30s 的 API 流式窗口隐藏工具延迟。',
    keyPoints: [
      'read_file / grep 标记 isConcurrencySafe=true → 立即并发抢跑',
      'write_file / Bash 标记非并发安全 → 独占排队；Bash 出错会级联取消兄弟工具',
      'API 吐字结束时，大部分只读工具结果已就绪，直接收割注入下一轮',
    ],
    codeSnippet: 'addTool(block) → isConcurrencySafe ? parallel() : exclusive()',
  },
  {
    id: 'loopback',
    order: 6,
    label: '06 · 继续 / 恢复判定与回流',
    title: '带着工具结果回流进下一轮，异常静默扣留自救',
    file: 'src/query.ts · 7 Continue Sites',
    summary: '底部统一判定继续循环还是终止：有工具结果就整体赋值 State 回到顶部开启下一轮；遇可恢复错误则扣留静默自救。',
    keyPoints: [
      '7 个精确 Continue Sites：next_turn、collapse_drain、reactive_compact、64K 升级等',
      '错误扣留（Withholding）：max_output_tokens 不立刻抛给前端，先升 64K 或续写 3 次，成功则用户零感知',
    ],
    codeSnippet: "state = { ...state, messages: nextMsgs, transition: 'next_turn' }; continue",
  },
  {
    id: 'output',
    order: 7,
    label: '07 · 预算结算与最终输出',
    title: '纯文本修复结果穿出 QueryEngine，本轮闭环结束',
    file: 'src/QueryEngine.ts · 阶段 7~8',
    summary: '模型不再调用工具且无 Stop Hook 拦阻时跳出内层循环，外层完成 Token / USD 成本结算并输出终态。',
    keyPoints: [
      'accumulateUsage() 追踪 input / output / cache_read / cache_creation Token',
      '校验 getTotalCost() < maxBudgetUsd，附带 turns、stop_reason 与 permission_denials 返回',
    ],
    codeSnippet: 'yield { type: "result", text, usage, costUsd, turns }',
  },
];

const MAX_STEP = STAGES.length;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

const OVERVIEW = {
  badge: '架构总览',
  file: 'QueryEngine.ts + query.ts',
  title: '双层拉式异步生成器架构',
  summary:
    'Claude Code 将执行引擎清晰拆为两层：外层 QueryEngine 掌管会话生命周期与成本预算，内层 async function* query() 专注单轮推理循环，靠拉式流天然实现背压与线性控制。',
  pillars: [
    {
      name: '双层职责分离',
      desc: '外层管持久化消息、文件去重缓存与 USD 预算；内层只管压缩、调模型、跑工具与失败恢复。',
    },
    {
      name: '流式工具抢跑',
      desc: '模型还在吐字，StreamingToolExecutor 就已并行提前开跑只读工具，把等待延迟压进流式窗口。',
    },
    {
      name: '无感自愈闭环',
      desc: '7 个 Continue Sites 配合错误扣留（Withholding），截断与超窗在内部静默重试，前端零感知。',
    },
  ],
  flowSummary: '用户输入 → QueryEngine → query() 循环（压缩 → 调模型 ⇄ 抢跑工具 → 回流判定）→ 结算输出',
};

export function ClaudeCodeVerticalLoop() {
  const [step, setStep] = useState<number>(MAX_STEP);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  // null = default overview mode before clicking any node or pressing Play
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
  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';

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
      {/* LEFT: Minimal Top-to-Bottom Architecture Canvas (Outer 24px Pure Solid Surface) */}
      <div className="surface-outer relative flex flex-col p-5 md:p-6 lg:col-span-7">
        {/* Top Bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="font-mono-num rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: brandSoft, color: brand }}
            >
              Claude Code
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

        {/* Clean Top-to-Bottom Nested SVG Diagram (All nodes stay mounted for smooth fade-in) */}
        <div className="flex flex-1 items-center justify-center">
          <svg
            viewBox="0 0 600 600"
            className="h-auto max-h-[68vh] w-full max-w-[580px] select-none"
            role="img"
            aria-label="Claude Code 纵向双层主循环架构图"
          >
            <defs>
              <marker
                id="cc-arrow"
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
                id="cc-arrow-green"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-success)" />
              </marker>
            </defs>

            {/* ================= OUTER SHELL: QueryEngine (Step 2) ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(2) ? 1 : 0 }}
              transition={nodeTransition(isVisible(2), 0.1)}
              onClick={() => isVisible(2) && setSelectedId('engine')}
              style={{ cursor: isVisible(2) ? 'pointer' : 'default', pointerEvents: isVisible(2) ? 'auto' : 'none' }}
            >
              <rect
                x={28}
                y={88}
                width={544}
                height={422}
                rx={28}
                fill="var(--color-bg-nested)"
                stroke={isCurrent(2, 'engine') ? brand : 'var(--color-border-strong)'}
                strokeWidth={isCurrent(2, 'engine') ? 1.8 : 1.1}
                strokeDasharray="6 4"
                style={{ transition: 'stroke 400ms ease, stroke-width 400ms ease' }}
              />
              <text
                x={46}
                y={112}
                fontSize="12"
                fontWeight={700}
                fill={isCurrent(2, 'engine') ? brand : 'var(--color-text-secondary)'}
                style={{ fontFamily: 'var(--font-mono)', transition: 'fill 400ms ease' }}
              >
                QueryEngine
              </text>
            </motion.g>

            {/* ================= INNER LOOP BOX: query() (Step 3) ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(3) ? 1 : 0 }}
              transition={nodeTransition(isVisible(3), 0.1)}
              style={{ pointerEvents: 'none' }}
            >
              <rect
                x={52}
                y={178}
                width={496}
                height={308}
                rx={16}
                fill="var(--color-bg-surface)"
                stroke={brand}
                strokeOpacity={0.38}
                strokeWidth={1.25}
              />
              <text
                x={70}
                y={201}
                fontSize="11.5"
                fontWeight={700}
                fill={brand}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                query() 主循环
              </text>
            </motion.g>

            {/* ================= STEP 1: User Input ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedId('input')}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={165}
                y={16}
                width={210}
                height={40}
                rx={20}
                fill={isCurrent(1, 'input') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={270}
                y={41}
                textAnchor="middle"
                fontSize="13"
                fontWeight={700}
                fill={isCurrent(1, 'input') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                用户输入
              </text>
            </motion.g>

            {/* Arrow 1 → 2 */}
            <motion.path
              d="M 270 56 L 270 120"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#cc-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(2) ? 1 : 0,
                opacity: isVisible(2) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(2))}
            />

            {/* ================= STEP 2 NODE: 输入预处理 ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(2) ? 1 : 0, y: isVisible(2) ? 0 : -6 }}
              transition={nodeTransition(isVisible(2), 0.2)}
              onClick={() => isVisible(2) && setSelectedId('engine')}
              style={{ cursor: isVisible(2) ? 'pointer' : 'default', pointerEvents: isVisible(2) ? 'auto' : 'none' }}
            >
              <rect
                x={165}
                y={124}
                width={210}
                height={38}
                rx={16}
                fill={isCurrent(2, 'engine') ? brandSoft : 'var(--color-bg-surface)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={270}
                y={148}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={600}
                fill={isCurrent(2, 'engine') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                输入预处理与会话接入
              </text>
            </motion.g>

            {/* Arrow 2 → 3 */}
            <motion.path
              d="M 270 162 L 270 214"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#cc-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(3) ? 1 : 0,
                opacity: isVisible(3) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(3))}
            />

            {/* ================= STEP 3 NODE: 压缩流水线 ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(3) ? 1 : 0, y: isVisible(3) ? 0 : -6 }}
              transition={nodeTransition(isVisible(3), 0.22)}
              onClick={() => isVisible(3) && setSelectedId('compact')}
              style={{ cursor: isVisible(3) ? 'pointer' : 'default', pointerEvents: isVisible(3) ? 'auto' : 'none' }}
            >
              <rect
                x={145}
                y={218}
                width={250}
                height={42}
                rx={16}
                fill={isCurrent(3, 'compact') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={270}
                y={244}
                textAnchor="middle"
                fontSize="13"
                fontWeight={700}
                fill={isCurrent(3, 'compact') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                防御性压缩流水线
              </text>
            </motion.g>

            {/* Arrow 3 → 4 */}
            <motion.path
              d="M 270 260 L 270 302"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#cc-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(4) ? 1 : 0,
                opacity: isVisible(4) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(4))}
            />

            {/* ================= STEP 4 NODE: 流式调模型 ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(4) ? 1 : 0, y: isVisible(4) ? 0 : -6 }}
              transition={nodeTransition(isVisible(4), 0.22)}
              onClick={() => isVisible(4) && setSelectedId('stream')}
              style={{ cursor: isVisible(4) ? 'pointer' : 'default', pointerEvents: isVisible(4) ? 'auto' : 'none' }}
            >
              <rect
                x={82}
                y={306}
                width={200}
                height={46}
                rx={16}
                fill={isCurrent(4, 'stream') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={182}
                y={334}
                textAnchor="middle"
                fontSize="13"
                fontWeight={700}
                fill={isCurrent(4, 'stream') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                流式调模型 callModel
              </text>
            </motion.g>

            {/* ================= STEP 5 BRANCH: StreamingToolExecutor ================= */}
            <motion.path
              d="M 282 329 L 320 329"
              fill="none"
              stroke="var(--color-success)"
              strokeWidth={1.8}
              markerEnd="url(#cc-arrow-green)"
              initial={false}
              animate={{
                pathLength: isVisible(5) ? 1 : 0,
                opacity: isVisible(5) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(5))}
            />
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(5) ? 1 : 0, x: isVisible(5) ? 0 : -8 }}
              transition={nodeTransition(isVisible(5), 0.2)}
              onClick={() => isVisible(5) && setSelectedId('tools')}
              style={{ cursor: isVisible(5) ? 'pointer' : 'default', pointerEvents: isVisible(5) ? 'auto' : 'none' }}
            >
              <rect
                x={324}
                y={306}
                width={196}
                height={46}
                rx={16}
                fill={isCurrent(5, 'tools') ? 'var(--color-success-soft)' : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={422}
                y={334}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={700}
                fill={isCurrent(5, 'tools') ? 'var(--color-success)' : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                流式并行抢跑工具
              </text>
            </motion.g>

            {/* Arrows 4 & 5 → 6 */}
            <motion.path
              d="M 182 352 L 182 390 L 240 390 L 240 412"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#cc-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(6) ? 1 : 0,
                opacity: isVisible(6) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(6))}
            />
            <motion.path
              d="M 422 352 L 422 390 L 300 390 L 300 412"
              fill="none"
              stroke="var(--color-success)"
              strokeWidth={1.8}
              markerEnd="url(#cc-arrow-green)"
              initial={false}
              animate={{
                pathLength: isVisible(6) ? 1 : 0,
                opacity: isVisible(6) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(6))}
            />

            {/* ================= STEP 6 NODE: 继续 / 恢复判定 + 回流环 ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(6) ? 1 : 0, y: isVisible(6) ? 0 : -6 }}
              transition={nodeTransition(isVisible(6), 0.22)}
              onClick={() => isVisible(6) && setSelectedId('loopback')}
              style={{ cursor: isVisible(6) ? 'pointer' : 'default', pointerEvents: isVisible(6) ? 'auto' : 'none' }}
            >
              <rect
                x={145}
                y={416}
                width={250}
                height={44}
                rx={16}
                fill={isCurrent(6, 'loopback') ? brandSoft : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={270}
                y={443}
                textAnchor="middle"
                fontSize="13"
                fontWeight={700}
                fill={isCurrent(6, 'loopback') ? brand : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                继续 / 错误扣留判定
              </text>
            </motion.g>

            {/* Smooth Upward Loop-Back Path */}
            <motion.path
              d="M 395 438 L 534 438 L 534 239 L 399 239"
              fill="none"
              stroke={brand}
              strokeWidth={2}
              strokeDasharray="6 4"
              markerEnd="url(#cc-arrow)"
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
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(6) ? 1 : 0 }}
              transition={nodeTransition(isVisible(6), 0.65)}
              style={{ pointerEvents: 'none' }}
            >
              <rect
                x={484}
                y={254}
                width={90}
                height={22}
                rx={11}
                fill={brandSoft}
                stroke="none"
              />
              <text
                x={529}
                y={269}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={700}
                fill={brand}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                ↺ Turn N+1
              </text>
            </motion.g>

            {/* Arrow 6 → 7 */}
            <motion.path
              d="M 270 460 L 270 534"
              fill="none"
              stroke={brand}
              strokeWidth={1.8}
              markerEnd="url(#cc-arrow)"
              initial={false}
              animate={{
                pathLength: isVisible(7) ? 1 : 0,
                opacity: isVisible(7) ? 1 : 0,
              }}
              transition={pathTransition(isVisible(7))}
            />

            {/* ================= STEP 7 NODE: 预算结算与最终输出 ================= */}
            <motion.g
              initial={false}
              animate={{ opacity: isVisible(7) ? 1 : 0, y: isVisible(7) ? 0 : -6 }}
              transition={nodeTransition(isVisible(7), 0.22)}
              onClick={() => isVisible(7) && setSelectedId('output')}
              style={{ cursor: isVisible(7) ? 'pointer' : 'default', pointerEvents: isVisible(7) ? 'auto' : 'none' }}
            >
              <rect
                x={155}
                y={538}
                width={230}
                height={42}
                rx={21}
                fill={isCurrent(7, 'output') ? 'var(--color-success-soft)' : 'var(--color-bg-nested)'}
                stroke="none"
                style={{ transition: 'fill 400ms ease' }}
              />
              <text
                x={270}
                y={564}
                textAnchor="middle"
                fontSize="13"
                fontWeight={700}
                fill={isCurrent(7, 'output') ? 'var(--color-success)' : 'var(--color-text-primary)'}
                style={{ transition: 'fill 400ms ease' }}
              >
                预算结算与结果输出
              </text>
            </motion.g>
          </svg>
        </div>
      </div>

      {/* RIGHT: Default Architecture Overview OR Selected Node Details */}
      <div className="flex flex-col justify-between gap-4 lg:col-span-5">
        {activeStage === null ? (
          <motion.div
            key="overview"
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

            <div className="mt-auto flex items-center justify-between pt-5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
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
