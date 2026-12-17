const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L02AspectId = 'training-loop' | 'scaling-chinchilla' | 'gpt-evolution' | 'gpt3-walls';
export type TrainStageId = 'init' | 'mid' | 'converged';

/* ==========================================================================
   01. Pre-training 4-Step Full Panorama (All 4 Steps Visible At Once, 920×242)
   Single clean control: Training Progress (init / mid / converged)
   ========================================================================== */
const TRAIN_STAGE_DATA: Record<
  TrainStageId,
  {
    label: string;
    probs: { word: string; p: number; isGold: boolean }[];
    grad1: number;
    grad2: number;
    w1Before: number;
    w2Before: number;
    lr: number;
  }
> = {
  init: {
    label: '刚初始化（随机权重）',
    probs: [
      { word: 'mat', p: 0.12, isGold: true },
      { word: 'floor', p: 0.28, isGold: false },
      { word: 'roof', p: 0.31, isGold: false },
      { word: 'sky', p: 0.29, isGold: false },
    ],
    grad1: +0.184,
    grad2: -0.242,
    w1Before: 0.5,
    w2Before: -0.2,
    lr: 0.05,
  },
  mid: {
    label: '训练中期（几十万步后）',
    probs: [
      { word: 'mat', p: 0.48, isGold: true },
      { word: 'floor', p: 0.31, isGold: false },
      { word: 'roof', p: 0.14, isGold: false },
      { word: 'sky', p: 0.07, isGold: false },
    ],
    grad1: +0.046,
    grad2: -0.072,
    w1Before: 0.412,
    w2Before: -0.084,
    lr: 0.02,
  },
  converged: {
    label: '收敛后期（数百万步后）',
    probs: [
      { word: 'mat', p: 0.91, isGold: true },
      { word: 'floor', p: 0.06, isGold: false },
      { word: 'roof', p: 0.02, isGold: false },
      { word: 'sky', p: 0.01, isGold: false },
    ],
    grad1: +0.024,
    grad2: -0.032,
    w1Before: 0.388,
    w2Before: -0.041,
    lr: 0.005,
  },
};

export function TrainingLoopSvg({ trainStage }: { trainStage: TrainStageId }) {
  const stage = TRAIN_STAGE_DATA[trainStage];
  const goldProb = stage.probs[0].p;
  const lossVal = -Math.log(Math.max(goldProb, 1e-6));
  const w1After = stage.w1Before - stage.lr * stage.grad1;
  const w2After = stage.w2Before - stage.lr * stage.grad2;

  const lossTone =
    lossVal > 1.5
      ? 'var(--color-danger)'
      : lossVal > 0.4
        ? 'var(--color-warning)'
        : 'var(--color-success)';
  const lossSoft =
    lossVal > 1.5
      ? 'var(--color-danger-soft)'
      : lossVal > 0.4
        ? 'var(--color-warning-soft)'
        : 'var(--color-success-soft)';

  return (
    <svg
      viewBox="0 0 920 242"
      className="h-full w-full"
      role="img"
      aria-label={`预训练四步完整闭环全景图：${stage.label}`}
    >
      <defs>
        <marker id="l02-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Outer Main Loop Card: All 4 Steps Side-by-Side (No Step Switching Needed!) */}
      <rect x="8" y="8" width="904" height="226" rx="16" fill="var(--color-bg-nested)" />

      {/* STEP 01: Forward Pass */}
      <rect x="22" y="22" width="224" height="198" rx="13" fill="var(--color-bg-surface)" />
      <text x="36" y="44" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 01 · 前向传播
      </text>
      <text x="36" y="64" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        "The cat sat on the ___"
      </text>
      <text x="36" y="81" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        标准答案：mat（训练不调温度）
      </text>

      {stage.probs.map((item, idx) => {
        const y = 96 + idx * 28;
        const barW = Math.max(4, Math.round(item.p * 98));
        return (
          <g key={item.word}>
            <text
              x="36"
              y={y + 13}
              fill={item.isGold ? 'var(--color-success)' : 'var(--color-text-secondary)'}
              fontSize="10.5"
              fontWeight={item.isGold ? '700' : '600'}
              fontFamily={MONO}
            >
              {item.word}
            </text>
            <rect x="84" y={y + 3} width="98" height="12" rx="6" fill="var(--color-bg-nested)" />
            <rect
              x="84"
              y={y + 3}
              width={barW}
              height="12"
              rx="6"
              fill={item.isGold ? 'var(--color-success)' : 'var(--color-signal)'}
              opacity={item.isGold ? 1 : 0.55}
            />
            <text
              x="234"
              y={y + 13}
              textAnchor="end"
              fill={item.isGold ? 'var(--color-success)' : 'var(--color-text-primary)'}
              fontSize="10.2"
              fontWeight="700"
              fontFamily={MONO}
            >
              {(item.p * 100).toFixed(0)}%
            </text>
          </g>
        );
      })}

      <line x1="248" y1="120" x2="264" y2="120" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l02-arr)" />

      {/* STEP 02: Cross-Entropy Loss */}
      <rect x="270" y="22" width="184" height="198" rx="13" fill="var(--color-bg-surface)" />
      <text x="284" y="44" fill={lossTone} fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 02 · 计算 Loss
      </text>
      <text x="284" y="64" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        交叉熵 −log(P)
      </text>

      <rect x="284" y="78" width="156" height="72" rx="10" fill={lossSoft} />
      <text x="362" y="100" textAnchor="middle" fill={lossTone} fontSize="10.5" fontFamily={MONO}>
        −log({goldProb.toFixed(2)})
      </text>
      <text x="362" y="132" textAnchor="middle" fill={lossTone} fontSize="22" fontWeight="800" fontFamily={MONO}>
        {lossVal.toFixed(3)}
      </text>

      <text x="284" y="172" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        {lossVal > 1.5
          ? '猜错很离谱 → 触发大惩罚'
          : lossVal > 0.4
            ? '误差已明显收窄，继续纠偏'
            : '几乎猜准 → 惩罚趋近于 0'}
      </text>
      <text x="284" y="192" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={MONO}>
        P=0.01 → 4.61 | P=1 → 0
      </text>

      <line x1="456" y1="120" x2="472" y2="120" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l02-arr)" />

      {/* STEP 03: Backpropagation */}
      <rect x="478" y="22" width="194" height="198" rx="13" fill="var(--color-bg-surface)" />
      <text x="492" y="44" fill="var(--color-signal)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 03 · 反向传播
      </text>
      <text x="492" y="64" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        倒算梯度（不改权重）
      </text>

      <rect x="492" y="78" width="166" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="504" y="100" fill="var(--color-danger)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        ∇W₁ = +{stage.grad1.toFixed(3)}
      </text>
      <text x="504" y="121" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        正梯度 → 下步应调小 W₁
      </text>

      <rect x="492" y="146" width="166" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="504" y="168" fill="var(--color-success)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        ∇W₂ = {stage.grad2.toFixed(3)}
      </text>
      <text x="504" y="189" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        负梯度 → 下步应调大 W₂
      </text>

      <line x1="674" y1="120" x2="690" y2="120" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l02-arr)" />

      {/* STEP 04: Gradient Descent */}
      <rect x="696" y="22" width="202" height="198" rx="13" fill="var(--color-success-soft)" />
      <text x="710" y="44" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 04 · 梯度下降
      </text>
      <text x="710" y="64" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        按学习率 {stage.lr} 更新权重
      </text>

      <rect x="710" y="78" width="174" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="720" y="99" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={MONO}>
        {stage.w1Before.toFixed(3)} − {stage.lr}×(+{stage.grad1.toFixed(3)})
      </text>
      <text x="720" y="121" fill="var(--color-success)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        W₁ → {w1After.toFixed(4)} ↓
      </text>

      <rect x="710" y="146" width="174" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="720" y="167" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={MONO}>
        {stage.w2Before.toFixed(3)} − {stage.lr}×({stage.grad2.toFixed(3)})
      </text>
      <text x="720" y="189" fill="var(--color-success)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        W₂ → {w2After.toFixed(4)} ↑
      </text>
    </svg>
  );
}

/* ==========================================================================
   02. Scaling Laws, Emergence & All-3-Cases Side-by-Side Comparison (920×296)
   Zero Hidden Tabs — Compare GPT-3, Chinchilla & LLaMA-3 Simultaneously
   ========================================================================== */
export function ScalingChinchillaSvg() {
  const cases = [
    {
      name: 'GPT-3 (2020)',
      tag: '欠训练',
      params: '175B',
      tokens: '300B',
      ratio: '1.7 tok/参数',
      paramPct: 88,
      dataPct: 14,
      tone: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
      y: 48,
    },
    {
      name: 'Chinchilla (2022)',
      tag: '训练最优',
      params: '70B',
      tokens: '1.4T',
      ratio: '20 tok/参数',
      paramPct: 52,
      dataPct: 50,
      tone: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
      y: 126,
    },
    {
      name: 'LLaMA-3 8B (2024)',
      tag: '推理最优',
      params: '8B',
      tokens: '15T',
      ratio: '1,875 tok/参数',
      paramPct: 16,
      dataPct: 96,
      tone: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
      y: 204,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 296"
      className="h-full w-full"
      role="img"
      aria-label="Scaling Laws 幂律下降、能力涌现与 GPT-3、Chinchilla、LLaMA-3 8B 参数数据配比同屏对照"
    >
      {/* Left Panel: Power-Law Loss Curve */}
      <rect x="8" y="8" width="248" height="280" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ① 规模法则：算力越大，误差越低
      </text>
      <text x="24" y="52" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        总计算量 C ≈ 6 × 参数量 N × 词数 D
      </text>

      <line x1="48" y1="74" x2="48" y2="230" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <line x1="48" y1="230" x2="238" y2="230" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <text x="42" y="82" textAnchor="end" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        误差高
      </text>
      <text x="42" y="226" textAnchor="end" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        误差低
      </text>
      <text x="236" y="248" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        训练总算力（每格 ×10）→
      </text>

      <path
        d="M 60 92 Q 134 162, 228 212"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="118" cy="118" r="5" fill="var(--color-warning)" />
      <text x="127" y="116" fill="var(--color-warning)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        GPT-3 欠训练
      </text>
      <circle cx="144" cy="160" r="5.5" fill="var(--color-success)" />
      <text x="153" y="172" fill="var(--color-success)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        Chinchilla 最优线
      </text>
      <text x="24" y="272" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        算力每扩大 10 倍，Loss 稳定下降
      </text>

      {/* Middle Panel: Emergent Capabilities */}
      <rect x="268" y="8" width="224" height="280" rx="16" fill="var(--color-bg-nested)" />
      <text x="284" y="34" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ② 能力涌现（Emergence）
      </text>
      <text x="284" y="52" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        复杂任务准确率跨门槛跃升
      </text>

      <line x1="298" y1="74" x2="298" y2="230" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <line x1="298" y1="230" x2="474" y2="230" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <text x="292" y="82" textAnchor="end" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        准确
      </text>
      <text x="292" y="226" textAnchor="end" fill="var(--color-text-muted)" fontSize="9" fontFamily={MONO}>
        0%
      </text>

      <path
        d="M 306 220 L 372 216 C 384 214, 392 106, 408 102 L 466 98"
        fill="none"
        stroke="var(--color-success)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <line x1="388" y1="84" x2="388" y2="230" stroke="var(--color-warning)" strokeWidth="1.4" strokeDasharray="4 3" />
      <text x="388" y="78" textAnchor="middle" fill="var(--color-warning)" fontSize="9.5" fontWeight="700" fontFamily={MONO}>
        门槛 (~100B)
      </text>
      <text x="338" y="248" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
        GPT-2 (1.5B)
      </text>
      <text x="434" y="248" textAnchor="middle" fill="var(--color-success)" fontSize="9.5" fontWeight="700" fontFamily={MONO}>
        GPT-3 (175B)
      </text>
      <text x="284" y="272" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        多步算术与少样本学习集中显现
      </text>

      {/* Right Panel: All 3 Real-World N/D Ratios Side-by-Side (No Tab Needed!) */}
      <rect x="504" y="8" width="408" height="280" rx="16" fill="var(--color-bg-nested)" />
      <text x="522" y="34" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ③ 三代真实配比对照（参数量 N vs 数据量 D）
      </text>

      {cases.map((c) => (
        <g key={c.name}>
          <rect x="520" y={c.y} width="376" height="68" rx="12" fill={c.soft} />
          <text x="534" y={c.y + 20} fill={c.tone} fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            {c.name}
          </text>
          <rect x="668" y={c.y + 7} width="64" height="18" rx="9" fill="var(--color-bg-nested)" />
          <text x="700" y={c.y + 20} textAnchor="middle" fill={c.tone} fontSize="9.5" fontWeight="700" fontFamily={FONT}>
            {c.tag}
          </text>
          <text x="884" y={c.y + 20} textAnchor="end" fill={c.tone} fontSize="10.8" fontWeight="700" fontFamily={MONO}>
            {c.ratio}
          </text>

          {/* Compact N & D dual bars */}
          <text x="534" y={c.y + 40} fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
            N {c.params}
          </text>
          <rect x="598" y={c.y + 32} width="224" height="9" rx="4.5" fill="var(--color-bg-nested)" />
          <rect x="598" y={c.y + 32} width={Math.round((c.paramPct / 100) * 224)} height="9" rx="4.5" fill="var(--color-accent)" />

          <text x="534" y={c.y + 57} fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
            D {c.tokens}
          </text>
          <rect x="598" y={c.y + 49} width="224" height="9" rx="4.5" fill="var(--color-bg-nested)" />
          <rect x="598" y={c.y + 49} width={Math.round((c.dataPct / 100) * 224)} height="9" rx="4.5" fill={c.tone} />
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   03. GPT-1 → GPT-2 → GPT-3 All-In-One 3-Column Evolution (920×286)
   Zero Hidden Tabs — Read The Complete 3-Gen Jump In One Glance
   ========================================================================== */
export function GptEvolutionSvg() {
  const gens = [
    {
      x: 20,
      year: '2018',
      name: 'GPT-1',
      params: '1.17 亿参数 (117M)',
      data: '约 8 亿词 (BooksCorpus)',
      paradigm: '每任务单独微调',
      weight: '须重新训练并修改权重',
      input: '喂 5,000 条标注影评重训',
      output: '好评（换翻译得另训一套）',
      barW: 36,
      tone: 'var(--color-signal)',
      soft: 'var(--color-bg-surface)',
    },
    {
      x: 320,
      year: '2019',
      name: 'GPT-2',
      params: '15 亿参数 (1.5B · 13×)',
      data: '40GB 网页 (约 80 亿词)',
      paradigm: '零样本提示（不给例子）',
      weight: '权重锁死不变（不用重训）',
      input: 'Translate EN→FR: cheese =>',
      output: 'fromage（直接续写完成）',
      barW: 112,
      tone: 'var(--color-signal)',
      soft: 'var(--color-bg-surface)',
    },
    {
      x: 620,
      year: '2020',
      name: 'GPT-3',
      params: '1750 亿参数 (175B · 1500×)',
      data: '3000 亿 Token 混合语料',
      paradigm: '少样本学习（给几个例子）',
      weight: '权重锁死（照例子直接推理）',
      input: '苹果→apple | 猫→cat | 狗→',
      output: 'dog（准确率逼近单独微调）',
      barW: 248,
      tone: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label="GPT-1 到 GPT-3 三代参数放大 1500 倍与范式从微调演进至上下文学习全景对比"
    >
      <defs>
        <marker id="l02-evo-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="270" rx="16" fill="var(--color-bg-nested)" />

      {gens.map((g, idx) => (
        <g key={g.name}>
          <rect x={g.x} y="22" width="280" height="242" rx="14" fill={g.soft} />

          {/* Header */}
          <text x={g.x + 16} y="48" fill={g.tone} fontSize="15" fontWeight="800" fontFamily={MONO}>
            {g.name}
          </text>
          <text x={g.x + 264} y="47" textAnchor="end" fill="var(--color-text-muted)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            {g.year}
          </text>

          {/* Scale Bar */}
          <text x={g.x + 16} y="70" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
            {g.params}
          </text>
          <rect x={g.x + 16} y="78" width="248" height="10" rx="5" fill="var(--color-bg-nested)" />
          <rect x={g.x + 16} y="78" width={g.barW} height="10" rx="5" fill={g.tone} />
          <text x={g.x + 16} y="104" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
            语料：{g.data}
          </text>

          {/* Paradigm & Weight Status */}
          <rect x={g.x + 14} y="116" width="252" height="46" rx="10" fill="var(--color-bg-nested)" />
          <text x={g.x + 24} y="135" fill={g.tone} fontSize="11" fontWeight="700" fontFamily={FONT}>
            {g.paradigm}
          </text>
          <text x={g.x + 24} y="153" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            {g.weight}
          </text>

          {/* Concrete Input -> Output */}
          <rect x={g.x + 14} y="172" width="252" height="78" rx="10" fill="var(--color-bg-nested)" />
          <text x={g.x + 24} y="191" fill="var(--color-text-muted)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            INPUT
          </text>
          <text x={g.x + 24} y="208" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="600" fontFamily={MONO}>
            {g.input}
          </text>
          <text x={g.x + 24} y="226" fill="var(--color-success)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            OUTPUT
          </text>
          <text x={g.x + 24} y="242" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {g.output}
          </text>

          {/* Arrow to next generation */}
          {idx < 2 && (
            <line
              x1={g.x + 282}
              y1="142"
              x2={g.x + 296}
              y2="142"
              stroke="var(--color-accent)"
              strokeWidth="2"
              markerEnd="url(#l02-evo-arr)"
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   04. All 3 Base GPT-3 Limitations → Subsequent Solutions In One Table (920×296)
   Zero Hidden Tabs — Read All 3 Walls & Solutions Top-to-Bottom
   ========================================================================== */
export function Gpt3WallsSvg() {
  const rows = [
    {
      y: 52,
      badge: '局限 ① 只会续写不听指令',
      ask: '问："法国首都是哪里？"',
      fail: '基座续写："...以下列出 10 道地理测试题：2. 德国首都是哪里？"（模仿试卷续写）',
      solve: '监督微调（SFT / InstructGPT）',
      chapter: '→ 第 03 章：教会对话助手角色',
    },
    {
      y: 132,
      badge: '局限 ② 容易编造事实(幻觉)',
      ask: '问："总结《2019 深度量子浏览器》论文结论"',
      fail: '基座编造："MIT 团队发表，量子缓存延迟降低 74%……"（论文根本不存在）',
      solve: '偏好对齐（RLHF）+ 外部检索（RAG）',
      chapter: '→ 第 03 章 & 第 10 章：后训练对齐与查资料',
    },
    {
      y: 212,
      badge: '局限 ③ 知识过时不能用工具',
      ask: '问："查一下今天生产库最新报错日志并修复"',
      fail: '基座无法完成：知识停在训练截止日，也不能读本地文件或跑命令',
      solve: '工具调用（Tool Calling）+ Agent',
      chapter: '→ 第 04 章 & 第 05–12 章：现代 Agent 系统',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 296"
      className="h-full w-full"
      role="img"
      aria-label="GPT-3 未对齐基座模型暴露的三大局限及其直接催生的后续技术解法路线"
    >
      <defs>
        <marker id="l02-wall-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="280" rx="16" fill="var(--color-bg-nested)" />

      {/* Column Headers */}
      <text x="26" y="34" fill="var(--color-danger)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        纯预训练基座模型（Base GPT-3）的三大典型失效
      </text>
      <text x="614" y="34" fill="var(--color-success)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        直接催生的后续技术路线
      </text>

      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left Failure Box */}
          <rect x="22" y={r.y} width="548" height="68" rx="12" fill="var(--color-danger-soft)" />
          <text x="36" y={r.y + 22} fill="var(--color-danger)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="210" y={r.y + 22} fill="var(--color-text-primary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
            {r.ask}
          </text>
          <rect x="34" y={r.y + 32} width="524" height="26" rx="8" fill="var(--color-bg-nested)" />
          <text x="46" y={r.y + 49} fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
            {r.fail}
          </text>

          {/* Center Arrow */}
          <line
            x1="576"
            y1={r.y + 34}
            x2="604"
            y2={r.y + 34}
            stroke="var(--color-success)"
            strokeWidth="2"
            markerEnd="url(#l02-wall-arr)"
          />

          {/* Right Solution Box */}
          <rect x="612" y={r.y} width="286" height="68" rx="12" fill="var(--color-success-soft)" />
          <text x="626" y={r.y + 26} fill="var(--color-success)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            {r.solve}
          </text>
          <text x="626" y={r.y + 50} fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
            {r.chapter}
          </text>
        </g>
      ))}
    </svg>
  );
}
