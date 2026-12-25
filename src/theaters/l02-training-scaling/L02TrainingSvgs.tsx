const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L02AspectId = 'training-loop' | 'scaling-chinchilla' | 'gpt-evolution' | 'gpt3-walls';
export type TrainStageId = 'warmup' | 'mid' | 'converged';

/* ==========================================================================
   01. Pre-training 4-Step Loop (4-word simplified vocab, Warmup -> Peak -> Decay)
   viewBox: 920 × 268
   ========================================================================== */
const TRAIN_STAGE_DATA: Record<
  TrainStageId,
  {
    label: string;
    lrLabel: string;
    lrNote: string;
    probs: { word: string; p: number; isGold: boolean }[];
    grad1: number;
    grad2: number;
    w1Before: number;
    w2Before: number;
    lr: number;
  }
> = {
  warmup: {
    label: '训练初期（学习率预热）',
    lrLabel: '1×10⁻⁴',
    lrNote: '预热起步（小步长防初期震荡）',
    probs: [
      { word: 'mat', p: 0.22, isGold: true },
      { word: 'floor', p: 0.27, isGold: false },
      { word: 'roof', p: 0.26, isGold: false },
      { word: 'sky', p: 0.25, isGold: false },
    ],
    grad1: +0.42,
    grad2: -0.51,
    w1Before: 0.5,
    w2Before: -0.2,
    lr: 0.0001,
  },
  mid: {
    label: '训练中期（峰值学习率）',
    lrLabel: '3×10⁻⁴',
    lrNote: '峰值阶段（稳定高速收敛）',
    probs: [
      { word: 'mat', p: 0.44, isGold: true },
      { word: 'floor', p: 0.34, isGold: false },
      { word: 'roof', p: 0.14, isGold: false },
      { word: 'sky', p: 0.08, isGold: false },
    ],
    grad1: +0.21,
    grad2: -0.28,
    w1Before: 0.412,
    w2Before: -0.084,
    lr: 0.0003,
  },
  converged: {
    label: '训练后期（余弦衰减）',
    lrLabel: '3×10⁻⁵',
    lrNote: '余弦衰减（保留合理语义分布）',
    probs: [
      { word: 'mat', p: 0.56, isGold: true },
      { word: 'floor', p: 0.31, isGold: false },
      { word: 'roof', p: 0.08, isGold: false },
      { word: 'sky', p: 0.05, isGold: false },
    ],
    grad1: +0.09,
    grad2: -0.12,
    w1Before: 0.388,
    w2Before: -0.041,
    lr: 0.00003,
  },
};

function formatDelta(val: number): string {
  const sign = val >= 0 ? '+' : '−';
  const abs = Math.abs(val);
  return `${sign}${abs.toFixed(6)}`;
}

export function TrainingLoopSvg({ trainStage }: { trainStage: TrainStageId }) {
  const stage = TRAIN_STAGE_DATA[trainStage];
  const goldProb = stage.probs[0].p;
  const lossVal = -Math.log(Math.max(goldProb, 1e-6));
  const delta1 = -stage.lr * stage.grad1;
  const delta2 = -stage.lr * stage.grad2;
  const w1After = stage.w1Before + delta1;
  const w2After = stage.w2Before + delta2;

  const lossTone =
    lossVal > 1.2
      ? 'var(--color-danger)'
      : lossVal > 0.7
        ? 'var(--color-warning)'
        : 'var(--color-success)';
  const lossSoft =
    lossVal > 1.2
      ? 'var(--color-danger-soft)'
      : lossVal > 0.7
        ? 'var(--color-warning-soft)'
        : 'var(--color-success-soft)';

  return (
    <svg
      viewBox="0 0 920 268"
      className="h-full w-full"
      role="img"
      aria-label={`预训练四步闭环示意图：${stage.label}`}
    >
      <defs>
        <marker id="l02-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Outer Main Container */}
      <rect x="8" y="8" width="904" height="252" rx="16" fill="var(--color-bg-nested)" />

      {/* STEP 01: Forward Pass */}
      <rect x="22" y="20" width="224" height="200" rx="13" fill="var(--color-bg-surface)" />
      <text x="36" y="42" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 01 · 前向传播
      </text>
      <text x="36" y="62" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
        "The cat sat on the ___"
      </text>
      <text x="36" y="79" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
        目标词：mat（4 词简化词表示意）
      </text>

      {stage.probs.map((item, idx) => {
        const y = 94 + idx * 28;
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
      <rect x="270" y="20" width="184" height="200" rx="13" fill="var(--color-bg-surface)" />
      <text x="284" y="42" fill={lossTone} fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 02 · 交叉熵损失
      </text>
      <text x="284" y="62" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
        交叉熵公式 −ln(P)
      </text>

      <rect x="284" y="76" width="156" height="72" rx="10" fill={lossSoft} />
      <text x="362" y="98" textAnchor="middle" fill={lossTone} fontSize="10.5" fontFamily={MONO}>
        −ln({goldProb.toFixed(2)})
      </text>
      <text x="362" y="130" textAnchor="middle" fill={lossTone} fontSize="22" fontWeight="800" fontFamily={MONO}>
        {lossVal.toFixed(3)}
      </text>

      <text x="284" y="170" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        {trainStage === 'warmup'
          ? '近似均匀随机 → 损失较高'
          : trainStage === 'mid'
            ? '合理名词概率上升 → 损失收敛'
            : '保留语境多义性 → 趋近不可约熵'}
      </text>
      <text x="284" y="190" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={MONO}>
        P=0.01 → 4.61 | P=1 → 0
      </text>

      <line x1="456" y1="120" x2="472" y2="120" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l02-arr)" />

      {/* STEP 03: Backpropagation */}
      <rect x="478" y="20" width="194" height="200" rx="13" fill="var(--color-bg-surface)" />
      <text x="492" y="42" fill="var(--color-signal)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 03 · 反向传播
      </text>
      <text x="492" y="62" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
        链式法则求梯度（不改参数）
      </text>

      <rect x="492" y="76" width="166" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="504" y="98" fill="var(--color-danger)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        ∇W₁ = +{stage.grad1.toFixed(3)}
      </text>
      <text x="504" y="119" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        正梯度 → 下步应减小 W₁
      </text>

      <rect x="492" y="144" width="166" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="504" y="166" fill="var(--color-success)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        ∇W₂ = {stage.grad2.toFixed(3)}
      </text>
      <text x="504" y="187" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        负梯度 → 下步应增大 W₂
      </text>

      <line x1="674" y1="120" x2="690" y2="120" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l02-arr)" />

      {/* STEP 04: Parameter Update */}
      <rect x="696" y="20" width="202" height="200" rx="13" fill="var(--color-success-soft)" />
      <text x="710" y="42" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        STEP 04 · 参数更新
      </text>
      <text x="710" y="62" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        学习率 lr = {stage.lrLabel}
      </text>

      <rect x="710" y="76" width="174" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="720" y="96" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={MONO}>
        W₁: {stage.w1Before.toFixed(6)} ({formatDelta(delta1)})
      </text>
      <text x="720" y="118" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        → {w1After.toFixed(6)} ↓
      </text>

      <rect x="710" y="144" width="174" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="720" y="164" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={MONO}>
        W₂: {stage.w2Before.toFixed(6)} ({formatDelta(delta2)})
      </text>
      <text x="720" y="186" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        → {w2After.toFixed(6)} ↑
      </text>

      {/* Bottom Footnote Strip */}
      <rect x="22" y="228" width="876" height="22" rx="8" fill="var(--color-bg-surface)" />
      <text x="460" y="242.5" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        {stage.lrNote} · 上图以 4 词词表与单步 SGD 示意；真实 5 万+ 词表初始损失 ≈ ln(V) ≈ 10.8，工程优化器采用 AdamW
      </text>
    </svg>
  );
}

/* ==========================================================================
   02. Scaling Laws, Evaluation Metric Perspective & Log-Scale N/D Ratios
   viewBox: 920 × 346
   ========================================================================== */
export function ScalingChinchillaSvg() {
  // Log10-scaled visual bars:
  // N range: [1B (0), 1000B (3)] -> pct = log10(N_in_B) / 3
  // D range: [100B (2), 30T (4.48)] -> pct = (log10(D_in_B) - 2) / 2.48
  const cases = [
    {
      name: 'GPT-3 (2020)',
      tag: '欠训练',
      params: '175B',
      tokens: '300B',
      ratio: '1.7 Tokens/参数',
      paramPct: 75,
      dataPct: 19,
      tone: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
      y: 56,
    },
    {
      name: 'Gopher (2021)',
      tag: '欠训练',
      params: '280B',
      tokens: '300B',
      ratio: '1.1 Tokens/参数',
      paramPct: 82,
      dataPct: 19,
      tone: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
      y: 124,
    },
    {
      name: 'Chinchilla (2022)',
      tag: '训练最优',
      params: '70B',
      tokens: '1.4T',
      ratio: '20 Tokens/参数',
      paramPct: 62,
      dataPct: 46,
      tone: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
      y: 192,
    },
    {
      name: 'Llama 3 8B (2024)',
      tag: '推理最优',
      params: '8B',
      tokens: '15T',
      ratio: '1,875 Tokens/参数',
      paramPct: 30,
      dataPct: 88,
      tone: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
      y: 260,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 346"
      className="h-full w-full"
      role="img"
      aria-label="Scaling Laws 幂律下降、连续与离散评测指标对照，以及 Gopher、GPT-3、Chinchilla、Llama 3 8B 参数量与 Token 量配比对照"
    >
      {/* Left Panel: Power-Law Loss Curve (Log-Log) */}
      <rect x="8" y="8" width="248" height="330" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ① 规模法则（对数坐标）
      </text>
      <text x="24" y="52" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={MONO}>
        C ≈ 6 × N × D（N 参数, D Token）
      </text>

      {/* Gridlines & Axes */}
      <line x1="94" y1="74" x2="94" y2="254" stroke="var(--color-border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="156" y1="74" x2="156" y2="254" stroke="var(--color-border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="218" y1="74" x2="218" y2="254" stroke="var(--color-border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="48" y1="74" x2="48" y2="254" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <line x1="48" y1="254" x2="240" y2="254" stroke="var(--color-border-strong)" strokeWidth="1.5" />

      <text x="42" y="84" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        损失高
      </text>
      <text x="42" y="250" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        损失低
      </text>
      <text x="94" y="270" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        10²⁰
      </text>
      <text x="156" y="270" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        10²²
      </text>
      <text x="218" y="270" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        10²⁴
      </text>
      <text x="238" y="286" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        训练计算量（FLOPs，对数刻度）→
      </text>

      {/* Irreducible entropy floor */}
      <line x1="48" y1="244" x2="240" y2="244" stroke="var(--color-text-muted)" strokeWidth="1" strokeDasharray="4 3" opacity="0.55" />
      <text x="238" y="241" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        误差下限（不可约熵）
      </text>

      {/* Power-law frontier */}
      <path
        d="M 56 96 Q 134 176, 232 222"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Equal-compute comparison at ~5.8e23 FLOPs (x=208 between 10^22 and 10^24) */}
      <line x1="208" y1="158" x2="208" y2="206" stroke="var(--color-text-muted)" strokeWidth="1.2" strokeDasharray="3 2" />
      <circle cx="208" cy="154" r="4.8" fill="var(--color-warning)" />
      <text x="200" y="146" textAnchor="end" fill="var(--color-warning)" fontSize="9.1" fontWeight="700" fontFamily={FONT}>
        Gopher (280B)
      </text>
      <text x="200" y="158" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        欠训练，高于最优线
      </text>
      <circle cx="208" cy="211" r="5.2" fill="var(--color-success)" />
      <text x="200" y="216" textAnchor="end" fill="var(--color-success)" fontSize="9.1" fontWeight="700" fontFamily={FONT}>
        Chinchilla (70B)
      </text>
      <text x="200" y="227" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        同算力落在最优前沿
      </text>
      <text x="24" y="310" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        同步放大 N 与 D，损失沿幂律平滑下降
      </text>
      <text x="24" y="325" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        同等算力下，配比合理才能落在最低前沿
      </text>

      {/* Middle Panel: Smooth vs Discrete Metrics (Emergence Perspective) */}
      <rect x="268" y="8" width="224" height="330" rx="16" fill="var(--color-bg-nested)" />
      <text x="284" y="34" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ② 能力涌现与评测指标
      </text>
      <text x="284" y="52" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
        同一模型：连续指标平滑 vs 离散指标阶跃
      </text>

      <line x1="298" y1="74" x2="298" y2="254" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <line x1="298" y1="254" x2="476" y2="254" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <text x="292" y="84" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        高
      </text>
      <text x="292" y="250" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        0%
      </text>

      {/* Smooth continuous metric (e.g. token log-prob / partial credit) */}
      <path
        d="M 306 232 Q 384 188, 468 112"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.2"
        strokeDasharray="5 3"
        strokeLinecap="round"
      />
      <text x="312" y="138" fill="var(--color-accent)" fontSize="9" fontWeight="700" fontFamily={FONT}>
        连续指标（平滑上升）
      </text>

      {/* Sharp discontinuous metric (e.g. multi-step exact match) */}
      <path
        d="M 306 244 L 372 240 C 386 238, 394 128, 412 118 L 468 106"
        fill="none"
        stroke="var(--color-success)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <text x="386" y="96" textAnchor="middle" fill="var(--color-success)" fontSize="9" fontWeight="700" fontFamily={FONT}>
        精确匹配（跨阈跃升）
      </text>

      <text x="474" y="274" textAnchor="end" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        训练有效计算量（对数刻度）→
      </text>

      <text x="284" y="302" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        连对 5 步：0.7⁵≈17% → 0.95⁵≈77%
      </text>
      <text x="284" y="318" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        并非固定参数红线：现代 8B 过训练模型已跨过
      </text>

      {/* Right Panel: 4 Real-World N/D Ratios (Log Scale Explicitly Noted) */}
      <rect x="504" y="8" width="408" height="330" rx="16" fill="var(--color-bg-nested)" />
      <text x="522" y="32" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ③ 四代真实配比对照（参数量 N vs Token 量 D）
      </text>
      <text x="522" y="47" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        注：参数量与数据量跨越 2 个数量级，条形长度按对数刻度绘制
      </text>

      {cases.map((c) => (
        <g key={c.name}>
          <rect x="520" y={c.y} width="376" height="60" rx="11" fill={c.soft} />
          <text x="534" y={c.y + 18} fill={c.tone} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {c.name}
          </text>
          <rect x="664" y={c.y + 6} width="60" height="16" rx="8" fill="var(--color-bg-nested)" />
          <text x="694" y={c.y + 17.5} textAnchor="middle" fill={c.tone} fontSize="9" fontWeight="700" fontFamily={FONT}>
            {c.tag}
          </text>
          <text x="884" y={c.y + 18} textAnchor="end" fill={c.tone} fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            {c.ratio}
          </text>

          {/* Compact log-scaled N & D dual bars */}
          <text x="534" y={c.y + 36} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={MONO}>
            N {c.params}
          </text>
          <rect x="598" y={c.y + 28} width="224" height="8" rx="4" fill="var(--color-bg-nested)" />
          <rect x="598" y={c.y + 28} width={Math.round((c.paramPct / 100) * 224)} height="8" rx="4" fill="var(--color-accent)" />

          <text x="534" y={c.y + 51} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={MONO}>
            D {c.tokens}
          </text>
          <rect x="598" y={c.y + 43} width="224" height="8" rx="4" fill="var(--color-bg-nested)" />
          <rect x="598" y={c.y + 43} width={Math.round((c.dataPct / 100) * 224)} height="8" rx="4" fill={c.tone} />
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   03. GPT-1 → GPT-2 → GPT-3 Paradigm Shift (Log-Scale Param Bars, Aligned I/O)
   viewBox: 920 × 306
   ========================================================================== */
export function GptEvolutionSvg() {
  const gens = [
    {
      x: 20,
      year: '2018',
      name: 'GPT-1',
      params: '1.17 亿参数 (117M)',
      data: 'BooksCorpus（约 8 亿词）',
      paradigm: '每任务单独微调（Fine-tuning）',
      weight: '需标注数据并更新模型权重',
      inputLabel: '微调后推理输入',
      input: '"The plot was gripping and vivid."',
      output: '正面评价（换翻译需另训一套权重）',
      barW: 44,
      tone: 'var(--color-signal)',
      soft: 'var(--color-bg-surface)',
    },
    {
      x: 320,
      year: '2019',
      name: 'GPT-2',
      params: '15 亿参数 (1.5B · 13×)',
      data: 'WebText（40GB 网页文本）',
      paradigm: '零样本提示（Zero-Shot）',
      weight: '冻结权重，仅靠提示词引导续写',
      inputLabel: '零样本提示输入（论文原格式）',
      input: '"[英文报道正文] TL;DR:"',
      output: '自动续写该文章的英文摘要',
      barW: 128,
      tone: 'var(--color-signal)',
      soft: 'var(--color-bg-surface)',
    },
    {
      x: 620,
      year: '2020',
      name: 'GPT-3',
      params: '1,750 亿参数 (175B · 1,500×)',
      data: '约 3,000 亿 Token 混合语料',
      paradigm: '少样本上下文学习（Few-Shot ICL）',
      weight: '冻结权重，由上下文示例归纳规律',
      inputLabel: '少样本提示输入（论文原格式）',
      input: 'sea otter => loutre de mer | cheese =>',
      output: 'fromage（多项基准逼近任务微调）',
      barW: 244,
      tone: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 306"
      className="h-full w-full"
      role="img"
      aria-label="GPT-1 到 GPT-3 三代参数放大 1500 倍与适配范式从任务微调演进至零样本与少样本上下文学习全景对比"
    >
      <defs>
        <marker id="l02-evo-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="290" rx="16" fill="var(--color-bg-nested)" />

      {gens.map((g, idx) => (
        <g key={g.name}>
          <rect x={g.x} y="20" width="280" height="246" rx="14" fill={g.soft} />

          {/* Header */}
          <text x={g.x + 16} y="46" fill={g.tone} fontSize="15" fontWeight="800" fontFamily={MONO}>
            {g.name}
          </text>
          <text x={g.x + 264} y="45" textAnchor="end" fill="var(--color-text-muted)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            {g.year}
          </text>

          {/* Scale Bar (log10 proportion) */}
          <text x={g.x + 16} y="68" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            {g.params}
          </text>
          <rect x={g.x + 16} y="76" width="248" height="10" rx="5" fill="var(--color-bg-nested)" />
          <rect x={g.x + 16} y="76" width={g.barW} height="10" rx="5" fill={g.tone} />
          <text x={g.x + 16} y="102" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
            语料：{g.data}
          </text>

          {/* Paradigm & Weight Status */}
          <rect x={g.x + 14} y="114" width="252" height="46" rx="10" fill="var(--color-bg-nested)" />
          <text x={g.x + 24} y="133" fill={g.tone} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            {g.paradigm}
          </text>
          <text x={g.x + 24} y="151" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            {g.weight}
          </text>

          {/* Concrete Input -> Output */}
          <rect x={g.x + 14} y="170" width="252" height="82" rx="10" fill="var(--color-bg-nested)" />
          <text x={g.x + 24} y="189" fill="var(--color-text-muted)" fontSize="9" fontWeight="700" fontFamily={FONT}>
            {g.inputLabel}
          </text>
          <text x={g.x + 24} y="207" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="600" fontFamily={MONO}>
            {g.input}
          </text>
          <text x={g.x + 24} y="226" fill="var(--color-success)" fontSize="9" fontWeight="700" fontFamily={FONT}>
            模型输出
          </text>
          <text x={g.x + 24} y="243" fill="var(--color-success)" fontSize="10" fontWeight="700" fontFamily={FONT}>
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

      {/* Footer note */}
      <text x="460" y="286" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        注：参数条按对数比例绘制（117M → 1.5B → 175B 跨越三个数量级）；架构均保持 Decoder-only 主体不变
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. Base Model Three Fundamental Limitations → Subsequent Technical Routes
   viewBox: 920 × 296
   ========================================================================== */
export function Gpt3WallsSvg() {
  const rows = [
    {
      y: 52,
      badge: '局限 ① 仅做文本续写，不遵循指令',
      ask: '输入："法国首都是哪里？"',
      fail: '基座续写："2. 德国首都是哪里？3. 日本首都是哪里？"（按网页题库格式继续补全）',
      solve: '监督微调（SFT）与对话格式对齐',
      chapter: '→ 第 03 章：建立“用户提问—助手作答”范式',
    },
    {
      y: 132,
      badge: '局限 ② 概率拟合导致事实幻觉',
      ask: '输入："列出某冷门学者的博士论文年份"',
      fail: '基座输出：按常见传记语气生成看似连贯、实则虚构的年份与校名（无真伪校验机制）',
      solve: '偏好对齐（RLHF）+ 外部检索（RAG）',
      chapter: '→ 第 03 章 & 第 10 章：拒答校准与检索核验',
    },
    {
      y: 212,
      badge: '局限 ③ 知识截止且无法交互环境',
      ask: '输入："检查当前项目最新报错并跑测试"',
      fail: '无法执行：参数知识停在训练截止日，既无权限读取本地文件，也无法调用终端命令',
      solve: '工具调用（Tool Calling）+ Agent 运行时',
      chapter: '→ 第 04 章 & 第 05–14 章：现代 Agent 系统',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 296"
      className="h-full w-full"
      role="img"
      aria-label="纯预训练基座模型暴露的三大局限及其催生的后续技术路线"
    >
      <defs>
        <marker id="l02-wall-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="280" rx="16" fill="var(--color-bg-nested)" />

      {/* Column Headers */}
      <text x="26" y="34" fill="var(--color-danger)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        纯预训练基座模型（如 Base GPT-3）的三大典型局限
      </text>
      <text x="614" y="34" fill="var(--color-success)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        直接催生的后续技术路线
      </text>

      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left Failure Box */}
          <rect x="22" y={r.y} width="548" height="68" rx="12" fill="var(--color-danger-soft)" />
          <text x="36" y={r.y + 22} fill="var(--color-danger)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="232" y={r.y + 22} fill="var(--color-text-primary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
            {r.ask}
          </text>
          <rect x="34" y={r.y + 32} width="524" height="26" rx="8" fill="var(--color-bg-nested)" />
          <text x="46" y={r.y + 49} fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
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
          <text x="626" y={r.y + 26} fill="var(--color-success)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {r.solve}
          </text>
          <text x="626" y={r.y + 50} fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
            {r.chapter}
          </text>
        </g>
      ))}
    </svg>
  );
}
