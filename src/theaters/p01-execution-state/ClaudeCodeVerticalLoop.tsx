import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { ClaudeCodeDiagramSvg } from './ClaudeCodeDiagramSvg';
import { DiagramLegend } from './DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';

interface StagePoint {
  heading: string;
  summary: string;
  example?: string;
}

interface StageTier {
  level: string;
  name: string;
  cost: string;
  desc: string;
}

interface StageBatchStep {
  badge: string;
  tools: string;
  exclusive?: boolean;
}

interface StageBatchExample {
  title: string;
  batches: StageBatchStep[];
  note: string;
}

interface GrowthStage {
  id: string;
  order: number;
  label: string;
  title: string;
  lead: string;
  tiers?: StageTier[];
  batchExample?: StageBatchExample;
  points: StagePoint[];
  deepLink?: {
    label: string;
    to: string;
  };
  sourceDetails: SourceDetailItem[];
  file: string;
  codeSnippet: string;
}

const STAGES: GrowthStage[] = [
  {
    id: 'input',
    order: 1,
    label: '01 · 用户输入',
    title: '接收任务输入，准备进入主循环',
    lead: '用户输入问题、命令或文件附件，开启一轮完整的对话执行。',
    points: [
      {
        heading: '支持三类输入形态',
        summary: '普通提问、本地斜杠命令（如 /clear、/compact）以及图片和文件附件。',
      },
      {
        heading: '按入口分流，最终汇入同一循环',
        summary: '交互终端直接驱动主循环；无头脚本与 SDK 入口外包一层会话引擎管理预算和历史。',
      },
    ],
    sourceDetails: [
      {
        heading: '双入口与会话级状态',
        detail:
          '交互终端由 screens/REPL.tsx 直接消费 query()；无头 / -p / SDK 路径调用 QueryEngine.submitMessage(prompt)，每个会话维护独立 QueryEngine 实例，跨轮次保留 mutableMessages 与用量统计。',
      },
    ],
    file: 'src/screens/REPL.tsx · src/QueryEngine.ts',
    codeSnippet: 'for await (const msg of engine.submitMessage(prompt)) { ... }',
  },
  {
    id: 'preprocess',
    order: 2,
    label: '02 · 输入预处理',
    title: '先处理本地命令与附件，能本地解决就不调模型',
    lead: '进主循环前先解析命令、整理附件并保存用户消息，纯本地命令直接返回。',
    points: [
      {
        heading: '本地命令直接短路返回',
        summary: '像 /clear 只需改本地状态，直接返回结果，省去多余的模型请求。',
      },
      {
        heading: '补齐上次崩溃遗留的权限记录',
        summary: '仅会话首次检查一次：把上次异常退出前未保存的授权先补齐，再继续执行。',
      },
    ],
    sourceDetails: [
      {
        heading: 'processUserInput() 预处理与短路判断',
        detail:
          '当 processUserInput() 返回 shouldQuery === false（如 /clear、/help）时，直接 yield 本地命令输出并提前 return；同时在会话首次 submitMessage 时处理 orphanedPermission（用过即清空），普通消息持久化后再进入 for await (msg of query(...))。',
      },
    ],
    file: 'src/QueryEngine.ts:408-567',
    codeSnippet: 'const { shouldQuery } = await processUserInput(...); if (!shouldQuery) return',
  },
  {
    id: 'compact',
    order: 3,
    label: '03 · 压缩上下文',
    title: '发请求前先查上下文用量，按价格由低到高做 5 级压缩',
    lead: '优先用免费的本地裁剪腾出空间，仍不足时再调用模型生成摘要。',
    tiers: [
      {
        level: 'L1',
        name: '工具输出存磁盘',
        cost: '免费',
        desc: '超 50K 字符大输出存盘，上下文只留路径与 2KB 预览。',
      },
      {
        level: 'L2',
        name: '历史剪裁（Snip）',
        cost: '免费',
        desc: '按模型或用户手动标记，剔除不再需要的早期消息。',
      },
      {
        level: 'L3',
        name: '旧工具清理（Microcompact）',
        cost: '免费 / 保缓存',
        desc: '缓存冷时本地清旧输出；缓存热时服务端就地删，不破前缀缓存。',
      },
      {
        level: 'L4',
        name: '局部折叠（Context Collapse）',
        cost: '低成本',
        desc: '不改原始记录，按视图把旧段落折叠为短摘要。',
      },
      {
        level: 'L5',
        name: '自动全量压缩（Autocompact）',
        cost: '兜底调用模型',
        desc: '窗口快满时优先复用会话笔记，否则调模型做全量摘要。',
      },
    ],
    points: [],
    deepLink: {
      label: '去「02 · 上下文工程与成本控制」查看完整 5 级压缩与缓存防线',
      to: '/pillar/context-cost',
    },
    sourceDetails: [
      {
        heading: '5 级压缩流水线与熔断保护',
        detail:
          '依次检查 Tool Result 预算裁剪 → History Snip → Microcompact → Context Collapse → Autocompact（自动压缩连续失败 3 次熔断跳过后续自动触发）；随后校验 blocking_limit 硬上限与 Predictive Autocompact 预测阈值。',
      },
    ],
    file: 'src/query.ts:567-888',
    codeSnippet: 'applyToolResultBudget → snip → microcompact → collapse → autoCompact → blockingLimit',
  },
  {
    id: 'stream',
    order: 4,
    label: '04 · 调用模型',
    title: '边接收流式输出边并行处理，可恢复错误先内部扣留',
    lead: '模型生成回复通常耗时 5~30 秒，这期间同时完成缓存命中、记忆预取、工具派发和错误兜底。',
    points: [
      {
        heading: '固定前缀靠前保缓存，等待期间并行预取记忆',
        summary: '稳定不变的系统提示词排在最前面保证前缀缓存命中；同时在模型推理期间后台检索相关记忆，不增加额外等待时间。',
      },
      {
        heading: '可恢复错误先内部扣留，不提前发给客户端',
        summary: '遇到超窗（413）或输出被截断（max_output_tokens）时不立刻向上报错，而是扣留在循环内交给下一步自动重试。',
        example:
          '例：模型改大文件输出 16K Token 被截断，若立刻报错，桌面端 / SDK 会直接终止会话；先扣留并自动升到 64K 重试，成功了用户全程无感。',
      },
      {
        heading: '主模型降级切备用模型时，先作废前半截输出',
        summary: '流式传到一半若触发模型降级，先发 tombstone 标记作废残缺消息并丢弃旧工具队列，避免新旧两段回复混在一起。',
      },
    ],
    sourceDetails: [
      {
        heading: '错误扣留（Withholding）、tombstone 与资源自动清理',
        detail:
          '循环入口用 using 启动 startRelevantMemoryPrefetch() 确保任意路径退出自动释放资源；413 与 max_output_tokens 在流式期仅记入内部消息不 yield；fallback 降级先 yield tombstone 作废残缺消息并调用 executor.discard() 重建工具执行器。',
      },
    ],
    file: 'src/query.ts:454, 899-1339',
    codeSnippet: 'using prefetch = startRelevantMemoryPrefetch(...); for await (msg of callModel())',
  },
  {
    id: 'streaming-tools',
    order: 5,
    label: '05 · 流式工具执行',
    title: '边解析边调度：连续只读并发，遇到写操作独占排队',
    lead: '不等模型完整输出结束，解析完一个并发安全工具就立刻执行；遇到写文件或写命令时自动设屏障独占执行。',
    batchExample: {
      title: '调度示例：模型依次发出 5 个调用 [ 读A → 读B → 写C → 读D → 读E ]',
      batches: [
        { badge: '第 1 批 · 并发', tools: '读A + 读B' },
        { badge: '第 2 批 · 独占', tools: '写C', exclusive: true },
        { badge: '第 3 批 · 并发', tools: '读D + 读E' },
      ],
      note: '等 读A、读B 全部跑完才独占执行 写C；写C 结束后再并发 读D、读E；不管谁先跑完，结果严格按 A → B → C → D → E 原顺序回传。',
    },
    points: [
      {
        heading: '把工具耗时藏进模型 5~30 秒的流式窗口里',
        summary: '读文件、搜索通常只要 ~1 秒；每闭合一个 tool_use 块就立刻派发，等模型完成流式输出时，大部分工具结果已经就绪。',
      },
      {
        heading: '按具体参数判安全，同批 Bash 出错级联取消',
        summary: '不是按工具名一刀切，而是看参数内容：如 Bash("ls") 可并发，Bash("rm") 必须独占。某条 Bash 失败会取消同批兄弟命令，读文件失败则互不影响。',
        example:
          '例：同一批命令里 mkdir 失败，依赖它的后续兄弟命令会被立刻取消；但同时读 3 个文件时，1 个文件不存在不会打断另外 2 个读取。',
      },
    ],
    sourceDetails: [
      {
        heading: 'StreamingToolExecutor 与 partitionToolCalls 调度机制',
        detail:
          '嵌入 04 流式调用期间运行：canExecuteTool() 只认 isConcurrencySafe(input)（默认 false），当前有工具在跑时仅当自身与在跑工具全为并发安全才允许启动，否则排队等清空后独占；Bash 失败经 siblingAbortController 取消同批调用；readFileCache 命中未改文件时返回 file_unchanged。关闭流式执行时回退至 toolOrchestration.ts 的 partitionToolCalls() 分批（并发上限默认 10）。',
      },
    ],
    file: 'src/services/tools/StreamingToolExecutor.ts · toolOrchestration.ts',
    codeSnippet: 'canExecuteTool(safe) => running.length === 0 || (safe && running.every(t => t.isConcurrencySafe))',
  },
  {
    id: 'recovery-stop',
    order: 6,
    label: '06 · 恢复与停止检查',
    title: '模型没再调工具时不急着退出，先按序过完 3 类自愈检查',
    lead: '进入无工具分支后，先依次排查有没有前面扣留的可恢复错误或阻断钩子；能自动修复就跳回第 3 步重试，全通过才正常结束。',
    tiers: [
      {
        level: '检查 1',
        name: '上下文超限（413）两步自愈',
        cost: '优先局部 → 再全量',
        desc: '先提交后台暂存的局部折叠立刻腾空间重试；若仍不够，触发一次应急全量压缩后再重试。',
      },
      {
        level: '检查 2',
        name: '输出截断自动升上限或续写',
        cost: '升 64K → 续写 3 次',
        desc: '默认 8K 输出触顶时直接升到 64K 重试；若还不够，注入「从断点继续」提示词最多自动续写 3 次。',
      },
      {
        level: '检查 3',
        name: '停止前钩子与任务预算把关',
        cost: '外部规则校验',
        desc: '运行用户配置的 Stop Hook（如「必须单测全过才能退出」）并核对任务预算，全放行才真正结束。',
      },
    ],
    points: [
      {
        heading: '全部失败才把错误暴露给用户',
        summary: '只有上述自愈手段全试完仍无法恢复时，才把第 4 步扣留的错误返回给上层，最大限度保证长任务不断线。',
      },
    ],
    sourceDetails: [
      {
        heading: '无工具分支 6 个内置继续点（Continue Sites）',
        detail:
          '在 !needsFollowUp 分支依次检查：① collapse_drain_retry（提交暂存折叠释放空间）→ ② reactive_compact_retry（应急全量压缩）→ ③ max_output_tokens_escalate（升至 64K）→ ④ max_output_tokens_recovery（续写最多 3 次）→ ⑤ stop_hook_blocking → ⑥ token_budget_continuation；任一命中即整体替换 State 并 continue 回到第 3 步，全部未命中则 return completed。',
      },
    ],
    file: 'src/query.ts:1349-1648',
    codeSnippet: 'transition: collapse_drain_retry | reactive_compact_retry | max_output_tokens_* | stop_hook_blocking',
  },
  {
    id: 'tool-finalize',
    order: 7,
    label: '07 · 工具收尾与注入附件',
    title: '收齐剩余耗时工具、补齐中断占位，带上新上下文进下一轮',
    lead: '05 步只执行了流式窗口内就绪的工具；模型输出结束后，本步负责等待尾部写操作完成，并组装下一轮所需的全部上下文。',
    points: [
      {
        heading: '等尾部工具收尾，中途取消必须补齐占位结果',
        summary: '异步等待排队的写文件和慢命令全部完成，按原顺序收集结果。若用户中途按 Ctrl+C 打断，必须为未跑完的调用合成占位结果。',
        example:
          '例：模型发出了 Edit 工具调用但用户立刻取消，系统会补写一条「已中止」的 tool_result；否则下一轮请求会因缺少配对结果直接被模型 API 拒收。',
      },
      {
        heading: '汇总注入本轮产生的新上下文与工具变更',
        summary: '把第 4 步后台预取好的记忆、本轮新发现的技能、磁盘上被外部改过的文件变更一并注入，并同步新连入的 MCP 工具列表。',
      },
      {
        heading: '核对轮次上限（maxTurns），决定继续还是跳出',
        summary: '把轮次计数加 1 并整体替换循环状态：未达 maxTurns 就跳回第 3 步开启下一轮 ReAct 推理；达到上限则跳出循环交给第 8 步收尾。',
      },
    ],
    sourceDetails: [
      {
        heading: '第 7 个继续点（next_turn）与状态整体替换',
        detail:
          '在 needsFollowUp 分支调用 getRemainingResults()（或降级 runTools()）收割剩余工具，消费记忆预取/技能/文件变更附件并执行 refreshTools()；校验 maxTurns 后整体替换 State（state = { ..., turnCount: state.turnCount + 1, transition: { reason: "next_turn" } }）回到循环顶部。',
      },
    ],
    file: 'src/query.ts:1669-2055',
    codeSnippet: 'getRemainingResults() → injectAttachments & refreshTools() → state = { ..., reason: "next_turn" }',
  },
  {
    id: 'budget-return',
    order: 8,
    label: '08 · 终态校验与结果提取',
    title: '外层消费时实时盯费用红线，循环结束刷盘并打包交付',
    lead: '为什么要在 query() 外面再包一层 QueryEngine？就是为了在消费事件流的同时实时控预算，并在退出后统一刷盘和汇总报告。',
    points: [
      {
        heading: '边消费边累计调用费用，超出上限立即终止内层循环',
        summary: '内层每产出一条消息，外层就累加输入、输出与缓存费用；一旦触及费用上限（maxBudgetUsd）或结构化输出连续重试 5 次失败，外层直接 return，自动中止内层循环。',
        example:
          '例：设置费用上限（maxBudgetUsd）为 2.00，第 12 轮累计达到 2.03 时，外层立即终止循环并返回当前结果，防止无人值守任务费用失控。',
      },
      {
        heading: '退出后刷盘落库，核验最终回复有效再打包返回',
        summary: '循环结束后刷新本地 JSONL 会话存储，确认最后一条回复有效，统一打包最终文本、总轮次、费用明细、停止原因和被拒绝过的权限记录返回给上层。',
      },
    ],
    sourceDetails: [
      {
        heading: 'QueryEngine 外层实时校验与终态提取',
        detail:
          'for await 消费期间按 message_delta / message_stop 累加 totalUsage，实时校验 getTotalCost() >= maxBudgetUsd、结构化输出重试上限（最多 5 次）与 max_turns_reached 信号，触线即 yield 错误并 return 终止内层生成器；循环退出后调用 flushSessionStorage() 与 isResultSuccessful() 组装最终结果。',
      },
    ],
    file: 'src/QueryEngine.ts:886-1215',
    codeSnippet: 'if (getTotalCost() >= maxBudgetUsd) return; /* after loop */ flushSessionStorage() → yield result',
  },
];

const MAX_STEP = STAGES.length;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

const OVERVIEW = {
  title: '双层异步生成器 + 显式 while 循环状态机',
  lead: '不依赖外部图编排框架，用原生 TypeScript 两层异步生成器嵌套跑完整个 ReAct 执行循环。',
  pillars: [
    {
      name: '外层管会话与预算，内层只负责推理循环',
      desc: '交互终端直连内层 query()，无头 / SDK 入口外包 QueryEngine 负责持久化与费用上限；外层按需拉取事件，触及预算上限直接 return 即可立即终止内层循环。',
    },
    {
      name: '流式期间提前并发只读工具，压低等待感',
      desc: '不等模型把整段话说完，解析出一个只读工具块就马上并发启动；写文件与 Bash 串行独占，可恢复报错先内部扣留重试。',
    },
    {
      name: '内存数组主驱 + 本地 JSONL 追加记录',
      desc: '会话期间直接操作内存消息数组，每轮调模型前按价格由低到高做 5 级压缩，同时同步追加保存为本地 JSONL 文件方便恢复会话。',
    },
  ],
  sourceDetails: [
    {
      heading: '双层 async function* 与 6+1 继续点',
      detail:
        '外层 QueryEngine.submitMessage() 通过 for await 消费内层 query() yield 出的流式事件；内层用 while (true) + 整体替换 State 表达 7 处继续点（无工具分支 6 处内部恢复/停止检查 + 有工具分支 next_turn）。',
    },
  ],
  file: 'src/QueryEngine.ts · src/query.ts · src/services/tools/StreamingToolExecutor.ts',
  codeSnippet: 'for await (const event of query(params)) { /* yield StreamEvent, return Terminal */ }',
};

export function ClaudeCodeVerticalLoop() {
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
    <div className="grid w-full grid-cols-1 gap-5 lg:h-[700px] lg:grid-cols-12">
      {/* LEFT: Source-Aligned Interactive Vertical Architecture Canvas */}
      <div className="surface-outer relative flex min-h-0 flex-col p-5 md:p-6 lg:col-span-7 lg:h-full">
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
          <span className="font-mono-num text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            {isPlaying
              ? `播放中 ${playStep ?? MAX_STEP} / ${MAX_STEP}`
              : isFullOverview
                ? ''
                : `步骤 ${playStep ?? MAX_STEP} / ${MAX_STEP}`}
          </span>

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
              aria-label="重置到总览"
              title="重置到总览"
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

      {/* RIGHT: Layered Overview OR Selected Node Details */}
      <div className="flex min-w-0 min-h-0 flex-col lg:col-span-5 lg:h-full">
        {activeStage === null ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col px-2 py-1 lg:px-3"
          >
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold leading-snug tracking-tight">{OVERVIEW.title}</h2>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={OVERVIEW.lead} />
              </p>

              <div className="mt-4 space-y-2.5">
                {OVERVIEW.pillars.map((item, i) => (
                  <div
                    key={item.name}
                    className="rounded-2xl px-4 py-3"
                    style={{ backgroundColor: 'var(--color-bg-surface)' }}
                  >
                    <div className="flex items-baseline gap-2 text-[13px] font-bold">
                      <span className="font-mono-num shrink-0 text-[11px]" style={{ color: brand }}>
                        0{i + 1}
                      </span>
                      <span>{item.name}</span>
                    </div>
                    <p className="mt-1 pl-6 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      <GlossaryText text={item.desc} />
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 pt-1">
                <SourceDetailsFold
                  title="展开源码实现与出处"
                  accentColor={brand}
                  items={OVERVIEW.sourceDetails}
                  file={OVERVIEW.file}
                  codeSnippet={OVERVIEW.codeSnippet}
                />
              </div>
            </div>

            <div className="mt-4 flex shrink-0 items-center justify-between pt-2">
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                点击左侧任意步骤节点查看细节
              </span>
              <button
                type="button"
                onClick={() => handleSelectNode(1, STAGES[0].id)}
                className="inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <span>从第 1 步开始</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeStage.id}
            initial={{ opacity: 0.4, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_SOFT }}
            className="flex min-w-0 min-h-0 flex-1 flex-col px-2 py-1 lg:px-3"
          >
            <div className="flex shrink-0 items-center justify-between gap-2">
              <span
                className="font-mono-num rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: brandSoft, color: brand }}
              >
                {activeStage.label}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                返回总览
              </button>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
              <h2 className="text-lg font-bold leading-snug tracking-tight">{activeStage.title}</h2>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={activeStage.lead} />
              </p>

              {activeStage.tiers && activeStage.tiers.length > 0 && (
                <div
                  className="mt-3.5 space-y-1.5 rounded-2xl p-2.5"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  {activeStage.tiers.map((tier) => (
                    <div
                      key={tier.level}
                      className="rounded-xl px-3 py-2"
                      style={{ backgroundColor: 'var(--color-bg-nested)' }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[12px] font-bold">
                          <span
                            className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                            style={{ backgroundColor: brandSoft, color: brand }}
                          >
                            {tier.level}
                          </span>
                          <span>{tier.name}</span>
                        </div>
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--color-bg-surface)',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          {tier.cost}
                        </span>
                      </div>
                      <p className="mt-1 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                        <GlossaryText text={tier.desc} />
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeStage.batchExample && (
                <div
                  className="mt-3.5 rounded-2xl p-3"
                  style={{ backgroundColor: 'var(--color-bg-surface)' }}
                >
                  <div className="text-[11.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {activeStage.batchExample.title}
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {activeStage.batchExample.batches.map((b) => (
                      <div
                        key={b.badge}
                        className="rounded-xl px-2.5 py-2 text-center"
                        style={{
                          backgroundColor: b.exclusive ? brandSoft : 'var(--color-bg-nested)',
                        }}
                      >
                        <div
                          className="text-[10px] font-semibold"
                          style={{ color: b.exclusive ? brand : 'var(--color-text-muted)' }}
                        >
                          {b.badge}
                        </div>
                        <div
                          className="font-mono-num mt-1 text-[12px] font-bold"
                          style={{ color: b.exclusive ? brand : 'var(--color-text-primary)' }}
                        >
                          {b.tools}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {activeStage.batchExample.note}
                  </p>
                </div>
              )}

              {activeStage.points.length > 0 && (
                <div className={activeStage.tiers || activeStage.batchExample ? 'mt-2.5 space-y-2' : 'mt-4 space-y-2.5'}>
                  {activeStage.points.map((pt, i) => {
                    const showIndex = activeStage.points.length > 1;
                    return (
                      <div
                        key={pt.heading}
                        className={activeStage.tiers || activeStage.batchExample ? 'rounded-2xl px-3.5 py-2.5' : 'rounded-2xl px-4 py-3'}
                        style={{ backgroundColor: 'var(--color-bg-surface)' }}
                      >
                        <div className="flex items-baseline gap-2 text-[12.5px] font-bold">
                          {showIndex && (
                            <span className="font-mono-num shrink-0 text-[11px]" style={{ color: brand }}>
                              0{i + 1}
                            </span>
                          )}
                          <span>{pt.heading}</span>
                        </div>
                        <p
                          className={`mt-1 text-[11.5px] leading-relaxed ${showIndex ? 'pl-6' : ''}`}
                          style={{ color: 'var(--color-text-secondary)' }}
                        >
                          <GlossaryText text={pt.summary} />
                        </p>
                        {pt.example && (
                          <div
                            className={`mt-2 rounded-xl px-3 py-2 text-[11.5px] leading-relaxed ${showIndex ? 'ml-6' : ''}`}
                            style={{
                              backgroundColor: 'var(--color-bg-nested)',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            <GlossaryText text={pt.example} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeStage.deepLink && (
                <Link
                  to={activeStage.deepLink.to}
                  className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: brandSoft,
                    color: brand,
                  }}
                >
                  <span>{activeStage.deepLink.label}</span>
                  <ArrowUpRight size={14} className="shrink-0" />
                </Link>
              )}

              <div className="mt-3 pt-1">
                <SourceDetailsFold
                  title="展开源码实现与出处"
                  accentColor={brand}
                  items={activeStage.sourceDetails}
                  file={activeStage.file}
                  codeSnippet={activeStage.codeSnippet}
                />
              </div>
            </div>

            <div className="mt-4 flex shrink-0 items-center justify-between pt-2">
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                按 ← → 或点左侧节点切换
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono-num px-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {activeStage.order} / {MAX_STEP}
                </span>
                <button
                  type="button"
                  onClick={() => handleStepDelta(-1)}
                  disabled={playStep === null ? activeStage.order <= 1 : playStep <= 1}
                  aria-label="上一步"
                  className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:opacity-35"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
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
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
