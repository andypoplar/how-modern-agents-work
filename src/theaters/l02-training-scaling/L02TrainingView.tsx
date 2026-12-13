import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold, type SourceDetailItem } from '@/components/theater/SourceDetailsFold';
import {
  Gpt3WallsSvg,
  GptEvolutionSvg,
  ScalingChinchillaSvg,
  TrainingAndTempSvg,
  type GptGenId,
  type L02AspectId,
  type ScalingPresetId,
  type TrainStepId,
  type WallCaseId,
} from './L02TrainingSvgs';

interface AspectSpec {
  id: L02AspectId;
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
    id: 'training-temp',
    code: '01',
    shortLabel: '训练闭环与 Temperature',
    title: '从随机数字到会写代码：四步循环如何把知识压进权重？',
    lead: '训练一次模型就是把“前向预测 → 算错多少 (Loss) → 链式倒查责任 (Backprop) → 逆梯度微调权重 (GD)”重复几百万次。',
    insights: [
      {
        tag: '为什么预测下词能学会理解',
        heading: '宽泛的目标逼出语法、世界知识与推理',
        body: '要准确接出「北京是中国的___→首都」，模型必须在权重矩阵里内化地理政治知识与句式逻辑。一句话的每个位置同时产出训练信号，数据利用率极高。',
      },
      {
        tag: 'Backprop vs Gradient Descent',
        heading: '先算清责任（梯度），再按学习率迈步更新',
        body: 'Backprop 沿 96 层倒算每个参数的梯度但不改权重；Gradient Descent 再用 W_new = W_old − lr·∇ 更新。学习率通常前期大、后期衰减。',
      },
      {
        tag: 'Temperature 采样控制',
        heading: '在 Softmax 之前缩放 logits 锐度',
        body: '低温（0.1~0.3）放大高分词优势，适合 Agent 工具路由与结构化 JSON；高温（>1.0）拉平概率分布，适合创意发散但容易偏离主题。',
      },
    ],
    details: [
      {
        heading: '交叉熵 Loss 为什么用 −log(P) 而不是 1 − P？',
        detail: '−log(P) 在概率极低时惩罚呈指数级暴涨（0.5→0.69，0.01→4.60），这会给严重猜错的样本施加极大梯度，迫使模型快速纠偏。',
      },
      {
        heading: '学习率（Learning Rate）为什么不能太大也不能太小？',
        detail: '学习率决定参数每次沿负梯度移动的步长：太大容易直接跨过最优点导致 Loss 震荡发散，太小则需数百万步仍难以收敛。实际预训练普遍采用 Warmup（前期渐增）+ 余弦衰减（后期精细逼近）的动态调度策略。',
      },
      {
        heading: 'GPT-3 级别的真实训练规模',
        detail: '以大批量（Batch）喂入约 3,000 亿 Token，反复执行上述四步循环数百万次，才把 175B 个随机浮点数塑造成通用语言模型。',
      },
    ],
    formula: 'P_i = softmax(z_i / T)   |   Loss = −log(P_gold)   |   W ← W − lr · ∂Loss/∂W',
  },
  {
    id: 'scaling-chinchilla',
    code: '02',
    shortLabel: 'Scaling Laws 与 Chinchilla',
    title: '算力变科研指南针：幂律下降、20 倍配比与能力涌现',
    lead: '2020 年 OpenAI 发现模型 Loss 随参数量 N、数据量 D、算力 C 呈平滑幂律下降，且越过规模门槛后会突然涌现新能力。',
    insights: [
      {
        tag: '幂律无明显天花板',
        heading: '投入可预测：造强模型变成规模工程问题',
        body: '参数与数据每扩大一个数量级，Loss 稳定下降。研发团队第一次能用小模型实验提前算出“花多少钱能得到什么水平的大模型”。',
      },
      {
        tag: 'Chinchilla 修正（2022）',
        heading: 'GPT-3 喂少了数据：训练最优配比约 20 Token / 参数',
        body: 'DeepMind 证明同等算力下应同步放大数据量：70B 参数喂 1.4T Token 的 Chinchilla 全面超越 175B/280B 的欠训练大模型。',
      },
      {
        tag: '现代推理过训练（2024+）',
        heading: '为了压低线上推理成本，小模型故意喂 10T+ 数据',
        body: 'Chinchilla 优化的是“训练算力”；若模型要服务上亿次推理（如 LLaMA-3 8B 喂 15T Token），过训练换取极低推理显存反而总账最划算。',
      },
    ],
    details: [
      {
        heading: '什么是能力涌现（Emergence）？',
        detail: '尽管交叉熵 Loss 曲线是平滑下降的，但多位数算术、Few-Shot 上下文学习等离散评估指标在 GPT-2 (1.5B) 几乎为 0，到了 GPT-3 (175B) 突然跃升。',
      },
      {
        heading: '算力估算经验公式 C ≈ 6ND',
        detail: '前向计算约需 2ND 浮点运算，反向传播约需 4ND，合起来一次完整训练总 FLOPs 约等于 6 × 参数量 N × 训练 Token 数 D。',
      },
    ],
    formula: 'C ≈ 6 · N · D   |   Chinchilla Optimal: D ≈ 20 · N   |   Loss ∝ 1 / C^α',
  },
  {
    id: 'gpt-evolution',
    code: '03',
    shortLabel: 'GPT-1 → GPT-3 三连跳',
    title: '从“每任务微调”到“给几个例子就能干活”',
    lead: '2018 到 2020 三年间，GPT 架构几乎没怎么变，单靠把参数放大 1,500 倍与语料扩充，就完成了从专用微调到通用上下文学习（ICL）的跃迁。',
    insights: [
      {
        tag: 'GPT-1 (2018 · 117M)',
        heading: '确立“先预训练、再微调”范式',
        body: '只保留 Transformer Decoder，先读通书库再针对每个下游任务单独 Fine-tune 改权重，刷新多项 NLP 榜单，但每换一个任务就得重新训练。',
      },
      {
        tag: 'GPT-2 (2019 · 1.5B)',
        heading: '不改参数也能 Zero-Shot 泛化',
        body: '放大 13 倍后，不用微调、只在文本后拼上提示词就能做翻译和摘要；OpenAI 首次因担心滥用分阶段延迟发布完整权重。',
      },
      {
        tag: 'GPT-3 (2020 · 175B)',
        heading: '涌现 In-Context Learning（上下文学习）',
        body: '完全不更新参数，在 Prompt 里放 1~10 个示范例子，模型即时推断任务规律，10-Shot 准确率逼近专门 Fine-tune 的模型。',
      },
    ],
    details: [
      {
        heading: 'Pre-training vs Fine-tune vs ICL 一句话区分',
        detail: '预训练是花几百万美元学通用世界知识；Fine-tune 是花少量标注数据更新权重专攻一件事；ICL 是不改权重、纯靠 Prompt 示例在单次前向中即时适配。',
      },
    ],
    formula: 'GPT-1 (117M · Fine-tune) → GPT-2 (1.5B · Zero-Shot) → GPT-3 (175B · Few-Shot ICL)',
  },
  {
    id: 'gpt3-walls',
    code: '04',
    shortLabel: 'GPT-3 撞上的三堵墙',
    title: '模型已经够聪明了，为什么还是没法直接当助手用？',
    lead: 'GPT-3 证明了规模的力量，但也把纯预训练基座模型的三大根本缺陷暴露无遗——2022 至 2026 的全部创新，本质都在逐一拆除这三堵墙。',
    insights: [
      {
        tag: '墙 ① 指令遵循',
        heading: '它是在续写网页，不是在执行你的命令',
        body: '问它“法国首都是哪里”，基座模型经常直接续写一堆地理选择题。因为预训练从未教过它“用户提问—助手作答”的交互契约。',
      },
      {
        tag: '墙 ② 对齐与幻觉',
        heading: '预测下一个词的目标 ≠ 有用、诚实、无害',
        body: '语料里有偏见和谎言，模型不知道真假，遇到没见过的论文或事实会流畅而自信地编造答案（Hallucination）。',
      },
      {
        tag: '墙 ③ 知识截止与无外部执行能力',
        heading: '静态权重无法获取实时信息，也无法验证结果',
        body: '知识冻结在训练截止日；既不能查今天的数据，也不能跑代码验证推理。这直接催生了 RAG、Tool Calling 与现代 Agent 系统。',
      },
    ],
    details: [
      {
        heading: '从“三大问题”推演后续四年技术路线图',
        detail: '对齐与指令遵循 → L3 的 SFT / RLHF / DPO；长上下文与幻觉缓解 → L3 的 FlashAttention 与 RAG；复杂逻辑与实时行动 → L4 的推理模型（o1/R1）与 Agent 工具循环。',
      },
    ],
    formula: 'Pre-trained Base ≠ Assistant  ⇒  Post-Training Alignment (L3) + Tools & Agent Loop (L4 → 00~07)',
  },
];

export function L02TrainingView() {
  const [activeId, setActiveId] = useState<L02AspectId>('training-temp');
  const [trainStep, setTrainStep] = useState<TrainStepId>('forward');
  const [temperature, setTemperature] = useState<number>(1.0);
  const [scalingPreset, setScalingPreset] = useState<ScalingPresetId>('chinchilla');
  const [gptGen, setGptGen] = useState<GptGenId>('gpt3');
  const [wallCase, setWallCase] = useState<WallCaseId>('instruction');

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
      {/* Top Aspect Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="L2 图解维度切换" className="flex flex-wrap items-center gap-2">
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

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="surface-outer flex flex-col gap-3 p-4 sm:p-5 lg:col-span-7">
          {/* Interactive Controls */}
          <div
            className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5"
            style={{ backgroundColor: 'var(--color-bg-nested)' }}
          >
            {activeId === 'training-temp' && (
              <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'forward', label: '1.前向' },
                      { id: 'loss', label: '2.Loss' },
                      { id: 'backprop', label: '3.反向' },
                      { id: 'gd', label: '4.更新' },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setTrainStep(s.id)}
                      className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: trainStep === s.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                        color: trainStep === s.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  <span>Temp:</span>
                  <input
                    type="range"
                    min="0.1"
                    max="2.0"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    aria-label="调节 Temperature 采样温度"
                    className="w-24 accent-[var(--color-accent)]"
                  />
                  <span className="font-mono-num w-7 text-right font-bold" style={{ color: 'var(--color-accent)' }}>
                    {temperature.toFixed(1)}
                  </span>
                </label>
              </div>
            )}

            {activeId === 'scaling-chinchilla' && (
              <>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  切换真实配比案例：
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'gpt3', label: 'GPT-3 (175B×300B)' },
                      { id: 'chinchilla', label: 'Chinchilla (70B×1.4T)' },
                      { id: 'llama3', label: 'LLaMA-3 (8B×15T)' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setScalingPreset(p.id)}
                      className="font-mono-num rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: scalingPreset === p.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                        color: scalingPreset === p.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {activeId === 'gpt-evolution' && (
              <>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  切换代际：
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'gpt1', label: 'GPT-1 (2018 · 117M)' },
                      { id: 'gpt2', label: 'GPT-2 (2019 · 1.5B)' },
                      { id: 'gpt3', label: 'GPT-3 (2020 · 175B)' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGptGen(g.id)}
                      className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: gptGen === g.id ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                        color: gptGen === g.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {activeId === 'gpt3-walls' && (
              <>
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  注入真实提问测试基座模型：
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'instruction', label: '① 不听指令' },
                      { id: 'alignment', label: '② 自信幻觉' },
                      { id: 'cutoff', label: '③ 知识截止' },
                    ] as const
                  ).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWallCase(w.id)}
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: wallCase === w.id ? 'var(--color-danger)' : 'var(--color-bg-surface)',
                        color: wallCase === w.id ? '#ffffff' : 'var(--color-text-secondary)',
                      }}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex min-h-[380px] flex-1 items-center justify-center sm:min-h-[460px]">
            {activeId === 'training-temp' && (
              <TrainingAndTempSvg trainStep={trainStep} temperature={temperature} />
            )}
            {activeId === 'scaling-chinchilla' && <ScalingChinchillaSvg preset={scalingPreset} />}
            {activeId === 'gpt-evolution' && <GptEvolutionSvg gen={gptGen} />}
            {activeId === 'gpt3-walls' && <Gpt3WallsSvg wall={wallCase} />}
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

          <div className="mt-3 pt-1">
            <SourceDetailsFold
              title="展开数学直觉与工程依据"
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
