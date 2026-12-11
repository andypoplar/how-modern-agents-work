import { useState } from 'react';
import { motion } from 'motion/react';
import { ClaudeCodeDiagramSvg } from './ClaudeCodeDiagramSvg';
import { DeepSeekDiagramSvg } from './DeepSeekDiagramSvg';
import { DiagramLegend } from './DiagramLegend';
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
    id: 'control',
    label: '控制流范式',
    ccHighlightIds: ['preprocess', 'recovery-stop', 'tool-finalize'],
    dshHighlightIds: ['registry', 'agent-loop', 'inbox-phase', 'turn-end'],
    ccTakeaway:
      '双层 async function* 生成器 + while (true) 显式状态机：外层 QueryEngine 通过 for await 按需消费内层 query() yield 出的事件流，消费期间实时校验 USD 预算与 maxTurns；7 处继续点（6 + 1）通过整体替换 State + continue 线性表达。',
    dshTakeaway:
      'Cordis 微内核三层（AgentRegistry / AgentLoop / ReactLoopAgent）+ 三态机（idle / maintenance / running）与事件溯源双队列 Inbox，通过 wakeRequested 锁存消除维护期和取消收尾期的并发竞态。',
    whenToChoose:
      '单一形态 CLI 追求线性可读与低抽象开销选双层异步生成器；多端平台面对并发输入、维护任务与多路插件订阅选三态机 + 事件溯源队列。',
  },
  {
    id: 'tools',
    label: '工具执行时机',
    ccHighlightIds: ['stream', 'streaming-tools', 'tool-finalize'],
    dshHighlightIds: ['stream-commit', 'tools-recovery'],
    ccTakeaway:
      'StreamingToolExecutor 与模型流式生成时间重叠：每解析完单个只读 tool_use 块即并发派发执行，写文件与 Bash 独占排队，流式结束后再汇入工具收尾阶段收割剩余结果。',
    dshTakeaway:
      '严格先落盘再执行：先调用 live.settle() 将完整 assistant/message 写入 Session Log 获取永久 seq，再交给 ctx.tools.execute() 配合固定工具快照按屏障并发执行，换取 100% 确定日志边界与无密钥快照回放能力。',
    whenToChoose:
      '优先缩短端到端响应延迟选流式重叠执行；需要严格审计重放与无 API Key 快照确定性测试选先落盘再执行。',
  },
  {
    id: 'state',
    label: '落盘与压缩数据源',
    ccHighlightIds: ['compact'],
    dshHighlightIds: ['surface-request'],
    ccTakeaway:
      '内存 mutableMessages 主驱 + JSONL transcript 持久化；每轮调模型前依次经过 5 级压缩流水线（Tool Result 预算裁剪 → Snip → Microcompact → Context Collapse → Autocompact），并辅以 blocking_limit 与预测性压缩。',
    dshTakeaway:
      'Append-only .jsonl.zstd 唯一数据源，旧记录永不删改；每次请求由 session.deriveMessages() 按 Surface 投影视图现场派生并用 WeakSet 增量冻结，实现模型读取压缩视图、前端展示完整保留原始历史。',
    whenToChoose:
      '单机终端会话选内存主驱配合请求前梯度压缩；需要多端一致、历史原文零丢失与跨会话投影缓存选事件溯源 + Surface 投影视图。',
  },
  {
    id: 'recovery',
    label: '异常与中断恢复',
    ccHighlightIds: ['stream', 'recovery-stop'],
    dshHighlightIds: ['stream-commit', 'tools-recovery'],
    ccTakeaway:
      '流式阶段对 413 与 max_output_tokens 执行错误扣留（Withholding），无工具分支内依次尝试 6 个内部继续点（collapse 排水 / reactiveCompact / 升级 64K / 续写 3 次 / Stop Hook / Token Budget）；降级重试发 tombstone 并 discard 旧执行器。',
    dshTakeaway:
      '流式中断由 interruptedBlocks() 丢弃未派发 tool-call、仅留非空文本标记 interrupted: true；工具期失败由 ToolCallRecovery 自动补写缺失 tool/result；请求报错落盘 assistant/attempt 后交 agent/request-error 中间件原地重试。',
    whenToChoose:
      '两者都严守「绝不向模型提交缺失 tool_result 的孤儿 tool_call」这一协议底线，只是把恢复策略分别放在内置循环分支与独立事件中间件中。',
  },
  {
    id: 'extend',
    label: '主循环可扩展性',
    ccHighlightIds: ['recovery-stop', 'tool-finalize'],
    dshHighlightIds: ['agent-loop', 'prestep', 'turn-stopping'],
    ccTakeaway:
      'query.ts（2,057 行）内置完整恢复与附件注入流程，通过编译期 feature() 条件加载实现外部构建的 tree-shaking 裁剪，适合单一产品团队集中演进。',
    dshTakeaway:
      'ReactLoopAgent（727 行）保持核心精简，事前拦截与压缩（agent/pre-step）、错误重试（agent/request-error）与结束前续跑（agent/turn-stopping，Data decides）全通过三域事件中间件扩展，主循环服务 AgentLoop 本身可整块替换。',
    whenToChoose:
      '单一产品深度打磨可将核心策略内聚在主循环；平台级底座需要面向多业务与第三方插件扩展时应采用微内核 + 中间件事件架构。',
  },
];

const ALWAYS_VISIBLE = () => true;

const DEFAULT_OVERVIEW = {
  ccSummary:
    '双层 async function* 生成器 + 显式 while (true) 状态机：外层 QueryEngine 管理会话与 JSONL 持久化，内层 query() 按需 yield 流式事件并在流式生成期间并发派发只读工具。',
  dshSummary:
    'Cordis 插件框架三层架构（AgentRegistry / AgentLoop / ReactLoopAgent）+ Append-only 事件日志：所有状态从 Session Log 投影派生，压缩、重试与结束前检查全通过三域事件中间件扩展。',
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
              双层 async function* + 状态机
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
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
            className="surface-inner mt-4 p-4 text-xs leading-relaxed lg:min-h-[104px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <GlossaryText text={axis ? axis.ccTakeaway : DEFAULT_OVERVIEW.ccSummary} />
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
              三层微内核 + Event Sourcing
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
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
            className="surface-inner mt-4 p-4 text-xs leading-relaxed lg:min-h-[104px]"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <GlossaryText text={axis ? axis.dshTakeaway : DEFAULT_OVERVIEW.dshSummary} />
          </motion.p>
        </div>
      </div>

      {/* Concise Decision Takeaway */}
      <motion.div
        key={`choose-${axis?.id ?? 'default'}`}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        className="surface-outer px-6 py-4 text-xs leading-relaxed md:text-sm"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        {axis ? (
          <>
            <strong style={{ color: 'var(--color-text-primary)' }}>选型判断：</strong>
            <GlossaryText text={axis.whenToChoose} />
          </>
        ) : (
          <span>{DEFAULT_OVERVIEW.summary}</span>
        )}
      </motion.div>
    </div>
  );
}
