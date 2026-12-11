import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown, Code2, RotateCcw } from 'lucide-react';
import { ClaudeCodeDiagramSvg } from './ClaudeCodeDiagramSvg';
import { DeepSeekDiagramSvg } from './DeepSeekDiagramSvg';
import { DiagramLegend } from './DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface DiffAxis {
  id: string;
  label: string;
  ccHighlightIds: string[];
  dshHighlightIds: string[];
  ccOneLiner: string;
  dshOneLiner: string;
  ccDetail: string;
  dshDetail: string;
  whenToChoose: string;
}

const DIFF_AXES: DiffAxis[] = [
  {
    id: 'control',
    label: '控制流范式',
    ccHighlightIds: ['preprocess', 'recovery-stop', 'tool-finalize'],
    dshHighlightIds: ['registry', 'agent-loop', 'inbox-phase', 'turn-end'],
    ccOneLiner: '双层异步生成器 + 单一 while (true) 循环，外层按需消费流式事件并控制预算。',
    dshOneLiner: '三层解耦 + 三态机与双队列收件箱，用锁存标记防止维护期与并发输入冲突。',
    ccDetail:
      '交互终端（REPL.tsx）直调 query()，无头 / SDK 经外层 QueryEngine 通过 for await 消费内层 query() yield 出的事件流并实时校验费用上限（maxBudgetUsd）与 maxTurns；7 处继续点（6 + 1）通过整体替换 State + continue 线性表达。',
    dshDetail:
      'Cordis 微内核拆为 AgentRegistry / AgentLoop / ReactLoopAgent（727 行）三层，以 idle / maintenance / running 三态机配事件溯源双队列 Inbox，并通过 wakeRequested 锁存消除维护期和取消收尾期的并发竞态。',
    whenToChoose:
      '单一形态 CLI 追求控制流直观可读、抽象开销低，选双层异步生成器；多端平台面对并发输入、维护任务与多插件订阅，选三态机 + 事件溯源队列。',
  },
  {
    id: 'tools',
    label: '工具执行时机',
    ccHighlightIds: ['stream', 'streaming-tools', 'tool-finalize'],
    dshHighlightIds: ['stream-commit', 'tools-recovery'],
    ccOneLiner: '模型边输出边派发只读工具，把读文件、搜索耗时藏进流式生成窗口。',
    dshOneLiner: '严格先把整条回复写入会话日志拿到递增序号，再批量执行工具，保证日志边界 100% 确定。',
    ccDetail:
      'StreamingToolExecutor 与模型流式生成时间重叠：每解析完单个只读 tool_use 块即并发执行，写文件与 Bash 独占排队，流式结束后再汇入工具收尾阶段收集剩余结果。',
    dshDetail:
      '先调用 live.settle() 将完整 assistant/message 写入 Session Log 获取递增序号 seq，再交给 ctx.tools.execute() 按固定工具快照分批并发执行，换取严格审计边界与无密钥快照回放能力。',
    whenToChoose:
      '优先压缩端到端体感延迟，选流式重叠执行；需要严格审计重放与无 API Key 确定性回放测试，选先写日志再执行。',
  },
  {
    id: 'state',
    label: '持久化与压缩数据源',
    ccHighlightIds: ['compact'],
    dshHighlightIds: ['surface-request'],
    ccOneLiner: '内存消息数组主驱、JSONL 同步保存，每次调模型前按上下文用量跑 5 级压缩。',
    dshOneLiner: '只追加压缩日志作为唯一数据源，旧记录永不改动，模型与前端按投影各取所需。',
    ccDetail:
      '会话期以内存 mutableMessages 为主驱并同步追加 JSONL transcript；每轮调模型前依次经过 5 级压缩流水线（Tool Result 预算裁剪 → Snip → Microcompact → Context Collapse → Autocompact），辅以 blocking_limit 与预测性压缩。',
    dshDetail:
      'Append-only .jsonl.zstd 为唯一真值源，压缩仅追加替换标记不删旧行；每次请求由 session.deriveMessages() 按 Surface 投影视图现场派生并用 WeakSet 增量冻结，模型读精简视图、前端看完整原文。',
    whenToChoose:
      '单机终端会话选内存主驱 + 请求前分级压缩；需要多端状态一致、历史原文零丢失与跨会话投影缓存，选事件溯源 + Surface 投影视图。',
  },
  {
    id: 'recovery',
    label: '异常与中断恢复',
    ccHighlightIds: ['stream', 'recovery-stop'],
    dshHighlightIds: ['stream-commit', 'tools-recovery'],
    ccOneLiner: '可恢复报错先在内部扣留，依次尝试压缩、升窗与续写，全失败才向用户报错。',
    dshOneLiner: '流式取消直接丢弃未派发调用，工具期失败自动补齐结果，请求报错交插件重试。',
    ccDetail:
      '流式阶段对 413 与 max_output_tokens 执行错误扣留（Withholding），无工具分支内依次尝试 6 个继续点（提交暂存折叠 / reactiveCompact / 升级 64K / 续写 3 次 / Stop Hook / Token Budget）；降级重试发 tombstone 并 discard 旧执行器。',
    dshDetail:
      '流式中断由 interruptedBlocks() 剔除未派发 tool-call、仅留非空文本标记 interrupted: true；工具期失败由 ToolCallRecovery 自动补写缺失 tool/result；请求报错写入 assistant/attempt 后交 agent/request-error 中间件重试。',
    whenToChoose:
      '两家都严守「绝不向模型提交缺失 tool_result 的孤儿 tool_call」这一协议底线，区别在于把自愈逻辑内置在主循环分支，还是拆给独立事件中间件。',
  },
  {
    id: 'extend',
    label: '主循环可扩展性',
    ccHighlightIds: ['recovery-stop', 'tool-finalize'],
    dshHighlightIds: ['agent-loop', 'prestep', 'turn-stopping'],
    ccOneLiner: '核心自愈与附件注入集中在主循环内维护，打包时按编译宏裁剪功能。',
    dshOneLiner: '主循环保持精简核心，拦截、重试与续跑全靠中间件挂接，主循环本身可整块替换。',
    ccDetail:
      'query.ts（2,057 行）内置完整恢复、预算与附件注入流程，通过编译期 feature() 条件加载实现外部构建的 tree-shaking 静态裁剪，适合单一产品团队集中演进。',
    dshDetail:
      'ReactLoopAgent（727 行）保持内核精简，事前拦截压缩（agent/pre-step）、错误重试（agent/request-error）与结束前续跑（agent/turn-stopping，以队列数据为准）全通过三域事件中间件扩展，AgentLoop 工厂可整块替换。',
    whenToChoose:
      '单一产品深度打磨可将核心策略内聚在主循环；平台底座需要服务多业务与第三方插件扩展，选精简核心 + 事件中间件架构。',
  },
];

const ALWAYS_VISIBLE = () => true;

const OVERVIEW_DIFF_ROWS = [
  {
    axisId: 'control',
    scope: '外层壳子',
    title: '会话与并发控制',
    ccTitle: '双层异步生成器',
    ccDesc: '单会话聚焦，外层按需消费并实时控预算',
    dshTitle: '三层解耦 + 三态机双队列',
    dshDesc: '多端复用，扛住并发追问、维护压缩与取消冲突',
  },
  {
    axisId: 'tools',
    scope: '内层 01',
    title: '工具执行时机',
    ccTitle: '边生成边并发只读工具',
    ccDesc: '把读文件耗时藏进模型输出窗口，压低体感延迟',
    dshTitle: '先写回复日志再跑工具',
    dshDesc: '保证日志边界 100% 确定，支撑离线快照回放',
  },
  {
    axisId: 'state',
    scope: '内层 02',
    title: '历史与状态来源',
    ccTitle: '内存数组主驱 + 5 级压缩',
    ccDesc: '调模型前按价格由低到高压缩，同步保存 JSONL',
    dshTitle: '只追加日志 + Surface 双视图',
    dshDesc: '压缩不改旧记录，模型读摘要、前端保留完整原文',
  },
  {
    axisId: 'extend',
    scope: '内层 03',
    title: '压缩与重试归属',
    ccTitle: '内置在主循环内',
    ccDesc: '错误扣留与 6 道自愈检查内聚维护，编译期裁剪',
    dshTitle: '全部外挂给事件插件',
    dshDesc: '步前检查、报错重试与结束检查均由外部插件接管',
  },
] as const;

const DEFAULT_OVERVIEW = {
  ccSummary:
    '双层异步生成器 + 单一 while (true) 循环：内存主驱、流式期间提前并发只读工具，把自愈策略收在核心循环内。',
  dshSummary:
    '三层解耦 + 只追加事件日志：严格先把回复写入日志再执行工具，压缩、重试与结束前检查全部通过事件中间件扩展。',
  commonSkeleton:
    '准备上下文 → 调用模型 → 有工具就执行并带结果回顶部 → 没工具过一遍结束前检查 → 退出',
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
      <div className="flex flex-wrap items-center justify-between gap-2">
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

        {axis && (
          <button
            type="button"
            onClick={() => setActiveAxisId(null)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>取消筛选</span>
          </button>
        )}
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
              双层异步生成器 + 显式状态机
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[500px]">
            <ClaudeCodeDiagramSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.ccHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('cc', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-claude)"
              dashedLabel="正常循环 / 并行"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>

          <motion.p
            key={`cc-${axis?.id ?? 'default'}`}
            initial={{ opacity: 0.4, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-inner mt-4 px-4 py-3.5 text-[13px] font-medium leading-relaxed lg:min-h-[76px]"
            style={{ color: 'var(--color-text-primary)' }}
          >
            <GlossaryText text={axis ? axis.ccOneLiner : DEFAULT_OVERVIEW.ccSummary} />
          </motion.p>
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
              三层微内核 + 事件溯源日志
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[500px]">
            <DeepSeekDiagramSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.dshHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('dsh', id)}
              className="h-auto w-full max-w-[560px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-deepseek)"
              dashedLabel="正常循环"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>

          <motion.p
            key={`dsh-${axis?.id ?? 'default'}`}
            initial={{ opacity: 0.4, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-inner mt-4 px-4 py-3.5 text-[13px] font-medium leading-relaxed lg:min-h-[76px]"
            style={{ color: 'var(--color-text-primary)' }}
          >
            <GlossaryText text={axis ? axis.dshOneLiner : DEFAULT_OVERVIEW.dshSummary} />
          </motion.p>
        </div>
      </div>

      {/* Decision Takeaway + Collapsible Source Comparison */}
      <motion.div
        key={`choose-${axis?.id ?? 'default'}`}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        className="surface-outer space-y-3 p-5 md:px-6"
      >
        {axis ? (
          <>
            <div>
              <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                一句话选型判断
              </div>
              <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                <GlossaryText text={axis.whenToChoose} />
              </p>
            </div>

            <details
              className="group overflow-hidden"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                borderRadius: 'var(--radius-card-inner)',
              }}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold select-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                  <Code2 size={14} style={{ color: 'var(--color-text-primary)' }} />
                  <span>展开源码实现细节对比</span>
                </span>
                <ChevronDown
                  size={15}
                  className="shrink-0 transition-transform duration-200 group-open:rotate-180"
                  style={{ color: 'var(--color-text-muted)' }}
                />
              </summary>
              <div className="grid grid-cols-1 gap-3 px-3.5 pb-3.5 pt-1 lg:grid-cols-2">
                <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--color-bg-surface)' }}>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                    Claude Code 源码机制
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    <GlossaryText text={axis.ccDetail} />
                  </p>
                </div>
                <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--color-bg-surface)' }}>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                    DeepSeek Harness 源码机制
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    <GlossaryText text={axis.dshDetail} />
                  </p>
                </div>
              </div>
            </details>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  先看共同骨架，再看 4 处核心分叉（1 个外层壳子 + 内层 3 处取舍）
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <strong style={{ color: 'var(--color-text-primary)' }}>共同骨架 · 极简 ReAct 单循环：</strong>
                  <GlossaryText text={DEFAULT_OVERVIEW.commonSkeleton} />
                </p>
              </div>
              <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                点击任意一行高亮上方两张架构图
              </span>
            </div>

            <div className="space-y-2">
              {OVERVIEW_DIFF_ROWS.map((row) => (
                <button
                  key={row.axisId}
                  type="button"
                  onClick={() => setActiveAxisId(row.axisId)}
                  className="group grid w-full grid-cols-1 items-center gap-2.5 rounded-2xl p-3 text-left transition-colors md:grid-cols-12"
                  style={{ backgroundColor: 'var(--color-bg-nested)' }}
                >
                  <div className="md:col-span-3">
                    <span
                      className="font-mono-num inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: 'var(--color-bg-surface)',
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      {row.scope}
                    </span>
                    <div className="mt-1 text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {row.title}
                    </div>
                  </div>

                  <div
                    className="rounded-xl px-3 py-2.5 md:col-span-4"
                    style={{ backgroundColor: 'var(--color-brand-claude-soft)' }}
                  >
                    <div className="text-xs font-bold" style={{ color: 'var(--color-brand-claude)' }}>
                      {row.ccTitle}
                    </div>
                    <div className="mt-0.5 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                      {row.ccDesc}
                    </div>
                  </div>

                  <div
                    className="rounded-xl px-3 py-2.5 md:col-span-4"
                    style={{ backgroundColor: 'var(--color-brand-deepseek-soft)' }}
                  >
                    <div className="text-xs font-bold" style={{ color: 'var(--color-brand-deepseek)' }}>
                      {row.dshTitle}
                    </div>
                    <div className="mt-0.5 text-[11.5px] leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                      {row.dshDesc}
                    </div>
                  </div>

                  <div className="hidden items-center justify-end md:col-span-1 md:flex">
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5"
                      style={{
                        backgroundColor: 'var(--color-bg-surface)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
