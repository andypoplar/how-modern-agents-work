const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L02AspectId = 'training-temp' | 'scaling-chinchilla' | 'gpt-evolution' | 'gpt3-walls';
export type TrainStepId = 'forward' | 'loss' | 'backprop' | 'gd';
export type ScalingPresetId = 'gpt3' | 'chinchilla' | 'llama3';
export type GptGenId = 'gpt1' | 'gpt2' | 'gpt3';
export type WallCaseId = 'instruction' | 'alignment' | 'cutoff';

const RAW_LOGITS = [
  { word: 'mat', logit: 3.2, isGold: true },
  { word: 'floor', logit: 2.8, isGold: false },
  { word: 'roof', logit: 1.5, isGold: false },
  { word: 'sky', logit: 0.2, isGold: false },
] as const;

function computeSoftmax(temperature: number): number[] {
  const scaled = RAW_LOGITS.map((item) => item.logit / temperature);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  return exps.map((v) => v / sum);
}

/* ==========================================================================
   01. 4-Step Training Loop + Real-Time Temperature Softmax Meter
   ========================================================================== */
export function TrainingAndTempSvg({
  trainStep,
  temperature,
}: {
  trainStep: TrainStepId;
  temperature: number;
}) {
  const probs = computeSoftmax(temperature);
  const goldProb = probs[0];
  // Cross-entropy Loss during training is ALWAYS evaluated on raw logits (T = 1.0)
  const trainGoldProb = computeSoftmax(1.0)[0];
  const lossVal = -Math.log(Math.max(trainGoldProb, 1e-6));

  const steps: { id: TrainStepId; num: string; title: string; sub: string; x: number }[] = [
    { id: 'forward', num: '01', title: 'Forward Pass', sub: '算 logits 分布', x: 24 },
    { id: 'loss', num: '02', title: '交叉熵 Loss', sub: '-log P(正确词)', x: 174 },
    { id: 'backprop', num: '03', title: 'Backprop', sub: '链式求导算梯度', x: 324 },
    { id: 'gd', num: '04', title: 'Gradient Descent', sub: 'W ← W - lr·∇', x: 474 },
  ];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="大模型训练四步闭环与 Temperature 概率分布实时图解"
    >
      <defs>
        <marker id="l02-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Top 4-Step Closed Loop */}
      <rect x="16" y="14" width="608" height="106" rx="16" fill="var(--color-bg-nested)" />
      {steps.map((s, idx) => {
        const active = s.id === trainStep;
        return (
          <g key={s.id}>
            <rect
              x={s.x}
              y="32"
              width="138"
              height="68"
              rx="12"
              fill={active ? 'var(--color-accent)' : 'var(--color-bg-surface)'}
            />
            <text
              x={s.x + 12}
              y="52"
              fill={active ? 'rgba(255,255,255,0.85)' : 'var(--color-accent)'}
              fontSize="10"
              fontWeight="700"
              fontFamily={MONO}
            >
              STEP {s.num}
            </text>
            <text
              x={s.x + 12}
              y="72"
              fill={active ? '#ffffff' : 'var(--color-text-primary)'}
              fontSize="12.5"
              fontWeight="700"
              fontFamily={FONT}
            >
              {s.title}
            </text>
            <text
              x={s.x + 12}
              y="90"
              fill={active ? 'rgba(255,255,255,0.82)' : 'var(--color-text-muted)'}
              fontSize="10"
              fontFamily={MONO}
            >
              {s.sub}
            </text>
            {idx < 3 && (
              <line
                x1={s.x + 139}
                y1="66"
                x2={s.x + 148}
                y2="66"
                stroke="var(--color-accent)"
                strokeWidth="2"
                markerEnd="url(#l02-arr)"
              />
            )}
          </g>
        );
      })}

      {/* Middle: Interactive Softmax(logits / T) Probability Bars */}
      <rect x="16" y="134" width="376" height="206" rx="16" fill="var(--color-bg-nested)" />
      <text x="34" y="160" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        输入："The cat sat on the ___"
      </text>
      <text x="376" y="160" textAnchor="end" fill="var(--color-accent)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        T = {temperature.toFixed(1)}
      </text>

      {RAW_LOGITS.map((item, idx) => {
        const p = probs[idx];
        const y = 182 + idx * 38;
        const barW = Math.max(4, Math.round(p * 204));
        return (
          <g key={item.word}>
            <text
              x="34"
              y={y + 16}
              fill={item.isGold ? 'var(--color-success)' : 'var(--color-text-secondary)'}
              fontSize="12"
              fontWeight={item.isGold ? '700' : '600'}
              fontFamily={MONO}
            >
              {item.word}
            </text>
            <text x="86" y={y + 16} fill="var(--color-text-muted)" fontSize="10.5" fontFamily={MONO}>
              ({item.logit.toFixed(1)})
            </text>
            <rect x="128" y={y + 3} width="204" height="18" rx="9" fill="var(--color-bg-surface)" />
            <rect
              x="128"
              y={y + 3}
              width={barW}
              height="18"
              rx="9"
              fill={item.isGold ? 'var(--color-success)' : 'var(--color-signal)'}
            />
            <text
              x="376"
              y={y + 16}
              textAnchor="end"
              fill={item.isGold ? 'var(--color-success)' : 'var(--color-text-primary)'}
              fontSize="11.5"
              fontWeight="700"
              fontFamily={MONO}
            >
              {(p * 100).toFixed(1)}%
            </text>
          </g>
        );
      })}

      {/* Right Box: Live Loss & Backprop/GD Numerical Readout */}
      <rect x="404" y="134" width="220" height="206" rx="16" fill="var(--color-bg-nested)" />
      {trainStep === 'forward' && (
        <g>
          <text x="420" y="162" fill="var(--color-accent)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            前向传播与 Temperature
          </text>
          <foreignObject x="420" y="174" width="188" height="70">
            <div
              style={{
                color: 'var(--color-text-secondary)',
                fontSize: '11.2px',
                lineHeight: '1.45',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {temperature <= 0.4
                ? '低温 (≤0.4)：差距放大，最高分词几乎垄断，适合代码/路由/JSON。'
                : temperature >= 1.3
                  ? '高温 (≥1.3)：分布拉平，低分词也有机会，更有创意但易跑偏。'
                  : '中温 (0.5~1.2)：兼顾准确与自然度，适合日常对话与写作。'}
            </div>
          </foreignObject>
          <rect x="420" y="252" width="188" height="68" rx="10" fill="var(--color-bg-surface)" />
          <text x="432" y="274" fill="var(--color-text-muted)" fontSize="10" fontFamily={MONO}>
            Softmax(logits ÷ T)
          </text>
          <text x="432" y="294" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
            mat: {(RAW_LOGITS[0].logit / temperature).toFixed(1)} → {(goldProb * 100).toFixed(1)}%
          </text>
          <text x="432" y="311" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={MONO}>
            floor: {(RAW_LOGITS[1].logit / temperature).toFixed(1)} → {(probs[1] * 100).toFixed(1)}%
          </text>
        </g>
      )}

      {trainStep === 'loss' && (
        <g>
          <text x="420" y="162" fill="var(--color-warning)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            交叉熵 Loss = −log(P_gold)
          </text>
          <rect x="420" y="176" width="188" height="62" rx="10" fill="var(--color-warning-soft)" />
          <text x="514" y="198" textAnchor="middle" fill="var(--color-warning)" fontSize="10.5" fontFamily={MONO}>
            训练固定 T=1.0 · P(mat)={(trainGoldProb * 100).toFixed(1)}%
          </text>
          <text x="514" y="222" textAnchor="middle" fill="var(--color-warning)" fontSize="16.5" fontWeight="700" fontFamily={MONO}>
            Loss = {lossVal.toFixed(3)}
          </text>
          <text x="420" y="258" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            • P = 1.00 → Loss = 0.00
          </text>
          <text x="420" y="278" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
            • P = 0.50 → Loss = 0.69
          </text>
          <text x="420" y="298" fill="var(--color-danger)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
            • P = 0.01 → Loss = 4.60（重罚）
          </text>
          <text x="420" y="320" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
            注：Temperature 仅在推理采样生效
          </text>
        </g>
      )}

      {trainStep === 'backprop' && (
        <g>
          <text x="420" y="162" fill="var(--color-signal)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            Backprop：只算梯度不改权重
          </text>
          <foreignObject x="420" y="172" width="188" height="44">
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '10.8px', lineHeight: '1.4', fontFamily: 'var(--font-sans)' }}>
              从 Loss 反向穿过 Layer 96 → Layer 1，用链式法则算每个参数的责任：
            </div>
          </foreignObject>
          <rect x="420" y="222" width="188" height="100" rx="10" fill="var(--color-bg-surface)" />
          <text x="434" y="246" fill="var(--color-danger)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            ∇Wq[0][0] = +0.023
          </text>
          <text x="434" y="264" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
            增大它让 Loss 升 → 应减小
          </text>
          <text x="434" y="290" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            ∇Wq[0][1] = −0.051
          </text>
          <text x="434" y="308" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
            增大它让 Loss 降 → 应增大
          </text>
        </g>
      )}

      {trainStep === 'gd' && (
        <g>
          <text x="420" y="162" fill="var(--color-success)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            Gradient Descent：迈步更新
          </text>
          <text x="420" y="182" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={MONO}>
            W ← W − lr × 梯度 (lr=0.01)
          </text>
          <rect x="420" y="194" width="188" height="86" rx="10" fill="var(--color-success-soft)" />
          <text x="432" y="216" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
            0.500 − 0.01×(+0.023)
          </text>
          <text x="432" y="233" fill="var(--color-success)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
            = 0.4998 ↓
          </text>
          <text x="432" y="255" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
            −0.200 − 0.01×(−0.051)
          </text>
          <text x="432" y="272" fill="var(--color-success)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
            = −0.1995 ↑
          </text>
          <foreignObject x="420" y="286" width="188" height="44">
            <div style={{ color: 'var(--color-text-muted)', fontSize: '10px', lineHeight: '1.35', fontFamily: 'var(--font-sans)' }}>
              lr 过大易震荡跨过最优点，过小收敛极慢；训练常先 Warmup 再余弦衰减。
            </div>
          </foreignObject>
        </g>
      )}

      {/* Bottom: One Sentence = Multiple Parallel Next-Token Signals */}
      <rect x="16" y="354" width="608" height="92" rx="16" fill="var(--color-bg-nested)" />
      <text x="34" y="380" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
        一句 6 词的话，一次前向同时产生 5 个自监督训练样本（平均 Loss）：
      </text>
      {[
        { x: 34, ctx: 'The', pred: 'cat' },
        { x: 152, ctx: 'The cat', pred: 'sat' },
        { x: 270, ctx: '… sat', pred: 'on' },
        { x: 388, ctx: '… on', pred: 'the' },
        { x: 506, ctx: '… the', pred: 'mat' },
      ].map((pair) => (
        <g key={pair.pred}>
          <rect x={pair.x} y="394" width="106" height="36" rx="10" fill="var(--color-bg-surface)" />
          <text x={pair.x + 53} y="416" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={MONO}>
            {pair.ctx} →{' '}
            <tspan fill="var(--color-accent)" fontWeight="700">
              {pair.pred}
            </tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   02. Scaling Laws, Chinchilla 20x Balance & Emergent Capabilities
   ========================================================================== */
const SCALING_PRESETS: Record<
  ScalingPresetId,
  {
    name: string;
    params: string;
    tokens: string;
    ratio: string;
    paramPct: number;
    dataPct: number;
    tone: string;
    soft: string;
    verdict: string;
    pointX: number;
    pointY: number;
  }
> = {
  gpt3: {
    name: 'GPT-3 (2020 · 欠训练)',
    params: '175B 参数',
    tokens: '300B Token',
    ratio: '1.7 tok / param',
    paramPct: 86,
    dataPct: 24,
    tone: 'var(--color-warning)',
    soft: 'var(--color-warning-soft)',
    verdict: '参数堆得过大、语料喂得太少，同等算力预算下大量参数未充分训练（落在最优前沿上方）。',
    pointX: 196,
    pointY: 126,
  },
  chinchilla: {
    name: 'Chinchilla (2022 · 训练算力最优)',
    params: '70B 参数',
    tokens: '1.4T Token',
    ratio: '20 tok / param',
    paramPct: 54,
    dataPct: 58,
    tone: 'var(--color-success)',
    soft: 'var(--color-success-soft)',
    verdict: 'DeepMind 证明同等算力下 20:1 配比 Loss 显著更低——70B 全面反超 175B/280B 模型。',
    pointX: 251,
    pointY: 172,
  },
  llama3: {
    name: 'LLaMA-3 8B (2024 · 推理成本最优)',
    params: '8B 参数',
    tokens: '15T Token',
    ratio: '1,875 tok / param',
    paramPct: 22,
    dataPct: 94,
    tone: 'var(--color-signal)',
    soft: 'var(--color-signal-soft)',
    verdict: '工业界有意打破 Chinchilla 上限超量喂数据，换取小模型极低推理显存与极高吞吐。',
    pointX: 332,
    pointY: 195,
  },
};

export function ScalingChinchillaSvg({ preset }: { preset: ScalingPresetId }) {
  const info = SCALING_PRESETS[preset];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="Scaling Laws 幂律下降曲线与 Chinchilla 参数数据配比图"
    >
      {/* Top Left: Power-Law Loss Curve */}
      <rect x="16" y="14" width="388" height="244" rx="16" fill="var(--color-bg-nested)" />
      <text x="34" y="42" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        Scaling Laws：Loss ∝ 1 / C^α（双对数直线）
      </text>
      <text x="34" y="62" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={MONO}>
        算力 C ≈ 6 × 参数量 N × 数据量 D
      </text>

      {/* Axes */}
      <line x1="60" y1="84" x2="60" y2="222" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <line x1="60" y1="222" x2="384" y2="222" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <text x="52" y="96" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
        高 Loss
      </text>
      <text x="52" y="218" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
        低
      </text>
      <text x="380" y="242" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
        有效训练规模 (log scale) →
      </text>

      {/* Smooth power-law DOWNWARD Loss curve (top-left high Loss -> bottom-right low Loss) */}
      <path
        d="M 74 102 Q 186 162, 372 204"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Highlight current preset on curve */}
      <circle cx={info.pointX} cy={info.pointY} r="8" fill={info.tone} />
      <circle cx={info.pointX} cy={info.pointY} r="15" fill={info.tone} opacity="0.2" />
      <text x={info.pointX} y={info.pointY - 16} textAnchor="middle" fill={info.tone} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        {preset === 'gpt3' ? 'GPT-3（欠训练偏高）' : preset === 'chinchilla' ? 'Chinchilla 最优' : 'LLaMA-3 8B'}
      </text>

      {/* Top Right: Emergent Capabilities Step */}
      <rect x="416" y="14" width="208" height="244" rx="16" fill="var(--color-bg-nested)" />
      <text x="432" y="42" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
        能力涌现（Emergence）
      </text>
      <text x="432" y="62" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
        Loss 平滑下降，复杂任务准确率阶跃
      </text>
      <line x1="446" y1="218" x2="604" y2="218" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <line x1="446" y1="90" x2="446" y2="218" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <text x="441" y="100" textAnchor="end" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        准确
      </text>
      <text x="441" y="216" textAnchor="end" fill="var(--color-text-muted)" fontSize="9" fontFamily={MONO}>
        0%
      </text>
      {/* Step curve (accuracy going UP) */}
      <path
        d="M 452 208 L 518 204 C 528 202, 536 114, 550 110 L 596 106"
        fill="none"
        stroke="var(--color-success)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line x1="532" y1="96" x2="532" y2="218" stroke="var(--color-warning)" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="532" y="90" textAnchor="middle" fill="var(--color-warning)" fontSize="9.5" fontWeight="700" fontFamily={MONO}>
        涌现阈值 (~100B)
      </text>
      <text x="478" y="236" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
        GPT-2 (1.5B)
      </text>
      <text x="568" y="236" textAnchor="middle" fill="var(--color-success)" fontSize="9.5" fontWeight="700" fontFamily={MONO}>
        GPT-3 (175B)
      </text>

      {/* Bottom: Parameter vs Data Balance Inspector */}
      <rect x="16" y="272" width="608" height="174" rx="16" fill={info.soft} />
      <text x="36" y="302" fill={info.tone} fontSize="14" fontWeight="700" fontFamily={FONT}>
        {info.name}
      </text>
      <text x="604" y="302" textAnchor="end" fill={info.tone} fontSize="12" fontWeight="700" fontFamily={MONO}>
        数据参数比：{info.ratio}
      </text>

      {/* Param bar */}
      <text x="36" y="336" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
        模型参数量 N
      </text>
      <rect x="148" y="323" width="320" height="18" rx="9" fill="var(--color-bg-nested)" />
      <rect x="148" y="323" width={Math.round((info.paramPct / 100) * 320)} height="18" rx="9" fill="var(--color-accent)" />
      <text x="604" y="336" textAnchor="end" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        {info.params}
      </text>

      {/* Data bar */}
      <text x="36" y="372" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
        训练数据量 D
      </text>
      <rect x="148" y="359" width="320" height="18" rx="9" fill="var(--color-bg-nested)" />
      <rect x="148" y="359" width={Math.round((info.dataPct / 100) * 320)} height="18" rx="9" fill={info.tone} />
      <text x="604" y="372" textAnchor="end" fill={info.tone} fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        {info.tokens}
      </text>

      {/* Verdict */}
      <rect x="36" y="394" width="568" height="36" rx="10" fill="var(--color-bg-nested)" />
      <text x="50" y="417" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="500" fontFamily={FONT}>
        {info.verdict}
      </text>
    </svg>
  );
}

/* ==========================================================================
   03. GPT-1 -> GPT-2 -> GPT-3 Paradigm Jump
   ========================================================================== */
const GPT_SPECS: Record<
  GptGenId,
  {
    year: string;
    name: string;
    params: string;
    data: string;
    paradigm: string;
    weightUpdate: string;
    prompt: string;
    output: string;
    breakthrough: string;
    barW: number;
  }
> = {
  gpt1: {
    year: '2018',
    name: 'GPT-1',
    params: '117M',
    data: 'BooksCorpus (800M 词)',
    paradigm: 'Pre-train → 每任务单独 Fine-tune',
    weightUpdate: '需要更新权重（ΔW ≠ 0）',
    prompt: '[分类头 + 几千条标注数据微调后] 输入：电影太精彩了',
    output: '输出：正面情绪（94%） · 但换做翻译就得重训一个模型',
    breakthrough: '验证“只用 Decoder 自回归预训练 + 下游微调”路线跑通。',
    barW: 40,
  },
  gpt2: {
    year: '2019',
    name: 'GPT-2',
    params: '1.5B (13×)',
    data: 'WebText (40GB)',
    paradigm: 'Zero-Shot（不改参数直接给提示）',
    weightUpdate: '权重冻结（ΔW = 0）',
    prompt: 'Translate English to French: cheese => ',
    output: '输出：fromage · 文末加 "TL;DR:" 就能直接总结',
    breakthrough: '首次证明规模堆大后无需微调即可零样本泛化，但仍在“续写”而非听指令。',
    barW: 136,
  },
  gpt3: {
    year: '2020',
    name: 'GPT-3',
    params: '175B (1500×)',
    data: '570GB 混合语料 (300B tok)',
    paradigm: 'Few-Shot / 上下文学习 (ICL)',
    weightUpdate: '权重冻结（ΔW = 0，推理时即时学习）',
    prompt: '苹果 → apple | 猫 → cat | 狗 → ',
    output: '输出：dog（10-Shot 准确率 85%，逼近专门微调的 90%）',
    breakthrough: '涌现上下文学习（ICL）与多位数算术，确立通用大模型时代；单次训练约 $4.6M。',
    barW: 332,
  },
};

export function GptEvolutionSvg({ gen }: { gen: GptGenId }) {
  const cur = GPT_SPECS[gen];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label={`GPT 三代规模与任务范式演进：${cur.name}`}
    >
      {/* Top: 3-Gen Log-Scale Bars */}
      <rect x="16" y="14" width="608" height="170" rx="16" fill="var(--color-bg-nested)" />
      <text x="34" y="42" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        三年参数暴涨 1,500 倍（对数刻度直观对比）
      </text>

      {(['gpt1', 'gpt2', 'gpt3'] as const).map((id, idx) => {
        const g = GPT_SPECS[id];
        const active = id === gen;
        const y = 62 + idx * 38;
        return (
          <g key={id}>
            <text
              x="34"
              y={y + 18}
              fill={active ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
              fontSize="12"
              fontWeight={active ? '700' : '600'}
              fontFamily={MONO}
            >
              {g.name} ({g.year})
            </text>
            <rect x="148" y={y + 3} width="350" height="22" rx="11" fill="var(--color-bg-surface)" />
            <rect
              x="148"
              y={y + 3}
              width={g.barW}
              height="22"
              rx="11"
              fill={active ? 'var(--color-accent)' : 'var(--color-signal)'}
              opacity={active ? 1 : 0.35}
            />
            <text
              x="510"
              y={y + 18}
              fill={active ? 'var(--color-accent)' : 'var(--color-text-muted)'}
              fontSize="11"
              fontWeight="700"
              fontFamily={MONO}
            >
              {g.params}
            </text>
          </g>
        );
      })}

      {/* Bottom: Selected Generation Inspector */}
      <rect x="16" y="198" width="608" height="248" rx="16" fill="var(--color-accent-soft)" />
      <text x="36" y="226" fill="var(--color-accent)" fontSize="14.5" fontWeight="700" fontFamily={FONT}>
        {cur.name}（{cur.year}）· {cur.paradigm}
      </text>
      <text x="36" y="245" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={MONO}>
        训练语料：{cur.data}
      </text>

      {/* Weight update status chip */}
      <rect x="36" y="258" width="286" height="32" rx="10" fill="var(--color-bg-nested)" />
      <text x="50" y="278" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        参数状态：{cur.weightUpdate}
      </text>

      <rect x="332" y="258" width="272" height="32" rx="10" fill="var(--color-bg-nested)" />
      <text x="346" y="278" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        {gen === 'gpt1' ? '范式：专模专用' : gen === 'gpt2' ? '范式：零样本提示' : '范式：上下文即程序 (ICL)'}
      </text>

      {/* Prompt & Output Box */}
      <rect x="36" y="302" width="568" height="80" rx="12" fill="var(--color-bg-nested)" />
      <text x="52" y="328" fill="var(--color-text-muted)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        PROMPT INPUT
      </text>
      <text x="150" y="328" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {cur.prompt}
      </text>
      <text x="52" y="362" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        MODEL OUTPUT
      </text>
      <text x="150" y="362" fill="var(--color-success)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        {cur.output}
      </text>

      <rect x="36" y="394" width="568" height="38" rx="10" fill="var(--color-bg-nested)" />
      <text x="52" y="418" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
        核心里程碑：{cur.breakthrough}
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. The Three Walls Exposed by Base GPT-3 -> Subsequent Solutions
   ========================================================================== */
const WALL_CASES: Record<
  WallCaseId,
  {
    title: string;
    userPrompt: string;
    baseOutput: string;
    rootCause: string;
    nextEra: string;
    bridgeNote: string;
  }
> = {
  instruction: {
    title: '墙 ① 指令遵循缺失（只会续写，不会回答）',
    userPrompt: '用户问："法国首都是哪里？"',
    baseOutput: 'Base GPT-3 续写："...是一个历史悠久的问题。法国位于西欧，面积约 55 万平方公里，以下将列出 10 个关于法国的地理测验题：2. 德国首都是哪里？"',
    rootCause: '预训练目标只是「预测互联网文本下一个词」，它在模仿试卷或百科文章继续往下写，而非把你当提问者来服务。',
    nextEra: '2022 · InstructGPT / SFT（监督微调教对话格式）',
    bridgeNote: '进入 L3：如何用数万条示范对话教会模型“助手角色”',
  },
  alignment: {
    title: '墙 ② 对齐缺口与自信幻觉（Alignment & Hallucination）',
    userPrompt: '用户问："给我总结《2019 深度量子浏览器》这篇论文的三大结论"',
    baseOutput: 'Base GPT-3 编造："该论文由 MIT 团队发表，提出了三大核心结论：1. 量子缓存延迟降低 74%……"（完全凭空捏造）',
    rootCause: '互联网语料本身充满谬误与噪声；模型追求的是“语言统计上像真的”，与人类的“有用、诚实、无害”目标不一致。',
    nextEra: '2022–2023 · RLHF / DPO 对齐 + RAG 检索溯源',
    bridgeNote: '进入 L3 & 05 记忆检索：对齐排序 + 外部知识校验',
  },
  cutoff: {
    title: '墙 ③ 知识截止与无外部行动力（Knowledge Cutoff）',
    userPrompt: '用户问："帮我查一下今天生产库里最新的报错日志并修复它"',
    baseOutput: 'Base GPT-3 瘫痪：知识冻结在训练截止日期，既看不到今天的新闻与本地代码，也没办法执行命令、读写文件或验证真假。',
    rootCause: '静态权重矩阵是一个只读压缩包——模型既不知道截止日期之后发生了什么，也“不知道自己不知道”。',
    nextEra: '2023–2026 · 实时搜索 / Native Tool Calling / MCP / Agent Loop',
    bridgeNote: '直通下篇 01~07：给大模型装上工具、状态循环与安全沙箱',
  },
};

export function Gpt3WallsSvg({ wall }: { wall: WallCaseId }) {
  const cur = WALL_CASES[wall];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label={`GPT-3 基座模型暴露的问题：${cur.title}`}
    >
      <defs>
        <marker id="l02-wall-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      {/* Top: Base Model Failure Simulation */}
      <rect x="16" y="14" width="608" height="238" rx="16" fill="var(--color-danger-soft)" />
      <text x="36" y="44" fill="var(--color-danger)" fontSize="14" fontWeight="700" fontFamily={FONT}>
        {cur.title}
      </text>

      <rect x="36" y="62" width="568" height="40" rx="10" fill="var(--color-bg-nested)" />
      <text x="52" y="87" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        {cur.userPrompt}
      </text>

      <rect x="36" y="114" width="568" height="66" rx="12" fill="var(--color-bg-nested)" />
      <text x="52" y="138" fill="var(--color-danger)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        PRE-TRAINED BASE MODEL（未对齐基座的真实输出）
      </text>
      <foreignObject x="52" y="144" width="538" height="34">
        <div
          style={{
            color: 'var(--color-text-secondary)',
            fontSize: '11.5px',
            lineHeight: '1.35',
            fontFamily: 'var(--font-sans)',
          }}
        >
          {cur.baseOutput}
        </div>
      </foreignObject>

      <rect x="36" y="192" width="568" height="46" rx="10" fill="var(--color-bg-surface)" />
      <foreignObject x="50" y="198" width="540" height="36">
        <div
          style={{
            color: 'var(--color-text-secondary)',
            fontSize: '11px',
            lineHeight: '1.4',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <strong style={{ color: 'var(--color-text-primary)' }}>病根：</strong>
          {cur.rootCause}
        </div>
      </foreignObject>

      {/* Causal Arrow Down */}
      <line x1="320" y1="256" x2="320" y2="294" stroke="var(--color-success)" strokeWidth="2.5" markerEnd="url(#l02-wall-arr)" />
      <rect x="210" y="262" width="220" height="24" rx="12" fill="var(--color-bg-nested)" />
      <text x="320" y="278" textAnchor="middle" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        直接催生下一阶段技术突破
      </text>

      {/* Bottom: Solution Roadmap */}
      <rect x="16" y="302" width="608" height="144" rx="16" fill="var(--color-success-soft)" />
      <text x="36" y="334" fill="var(--color-success)" fontSize="14" fontWeight="700" fontFamily={FONT}>
        解法路线：{cur.nextEra}
      </text>
      <text x="36" y="360" fill="var(--color-text-secondary)" fontSize="12" fontFamily={FONT}>
        {cur.bridgeNote}
      </text>

      {/* Mini roadmap pills */}
      {[
        { x: 36, label: '对齐 → RLHF / DPO', active: wall === 'instruction' || wall === 'alignment' },
        { x: 224, label: '幻觉 → RAG / 外部校验', active: wall === 'alignment' },
        { x: 422, label: '实效 → Tool Calling / Agent', active: wall === 'cutoff' },
      ].map((p) => (
        <g key={p.label}>
          <rect
            x={p.x}
            y="386"
            width="178"
            height="38"
            rx="19"
            fill={p.active ? 'var(--color-success)' : 'var(--color-bg-nested)'}
          />
          <text
            x={p.x + 89}
            y="409"
            textAnchor="middle"
            fill={p.active ? 'var(--color-bg-canvas)' : 'var(--color-text-secondary)'}
            fontSize="11.5"
            fontWeight="700"
            fontFamily={FONT}
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
