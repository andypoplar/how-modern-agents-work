import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { ClaudeCodeDiagramSvg } from './ClaudeCodeDiagramSvg';
import { DiagramLegend } from './DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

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
    title: '提交一条任务进入 QueryEngine',
    file: 'CLI / SDK Entry',
    summary: '用户输入文本或附件后，调用 QueryEngine.submitMessage() 开启一次完整的交互生命周期。',
    keyPoints: [
      '支持普通对话请求、斜杠命令（/clear、/compact 等）与图片/文件附件',
      '每个会话维护独立 QueryEngine 实例，跨多轮用户输入持久化 mutableMessages 与用量',
    ],
    codeSnippet: 'for await (const msg of engine.submitMessage(prompt)) { ... }',
  },
  {
    id: 'preprocess',
    order: 2,
    label: '02 · 输入预处理',
    title: '解析命令与附件；本地命令直接短路返回',
    file: 'src/QueryEngine.ts:408-567',
    summary: '在进入 query() 之前，QueryEngine 先执行 processUserInput() 解析斜杠命令、落盘消息并处理首次遗留权限。',
    keyPoints: [
      '本地命令短路（!shouldQuery）：如 /clear 只需修改本地状态，直接 yield 结果并提前返回，不调用模型',
      '孤儿权限恢复（orphanedPermission）：仅会话首次触发一次，补齐上次崩溃前未落盘的授权记录',
      '普通对话请求完成持久化后，通过 for await 消费内层 query() 异步生成器',
    ],
    codeSnippet: 'const { shouldQuery } = await processUserInput(...); if (!shouldQuery) return',
  },
  {
    id: 'compact',
    order: 3,
    label: '03 · 压缩上下文',
    title: '每轮调模型前按梯度压缩，并做硬上限与预测性检查',
    file: 'src/query.ts:567-888',
    summary: '进入 query() 循环顶部后，每次发起模型请求前先过防御性压缩流水线，再做阻塞上限与增长预测检查，避免大体积工具输出撑爆窗口。',
    keyPoints: [
      '按代价递增依次检查：Tool Result 预算裁剪 → History Snip → Microcompact → Context Collapse → Autocompact（自动压缩连续失败 3 次触发熔断降级为 no-op）',
      '压缩后若仍触及模型硬上限，直接 return blocking_limit 阻止发请求；若预估本轮新增 Token 会超窗，还会提前触发一次预测性压缩（Predictive Autocompact）',
    ],
    codeSnippet: 'applyToolResultBudget → snip → microcompact → collapse → autoCompact → blockingLimit / predictiveCompact',
  },
  {
    id: 'stream',
    order: 4,
    label: '04 · 流式调用模型',
    title: '接收流式响应，同时拦截可恢复错误并防止脏状态',
    file: 'src/query.ts:454, 899-1339',
    summary: '调用 callModel() 边接收流式事件边向上层 yield，同时在流式阶段处理记忆预取、可恢复错误扣留、降级回滚与中断兜底。',
    keyPoints: [
      '静态系统提示词固定在前、动态系统上下文后置以保缓存命中；循环入口用 using 启动后台记忆预取，任意退出路径自动清理资源',
      '遇到 413 超窗或 max_output_tokens 时先在内部扣留（Withholding），不提前暴露给调用方，留到流式结束后走恢复分支',
      '降级模型重试（fallback）时先发 tombstone 作废残缺消息并 discard() 重建工具执行器；若流式期间被用户中断，进入分支前即先补齐缺失 tool_result',
    ],
    codeSnippet: 'using prefetch = startRelevantMemoryPrefetch(...); for await (msg of callModel())',
  },
  {
    id: 'streaming-tools',
    order: 5,
    label: '05 · 流式工具执行',
    title: '与流式调用模型时间重叠：解析完单个 tool_use 块即并发派发',
    file: 'src/services/tools/StreamingToolExecutor.ts',
    summary: '该阶段嵌在 04 流式调用模型期间并发运行——模型仍在生成后续内容时，每解析完一个完整 tool_use 块就交给 StreamingToolExecutor 调度；若关闭流式执行，则跳过本步并在流式结束后由 07 步的 runTools() 统一执行。',
    keyPoints: [
      '只读工具（read_file、grep 等标记 isConcurrencySafe）立即并发启动，流式期间即可通过 getCompletedResults() 收割结果',
      '写文件与 Bash 工具串行独占排队；若某条 Bash 命令失败，通过 siblingAbortController 取消同批并行兄弟命令',
      '文件读取配合 readFileCache 校验 mtime，未改动文件直接返回 file_unchanged 避免重复传入全文',
    ],
    codeSnippet: 'streamingToolExecutor.addTool(toolBlock, assistantMessage)',
  },
  {
    id: 'recovery-stop',
    order: 6,
    label: '06 · 恢复与停止检查（无工具分支）',
    title: '无工具调用时依次检查 6 个内部继续点，均未触发才正常结束',
    file: 'src/query.ts:1349-1648',
    summary: '模型未调用工具或触发被扣留的 API 错误时进入 !needsFollowUp 分支，涵盖 7 个继续点（Continue Sites）中的 6 个；命中任一项即沿「↺ 内部重试」回到循环顶部。',
    keyPoints: [
      '413 上下文超限两阶段恢复：① collapse_drain_retry（提交暂存折叠释放 Token）；不足再走 ② reactive_compact_retry（全量摘要压缩后重试）',
      '输出触顶恢复：③ max_output_tokens_escalate（提升上限到 64K 重试）；不可用时走 ④ max_output_tokens_recovery（注入续写提示，最多 3 次）',
      '停止前检查：⑤ stop_hook_blocking（Stop Hook 阻断退出）；⑥ token_budget_continuation（Token 预算未用完续写）；6 项均未触发时 return completed',
    ],
    codeSnippet: 'transition: collapse_drain_retry | reactive_compact_retry | max_output_tokens_* | stop_hook_blocking | token_budget_continuation',
  },
  {
    id: 'tool-finalize',
    order: 7,
    label: '07 · 工具收尾与注入附件（有工具分支）',
    title: '等剩余工具执行完毕，注入预取记忆/技能并检查轮次上限',
    file: 'src/query.ts:1669-2055',
    summary: '模型调用了工具时进入 needsFollowUp 分支：完成全部剩余工具收割，注入各类动态附件并刷新工具列表，构成 7 个继续点中的第 7 个（next_turn）。',
    keyPoints: [
      '收尾全部工具：通过 getRemainingResults()（或降级 runTools()）等待排队的写文件与 Bash 工具结束；若中途中断则合成缺失 tool_result',
      '注入动态附件：消费已就绪的后台记忆预取、技能发现、工具发现与文件变更附件，并调用 refreshTools() 同步新连入的 MCP 工具',
      '检查 maxTurns 轮次上限：超限返回 max_turns；否则整体替换 State，以第 7 个继续点 ⑦ next_turn 沿「↺ 进入下一轮」回到循环顶部',
    ],
    codeSnippet: 'getRemainingResults() → injectAttachments & refreshTools() → state = { ..., transition: { reason: "next_turn" } }',
  },
  {
    id: 'budget-return',
    order: 8,
    label: '08 · 终态校验与结果提取',
    title: '流式消费期间实时校验预算与轮次，退出后完成终态提取',
    file: 'src/QueryEngine.ts:886-1215',
    summary: 'QueryEngine 在消费 query() 过程中实时校验费用、轮次与结构化输出上限；循环正常退出后完成落盘刷新、终态校验与结果提取。',
    keyPoints: [
      '消费期间实时限额（for await 内）：每收到一条消息即校验 getTotalCost() >= maxBudgetUsd、结构化输出重试上限（最多 5 次）以及 max_turns_reached 信号，任一触线立即 yield 错误并 return 终止生成器',
      '循环退出后终态提取（for await 外）：执行 flushSessionStorage() 落盘，调用 isResultSuccessful() 校验最后一条有效消息，汇总文本、总轮次、USD 费用与权限拒绝记录返回给调用方',
    ],
    codeSnippet: '/* in loop */ if (getTotalCost() >= maxBudgetUsd) return; /* after loop */ isResultSuccessful() → yield result',
  },
];

const MAX_STEP = STAGES.length;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

const OVERVIEW = {
  badge: '架构总览',
  file: 'QueryEngine.ts + query.ts',
  paradigmTags: ['双层 async function*', 'yield 事件管道', 'while (true) 显式状态机'],
  title: '双层异步生成器 + 显式 while 循环状态机',
  summary:
    'Claude Code 没有使用 Graph 编排框架或事件总线，而是用原生 TypeScript 两层 async function* 嵌套实现：外层 QueryEngine.submitMessage() 通过 for await 消费内层 query() yield 出的事件流；内层用单循环 while (true) 配合整体替换 State 驱动多轮推理。',
  pillars: [
    {
      name: '双层 async function* 与 yield 按需流转',
      desc: '外层 submitMessage() 负责会话生命周期（本地命令短路、流式消费期实时 USD 预算校验、终态提取），内层 query() 负责单次推理循环。外层 for await 未请求下一条前，内层自动暂停在 yield 处，无需额外消息队列与背压调度；外层一旦 return，内层生成器也会随之终止。',
    },
    {
      name: '显式 while (true) 状态机（6 + 1 继续点）',
      desc: '用不可变参数 params 与可变 state 严格分层；7 处继续点（无工具分支 6 处内部恢复与停止检查 + 有工具分支 next_turn）全部通过 state = { ... } 整体替换并 continue 回到顶部，控制流线性可追踪。',
    },
    {
      name: '流式工具并发调度与内存主驱持久化',
      desc: '流式生成期间由 StreamingToolExecutor 边解析 tool_use 块边并发执行只读工具（写文件与 Bash 独占排队），可恢复错误先在内部扣留不暴露；会话状态由内存 mutableMessages 主驱，同步追加 JSONL 文件持久化。',
    },
  ],
};

export function ClaudeCodeVerticalLoop() {
  // null = full architecture overview (never stale even if stage count changes)
  const [playStep, setPlayStep] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isFullOverview = playStep === null && !isPlaying;

  useEffect(() => {
    if (!isPlaying) return;
    const current = playStep ?? MAX_STEP;
    if (current >= MAX_STEP) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = Math.min(MAX_STEP, current + 1);
      setPlayStep(next);
      setSelectedId(STAGES[next - 1].id);
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [isPlaying, playStep]);

  const handlePlayToggle = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (playStep === null || playStep >= MAX_STEP) {
      setPlayStep(1);
      setSelectedId(STAGES[0].id);
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
  }, [isPlaying, playStep]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setPlayStep(null);
    setSelectedId(null);
  }, []);

  const handleSelectNode = useCallback(
    (order: number, id: string) => {
      if (playStep !== null && playStep < order) return;
      setIsPlaying(false);
      setSelectedId(id);
    },
    [playStep],
  );

  const handleStepDelta = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      if (playStep === null) {
        if (selectedId === null) {
          setSelectedId(delta > 0 ? STAGES[0].id : STAGES[STAGES.length - 1].id);
          return;
        }
        const curIdx = STAGES.findIndex((s) => s.id === selectedId);
        const nextIdx = Math.max(0, Math.min(STAGES.length - 1, (curIdx === -1 ? 0 : curIdx) + delta));
        setSelectedId(STAGES[nextIdx].id);
        return;
      }
      const next = Math.max(1, Math.min(MAX_STEP, playStep + delta));
      setPlayStep(next);
      setSelectedId(STAGES[next - 1].id);
    },
    [selectedId, playStep],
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

  const isVisible = (order: number) => playStep === null || playStep >= order;
  const isCurrent = (order: number, id: string) =>
    isPlaying ? playStep === order : selectedId !== null && selectedId === id;

  const activeStage = selectedId ? STAGES.find((s) => s.id === selectedId) ?? null : null;
  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';

  return (
    <div className="grid w-full grid-cols-1 gap-5 lg:h-[720px] lg:grid-cols-12">
      {/* LEFT: Exact Source-Aligned Vertical Architecture Canvas */}
      <div className="surface-outer relative flex min-h-0 flex-col p-5 md:p-6 lg:col-span-7 lg:h-full">
        {/* Top Bar */}
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="font-mono-num rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: brandSoft, color: brand }}
            >
              Claude Code
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {isPlaying
                ? `演进中 ${playStep ?? MAX_STEP}/${MAX_STEP}`
                : isFullOverview
                  ? '完整架构'
                  : `定格 ${playStep ?? MAX_STEP}/${MAX_STEP}`}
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
              <span>{isPlaying ? '暂停' : playStep === null || playStep >= MAX_STEP ? '播放' : '继续'}</span>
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

        {/* Clean Top-to-Bottom Source-Aligned SVG */}
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <ClaudeCodeDiagramSvg
            isVisible={isVisible}
            isCurrent={isCurrent}
            onSelectNode={handleSelectNode}
          />
        </div>

        <DiagramLegend
          accentColor={brand}
          dashedLabel="正常循环 / 并行"
          className="mt-3 self-end md:absolute md:bottom-5 md:right-6 md:mt-0"
        />
      </div>

      {/* RIGHT: Default Architecture Overview OR Selected Node Details */}
      <div className="flex min-w-0 min-h-0 flex-col lg:col-span-5 lg:h-full">
        {activeStage === null ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col p-6"
          >
            <div className="flex shrink-0 items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {OVERVIEW.badge}
              </span>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold tracking-tight">{OVERVIEW.title}</h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {OVERVIEW.paradigmTags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={OVERVIEW.summary} />
              </p>

              <div className="mt-5 space-y-2.5">
                {OVERVIEW.pillars.map((item, i) => (
                  <div
                    key={item.name}
                    className="rounded-xl p-3.5"
                    style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="font-mono-num" style={{ color: brand }}>
                        0{i + 1}
                      </span>
                      <span>{item.name}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={item.desc} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="mt-4 flex shrink-0 items-center justify-between pt-2 text-xs"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <span>点击左侧任意节点查看细节，或点击「播放」</span>
              <span className="font-mono-num text-[11px]">{OVERVIEW.file}</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeStage.id}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col p-6"
          >
            <div className="flex shrink-0 items-center gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {activeStage.label}
              </span>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold tracking-tight">{activeStage.title}</h2>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={activeStage.summary} />
              </p>

              <div className="mt-5 space-y-2.5">
                {activeStage.keyPoints.map((pt, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl p-3.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <span className="font-mono-num shrink-0 font-bold" style={{ color: brand }}>
                      0{i + 1}
                    </span>
                    <span>
                      <GlossaryText text={pt} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 min-w-0">
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span
                    className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    核心源码
                  </span>
                  <span
                    className="font-mono-num min-w-0 break-all text-[11px]"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {activeStage.file}
                  </span>
                </div>
                <code
                  className="font-mono-num block max-w-full overflow-x-auto whitespace-pre-wrap break-words px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--color-bg-subtle)',
                    borderRadius: 'var(--radius-strip)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {activeStage.codeSnippet}
                </code>
              </div>
            </div>

            <div className="mt-4 shrink-0 pt-2">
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
                    disabled={playStep === null ? activeStage.order <= 1 : playStep <= 1}
                    aria-label="上一步"
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepDelta(1)}
                    disabled={playStep === null ? activeStage.order >= MAX_STEP : playStep >= MAX_STEP}
                    aria-label="下一步"
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                    style={{
                      backgroundColor: 'var(--color-bg-subtle)',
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
