import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BookSection } from '@/components/book/BookSection';
import type { SourceDetailItem } from '@/components/theater/SourceDetailsFold';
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
  const [tokenType, setTokenType] = useState<MoeTokenType>('code');
  const [kvMode, setKvMode] = useState<KvModeId>('mla');
  const [budget, setBudget] = useState<ThinkingBudgetId>('16k');
  const [agentEra, setAgentEra] = useState<AgentEraId>('agent2026');
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilterId>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('2025-r1-reasoning');

  const [s1, s2, s3, s4] = ASPECTS;

  return (
    <div className="w-full space-y-12">
      {/* 4.1 Sparse MoE & MLA */}
      <BookSection
        id="sec-moe-mla"
        numberLabel="4.1"
        shortLabel={s1.shortLabel}
        title={s1.title}
        lead={s1.lead}
        isFirst
        controls={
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
        }
        figure={<MoeAndMlaSvg tokenType={tokenType} kvMode={kvMode} />}
        insights={s1.insights}
        detailsTitle="展开架构演进与工程依据"
        details={s1.details}
        formula={s1.formula}
      />

      {/* 4.2 Reasoning & RLVR */}
      <BookSection
        id="sec-reasoning-rlvr"
        numberLabel="4.2"
        shortLabel={s2.shortLabel}
        title={s2.title}
        lead={s2.lead}
        controls={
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
        }
        figure={<ReasoningRlvrSvg budget={budget} />}
        insights={s2.insights}
        detailsTitle="展开架构演进与工程依据"
        details={s2.details}
        formula={s2.formula}
      />

      {/* 4.3 From Chat to Autonomous Agent */}
      <BookSection
        id="sec-agentic-bridge"
        numberLabel="4.3"
        shortLabel={s3.shortLabel}
        title={s3.title}
        lead={s3.lead}
        controls={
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
        }
        figure={<AgentHandoffSvg era={agentEra} />}
        insights={s3.insights}
        detailsTitle="展开架构演进与工程依据"
        details={s3.details}
        formula={s3.formula}
      />

      {/* 4.4 2017–2026 Decade Panorama */}
      <BookSection
        id="sec-decade-timeline"
        numberLabel="4.4"
        shortLabel={s4.shortLabel}
        title={s4.title}
        lead={s4.lead}
        controls={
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
                    backgroundColor:
                      timelineFilter === f.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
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
        }
        figure={
          <DecadeTimelineSvg
            filter={timelineFilter}
            selectedId={selectedNodeId}
            onSelect={setSelectedNodeId}
          />
        }
        insights={s4.insights}
        extraFooter={
          <div
            className="rounded-2xl px-4 py-3.5"
            style={{ backgroundColor: 'var(--color-bg-surface)' }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
              继续阅读 · 现代 Agent 核心架构
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[
                { slug: 'foundation', label: '第 05 章 · 架构哲学' },
                { slug: 'execution-state', label: '第 06 章 · 执行引擎' },
                { slug: 'context-cost', label: '第 07 章 · 上下文工程' },
                { slug: 'tools-orchestration', label: '第 08 章 · 工具编排' },
              ].map((link) => (
                <Link
                  key={link.slug}
                  to={`/pillar/${link.slug}`}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--color-bg-nested)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={12} />
                </Link>
              ))}
            </div>
          </div>
        }
        detailsTitle="展开架构演进与工程依据"
        details={s4.details}
        formula={s4.formula}
      />
    </div>
  );
}
