import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';
import {
  AgentHandoffSvg,
  DECADE_NODES,
  DecadeTimelineSvg,
  MoeAndMlaSvg,
  ReasoningRlvrSvg,
  type AgentEraId,
  type KvModeId,
  type L04AspectId,
  type MoeTokenType,
  type ThinkingBudgetId,
  type TimelineFilterId,
} from './L04ReasoningSvgs';

interface AspectSpec {
  id: L04AspectId;
  code: string;
  shortLabel: string;
  title: string;
  lead: string;
  insights: { tag: string; heading: string; body: string }[];
  details: SourceDetailItem[];
  formula: string;
}

const ASPECTS: AspectSpec[] = [
  {
    id: 'moe-mla',
    code: '01',
    shortLabel: 'Sparse MoE 与 MLA',
    title: '稠密模型撞上成本墙：用条件计算与 KV 低秩压缩把算力打下来',
    lead: '2024 年起，头部模型不再把所有参数对每个 Token 全量激活，而是靠 Sparse MoE + GQA/MLA 把容量与推理成本彻底解耦。',
    insights: [
      {
        tag: 'Sparse MoE（条件计算）',
        heading: '将超大前馈网络拆为细粒度专家，每词仅激活少量专家',
        body: '以 DeepSeek-V3 为例：总参数 671B 承载海量知识，但每个 Token 经 Router 仅激活共享专家 + 少量路由专家（37B），推理成本直降一个量级。',
      },
      {
        tag: '无辅助损失负载均衡',
        heading: '防止热门专家过载、冷门专家永远学不到东西',
        body: '传统 MoE 靠加辅助惩罚损失维持均衡，会拖累主任务精度；新一代方案通过动态微调路由偏置实现负载均衡且不伤害语言建模质量。',
      },
      {
        tag: 'KV Cache 压缩演进',
        heading: 'MHA → GQA → MLA，显存压缩 10 倍以上',
        body: '长上下文并发推理卡在 KV Cache 显存。LLaMA 3 用 GQA 分组共享 K/V，DeepSeek-V2/V3 进一步用 MLA 压缩进低秩潜在空间，兼顾极致省显存与高表达力。',
      },
    ],
    details: [
      {
        heading: 'MLA 为什么比 GQA 压缩率更高还不掉点？',
        detail: 'GQA 粗暴减少 K/V 头数，会损失注意力表达维度；MLA 把 K 和 V 联合投影成极低维潜向量 c_KV 存入缓存，推理时靠矩阵吸收技巧直接参与计算，显存省了 90%+ 而表达能力媲美完整 MHA。',
      },
    ],
    formula: 'DeepSeek-V3: 671B Total / 37B Active MoE  +  MLA Low-Rank KV Compression  +  FP8 Training',
  },
  {
    id: 'reasoning-rlvr',
    code: '02',
    shortLabel: '推理缩放与 RLVR (o1/R1)',
    title: '第二条 Scaling 曲线：从“比谁预训练大”到“比谁想得深”',
    lead: '当高质量公开预训练语料趋近上限，OpenAI o1 与 DeepSeek-R1 开辟了 Test-Time Compute 范式——让模型在回答前花时间自主探索与验算。',
    insights: [
      {
        tag: 'System 1 → System 2',
        heading: '快直觉回答升级为可动态扩展的内部思维链',
        body: '简单问题少想快答，高难算法和数学题允许模型展开几千至数万 Token 内部推演，测试时算力越大，复杂题准确率呈对数攀升。',
      },
      {
        tag: 'RLVR（可验证强化学习）',
        heading: '客观对错裁判取代易被钻空子的人类主观打分',
        body: '代码能不能过单元测试、数学答案对不对都有 0/1 硬裁判。模型在 GRPO 强化学习中自己摸索出拆解、检查、推翻重来等“顿悟”行为。',
      },
      {
        tag: '开源民主化（2025.01）',
        heading: 'DeepSeek-R1 公开完整方法，推理能力迅速成为全行业标配',
        body: '随后 Gemini 2.5、Claude 3.7/4 Extended Thinking、Qwen 3 与 OpenAI o3 将深度推理全面融入日常开发与工具调用。',
      },
    ],
    details: [
      {
        heading: '思考 Token 预算为什么也要工程治理？',
        detail: '过度思考（Overthinking）会让简单问题消耗数千无效 Token 并拉高延迟。现代 Agent 运行时会按任务难度动态控制 Thinking Budget，平衡准确率、延迟与费用。',
      },
    ],
    formula: 'Pre-training Scaling (N, D)  +  Test-Time Scaling (Thinking Tokens × RLVR Verifier)',
  },
  {
    id: 'agent-handoff',
    code: '03',
    shortLabel: '工具、MCP 与 Agent 诞生',
    title: '让强推理模型接入真实环境：为什么终点必然是现代 Agent？',
    lead: '模型能深度思考后，下一个跃迁就是放进真实环境闭环行动——通过 Native Tool Calling 与 MCP 读写代码、跑终端、看报错并持续修正。',
    insights: [
      {
        tag: '协议原生化',
        heading: '从脆弱正则解析走向原生工具调用与约束解码',
        body: '现代模型在词表和后训练阶段直接内化 Tool Call 协议，并通过语法约束确保参数严格合法，结合 Agentic RL 学会从报错中自愈。',
      },
      {
        tag: 'MCP 统一接口标准',
        heading: '像 USB-C 一样把文件系统、数据库与外部 SaaS 统一接入',
        body: '告别每接一个系统就写一套胶水代码的 M×N 复杂度，让 Claude Code、DeepSeek Harness 等运行时共享同一套外部能力生态。',
      },
      {
        tag: '大脑 ≠ 系统',
        heading: '强模型依然需要下篇 00–07 的 Harness 工程底座',
        body: '模型本身是无状态的一次前向调用；多轮并发、崩溃恢复、前缀缓存省费、权限沙箱与无密钥回归测试，全靠 Agent 运行时承接。',
      },
    ],
    details: [
      {
        heading: '上下篇衔接导览',
        detail: '你可以直接进入下篇 00（架构哲学）、01（执行引擎与持久化）、02（上下文与 KV Cache 成本）与 03（工具系统与 PTC/MCP），看真实生产源码如何驾驭这些底层能力。',
      },
    ],
    formula: 'Strong Reasoning LLM + Native Tool Calling + MCP + Agent Harness (00~07) = Production Agent',
  },
  {
    id: 'decade-timeline',
    code: '04',
    shortLabel: '2017–2026 十年全景图',
    title: '一条因果链串起大模型十年：每一次突破都在解上一代的痛点',
    lead: '大模型十年并非零散的新名词堆砌，而是一条高度连贯的工程因果链：解除并行瓶颈 → 规模涌现 → 对齐可用 → 突破显存与成本 → 推理与自主行动。',
    insights: [
      {
        tag: '2017–2020 · 奠基期',
        heading: '并行化 + Decoder-only + Scaling Laws',
        body: 'Transformer 解放 GPU 并行，GPT-1/2/3 验证规模带来上下文学习（ICL）涌现，但基座还不会听指令。',
      },
      {
        tag: '2022–2024 · 可用与破壁期',
        heading: 'RLHF/DPO 对齐 + FlashAttention + 开源多模态',
        body: 'ChatGPT 引爆交互，DPO 与 LLaMA/Mistral/Qwen 激活开源，FlashAttention 与 RoPE 把上下文推向百万级。',
      },
      {
        tag: '2024–2026 · 提效与 Agentic 期',
        heading: 'MoE/MLA 降本 + o1/R1 推理缩放 + MCP 自主代理',
        body: '算力与显存效率跃升、思考链由 RLVR 驱动、开源闭源收敛，行业重心全面转向长程可控的现代 Agent 工程。',
      },
    ],
    details: [
      {
        heading: '如何在面试中 1 分钟讲透大模型十年史？',
        detail: '按“四次范式转移”串讲：① 架构转移（RNN → Transformer 并行）；② 能力转移（微调 → 规模涌现 ICL）；③ 交互转移（续写 → RLHF/DPO 对齐）；④ 算力与行动转移（预训练堆参 → MoE/MLA 提效 + 推理缩放 + Agent 闭环）。',
      },
    ],
    formula: '2017 Transformer → 2020 Scaling → 2022 RLHF/FlashAttn → 2024 MoE/MLA/o1 → 2025 R1 → 2026 Agentic',
  },
];

export function L04ReasoningView() {
  const [activeId, setActiveId] = useState<L04AspectId>('moe-mla');
  const [tokenType, setTokenType] = useState<MoeTokenType>('code');
  const [kvMode, setKvMode] = useState<KvModeId>('mla');
  const [budget, setBudget] = useState<ThinkingBudgetId>('16k');
  const [agentEra, setAgentEra] = useState<AgentEraId>('agent2026');
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilterId>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('2025-r1-reasoning');

  const activeIdx = ASPECTS.findIndex((a) => a.id === activeId);
  const spec = ASPECTS[activeIdx] ?? ASPECTS[0];

  const handleStep = useCallback(
    (delta: number) => {
      const nextIdx = (activeIdx + delta + ASPECTS.length) % ASPECTS.length;
      setActiveId(ASPECTS[nextIdx].id);
    },
    [activeIdx],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStep]);

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="L4 图解维度切换" className="flex flex-wrap items-center gap-2">
          {ASPECTS.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                  color: selected ? '#ffffff' : 'var(--color-text-secondary)',
                }}
              >
                <span className="font-mono-num opacity-80">{item.code}</span>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="上一个图解"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-num px-1.5 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
            {activeIdx + 1} / {ASPECTS.length}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="下一个图解"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-secondary)' }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="surface-outer flex flex-col gap-3 p-4 sm:p-5 lg:col-span-7">
          {/* Interactive Controls */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            {activeId === 'moe-mla' && (
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <span className="mr-1 text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    输入词：
                  </span>
                  {(
                    [
                      { id: 'code', label: '代码' },
                      { id: 'math', label: '数学' },
                      { id: 'chat', label: '对话' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTokenType(t.id)}
                      className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: tokenType === t.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                        color: tokenType === t.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="mr-1 text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    KV 结构：
                  </span>
                  {(
                    [
                      { id: 'mha', label: 'MHA' },
                      { id: 'gqa', label: 'GQA' },
                      { id: 'mla', label: 'MLA' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setKvMode(m.id)}
                      className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: kvMode === m.id ? 'var(--color-success)' : 'var(--color-bg-surface)',
                        color: kvMode === m.id ? 'var(--color-bg-canvas)' : 'var(--color-text-secondary)',
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeId === 'reasoning-rlvr' && (
              <>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  调节思考预算（Thinking Budget）：
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: '0', label: '0 tok · 直觉快答' },
                      { id: '2k', label: '2K · 轻量推演' },
                      { id: '16k', label: '16K · 反思回溯' },
                    ] as const
                  ).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBudget(b.id)}
                      className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: budget === b.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                        color: budget === b.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {activeId === 'agent-handoff' && (
              <>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  演进阶段：
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'chat2022', label: '2022 纯聊天框' },
                      { id: 'fc2023', label: '2023 工具调用' },
                      { id: 'agent2026', label: '2025–26 现代 Agent' },
                    ] as const
                  ).map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => setAgentEra(e.id)}
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: agentEra === e.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                        color: agentEra === e.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {e.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {activeId === 'decade-timeline' && (
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'all', label: '全部维度' },
                      { id: 'arch', label: '架构突破' },
                      { id: 'train', label: '训练对齐' },
                      { id: 'agent', label: '推理与 Agent' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setTimelineFilter(f.id);
                        const first = DECADE_NODES.find((n) => f.id === 'all' || n.tag === f.id);
                        if (first && f.id !== 'all') setSelectedNodeId(first.id);
                      }}
                      className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: timelineFilter === f.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                        color: timelineFilter === f.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  点击时间轴圆点切换年份
                </span>
              </div>
            )}
          </div>

          <div className="flex min-h-[380px] flex-1 items-center justify-center sm:min-h-[460px]">
            {activeId === 'moe-mla' && <MoeAndMlaSvg tokenType={tokenType} kvMode={kvMode} />}
            {activeId === 'reasoning-rlvr' && <ReasoningRlvrSvg budget={budget} />}
            {activeId === 'agent-handoff' && <AgentHandoffSvg era={agentEra} />}
            {activeId === 'decade-timeline' && (
              <DecadeTimelineSvg
                filter={timelineFilter}
                selectedId={selectedNodeId}
                onSelect={setSelectedNodeId}
              />
            )}
          </div>
        </div>

        {/* Right Explanation Panel */}
        <motion.div
          key={spec.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col px-2 py-1 lg:col-span-5 lg:px-3"
        >
          <h3 className="text-lg font-bold leading-snug tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            {spec.title}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            <GlossaryText text={spec.lead} />
          </p>

          <div className="mt-4 space-y-2.5">
            {spec.insights.map((item) => (
              <div
                key={item.tag}
                className="rounded-2xl px-4 py-3"
                style={{ backgroundColor: 'var(--color-bg-surface)' }}
              >
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                  style={{
                    backgroundColor: 'var(--color-accent-soft)',
                    color: 'var(--color-accent)',
                  }}
                >
                  {item.tag}
                </span>
                <h4 className="mt-1.5 text-[13px] font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                  {item.heading}
                </h4>
                <p className="mt-1 text-[12px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  <GlossaryText text={item.body} />
                </p>
              </div>
            ))}
          </div>

          {/* Direct Bridge CTA into Part 2 Agent Modules */}
          {(activeId === 'agent-handoff' || activeId === 'decade-timeline') && (
            <div
              className="mt-3 rounded-2xl px-4 py-3"
              style={{ backgroundColor: 'var(--color-signal-soft)' }}
            >
              <div className="text-[11px] font-bold" style={{ color: 'var(--color-signal)' }}>
                继续探索 · 现代 Agent 工程拆解
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  { slug: 'foundation', label: '00 架构哲学' },
                  { slug: 'execution-state', label: '01 执行引擎' },
                  { slug: 'context-cost', label: '02 上下文与缓存' },
                  { slug: 'tools-orchestration', label: '03 工具与 MCP' },
                ].map((link) => (
                  <Link
                    key={link.slug}
                    to={`/pillar/${link.slug}`}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-80"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={11} />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 pt-1">
            <SourceDetailsFold
              title="展开架构演进与工程依据"
              accentColor="var(--color-accent)"
              items={spec.details}
              codeSnippet={spec.formula}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
