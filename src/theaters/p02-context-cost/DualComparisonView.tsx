import { useState } from 'react';
import { motion } from 'motion/react';
import { ClaudeCodeContextSvg } from './ClaudeCodeContextSvg';
import { DeepSeekContextSvg } from './DeepSeekContextSvg';
import { DiagramLegend } from '@/components/theater/DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface DiffAxis {
  id: string;
  label: string;
  ccHighlightIds: string[];
  dshHighlightIds: string[];
  ccTakeaway: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const DIFF_AXES: DiffAxis[] = [
  {
    id: 'prefix-cache',
    label: '系统前缀与 KV Cache 防线',
    ccHighlightIds: ['cache-chain', 'cache-detect'],
    dshHighlightIds: ['system-prefix', 'surface-spine'],
    ccTakeaway:
      '靠 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 将静态前缀与动态尾部切开，配合 1h TTL 与 4 个 Beta Header 会话锁存，并用 promptCacheBreakDetection 在每次请求前后做两阶段哈希归因，精准定位缓存断裂根因。',
    dshTakeaway:
      '将第 0 条 system/message 在首轮写入 Session Log 后永久锁死；会话中途插件增删不回改 Node 0，而在历史末尾追加带 replacement/retirement 声明的增量系统消息，动态环境强制走 ctx.systemPrompt.context()。',
    whenToChoose:
      '面向单一模型提供商且可深度掌控缓存断点与 API 扩展头时，采用静态/动态边界切割加哈希归因；面向多插件运行时热插拔与多模型适配时，采用 Node 0 锁死加末尾增量补丁。',
  },
  {
    id: 'ingress-spill',
    label: '大体积工具输出治理',
    ccHighlightIds: ['budget', 'microcompact'],
    dshHighlightIds: ['spill-policy', 'tool-pruner'],
    ccTakeaway:
      '第 1 级 applyToolResultBudget 在超过 50,000 字符时落盘留 2KB 预览，并靠 ContentReplacementState 保证跨轮占位字节一致；陈旧结果在第 3 级 Microcompact 按冷热缓存分叉（冷改本地、热发 cache_edits）。',
    dshTakeaway:
      '入口与事后分两段：tools/post-execute 上由 spill-policy 在入库前就二分留头 50% + 尾 50% 并落盘（零 KV Cache 损伤）；进入压力期再由 tool-result-pruner 零费用将 >8,192 码点旧结果剪为 4,096 头 + 1,024 尾。',
    whenToChoose:
      '单条大输出必须在入库前先落盘截断，防止污染前缀缓存；区别在于历史旧输出是依赖服务端 cache_edits 定向删除，还是基于本地不可变日志做 Surface replace。',
  },
  {
    id: 'compaction-layers',
    label: '分层压缩与零费用减压',
    ccHighlightIds: ['snip', 'microcompact', 'collapse', 'reactive'],
    dshHighlightIds: ['pressure-gate', 'tool-pruner', 'image-offload'],
    ccTakeaway:
      '在 query() 内置 5 级递进流水线（预算裁剪 → Snip → Microcompact → Context Collapse → Autocompact），并在 Context Collapse 启用时于 ~93% 抑制 Autocompact；撞上 413 还有 Reactive Compact 反应式兜底。',
    dshTakeaway:
      '通过 Waterfall 中间件按压力线 floor(min(W × 0.8, W - O - 65536)) 或报错触发：先走零模型费的 tool-result-pruner，多模态超限由独立 image-offload 卸载最老图片且不扣重试预算，不达标才调用摘要。',
    whenToChoose:
      '两者一致坚持“能用零模型费确定性裁剪解决的，绝不轻易调用大模型摘要”，差异在于是集中编排在主循环内还是拆分为独立可插拔中间件。',
  },
  {
    id: 'summary-cache',
    label: '摘要压缩与缓存复用',
    ccHighlightIds: ['autocompact', 'post-compact'],
    dshHighlightIds: ['compaction-basic', 'surface-spine'],
    ccTakeaway:
      'Autocompact 预留 13K 缓冲，优先走 Session Memory Compact 复用后台 summary.md 免调模型，否则 Fork 子 Agent 生成 9 段摘要（3 次失败熔断）；压缩后立刻回注前 5 个文件与已激活技能并结转 Task Budget。',
    dshTakeaway:
      'compaction-basic 保留最近 16% 原文并校验 toolPairing 边界，先落盘 compaction/start 持久锁，再原样回放会话前缀让摘要调用直接命中热 KV Cache；切小模型时读取 compactionAnsweredRoute 由旧大模型代写。',
    whenToChoose:
      '长会话有持续后台记忆文件时，复用 summary.md 可直接免除摘要模型开销；不支持专用后台摘要或多模型频繁热切换时，原样回放前缀复用 KV Cache 与旧模型代写是更通用的工程解。',
  },
  {
    id: 'metering-context',
    label: '水位计量与上下文注入',
    ccHighlightIds: ['budget', 'cache-chain'],
    dshHighlightIds: ['system-prefix', 'pressure-gate'],
    ccTakeaway:
      'tokenCountWithEstimation() 锚定服务端 usage 并仅估算尾部增量（普通 ÷4 / JSON ÷2）；动态上下文走 getSystemContext（并行 git 快照）+ getUserContext（CLAUDE.md 置于 messages[0]）与 <system-reminder> 附件，默认输出槽位限 8K、截断才升 64K。',
    dshTakeaway:
      '独立服务 ctx.tokenMeter 回放持久日志投影，零模型费输出确定性 totalTokens / surfaceTokens 供压缩与 UI 共用（envelope 一致时复用 usage）；工作区指令与时间/引用抽成 packages/context/ 插件组以持久 user 消息写入日志，不污染 Node 0。',
    whenToChoose:
      '两者都不为估算水位而发起额外 API 请求：单机 CLI 用内存消息锚点估算最轻量；多插件共享占用面板、遥测与压缩规划时，统一做成日志投影服务 ctx.tokenMeter 可确保全系统口径唯一。',
  },
  {
    id: 'cost-guards',
    label: '成本控制与防空转机制',
    ccHighlightIds: ['autocompact', 'post-compact'],
    dshHighlightIds: ['timeout-policy', 'repeat-guard'],
    ccTakeaway:
      '以硬预算闭环为主：QueryEngine 外层实时核查 maxBudgetUsd 与 maxTurns，内层跨压缩结转 Task Budget，Autocompact 连续失败 3 次自动熔断，防止异常状态下持续烧费。',
    dshTakeaway:
      '把运行时防空转下沉到工具链中间件：timeout-policy 对声明 timeoutMs 的工具执行协作式超时返回 TOOL_TIMEOUT；repeat-tool-reminder 检测连续 3/5/8 次重复调用注入软提醒并豁免进度记录工具。',
    whenToChoose:
      '生产系统应同时具备“外层金额/Token 总预算硬顶”与“工具期超时 + 重复调用软纠偏”，前者防账单失控，后者防单轮无效空转。',
  },
];

const ALWAYS_VISIBLE = () => true;

const DEFAULT_OVERVIEW = {
  ccSummary:
    '集中式「请求前总闸」：在每轮调用模型前把 5 级渐进压缩流水线一口气收口于 query() 顶部，换取各层之间最紧密的直接协同（如 snipTokensFreed 修正阈值、Context Collapse 抑制 Autocompact、热缓存联动 cache_edits），出口叠加 4 层 Prompt Cache 防线。',
  dshSummary:
    '分布式「全生命周期防线」：通过 Cordis 将上下文治理拆散到请求装配、工具执行、入库前、事前步进与错误恢复 5 道独立插件钩子上，跨插件不直接耦合，统一依托不可变 Session Log / Surface（replaceGeneration、持久锁与投影）协同演进。',
  summary:
    '点击上方任意对比维度，或直接点击左右图中的节点，即可同步高亮两套架构在对应环节的实现差异。',
};

export function DualComparisonView() {
  const [activeAxisId, setActiveAxisId] = useState<string | null>(null);
  const axis = activeAxisId ? DIFF_AXES.find((a) => a.id === activeAxisId) ?? null : null;

  const handleToggleAxis = (id: string) => {
    setActiveAxisId((prev) => (prev === id ? null : id));
  };

  const handleSelectByNode = (side: 'cc' | 'dsh', id: string) => {
    const matched = DIFF_AXES.find((item) =>
      side === 'cc' ? item.ccHighlightIds.includes(id) : item.dshHighlightIds.includes(id),
    );
    if (matched) setActiveAxisId(matched.id);
  };

  return (
    <div className="w-full space-y-5">
      {/* Dimension Pill Switcher (Borderless Pure Solid, none selected by default) */}
      <div className="flex flex-wrap items-center gap-2">
        {DIFF_AXES.map((item) => {
          const selected = item.id === activeAxisId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleToggleAxis(item.id)}
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: selected ? 'var(--color-tab-active-bg)' : 'var(--color-bg-surface)',
                color: selected ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Architecture Diagrams with Fixed Desktop Height */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Claude Code Diagram Card */}
        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-claude-soft)',
                color: 'var(--color-brand-claude)',
              }}
            >
              Claude Code
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              5 级渐进压缩 + 4 层 Prompt Cache
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <ClaudeCodeContextSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.ccHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('cc', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-claude)"
              dashedLabel="缓存编辑 / 归因"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>

        {/* DeepSeek Harness Diagram Card */}
        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-deepseek-soft)',
                color: 'var(--color-brand-deepseek)',
              }}
            >
              DeepSeek Harness
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              5 道插件防线 + 不可变 Surface
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <DeepSeekContextSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.dshHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('dsh', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-deepseek)"
              dashedLabel="日志追加 / Surface"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>
      </div>

      {/* Bottom Comparison Strip: Default Overview or Selected Dimension */}
      <motion.div
        key={axis ? axis.id : 'overview'}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="surface-card p-5 md:p-6"
      >
        {axis ? (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.ccTakeaway} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.dshTakeaway} />
                </p>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl px-4 py-3 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                工程选型建议：
              </span>
              <GlossaryText text={axis.whenToChoose} />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · 整体思路
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={DEFAULT_OVERVIEW.ccSummary} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · 整体思路
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={DEFAULT_OVERVIEW.dshSummary} />
                </p>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl px-4 py-3 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {DEFAULT_OVERVIEW.summary}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
