const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L01AspectId =
  | 'rnn-vs-transformer'
  | 'attention-7-steps'
  | 'position-rope'
  | 'encoder-decoder-split';

export type ArchRouteId = 'encoder' | 'enc-dec' | 'decoder';

/* ==========================================================================
   01. RNN Single Fixed Memory Box (Overwrite) vs Transformer Self-Attention
   ========================================================================== */
export const L01_EXAMPLE_WORDS = ['猫', '追', '狗', '穿过', '花园', '三条街', '因为', '它'] as const;

interface MemorySegment {
  label: string;
  pct: number;
  tone: 'cat' | 'mid' | 'recent' | 'current';
}

const RNN_MEMORY_BY_STEP: {
  summaryNote: string;
  catPct: number;
  segments: MemorySegment[];
}[] = [
  {
    summaryNote: '读入第 1 个词，隐状态向量中 100% 承载「猫」的信息',
    catPct: 100,
    segments: [{ label: '猫 100%', pct: 100, tone: 'cat' }],
  },
  {
    summaryNote: '「追」并入同一隐状态向量，原有「猫」的信息占比被压缩',
    catPct: 54,
    segments: [
      { label: '猫 54%', pct: 54, tone: 'cat' },
      { label: '追 46%', pct: 46, tone: 'current' },
    ],
  },
  {
    summaryNote: '「狗」继续并入同一隐状态向量，早期信息占比进一步下降',
    catPct: 34,
    segments: [
      { label: '猫 34%', pct: 34, tone: 'cat' },
      { label: '追 28%', pct: 28, tone: 'recent' },
      { label: '狗 38%', pct: 38, tone: 'current' },
    ],
  },
  {
    summaryNote: '向量维度恒定，「穿过」写入后「猫」仅剩 22%',
    catPct: 22,
    segments: [
      { label: '猫 22%', pct: 22, tone: 'cat' },
      { label: '追·狗 38%', pct: 38, tone: 'mid' },
      { label: '穿过 40%', pct: 40, tone: 'current' },
    ],
  },
  {
    summaryNote: '读入「花园」，句首「猫」的信息已衰减至 14%',
    catPct: 14,
    segments: [
      { label: '猫', pct: 14, tone: 'cat' },
      { label: '追·狗 24%', pct: 24, tone: 'mid' },
      { label: '穿过 24%', pct: 24, tone: 'recent' },
      { label: '花园 38%', pct: 38, tone: 'current' },
    ],
  },
  {
    summaryNote: '读入「三条街」，句首「猫」仅剩 9% 残余信号',
    catPct: 9,
    segments: [
      { label: '', pct: 9, tone: 'cat' },
      { label: '早期信息衰减 23%', pct: 23, tone: 'mid' },
      { label: '花园 26%', pct: 26, tone: 'recent' },
      { label: '三条街 42%', pct: 42, tone: 'current' },
    ],
  },
  {
    summaryNote: '读入「因为」，隐状态向量主要由近期词占据',
    catPct: 6,
    segments: [
      { label: '', pct: 6, tone: 'cat' },
      { label: '早期信息衰减 22%', pct: 22, tone: 'mid' },
      { label: '三条街 32%', pct: 32, tone: 'recent' },
      { label: '因为 40%', pct: 40, tone: 'current' },
    ],
  },
  {
    summaryNote: '读入「它」解析指代时，隐状态向量中「猫」仅剩 5%，难以准确还原',
    catPct: 5,
    segments: [
      { label: '', pct: 5, tone: 'cat' },
      { label: '早期信息高度衰减 21%', pct: 21, tone: 'mid' },
      { label: '三条街·因为 34%', pct: 34, tone: 'recent' },
      { label: '它 40%', pct: 40, tone: 'current' },
    ],
  },
];

// Attention weights when inspecting a word in Transformer (8 words)
const TRANSFORMER_FOCUS: Record<
  number,
  { weights: number[]; note: string; primaryTarget: number }
> = {
  0: {
    weights: [42, 34, 14, 3, 2, 2, 1, 2],
    primaryTarget: 1,
    note: '「猫」直接关联后续动作「追 (34%)」与对象「狗 (14%)」',
  },
  1: {
    weights: [44, 10, 38, 3, 1, 2, 1, 1],
    primaryTarget: 0,
    note: '「追」同时关联主语「猫 (44%)」与宾语「狗 (38%)」，明确主宾关系',
  },
  2: {
    weights: [18, 46, 26, 4, 2, 2, 1, 1],
    primaryTarget: 1,
    note: '「狗」重点关联动作「追 (46%)」，明确自身为动作承受方',
  },
  3: {
    weights: [16, 12, 8, 12, 34, 16, 1, 1],
    primaryTarget: 4,
    note: '「穿过」直接关联后续地点「花园 (34%)」与「三条街 (16%)」',
  },
  4: {
    weights: [6, 4, 4, 46, 18, 20, 1, 1],
    primaryTarget: 3,
    note: '「花园」重点关联「穿过 (46%)」与并列地点「三条街 (20%)」',
  },
  5: {
    weights: [5, 6, 4, 42, 26, 15, 1, 1],
    primaryTarget: 3,
    note: '「三条街」重点关联「穿过 (42%)」与「花园 (26%)」',
  },
  6: {
    weights: [18, 22, 10, 4, 2, 2, 16, 26],
    primaryTarget: 7,
    note: '「因为」连接前因动作「追 (22%)」与后续代词「它 (26%)」',
  },
  7: {
    weights: [68, 8, 14, 1, 1, 2, 4, 2],
    primaryTarget: 0,
    note: '「它」直接检索前文所有词向量，向句首「猫」分配 68% 权重，自动过滤中间修饰词',
  },
};

export function RnnVsTransformerSvg({
  rnnStep,
  attnFocusIdx,
  onSelectRnnStep,
  onSelectAttnFocus,
}: {
  rnnStep: number;
  attnFocusIdx: number;
  onSelectRnnStep: (idx: number) => void;
  onSelectAttnFocus: (idx: number) => void;
}) {
  const stepData = RNN_MEMORY_BY_STEP[rnnStep] ?? RNN_MEMORY_BY_STEP[7];
  const attnData = TRANSFORMER_FOCUS[attnFocusIdx] ?? TRANSFORMER_FOCUS[7];

  const catColor =
    stepData.catPct >= 34
      ? 'var(--color-success)'
      : stepData.catPct >= 14
        ? 'var(--color-warning)'
        : 'var(--color-danger)';

  // Compute segment x/width inside the single fixed 556px memory bar
  const barX = 42;
  const barW = 556;
  let cursor = barX;
  const renderedSegments = stepData.segments.map((seg) => {
    const w = Math.max(22, Math.round((seg.pct / 100) * barW));
    const item = { ...seg, x: cursor, w };
    cursor += w;
    return item;
  });
  // Snap last segment cleanly to bar end
  if (renderedSegments.length > 0) {
    const last = renderedSegments[renderedSegments.length - 1];
    last.w = Math.max(24, barX + barW - last.x);
  }

  const wordCenter = (idx: number) => 68 + idx * 72;

  return (
    <svg
      viewBox="0 0 640 546"
      className="h-full w-full"
      role="img"
      aria-label="以猫追狗穿过花园三条街因为它饿了为例，对比 RNN 串行覆盖更新单一隐状态向量与 Transformer 同时保留全句词向量并行计算"
    >
      <defs>
        <marker id="l01-muted-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
        <marker id="l01-accent-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker id="l01-warn-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-warning)" />
        </marker>
      </defs>

      {/* ================================================================
          TOP HALF: RNN — ONE SINGLE FIXED MEMORY BOX (OVERWRITTEN WORD BY WORD)
         ================================================================ */}
      <rect x="16" y="10" width="608" height="262" rx="16" fill="var(--color-bg-nested)" />

      <text x="34" y="36" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        RNN（循环神经网络）：串行逐词计算，反复覆盖更新单一隐状态向量
      </text>
      <text x="606" y="36" textAnchor="end" fill={catColor} fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        「猫」占比 {stepData.catPct}%
      </text>

      {/* 8 Words Serial Queue Strip (with explicit serial dependency arrows) */}
      {L01_EXAMPLE_WORDS.map((word, idx) => {
        const cx = wordCenter(idx);
        const isCurrent = idx === rnnStep;
        const isDone = idx < rnnStep;
        return (
          <g key={word}>
            <g
              onClick={() => onSelectRnnStep(idx)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={cx - 27}
                y="52"
                width="54"
                height="34"
                rx="10"
                fill={
                  isCurrent
                    ? 'var(--color-warning)'
                    : isDone
                      ? 'var(--color-bg-surface)'
                      : 'var(--color-bg-canvas)'
                }
                opacity={isDone ? 0.65 : 1}
              />
              <text
                x={cx}
                y="73"
                textAnchor="middle"
                fill={
                  isCurrent
                    ? 'var(--color-bg-canvas)'
                    : isDone
                      ? 'var(--color-text-muted)'
                      : 'var(--color-text-secondary)'
                }
                fontSize="11.8"
                fontWeight={isCurrent ? '700' : '600'}
                fontFamily={FONT}
              >
                {word}
              </text>
              <text
                x={cx}
                y="100"
                textAnchor="middle"
                fill={isCurrent ? 'var(--color-warning)' : 'var(--color-text-muted)'}
                fontSize="9.2"
                fontWeight={isCurrent ? '700' : '500'}
                fontFamily={FONT}
              >
                {isCurrent ? '当前词向量' : isDone ? '已并入' : '串行等待'}
              </text>
            </g>
            {idx < L01_EXAMPLE_WORDS.length - 1 && (
              <line
                x1={cx + 28}
                y1="69"
                x2={wordCenter(idx + 1) - 29}
                y2="69"
                stroke={idx < rnnStep ? 'var(--color-warning)' : 'var(--color-text-muted)'}
                strokeWidth="1.5"
                opacity={idx < rnnStep ? 0.85 : 0.45}
                markerEnd={idx < rnnStep ? 'url(#l01-warn-arr)' : 'url(#l01-muted-arr)'}
              />
            )}
          </g>
        );
      })}

      {/* Arrow pouring the current word vector INTO the single hidden state vector */}
      <line
        x1={wordCenter(rnnStep)}
        y1="106"
        x2={wordCenter(rnnStep)}
        y2="132"
        stroke="var(--color-warning)"
        strokeWidth="2.4"
        markerEnd="url(#l01-warn-arr)"
      />
      <text
        x={rnnStep <= 4 ? wordCenter(rnnStep) + 10 : wordCenter(rnnStep) - 10}
        y="123"
        textAnchor={rnnStep <= 4 ? 'start' : 'end'}
        fill="var(--color-warning)"
        fontSize="9.8"
        fontWeight="700"
        fontFamily={FONT}
      >
        覆盖更新向量
      </text>

      {/* THE ONE SINGLE FIXED-SIZE MEMORY BOX */}
      <rect x="34" y="136" width="572" height="72" rx="14" fill="var(--color-bg-surface)" />
      <text x="44" y="155" fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        隐状态向量（保存已读历史摘要的固定维度向量）— 维度恒定，新词并入会持续覆盖早期信息
      </text>

      {/* Stacked segments inside the ONE fixed box */}
      <rect x={barX} y="164" width={barW} height="34" rx="8" fill="var(--color-bg-nested)" />
      {renderedSegments.map((seg, idx) => {
        const fill =
          seg.tone === 'cat'
            ? catColor
            : seg.tone === 'current'
              ? 'var(--color-warning)'
              : seg.tone === 'recent'
                ? 'var(--color-signal-soft)'
                : 'var(--color-bg-nested)';
        const textFill =
          seg.tone === 'cat' || seg.tone === 'current'
            ? 'var(--color-bg-canvas)'
            : seg.tone === 'recent'
              ? 'var(--color-signal)'
              : 'var(--color-text-muted)';
        return (
          <g key={`${seg.tone}-${idx}`}>
            <rect
              x={seg.x + 1}
              y="165"
              width={Math.max(4, seg.w - 2)}
              height="32"
              rx="7"
              fill={fill}
            />
            {seg.label && seg.w >= 44 && (
              <text
                x={seg.x + seg.w / 2}
                y="185"
                textAnchor="middle"
                fill={textFill}
                fontSize="11"
                fontWeight="700"
                fontFamily={FONT}
              >
                {seg.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Symmetrical 2-line RNN summary bar (mirrors Transformer bottom bar) */}
      <rect x="34" y="216" width="572" height="44" rx="10" fill="var(--color-bg-surface)" />
      <text x="46" y="234" fill={rnnStep === 7 ? 'var(--color-danger)' : 'var(--color-text-primary)'} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        第 {rnnStep + 1}/8 步：{stepData.summaryNote}
      </text>
      <text x="46" y="250" fill="var(--color-warning)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
        ✗ 必须等上一词算完才能算下一词（串行阻塞） · 持续覆盖更新同一向量（早期词向量信息衰减）
      </text>

      {/* ================================================================
          BOTTOM HALF: TRANSFORMER — ALL WORDS KEPT INTACT, READ IN PARALLEL
         ================================================================ */}
      <rect x="16" y="286" width="608" height="250" rx="16" fill="var(--color-accent-soft)" />

      <text x="34" y="312" fill="var(--color-accent)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        Transformer（自注意力）：同时保留全部词向量，并行计算任意两词关联
      </text>
      <text x="606" y="312" textAnchor="end" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        点击任意词查看关注权重
      </text>

      {/* Primary attention arc cleanly in sky lane above all bars (never crosses bars/labels) */}
      {(() => {
        const fromX = wordCenter(attnFocusIdx);
        const toX = wordCenter(attnData.primaryTarget);
        const midX = (fromX + toX) / 2;
        const pillX = Math.max(34, Math.min(472, midX - 68));
        return (
          <g>
            <path
              d={`M ${fromX} 366 Q ${midX} 322, ${toX} 366`}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.6"
              markerEnd="url(#l01-accent-arr)"
            />
            <rect x={pillX} y="328" width="136" height="22" rx="11" fill="var(--color-bg-nested)" />
            <text x={pillX + 68} y="343" textAnchor="middle" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
              最关注「{L01_EXAMPLE_WORDS[attnData.primaryTarget]}」{attnData.weights[attnData.primaryTarget]}%
            </text>
          </g>
        );
      })()}

      {/* All 8 words side-by-side with live relevance bars above each word */}
      {L01_EXAMPLE_WORDS.map((word, idx) => {
        const cx = wordCenter(idx);
        const w = attnData.weights[idx];
        const isSelected = idx === attnFocusIdx;
        const isTopTarget = idx === attnData.primaryTarget;
        const barH = Math.max(5, Math.round((w / 70) * 42));
        return (
          <g
            key={word}
            onClick={() => onSelectAttnFocus(idx)}
            style={{ cursor: 'pointer' }}
          >
            {/* Relevance percentage bar above word */}
            <text
              x={cx}
              y={426 - barH - 5}
              textAnchor="middle"
              fill={isTopTarget ? 'var(--color-accent)' : 'var(--color-text-muted)'}
              fontSize="10"
              fontWeight={isTopTarget ? '700' : '600'}
              fontFamily={MONO}
            >
              {w}%
            </text>
            <rect
              x={cx - 12}
              y={426 - barH}
              width="24"
              height={barH}
              rx="6"
              fill={isTopTarget ? 'var(--color-accent)' : 'var(--color-signal)'}
              opacity={isTopTarget ? 1 : Math.max(0.22, w / 45)}
            />

            {/* Intact word card */}
            <rect
              x={cx - 30}
              y="434"
              width="60"
              height="36"
              rx="10"
              fill={isSelected ? 'var(--color-accent)' : 'var(--color-bg-nested)'}
            />
            <text
              x={cx}
              y="456"
              textAnchor="middle"
              fill={
                isSelected
                  ? '#ffffff'
                  : isTopTarget
                    ? 'var(--color-accent)'
                    : 'var(--color-text-primary)'
              }
              fontSize="12.5"
              fontWeight={isSelected || isTopTarget ? '700' : '600'}
              fontFamily={FONT}
            >
              {word}
            </text>
          </g>
        );
      })}

      {/* Bottom explanation bar inside Transformer */}
      <rect x="34" y="482" width="572" height="42" rx="10" fill="var(--color-bg-nested)" />
      <text x="46" y="500" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        {attnData.note}
      </text>
      <text x="46" y="516" fill="var(--color-success)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
        ✓ 每个词向量独立保留（不覆写历史） · 8 个词在 GPU 上同步并行计算（无需顺序等待）
      </text>
    </svg>
  );
}

/* ==========================================================================
   02. 7-Step Self-Attention Stepper ("it was tired") — 100% Exact Math
   ========================================================================== */
const TOKENS = ['it', 'was', 'tired'] as const;

const Q_VECS: number[][] = [
  [0.8, 0.6, 0.1, -0.2], // matches Step 5 Q_it
  [0.2, 0.3, 0.8, 0.4],
  [0.5, 0.7, -0.1, -0.3],
];
const K_VECS: number[][] = [
  [0.3, 0.9, -0.1, 0.5], // matches Step 5 K_it
  [0.4, 0.2, 0.6, 0.3],
  [0.8, 0.7, 0.2, -0.2],
];

function dotVec(a: number[], b: number[]): number {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

const RAW_SCORES: number[][] = Q_VECS.map((q) => K_VECS.map((k) => dotVec(q, k)));
const SCALED_SCORES: number[][] = RAW_SCORES.map((row) => row.map((v) => v / 2)); // d = 4, sqrt(4) = 2
const EXP_SCORES: number[][] = SCALED_SCORES.map((row) => row.map((v) => Math.exp(v)));
const EXP_SUMS: number[] = EXP_SCORES.map((row) => row.reduce((a, b) => a + b, 0));
const ATTN_WEIGHTS: number[][] = EXP_SCORES.map((row, ri) => row.map((v) => v / EXP_SUMS[ri]));

function fmtSigned(n: number): string {
  return n < 0 ? `(${n.toFixed(1)})` : n.toFixed(1);
}

export type Step7Mode = 'weighted-v' | 'scale-stack';

const STEP8_CANDIDATES = [
  { word: '␣so', id: 812, logit: 4.21, tone: 'var(--color-accent)' },
  { word: '␣and', id: 290, logit: 3.34, tone: 'var(--color-signal)' },
  { word: '.', id: 13, logit: 2.87, tone: 'var(--color-signal)' },
  { word: '␣banana', id: 18402, logit: -1.95, tone: 'var(--color-warning)' },
] as const;

export function Attention7StepsSvg({
  step,
  selectedToken,
  selectedCol,
  onSelectCell,
  step7Mode,
  temperature,
}: {
  step: number;
  selectedToken: 0 | 1 | 2;
  selectedCol: 0 | 1 | 2;
  onSelectCell: (row: 0 | 1 | 2, col: 0 | 1 | 2) => void;
  step7Mode: Step7Mode;
  temperature: 0 | 0.5 | 1 | 2;
}) {
  return (
    <svg
      viewBox="0 52 640 404"
      className="h-full w-full"
      role="img"
      aria-label={`Transformer 8步前向推演图解：当前第 ${step} 步`}
    >
      <defs>
        <marker id="l01-s-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker id="l01-sig-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-signal)" />
        </marker>
        <marker id="l01-suc-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      {/* Step-specific bespoke diagram */}
      {step === 1 && (
        <g>
          {/* Top Card: BPE Merge Cascade with Lossless Space Preservation */}
          <rect x="20" y="58" width="600" height="198" rx="16" fill="var(--color-bg-nested)" />
          <text x="38" y="82" fill="var(--color-text-primary)" fontSize="12.8" fontWeight="700" fontFamily={FONT}>
            Step 1 · Byte-level BPE（字节对编码）：按语料频率反复合并高频相邻对
          </text>
          <text x="38" y="100" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
            合并顺序完全由训练语料词频统计决定（无人工语法规则）；空格 ␣ 保留在后一词开头确保无损还原
          </text>

          {[
            { y: 112, label: '原始字符', chips: ['i', 't', '␣', 'w', 'a', 's', '␣', 't', 'i', 'r', 'e', 'd'] },
            { y: 150, label: '按频合并', chips: ['it', '␣w', 'as', '␣tir', 'ed'] },
            { y: 188, label: '最终 Tokens', chips: ['it', '␣was', '␣tired'] },
          ].map((row, rIdx) => (
            <g key={row.label}>
              <text x="38" y={row.y + 18} fill="var(--color-text-muted)" fontSize="11" fontWeight="600" fontFamily={FONT}>
                {row.label}
              </text>
              {row.chips.map((c, cIdx) => {
                const w = rIdx === 0 ? 32 : rIdx === 1 ? 78 : 124;
                const gap = rIdx === 0 ? 6 : rIdx === 1 ? 10 : 14;
                const cx = 128 + cIdx * (w + gap);
                return (
                  <g key={`${rIdx}-${cIdx}`}>
                    <rect
                      x={cx}
                      y={row.y}
                      width={w}
                      height="28"
                      rx="8"
                      fill={rIdx === 2 ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'}
                    />
                    <text
                      x={cx + w / 2}
                      y={row.y + 18}
                      textAnchor="middle"
                      fill={rIdx === 2 ? 'var(--color-accent)' : 'var(--color-text-primary)'}
                      fontSize="11.5"
                      fontWeight={rIdx === 2 ? '700' : '500'}
                      fontFamily={MONO}
                    >
                      {c}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}

          <text x="38" y="240" fill="var(--color-signal)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
            注：真实词表中空格记作特殊前缀符号（如 Ġwas / ▁was），拼接所有 Token 即可 100% 还原原句
          </text>

          {/* Bottom Card: High-freq vs Subword vs Unseen New Word vs Rare Character */}
          <rect x="20" y="268" width="600" height="180" rx="16" fill="var(--color-bg-nested)" />
          <text x="38" y="294" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            子词切分与 256 字节兜底：「能不能切分」取决于算法，「能不能理解」取决于语料
          </text>
          {[
            { y: 312, src: '"running"（高频）', res: '["running"]', note: '整词 1 Token，语义充分', tone: 'var(--color-success)' },
            { y: 344, src: '"tokenization"', res: '["token", "ization"]', note: '拆成常见词根，控词表大小', tone: 'var(--color-signal)' },
            { y: 376, src: '"AIGC"（新词）', res: '["AI", "GC"]', note: '能切分，但不认识专有名词', tone: 'var(--color-accent)' },
            { y: 408, src: '"龘"（生僻字）', res: '[0xE9, 0xBE, 0x98]', note: '退化为 UTF-8 三字节，零报错', tone: 'var(--color-warning)' },
          ].map((ex) => (
            <g key={ex.src}>
              <text x="38" y={ex.y + 14} fill="var(--color-text-secondary)" fontSize="11.2" fontFamily={MONO}>
                {ex.src}
              </text>
              <text x="196" y={ex.y + 14} fill={ex.tone} fontSize="11.2" fontWeight="700" fontFamily={MONO}>
                → {ex.res}
              </text>
              <text x="412" y={ex.y + 14} fill="var(--color-text-muted)" fontSize="10.8" fontFamily={FONT}>
                {ex.note}
              </text>
            </g>
          ))}
        </g>
      )}

      {step === 2 && (
        <g>
          <rect x="20" y="62" width="600" height="380" rx="16" fill="var(--color-bg-nested)" />
          <text x="40" y="92" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            Step 2 · 词表查号：把每个 Token 映射为整数行号 ID
          </text>
          <text x="40" y="114" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={FONT}>
            ID 本身不包含语义（1234 和 1235 没有任何相近关系），它只是下一步查 Embedding 表的行索引。
          </text>

          {[
            { tok: 'it', id: '1234', y: 150 },
            { tok: '␣was', id: '892', y: 230 },
            { tok: '␣tired', id: '4401', y: 310 },
          ].map((row) => (
            <g key={row.tok}>
              <rect x="64" y={row.y} width="128" height="52" rx="12" fill="var(--color-bg-surface)" />
              <text x="128" y={row.y + 31} textAnchor="middle" fill="var(--color-text-primary)" fontSize="14" fontWeight="700" fontFamily={MONO}>
                "{row.tok}"
              </text>
              <line x1="196" y1={row.y + 26} x2="262" y2={row.y + 26} stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l01-s-arr)" />
              <rect x="270" y={row.y} width="120" height="52" rx="12" fill="var(--color-bg-surface)" />
              <text x="330" y={row.y + 23} textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
                固定词表字典
              </text>
              <text x="330" y={row.y + 40} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily={MONO}>
                vocab.get()
              </text>
              <line x1="394" y1={row.y + 26} x2="460" y2={row.y + 26} stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l01-s-arr)" />
              <rect x="468" y={row.y} width="110" height="52" rx="12" fill="var(--color-accent-soft)" />
              <text x="523" y={row.y + 31} textAnchor="middle" fill="var(--color-accent)" fontSize="15" fontWeight="700" fontFamily={MONO}>
                {row.id}
              </text>
            </g>
          ))}

          <rect x="64" y="384" width="514" height="38" rx="10" fill="var(--color-bg-surface)" />
          <text x="321" y="408" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={MONO}>
            ["it", "␣was", "␣tired"] → [1234, 892, 4401]（不能直接算大小，仅作行索引）
          </text>
        </g>
      )}

      {step === 3 && (
        <g>
          <rect x="20" y="62" width="600" height="380" rx="16" fill="var(--color-bg-nested)" />
          <text x="40" y="92" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            Step 3 · 查 Embedding 表：整数 ID 变成稠密语义向量
          </text>
          <text x="40" y="114" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={FONT}>
            Embedding 表是训练中学出来的超大参数矩阵（词表大小 × 隐藏维度，这里用 4 维演示，真实常为 4096~12288 维）。
          </text>

          {[
            { id: 'Row 1234', tok: 'it', vec: [0.2, -0.5, 0.8, 0.1], y: 150 },
            { id: 'Row 892', tok: '␣was', vec: [0.6, -0.1, 0.3, 0.8], y: 230 },
            { id: 'Row 4401', tok: '␣tired', vec: [-0.3, 0.7, 0.2, -0.4], y: 310 },
          ].map((row) => (
            <g key={row.tok}>
              <rect x="44" y={row.y} width="128" height="54" rx="12" fill="var(--color-bg-surface)" />
              <text x="108" y={row.y + 23} textAnchor="middle" fill="var(--color-accent)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
                {row.id}
              </text>
              <text x="108" y={row.y + 41} textAnchor="middle" fill="var(--color-text-muted)" fontSize="11" fontFamily={MONO}>
                "{row.tok}"
              </text>
              <line x1="176" y1={row.y + 27} x2="218" y2={row.y + 27} stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l01-s-arr)" />
              {row.vec.map((v, vi) => (
                <g key={vi}>
                  <rect
                    x={228 + vi * 92}
                    y={row.y}
                    width="82"
                    height="54"
                    rx="10"
                    fill={v >= 0 ? 'var(--color-signal-soft)' : 'var(--color-warning-soft)'}
                  />
                  <text
                    x={269 + vi * 92}
                    y={row.y + 22}
                    textAnchor="middle"
                    fill="var(--color-text-muted)"
                    fontSize="9.5"
                    fontFamily={MONO}
                  >
                    d{vi}
                  </text>
                  <text
                    x={269 + vi * 92}
                    y={row.y + 41}
                    textAnchor="middle"
                    fill={v >= 0 ? 'var(--color-signal)' : 'var(--color-warning)'}
                    fontSize="13"
                    fontWeight="700"
                    fontFamily={MONO}
                  >
                    {v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1)}
                  </text>
                </g>
              ))}
            </g>
          ))}

          <rect x="44" y="384" width="542" height="38" rx="10" fill="var(--color-bg-surface)" />
          <text x="315" y="408" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
            句子矩阵 X（3 个词 × 4 维）— 此时各词向量仍孤立，尚未写入词序与上下文
          </text>
        </g>
      )}

      {step === 4 && (
        <g>
          <rect x="20" y="62" width="600" height="380" rx="16" fill="var(--color-bg-nested)" />
          <text x="40" y="92" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            Step 4 · 注入位置信息：让无序集合分清「猫追狗」与「狗追猫」
          </text>
          <text x="40" y="114" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={FONT}>
            原始方案用不同频率 sin/cos 算出同维度位置向量与词向量相加（现代大模型改在 Step 5 用 RoPE 旋转 Q/K）。
          </text>

          {[
            { pos: 0, tok: 'it', emb: '[0.2, -0.5, 0.8, 0.1]', pe: '[0.00, 1.00, 0.00, 1.00]', sum: '[0.20, 0.50, 0.80, 1.10]', y: 148 },
            { pos: 1, tok: '␣was', emb: '[0.6, -0.1, 0.3, 0.8]', pe: '[0.84, 0.54, 0.01, 1.00]', sum: '[1.44, 0.44, 0.31, 1.80]', y: 226 },
            { pos: 2, tok: '␣tired', emb: '[-0.3, 0.7, 0.2, -0.4]', pe: '[0.91, -0.42, 0.02, 1.00]', sum: '[0.61, 0.28, 0.22, 0.60]', y: 304 },
          ].map((r) => (
            <g key={r.pos}>
              <rect x="38" y={r.y} width="76" height="58" rx="10" fill="var(--color-bg-surface)" />
              <text x="76" y={r.y + 24} textAnchor="middle" fill="var(--color-accent)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
                位置 {r.pos}
              </text>
              <text x="76" y={r.y + 44} textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="600" fontFamily={MONO}>
                {r.tok}
              </text>

              <rect x="124" y={r.y} width="144" height="58" rx="10" fill="var(--color-bg-surface)" />
              <text x="196" y={r.y + 21} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
                词义向量 Emb
              </text>
              <text x="196" y={r.y + 42} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={MONO}>
                {r.emb}
              </text>

              <text x="279" y={r.y + 34} textAnchor="middle" fill="var(--color-accent)" fontSize="14" fontWeight="700" fontFamily={MONO}>
                +
              </text>

              <rect x="290" y={r.y} width="146" height="58" rx="10" fill="var(--color-signal-soft)" />
              <text x="363" y={r.y + 21} textAnchor="middle" fill="var(--color-signal)" fontSize="9.5" fontWeight="600" fontFamily={FONT}>
                位置向量 PE(sin/cos)
              </text>
              <text x="363" y={r.y + 42} textAnchor="middle" fill="var(--color-signal)" fontSize="10.5" fontWeight="600" fontFamily={MONO}>
                {r.pe}
              </text>

              <text x="447" y={r.y + 34} textAnchor="middle" fill="var(--color-text-muted)" fontSize="14" fontWeight="700" fontFamily={MONO}>
                =
              </text>

              <rect x="458" y={r.y} width="144" height="58" rx="10" fill="var(--color-accent-soft)" />
              <text x="530" y={r.y + 21} textAnchor="middle" fill="var(--color-accent)" fontSize="9.5" fontWeight="600" fontFamily={FONT}>
                混合输入向量
              </text>
              <text x="530" y={r.y + 42} textAnchor="middle" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                {r.sum}
              </text>
            </g>
          ))}

          <rect x="38" y="382" width="564" height="40" rx="10" fill="var(--color-bg-surface)" />
          <text x="320" y="406" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
            快频（d0/d1 步长 1 rad）+ 慢频（d2/d3 步长 0.01 rad）组合唯一标识位置，数值稳在 [-1, 1] 不淹没词义
          </text>
        </g>
      )}

      {step === 5 && (
        <g>
          <rect x="20" y="62" width="600" height="380" rx="16" fill="var(--color-bg-nested)" />
          <text x="40" y="92" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            Step 5 · 三路线性投影：同一条词向量变身 Q、K、V
          </text>

          {/* Source vector */}
          <rect x="180" y="114" width="280" height="54" rx="12" fill="var(--color-bg-surface)" />
          <text x="320" y="136" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            "it" 的输入向量 x（只有一份完整语义）
          </text>
          <text x="320" y="155" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={MONO}>
            [0.20, 0.50, 0.80, 1.10]
          </text>

          {/* 3 projection branches */}
          {[
            { x: 40, label: '× Wq（训练参数）', role: 'Q · Query', desc: '我在找什么？（如 it 找状态）', val: '[0.8, 0.6, 0.1, -0.2]', color: 'var(--color-accent)', soft: 'var(--color-accent-soft)', marker: 'url(#l01-s-arr)' },
            { x: 232, label: '× Wk（训练参数）', role: 'K · Key', desc: '检索标签（如 tired 是状态词）', val: '[0.3, 0.9, -0.1, 0.5]', color: 'var(--color-signal)', soft: 'var(--color-signal-soft)', marker: 'url(#l01-sig-arr)' },
            { x: 424, label: '× Wv（训练参数）', role: 'V · Value', desc: '交付内容（如「疲惫」语义）', val: '[0.7, -0.3, 0.4, 0.8]', color: 'var(--color-success)', soft: 'var(--color-success-soft)', marker: 'url(#l01-suc-arr)' },
          ].map((b) => (
            <g key={b.role}>
              <line x1="320" y1="168" x2={b.x + 88} y2="218" stroke={b.color} strokeWidth="2" markerEnd={b.marker} />
              <rect x={b.x + 14} y="182" width="148" height="24" rx="12" fill="var(--color-bg-surface)" />
              <text x={b.x + 88} y="198" textAnchor="middle" fill={b.color} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                {b.label}
              </text>
              <rect x={b.x} y="224" width="176" height="114" rx="14" fill={b.soft} />
              <text x={b.x + 88} y="252" textAnchor="middle" fill={b.color} fontSize="14" fontWeight="700" fontFamily={MONO}>
                {b.role}
              </text>
              <text x={b.x + 88} y="276" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
                {b.desc}
              </text>
              <rect x={b.x + 12} y="292" width="152" height="32" rx="8" fill="var(--color-bg-nested)" />
              <text x={b.x + 88} y="312" textAnchor="middle" fill={b.color} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                {b.val}
              </text>
            </g>
          ))}

          {/* Why Wq != Wk */}
          <rect x="40" y="356" width="560" height="68" rx="12" fill="var(--color-warning-soft)" />
          <text x="58" y="382" fill="var(--color-warning)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            为什么 Q 和 K 必须拆成两个独立矩阵（Wq ≠ Wk）？
          </text>
          <text x="58" y="405" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={FONT}>
            若 Wq = Wk，每个词与自身的点积 Q·Q 永远最大，注意力就会永远只盯着自己，无法指向其他词。
          </text>
        </g>
      )}

      {step === 6 && (() => {
        const qv = Q_VECS[selectedToken];
        const kv = K_VECS[selectedCol];
        const raw = RAW_SCORES[selectedToken][selectedCol];
        const scaled = SCALED_SCORES[selectedToken][selectedCol];
        const expVal = EXP_SCORES[selectedToken][selectedCol];
        const expSum = EXP_SUMS[selectedToken];
        const weight = ATTN_WEIGHTS[selectedToken][selectedCol];
        const rowScaled = SCALED_SCORES[selectedToken].map((v) => v.toFixed(3)).join(', ');
        const terms = qv.map((q, i) => `${fmtSigned(q)}×${fmtSigned(kv[i])}`).join('+');

        return (
          <g>
            <rect x="20" y="58" width="600" height="392" rx="16" fill="var(--color-bg-nested)" />
            <text x="36" y="84" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
              Step 6 · 注意力权重：Softmax( Q·Kᵀ / √d )
            </text>
            <text x="604" y="84" textAnchor="end" fill="var(--color-accent)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
              点击左侧任意格子，实时看该权重 3 步怎么算出来
            </text>

            {/* Left: Interactive 3x3 Matrix */}
            <text x="176" y="112" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
              3×3 注意力权重表（每行和 = 100%）
            </text>
            {TOKENS.map((colTok, cIdx) => (
              <text
                key={colTok}
                x={106 + cIdx * 70}
                y="134"
                textAnchor="middle"
                fill={cIdx === selectedCol ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
                fontSize="11"
                fontWeight="700"
                fontFamily={MONO}
              >
                K:{colTok}
              </text>
            ))}

            {TOKENS.map((rowTok, rIdx) => {
              const isRowSel = rIdx === selectedToken;
              return (
                <g key={rowTok}>
                  <text
                    x="68"
                    y={174 + rIdx * 62}
                    textAnchor="end"
                    fill={isRowSel ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
                    fontSize="11"
                    fontWeight={isRowSel ? '700' : '600'}
                    fontFamily={MONO}
                  >
                    Q:{rowTok}
                  </text>
                  {ATTN_WEIGHTS[rIdx].map((w, cIdx) => {
                    const isCellSel = isRowSel && cIdx === selectedCol;
                    return (
                      <g
                        key={cIdx}
                        onClick={() => onSelectCell(rIdx as 0 | 1 | 2, cIdx as 0 | 1 | 2)}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect
                          x={74 + cIdx * 70}
                          y={144 + rIdx * 62}
                          width="64"
                          height="50"
                          rx="10"
                          fill={
                            isCellSel
                              ? 'var(--color-accent)'
                              : isRowSel
                                ? 'var(--color-accent-soft)'
                                : 'var(--color-bg-surface)'
                          }
                        />
                        <text
                          x={106 + cIdx * 70}
                          y={166 + rIdx * 62}
                          textAnchor="middle"
                          fill={
                            isCellSel
                              ? '#ffffff'
                              : isRowSel
                                ? 'var(--color-accent)'
                                : 'var(--color-text-primary)'
                          }
                          fontSize="12.5"
                          fontWeight="700"
                          fontFamily={MONO}
                        >
                          {(w * 100).toFixed(1)}%
                        </text>
                        <text
                          x={106 + cIdx * 70}
                          y={184 + rIdx * 62}
                          textAnchor="middle"
                          fill={isCellSel ? 'rgba(255,255,255,0.84)' : 'var(--color-text-muted)'}
                          fontSize="9"
                          fontFamily={MONO}
                        >
                          点积 {RAW_SCORES[rIdx][cIdx].toFixed(2)}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Right: Exact 3-Step Arithmetic Breakdown for Selected Cell */}
            <rect x="294" y="102" width="312" height="278" rx="14" fill="var(--color-bg-surface)" />
            <text x="308" y="124" fill="var(--color-accent)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
              拆解 (Q:{TOKENS[selectedToken]}, K:{TOKENS[selectedCol]}) → {(weight * 100).toFixed(1)}% 的 3 步
            </text>

            {/* Sub-step 1: Dot Product */}
            <rect x="306" y="134" width="288" height="82" rx="10" fill="var(--color-bg-nested)" />
            <text x="316" y="151" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
              ① 向量点积 Q·K（对应位相乘再相加）
            </text>
            <text x="316" y="168" fill="var(--color-text-muted)" fontSize="9" fontFamily={MONO}>
              Q=[{qv.map((v) => v.toFixed(1)).join(',')}] · K=[{kv.map((v) => v.toFixed(1)).join(',')}]
            </text>
            <text x="316" y="186" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={MONO}>
              = {terms}
            </text>
            <text x="316" y="205" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={MONO}>
              = {raw.toFixed(2)}（原始匹配分）
            </text>

            {/* Sub-step 2: Scale by sqrt(d) */}
            <rect x="306" y="224" width="288" height="62" rx="10" fill="var(--color-bg-nested)" />
            <text x="316" y="242" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
              ② 除以 √d 缩放（本例维度 d=4，√4 = 2）
            </text>
            <text x="316" y="260" fill="var(--color-signal)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
              {raw.toFixed(2)} ÷ 2 = {scaled.toFixed(3)}
            </text>
            <text x="316" y="277" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={MONO}>
              该行 3 词缩放后：[{rowScaled}]
            </text>

            {/* Sub-step 3: Row Softmax */}
            <rect x="306" y="294" width="288" height="74" rx="10" fill="var(--color-accent-soft)" />
            <text x="316" y="312" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
              ③ 整行做 Softmax（e^x ÷ 整行指数和）
            </text>
            <text x="316" y="330" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
              e^{scaled.toFixed(3)} = {expVal.toFixed(3)} · 整行 Σe^x = {expSum.toFixed(3)}
            </text>
            <text x="316" y="352" fill="var(--color-accent)" fontSize="11.8" fontWeight="700" fontFamily={MONO}>
              {expVal.toFixed(3)} ÷ {expSum.toFixed(3)} = {(weight * 100).toFixed(1)}%
            </text>

            {/* Bottom note */}
            <rect x="36" y="390" width="570" height="46" rx="10" fill="var(--color-bg-surface)" />
            <text x="50" y="409" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
              为什么要除以 √d 且对整行做 Softmax？
            </text>
            <text x="50" y="427" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
              高维下点积方差会暴涨，不除 √d 会让 Softmax 饱和成 0/1 导致梯度归零；整行 Softmax 把分数变成总和 100% 的权重。
            </text>
          </g>
        );
      })()}

      {step === 7 && step7Mode === 'weighted-v' && (
        <g>
          {/* Top Panel: Step ① Weight x Original V -> Step ② True Vertical Addition Table */}
          <rect x="20" y="58" width="600" height="222" rx="16" fill="var(--color-bg-nested)" />
          <text x="36" y="84" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
            Step 7a · 单头融合 V：① 先按权重缩放每行 → ② 再按列 (d0～d3) 竖向相加
          </text>

          {/* Left Box: Step ① Weight x Original V */}
          <rect x="36" y="100" width="248" height="114" rx="12" fill="var(--color-bg-surface)" />
          <text x="48" y="120" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            ① "it" 的 3 个权重 × 3 条原始 V
          </text>
          <text x="48" y="144" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={MONO}>
            0.318 × [ 0.7,-0.3, 0.4, 0.8]
          </text>
          <text x="48" y="168" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={MONO}>
            0.284 × [-0.1, 0.5,-0.2, 0.3]
          </text>
          <text x="48" y="192" fill="var(--color-accent)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
            0.398 × [ 0.3, 0.2, 0.1,-0.1]
          </text>

          <rect x="36" y="222" width="248" height="44" rx="10" fill="var(--color-bg-surface)" />
          <text x="48" y="241" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            近 4 成来自 tired 的 V
          </text>
          <text x="48" y="257" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
            "it" 新向量由此融入「疲惫」语境
          </text>

          {/* Center arrow: Step ① -> Step ② */}
          <line x1="288" y1="158" x2="310" y2="158" stroke="var(--color-accent)" strokeWidth="2.2" markerEnd="url(#l01-s-arr)" />

          {/* Right Box: Step ② True Vertical Column-by-Column Addition Table */}
          <rect x="316" y="100" width="288" height="166" rx="12" fill="var(--color-bg-surface)" />
          <text x="326" y="120" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            ② 按列竖向相加
          </text>
          {(['d0', 'd1', 'd2', 'd3'] as const).map((col, ci) => (
            <text
              key={col}
              x={408 + ci * 56}
              y="120"
              textAnchor="middle"
              fill="var(--color-text-muted)"
              fontSize="10"
              fontWeight="700"
              fontFamily={MONO}
            >
              {col}
            </text>
          ))}

          {[
            { label: 'it', vals: ['+0.223', '-0.095', '+0.127', '+0.254'], y: 146, accent: false },
            { label: 'was', vals: ['-0.028', '+0.142', '-0.057', '+0.085'], y: 170, accent: false },
            { label: 'tired', vals: ['+0.119', '+0.080', '+0.040', '-0.040'], y: 194, accent: true },
          ].map((row) => (
            <g key={row.label}>
              <text
                x="326"
                y={row.y}
                fill={row.accent ? 'var(--color-accent)' : 'var(--color-text-muted)'}
                fontSize="10.2"
                fontWeight={row.accent ? '700' : '600'}
                fontFamily={MONO}
              >
                {row.label}
              </text>
              {row.vals.map((val, ci) => (
                <text
                  key={ci}
                  x={408 + ci * 56}
                  y={row.y}
                  textAnchor="middle"
                  fill={row.accent ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
                  fontSize="10.2"
                  fontWeight={row.accent ? '700' : '600'}
                  fontFamily={MONO}
                >
                  {val}
                </text>
              ))}
            </g>
          ))}

          {/* Sum line */}
          <text x="326" y="213" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            +
          </text>
          <line x1="342" y1="209" x2="594" y2="209" stroke="var(--color-border-strong)" strokeWidth="1.5" />

          {/* Vertical Sum Result Row */}
          <rect x="322" y="219" width="276" height="34" rx="10" fill="var(--color-accent-soft)" />
          <text x="330" y="240" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={MONO}>
            out(it)
          </text>
          {['0.314', '0.126', '0.110', '0.300'].map((val, ci) => (
            <text
              key={ci}
              x={408 + ci * 56}
              y="240"
              textAnchor="middle"
              fill="var(--color-accent)"
              fontSize="10.8"
              fontWeight="700"
              fontFamily={MONO}
            >
              {val}
            </text>
          ))}

          {/* Bottom Panel: Full 3x4 Output Matrix (Each token gets its own 4-dim vector) */}
          <rect x="20" y="292" width="600" height="156" rx="16" fill="var(--color-bg-nested)" />
          <text x="36" y="316" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            同理对 was、tired 各算 1 行 → 整句输出仍为「3 词 × 4 维」矩阵（非整句 1 条向量）
          </text>

          {[
            { tok: 'out(it)', vec: '[0.314, 0.126, 0.110, 0.300]', note: '用权重表第 1 行算出', y: 332, hi: true },
            { tok: 'out(was)', vec: '[0.280, 0.151, 0.085, 0.332]', note: '用权重表第 2 行算出', y: 364, hi: false },
            { tok: 'out(tired)', vec: '[0.327, 0.112, 0.120, 0.313]', note: '用权重表第 3 行算出', y: 396, hi: false },
          ].map((r) => (
            <g key={r.tok}>
              <rect
                x="36"
                y={r.y}
                width="568"
                height="26"
                rx="8"
                fill={r.hi ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'}
              />
              <text x="50" y={r.y + 17} fill={r.hi ? 'var(--color-accent)' : 'var(--color-text-primary)'} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                {r.tok}
              </text>
              <text x="164" y={r.y + 17} fill={r.hi ? 'var(--color-accent)' : 'var(--color-text-secondary)'} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                {r.vec}
              </text>
              <text x="590" y={r.y + 17} textAnchor="end" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
                {r.note}
              </text>
            </g>
          ))}

          <text x="36" y="438" fill="var(--color-signal)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
            (3词×3词) × (3词×4维) = 3词×4维：输入输出形状完全一致，点击上方「② 多头 · FFN · 堆叠 N 层」看后续扩展 →
          </text>
        </g>
      )}

      {step === 7 && step7Mode === 'scale-stack' && (
        <g>
          {/* Band 1: Multi-Head Parallel Fan-out & Concat x Wo */}
          <rect x="20" y="56" width="600" height="134" rx="16" fill="var(--color-bg-nested)" />
          <text x="36" y="78" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            ① 多头注意力（Multi-Head）：同一输入并行送入 H 组独立 Q/K/V，再拼接融合
          </text>

          {/* Input X */}
          <rect x="36" y="106" width="84" height="62" rx="12" fill="var(--color-bg-surface)" />
          <text x="78" y="132" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            输入 X
          </text>
          <text x="78" y="150" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={MONO}>
            3词×4维
          </text>

          {/* 3 Parallel Heads */}
          {[
            { y: 90, title: 'Head 1', role: '自动关注主谓宾句法', color: 'var(--color-signal)', soft: 'var(--color-signal-soft)', marker: 'url(#l01-sig-arr)' },
            { y: 122, title: 'Head 2', role: '自动关注指代 (it→tired)', color: 'var(--color-accent)', soft: 'var(--color-accent-soft)', marker: 'url(#l01-s-arr)' },
            { y: 154, title: 'Head H', role: '自动关注相邻位置搭配', color: 'var(--color-success)', soft: 'var(--color-success-soft)', marker: 'url(#l01-suc-arr)' },
          ].map((h) => (
            <g key={h.title}>
              <line x1="122" y1="137" x2="154" y2={h.y + 13} stroke={h.color} strokeWidth="1.8" markerEnd={h.marker} />
              <rect x="160" y={h.y} width="246" height="26" rx="8" fill={h.soft} />
              <text x="172" y={h.y + 17} fill={h.color} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                {h.title}
              </text>
              <text x="230" y={h.y + 17} fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
                {h.role}
              </text>
              <line x1="408" y1={h.y + 13} x2="440" y2="137" stroke={h.color} strokeWidth="1.8" markerEnd={h.marker} />
            </g>
          ))}

          {/* Concat x Wo */}
          <rect x="446" y="102" width="158" height="70" rx="12" fill="var(--color-accent-soft)" />
          <text x="525" y="124" textAnchor="middle" fill="var(--color-accent)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
            Concat 拼接 × Wo
          </text>
          <text x="525" y="143" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
            融合 H 组视角输出
          </text>
          <text x="525" y="160" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
            还原为 3词×4维
          </text>

          {/* Band 2: 1 Block (Multi-Head + FFN) x N Layers */}
          <rect x="20" y="200" width="600" height="140" rx="16" fill="var(--color-bg-nested)" />
          <text x="36" y="222" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            ② 单层 Block（多头注意力 → FFN）串联堆叠 N 层（如 GPT-3 共 96 层）
          </text>

          {/* Left: Single Block Anatomy */}
          <rect x="36" y="234" width="234" height="92" rx="12" fill="var(--color-bg-surface)" />
          <text x="48" y="253" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            完整的 1 层 Transformer Block
          </text>
          <rect x="46" y="264" width="96" height="50" rx="10" fill="var(--color-accent-soft)" />
          <text x="94" y="285" textAnchor="middle" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            多头注意力
          </text>
          <text x="94" y="303" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
            词间交换信息
          </text>
          <line x1="144" y1="289" x2="158" y2="289" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l01-s-arr)" />
          <rect x="164" y="264" width="96" height="50" rx="10" fill="var(--color-signal-soft)" />
          <text x="212" y="285" textAnchor="middle" fill="var(--color-signal)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            FFN 前馈网
          </text>
          <text x="212" y="303" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            非线性·存知识
          </text>

          {/* Arrow to N-layer stack */}
          <line x1="274" y1="280" x2="298" y2="280" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l01-s-arr)" />

          {/* Right: N-layer progression chain */}
          {[
            { x: 304, tag: 'Block 1~10', title: '浅层', desc: '基础语法 / 相邻词' },
            { x: 408, tag: 'Block 30~60', title: '中层', desc: '句法结构 / 跨距指代' },
            { x: 512, tag: 'Block 80~96', title: '深层', desc: '高级逻辑 / 事实知识' },
          ].map((b, idx) => (
            <g key={b.tag}>
              <rect x={b.x} y="242" width="92" height="76" rx="12" fill="var(--color-bg-surface)" />
              <text x={b.x + 46} y="261" textAnchor="middle" fill="var(--color-accent)" fontSize="9.5" fontWeight="700" fontFamily={MONO}>
                {b.tag}
              </text>
              <text x={b.x + 46} y="282" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
                {b.title}
              </text>
              <text x={b.x + 46} y="304" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
                {b.desc}
              </text>
              {idx < 2 && (
                <line x1={b.x + 93} y1="280" x2={b.x + 102} y2="280" stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-s-arr)" />
              )}
            </g>
          ))}

          {/* Band 3: Two Output Branches */}
          <rect x="20" y="350" width="294" height="98" rx="16" fill="var(--color-accent-soft)" />
          <text x="36" y="373" fill="var(--color-accent)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
            ③ 出口 A · 生成模型（GPT / Claude / DeepSeek）
          </text>
          <text x="36" y="395" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
            不需要整句向量：直接取最后一位词向量
          </text>
          <text x="36" y="415" fill="var(--color-text-secondary)" fontSize="10" fontFamily={MONO}>
            末位向量 × 输出矩阵 → 预测下一个词的概率
          </text>
          <text x="36" y="434" fill="var(--color-accent)" fontSize="9.5" fontWeight="600" fontFamily={FONT}>
            每吐 1 词都需再走 1 遍 1→N 层（越长越慢越贵）
          </text>

          <rect x="326" y="350" width="294" height="98" rx="16" fill="var(--color-signal-soft)" />
          <text x="342" y="373" fill="var(--color-signal)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
            ③ 出口 B · 检索 / RAG（Embedding 句向量）
          </text>
          <text x="342" y="395" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
            需要「一句话 → 1 个向量」：加一步 Pooling
          </text>
          <text x="342" y="415" fill="var(--color-text-secondary)" fontSize="10" fontFamily={MONO}>
            [CLS] 位 / Mean 取均值 / 末位 → 1 个句向量
          </text>
          <text x="342" y="434" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
            存入向量库，计算余弦相似度做语义检索
          </text>
        </g>
      )}

      {step === 8 && (() => {
        const isGreedy = temperature === 0;
        const scaled = STEP8_CANDIDATES.map((c) => (isGreedy ? c.logit : c.logit / temperature));
        const exps = scaled.map((z) => Math.exp(z));
        const expSum = exps.reduce((a, b) => a + b, 0);
        const probs = isGreedy ? [1, 0, 0, 0] : exps.map((e) => e / expSum);
        const fmtExp = (v: number) => (v >= 100 ? v.toFixed(1) : v.toFixed(2));

        return (
          <g>
            {/* Band 1: Slice Last Row & Multiply by LM Head */}
            <rect x="20" y="56" width="600" height="92" rx="16" fill="var(--color-bg-nested)" />
            <text x="36" y="75" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
              Step 8 · ① 取「3×4」最后一行 out(tired) × 输出矩阵 LM Head (4维×50,000词)
            </text>

            <rect x="36" y="84" width="242" height="54" rx="10" fill="var(--color-bg-surface)" />
            <text x="46" y="100" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
              前两行仅看过左侧前文（专猜第 2、3 词）
            </text>
            <rect x="42" y="108" width="230" height="22" rx="6" fill="var(--color-accent-soft)" />
            <text x="48" y="122" fill="var(--color-accent)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
              out(tired) [0.327, 0.112, 0.120, 0.313]
            </text>

            <line x1="282" y1="114" x2="304" y2="114" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l01-s-arr)" />

            <rect x="310" y="84" width="294" height="54" rx="10" fill="var(--color-bg-surface)" />
            <text x="322" y="103" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
              × LM Head 的 50,000 列（每列 = 1 个候选词）
            </text>
            <text x="322" y="124" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
              一次点积给全词表全部 50,000 词算出原始分 Logit ↓
            </text>

            {/* Band 2: Full Explicit Step-by-Step Arithmetic Table for ÷ T and Full-Vocab Softmax */}
            <rect x="20" y="156" width="600" height="234" rx="16" fill="var(--color-bg-nested)" />
            <text x="36" y="176" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
              {isGreedy
                ? '② 温度 T=0.0（贪心解码）：跳过 ÷0 与随机抽签 → 直接 100% 锁定原始分最高词'
                : `② ÷ 温度 T（现 T=${temperature.toFixed(1)}）→ ③ 全词表 Softmax（两步合一：先算 e^z，再除 Σe^z）`}
            </text>

            <rect x="32" y="186" width="576" height="194" rx="12" fill="var(--color-bg-surface)" />

            {/* Table Column Headers */}
            <text x="44" y="205" fill="var(--color-text-muted)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
              候选词
            </text>
            <text x="162" y="205" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
              ① 原始 Logit
            </text>
            <text x="274" y="205" textAnchor="middle" fill="var(--color-signal)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
              {isGreedy ? '② T=0 贪心规则' : `② ÷ 温度 T (${temperature.toFixed(1)})`}
            </text>
            <text x="386" y="205" textAnchor="middle" fill="var(--color-accent)" fontSize="9.3" fontWeight="700" fontFamily={FONT}>
              {isGreedy ? '③ 选中结果' : '③a Softmax: 算 e^z'}
            </text>
            <text x="521" y="205" textAnchor="middle" fill="var(--color-accent)" fontSize="9.3" fontWeight="700" fontFamily={FONT}>
              {isGreedy ? '③ 最终概率' : '③b Softmax: ÷Σe^z'}
            </text>
            <line x1="40" y1="213" x2="598" y2="213" stroke="var(--color-border-strong)" strokeWidth="1" opacity="0.6" />

            {/* 4 Representative Vocabulary Rows */}
            {STEP8_CANDIDATES.map((c, idx) => {
              const y = 219 + idx * 25;
              const z = scaled[idx];
              const ez = exps[idx];
              const p = probs[idx];
              const barW = p === 0 ? 0 : Math.max(3, Math.round(p * 94));
              return (
                <g key={c.word}>
                  {idx === 0 && (
                    <rect x="38" y={y} width="564" height="22" rx="6" fill="var(--color-accent-soft)" />
                  )}
                  <text
                    x="44"
                    y={y + 15}
                    fill={idx === 0 ? 'var(--color-accent)' : 'var(--color-text-primary)'}
                    fontSize="9.8"
                    fontWeight={idx === 0 ? '700' : '600'}
                    fontFamily={MONO}
                  >
                    "{c.word}"
                  </text>
                  <text
                    x="162"
                    y={y + 15}
                    textAnchor="middle"
                    fill="var(--color-text-secondary)"
                    fontSize="9.5"
                    fontWeight="600"
                    fontFamily={MONO}
                  >
                    {c.logit > 0 ? `+${c.logit.toFixed(2)}` : c.logit.toFixed(2)}
                  </text>
                  <text
                    x="274"
                    y={y + 15}
                    textAnchor="middle"
                    fill={isGreedy && idx > 0 ? 'var(--color-text-muted)' : 'var(--color-signal)'}
                    fontSize="9.2"
                    fontWeight="600"
                    fontFamily={isGreedy ? FONT : MONO}
                  >
                    {isGreedy
                      ? idx === 0
                        ? 'argmax 最高分胜出'
                        : '非最高分，丢弃'
                      : `${c.logit.toFixed(2)} ÷ ${temperature.toFixed(1)} = ${z.toFixed(2)}`}
                  </text>
                  <text
                    x="386"
                    y={y + 15}
                    textAnchor="middle"
                    fill={idx === 0 ? 'var(--color-accent)' : 'var(--color-text-muted)'}
                    fontSize="9.5"
                    fontWeight={idx === 0 ? '700' : '600'}
                    fontFamily={isGreedy ? FONT : MONO}
                  >
                    {isGreedy ? (idx === 0 ? '唯一选中' : '0') : fmtExp(ez)}
                  </text>
                  <rect x="446" y={y + 5} width="94" height="12" rx="4" fill="var(--color-bg-nested)" />
                  {barW > 0 && <rect x="446" y={y + 5} width={barW} height="12" rx="4" fill={c.tone} />}
                  <text
                    x="596"
                    y={y + 15}
                    textAnchor="end"
                    fill={p === 0 ? 'var(--color-text-muted)' : c.tone}
                    fontSize="9.8"
                    fontWeight="700"
                    fontFamily={MONO}
                  >
                    {(p * 100).toFixed(1)}%
                  </text>
                </g>
              );
            })}

            {/* Remaining 49,996 Vocab Words Row */}
            <text x="44" y="334" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
              其余 49,996 词
            </text>
            <text x="162" y="334" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
              负分
            </text>
            <text x="274" y="334" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
              {isGreedy ? '非最高分，丢弃' : `同除以 ${temperature.toFixed(1)}（仍负）`}
            </text>
            <text x="386" y="334" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
              {isGreedy ? '0' : '≈ 0'}
            </text>
            <text x="596" y="334" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
              {isGreedy ? '0.0%' : '≈ 0.0%'}
            </text>

            {/* Full-Vocab Sum Row */}
            <line x1="40" y1="343" x2="598" y2="343" stroke="var(--color-border-strong)" strokeWidth="1.2" />
            <rect x="38" y="348" width="564" height="24" rx="7" fill="var(--color-accent-soft)" />
            <text x="46" y="364" fill="var(--color-accent)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
              {isGreedy ? 'T=0 更绝对，但不保证更准（不消除幻觉）' : '全词表 50,000 词合并分母'}
            </text>
            <text x="386" y="364" textAnchor="middle" fill="var(--color-accent)" fontSize="9.6" fontWeight="700" fontFamily={isGreedy ? FONT : MONO}>
              {isGreedy ? '仅取第 1 名' : `Σe^z = ${fmtExp(expSum)}`}
            </text>
            <text x="594" y="364" textAnchor="end" fill="var(--color-accent)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
              总和 = 100.0%
            </text>

            {/* Band 3: Sampling & Lookup -> Autoregressive Loop */}
            <rect x="20" y="398" width="600" height="50" rx="14" fill="var(--color-accent-soft)" />
            <text x="36" y="417" fill="var(--color-accent)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
              {isGreedy
                ? '④ 贪心直接输出第 1 名 → 反查词表吐字 → 拼回句尾循环下一轮'
                : '④ 按 100% 概率表抽签采样 → 反查词表吐出文字 → 拼回句尾循环下一轮'}
            </text>
            <text x="36" y="436" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={MONO}>
              {isGreedy
                ? '必选 ID 812 → 反查词表得 "␣so" → 拼成 "it was tired so" 再次穿过 1→N 层'
                : '抽中 ID 812 → 反查词表得 "␣so" → 拼成 "it was tired so" 再次穿过 1→N 层'}
            </text>
          </g>
        );
      })()}
    </svg>
  );
}

/* ==========================================================================
   03. Absolute Position Encoding vs RoPE Rotation Dial
   ========================================================================== */
export function PositionRopeSvg({ offset }: { offset: 0 | 100 | 3500 }) {
  const tokens = [
    { label: '猫', rel: 0, color: 'var(--color-signal)' },
    { label: '追', rel: 1, color: 'var(--color-accent)' },
    { label: '狗', rel: 2, color: 'var(--color-success)' },
  ];
  const isExtrapolateDanger = offset >= 3500;
  const cx = 475;
  const cy = 228;
  const radius = 70;
  const stepDeg = 30;
  const rad0 = ((offset * stepDeg) * Math.PI) / 180;
  const rad1 = (((offset + 1) * stepDeg) * Math.PI) / 180;
  const radMid = (((offset + 0.5) * stepDeg) * Math.PI) / 180;
  const wedgeR = 46;
  const wx0 = cx + Math.cos(-rad0) * wedgeR;
  const wy0 = cy + Math.sin(-rad0) * wedgeR;
  const wx1 = cx + Math.cos(-rad1) * wedgeR;
  const wy1 = cy + Math.sin(-rad1) * wedgeR;
  const wmx = cx + Math.cos(-radMid) * 32;
  const wmy = cy + Math.sin(-radMid) * 32;

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="绝对位置编码与 RoPE 旋转位置编码在文本后移时的对比图"
    >
      {/* Left: Absolute Position Encoding */}
      <rect
        x="16"
        y="16"
        width="294"
        height="428"
        rx="16"
        fill={isExtrapolateDanger ? 'var(--color-danger-soft)' : 'var(--color-bg-nested)'}
      />
      <text x="32" y="42" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        原始绝对位置编码（固定座位表）
      </text>
      <rect x="32" y="52" width="262" height="24" rx="8" fill="var(--color-bg-surface)" />
      <text x="42" y="68" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        介入时机：Step 4（进第 1 层前一次性加到词向量）
      </text>
      <text x="32" y="94" fill="var(--color-text-muted)" fontSize="10.2" fontFamily={FONT}>
        每个座位号绑死一条固定位置向量 PE(pos)
      </text>

      {tokens.map((t, idx) => {
        const pos = offset + t.rel;
        const y = 108 + idx * 72;
        return (
          <g key={t.label}>
            <rect x="32" y={y} width="262" height="60" rx="12" fill="var(--color-bg-surface)" />
            <rect x="42" y={y + 14} width="38" height="32" rx="8" fill={t.color} />
            <text
              x="61"
              y={y + 35}
              textAnchor="middle"
              fill={t.color === 'var(--color-success)' ? 'var(--color-bg-canvas)' : '#ffffff'}
              fontSize="13"
              fontWeight="700"
              fontFamily={FONT}
            >
              {t.label}
            </text>
            <text x="90" y={y + 26} fill="var(--color-text-primary)" fontSize="10.6" fontWeight="700" fontFamily={MONO}>
              Emb("{t.label}") + 固定PE({pos})
            </text>
            <text
              x="90"
              y={y + 45}
              fill={isExtrapolateDanger ? 'var(--color-danger)' : 'var(--color-text-muted)'}
              fontSize="9.8"
              fontFamily={FONT}
            >
              {offset === 0
                ? '训练常见座位号，向量组合完全熟悉'
                : offset === 100
                  ? '词义相同，但加了另一套固定数字'
                  : '超出 2048 训练座位上限，失配/越界！'}
            </text>
          </g>
        );
      })}

      <rect x="32" y="330" width="262" height="98" rx="12" fill="var(--color-bg-surface)" />
      <text
        x="44"
        y="354"
        fill={isExtrapolateDanger ? 'var(--color-danger)' : 'var(--color-text-primary)'}
        fontSize="11.2"
        fontWeight="700"
        fontFamily={FONT}
      >
        {isExtrapolateDanger ? '外推崩溃（pos 3500 > 训练上限 2048）' : '“固定”指每个座位号绑定死一条向量'}
      </text>
      <text x="44" y="375" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        无论是 sin/cos 固定表还是可学习座位表，
      </text>
      <text x="44" y="393" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        同一句「猫追狗」挪到后文，加进去的位置
      </text>
      <text x="44" y="411" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        数字彻底变样，超出训练长度就无法泛化。
      </text>

      {/* Right: RoPE Rotary Position Embedding */}
      <rect x="326" y="16" width="298" height="428" rx="16" fill="var(--color-accent-soft)" />
      <text x="342" y="42" fill="var(--color-accent)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        RoPE 旋转位置编码（相对角度差）
      </text>
      <rect x="342" y="52" width="266" height="24" rx="8" fill="var(--color-bg-nested)" />
      <text x="352" y="68" fill="var(--color-accent)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        介入时机：取消 Step 4 → 插在 Step 5→6 之间（每层）
      </text>
      <text x="342" y="94" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        Q/K 每 2 维配成 1 根指针，每往后 1 位旋转 30°（V 不转）
      </text>

      {/* Unit Circle Dial */}
      <circle cx={cx} cy={cy} r={radius} fill="var(--color-bg-nested)" />
      <line x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
      <line x1={cx} y1={cy - radius} x2={cx} y2={cy + radius} stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />

      {/* Highlighted Constant 30-degree Wedge Between 猫 and 追 */}
      <path
        d={`M ${cx} ${cy} L ${wx0} ${wy0} A ${wedgeR} ${wedgeR} 0 0 0 ${wx1} ${wy1} Z`}
        fill="var(--color-accent)"
        opacity="0.22"
      />
      <text
        x={wmx}
        y={wmy + 3}
        textAnchor="middle"
        fill="var(--color-accent)"
        fontSize="9.2"
        fontWeight="700"
        fontFamily={MONO}
      >
        30°
      </text>

      {/* 3 rotated vectors for 猫, 追, 狗 using exact m * 30° */}
      {tokens.map((t) => {
        const deg = (offset + t.rel) * stepDeg;
        const rad = (deg * Math.PI) / 180;
        const x2 = cx + Math.cos(-rad) * (radius - 10);
        const y2 = cy + Math.sin(-rad) * (radius - 10);
        const lx = cx + Math.cos(-rad) * (radius + 22);
        const ly = cy + Math.sin(-rad) * (radius + 22);
        return (
          <g key={t.label}>
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={t.color} strokeWidth="3" strokeLinecap="round" />
            <circle cx={x2} cy={y2} r="4" fill={t.color} />
            <text x={lx} y={ly + 4} textAnchor="middle" fill={t.color} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
              {t.label}({offset + t.rel})
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="3.5" fill="var(--color-text-primary)" />

      {/* Constant dot product readout */}
      <rect x="342" y="346" width="266" height="82" rx="12" fill="var(--color-bg-nested)" />
      <text x="354" y="366" fill="var(--color-text-primary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        Step 6 算点积：Q(追)·K(猫) = |Q||K|·cos(夹角)
      </text>
      <text x="354" y="388" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={MONO}>
        夹角 = {(offset + 1) * stepDeg}° − {offset * stepDeg}° = 30°（恒定）
      </text>
      <text x="354" y="409" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        整句平移 +{offset} 位同步旋转，相减抵消；V 不旋保语义
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. Encoder-only vs Encoder-Decoder vs Decoder-only Mask Matrix
   ========================================================================== */
export function ArchitectureSplitSvg({ arch }: { arch: ArchRouteId }) {
  const words = ['The', 'cat', 'is', 'tired'];
  const srcWords = ['猫', '追', '狗'];
  const tgtWords = ['The', 'cat', 'chases'];
  const titleMap: Record<ArchRouteId, { title: string; models: string; color: string; soft: string; verdict: string }> = {
    encoder: {
      title: 'Encoder-only（双向全通注意力）',
      models: '代表：BERT · RoBERTa · BGE / text-embedding',
      color: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
      verdict: '每个词都能看左右全文，理解极强，但无法逐词自回归生成；今天主导 RAG 向量检索。',
    },
    'enc-dec': {
      title: 'Encoder-Decoder（左双向读原文 + 中间桥 + 右单向写译文）',
      models: '代表：原始 Transformer (2017) · T5 · BART',
      color: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
      verdict: '专为翻译/摘要设计，但参数拆成左右两套且多一层 Cross-Attention，扩展到千亿级不如统一结构划算。',
    },
    decoder: {
      title: 'Decoder-only（单向因果掩码 · 只看左侧历史）',
      models: '代表：GPT · Claude · Gemini · LLaMA · DeepSeek · Qwen',
      color: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
      verdict: '全部参数集中在单一结构里，天然适配逐词生成与 KV Cache，成为现代大模型唯一赢家。',
    },
  };
  const info = titleMap[arch];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label={`Transformer 三大架构变体对比：${info.title}`}
    >
      <defs>
        <marker id="l01-arch-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker id="l01-arch-sig" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-signal)" />
        </marker>
        <marker id="l01-arch-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-warning)" />
        </marker>
      </defs>

      <rect x="16" y="16" width="608" height="428" rx="16" fill="var(--color-bg-nested)" />

      {/* Header */}
      <rect x="32" y="28" width="576" height="54" rx="12" fill={info.soft} />
      <text x="48" y="51" fill={info.color} fontSize="13.2" fontWeight="700" fontFamily={FONT}>
        {info.title}
      </text>
      <text x="48" y="71" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={MONO}>
        {info.models}
      </text>

      {/* ENCODER-ONLY & DECODER-ONLY LAYOUT */}
      {arch !== 'enc-dec' && (
        <g>
          {/* Left Card: 4x4 Visibility Matrix with Explicit Row/Col Axis Labels */}
          <rect x="32" y="92" width="282" height="276" rx="14" fill="var(--color-bg-surface)" />
          <text x="173" y="112" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            即 Step 6 的 Q·Kᵀ 分数矩阵（Softmax 前盖掩码）
          </text>
          <text x="173" y="129" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            行 = 当前词 (Q) · 列 = 能看到的词 (K) →
          </text>
          {words.map((w, ci) => (
            <text key={w} x={112 + ci * 48} y="147" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="600" fontFamily={MONO}>
              {w}
            </text>
          ))}
          {words.map((rowW, ri) => {
            const isDemoRow = ri === 1; // highlight "cat" row as concrete example
            return (
              <g key={rowW}>
                <text
                  x="84"
                  y={176 + ri * 40}
                  textAnchor="end"
                  fill={isDemoRow ? info.color : 'var(--color-text-secondary)'}
                  fontSize="10.2"
                  fontWeight={isDemoRow ? '700' : '600'}
                  fontFamily={MONO}
                >
                  {rowW}
                </text>
                {words.map((_, ci) => {
                  const masked = arch === 'decoder' && ci > ri;
                  return (
                    <g key={ci}>
                      <rect
                        x={90 + ci * 48}
                        y={155 + ri * 40}
                        width="43"
                        height="33"
                        rx="7"
                        fill={masked ? 'var(--color-bg-nested)' : info.color}
                        opacity={masked ? 1 : isDemoRow ? 1 : 0.72}
                      />
                      <text
                        x={111.5 + ci * 48}
                        y={176 + ri * 40}
                        textAnchor="middle"
                        fill={masked ? 'var(--color-text-muted)' : '#ffffff'}
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily={MONO}
                      >
                        {masked ? '-∞' : '✓'}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Concrete Row Readout */}
          <rect x="44" y="321" width="258" height="36" rx="9" fill={info.soft} />
          <text x="54" y="337" fill={info.color} fontSize="9.6" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder'
              ? '例：看 "cat" 这一行 → 4 格全 ✓（前后都能看）'
              : '例：看 "cat" 这一行 → 只见 The/cat，右侧 -∞ 屏蔽'}
          </text>
          <text x="54" y="351" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {arch === 'encoder'
              ? '理解词义最强，但训练时已知下文，无法逐词生成'
              : 'Softmax(-∞) = 0，严格屏蔽右侧后续未来词'}
          </text>

          {/* Right Card: Visual Information Flow + Single Block */}
          <rect x="326" y="92" width="282" height="276" rx="14" fill="var(--color-bg-surface)" />
          <text x="467" y="113" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            词间信息流向与单层结构
          </text>

          {/* Token Flow Strip */}
          <rect x="340" y="124" width="254" height="62" rx="10" fill="var(--color-bg-nested)" />
          {arch === 'encoder' ? (
            <g>
              {words.map((w, i) => (
                <g key={w}>
                  <rect x={352 + i * 60} y="135" width="46" height="24" rx="7" fill="var(--color-signal-soft)" />
                  <text x={375 + i * 60} y="151" textAnchor="middle" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={MONO}>
                    {w}
                  </text>
                  {i < 3 && (
                    <line
                      x1={399 + i * 60}
                      y1="147"
                      x2={411 + i * 60}
                      y2="147"
                      stroke="var(--color-signal)"
                      strokeWidth="1.6"
                      markerStart="url(#l01-arch-sig)"
                      markerEnd="url(#l01-arch-sig)"
                    />
                  )}
                </g>
              ))}
              <text x="467" y="177" textAnchor="middle" fill="var(--color-signal)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
                双向全通（↔）：任意两词左右互看
              </text>
            </g>
          ) : (
            <g>
              {['The', 'cat', 'is', '?'].map((w, i) => (
                <g key={w}>
                  <rect
                    x={352 + i * 60}
                    y="135"
                    width="46"
                    height="24"
                    rx="7"
                    fill={i === 3 ? 'var(--color-accent)' : 'var(--color-accent-soft)'}
                  />
                  <text
                    x={375 + i * 60}
                    y="151"
                    textAnchor="middle"
                    fill={i === 3 ? '#ffffff' : 'var(--color-accent)'}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily={MONO}
                  >
                    {w}
                  </text>
                  {i < 3 && (
                    <line
                      x1={399 + i * 60}
                      y1="147"
                      x2={410 + i * 60}
                      y2="147"
                      stroke="var(--color-accent)"
                      strokeWidth="1.6"
                      markerEnd="url(#l01-arch-arr)"
                    />
                  )}
                </g>
              ))}
              <text x="467" y="177" textAnchor="middle" fill="var(--color-accent)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
                单向因果（→）：只看左侧前文，逐词往右预测
              </text>
            </g>
          )}

          {/* Flow Arrow Down */}
          <line x1="467" y1="188" x2="467" y2="201" stroke={info.color} strokeWidth="1.8" markerEnd={arch === 'encoder' ? 'url(#l01-arch-sig)' : 'url(#l01-arch-arr)'} />

          {/* Block Layer 1: Attention */}
          <rect x="352" y="205" width="230" height="44" rx="10" fill={info.soft} />
          <text x="467" y="224" textAnchor="middle" fill={info.color} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder' ? '双向 Self-Attention' : 'Masked Self-Attention（因果掩码）'}
          </text>
          <text x="467" y="241" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {arch === 'encoder' ? '全矩阵可见，提取双向深层语义' : '右上角设 -∞，仅汇总左侧历史词'}
          </text>

          <line x1="467" y1="251" x2="467" y2="263" stroke={info.color} strokeWidth="1.8" markerEnd={arch === 'encoder' ? 'url(#l01-arch-sig)' : 'url(#l01-arch-arr)'} />

          {/* Block Layer 2: FFN */}
          <rect x="352" y="267" width="230" height="36" rx="10" fill="var(--color-bg-nested)" />
          <text x="467" y="289" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            FFN 前馈网（× N 层堆叠）
          </text>

          <line x1="467" y1="305" x2="467" y2="316" stroke={info.color} strokeWidth="1.8" markerEnd={arch === 'encoder' ? 'url(#l01-arch-sig)' : 'url(#l01-arch-arr)'} />

          {/* Exit Box */}
          <rect x="352" y="320" width="230" height="38" rx="10" fill={arch === 'encoder' ? 'var(--color-signal-soft)' : 'var(--color-success-soft)'} />
          <text x="467" y="336" textAnchor="middle" fill={arch === 'encoder' ? 'var(--color-signal)' : 'var(--color-success)'} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder' ? '出口：Pooling → 整句向量' : '出口：取末位词 → 采样下一词'}
          </text>
          <text x="467" y="351" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {arch === 'encoder' ? '用于 RAG 语义检索、分类、实体抽取' : '无 Cross-Attention，极简统一最易堆大'}
          </text>
        </g>
      )}

      {/* ENCODER-DECODER REAL TWO-TOWER SPLIT */}
      {arch === 'enc-dec' && (
        <g>
          {/* Left Tower: Encoder (Bidirectional on Source Chinese Sentence) */}
          <rect x="32" y="92" width="236" height="276" rx="14" fill="var(--color-bg-surface)" />
          <rect x="44" y="104" width="212" height="28" rx="8" fill="var(--color-signal-soft)" />
          <text x="150" y="122" textAnchor="middle" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            ① 左半边 Encoder（双向读原文）
          </text>
          <text x="150" y="149" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            输入中文原文「猫 追 狗」→ 全通 ✓
          </text>

          {/* 3x3 Full Bidirectional Matrix */}
          {srcWords.map((w, ci) => (
            <text key={w} x={108 + ci * 46} y="169" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
              {w}
            </text>
          ))}
          {srcWords.map((rw, ri) => (
            <g key={rw}>
              <text x="76" y={197 + ri * 38} textAnchor="end" fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
                {rw}
              </text>
              {srcWords.map((_, ci) => (
                <g key={ci}>
                  <rect x={88 + ci * 46} y={178 + ri * 38} width="40" height="31" rx="7" fill="var(--color-signal)" opacity="0.88" />
                  <text x={108 + ci * 46} y={198 + ri * 38} textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                    ✓
                  </text>
                </g>
              ))}
            </g>
          ))}

          <rect x="44" y="302" width="212" height="54" rx="9" fill="var(--color-bg-nested)" />
          <text x="150" y="322" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
            双向自注意力 + FFN
          </text>
          <text x="150" y="340" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            完整读懂原文后，产出原文的 K 和 V
          </text>

          {/* Center Bridge: Cross-Attention */}
          <line x1="270" y1="226" x2="282" y2="226" stroke="var(--color-warning)" strokeWidth="2" markerEnd="url(#l01-arch-warn)" />
          <rect x="286" y="164" width="68" height="126" rx="12" fill="var(--color-warning-soft)" />
          <text x="320" y="191" textAnchor="middle" fill="var(--color-warning)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            ② 桥接
          </text>
          <text x="320" y="211" textAnchor="middle" fill="var(--color-warning)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
            Cross-
          </text>
          <text x="320" y="226" textAnchor="middle" fill="var(--color-warning)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
            Attn
          </text>
          <text x="320" y="250" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={MONO}>
            Q=译文
          </text>
          <text x="320" y="266" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={MONO}>
            KV=原文
          </text>
          <line x1="356" y1="226" x2="368" y2="226" stroke="var(--color-warning)" strokeWidth="2" markerEnd="url(#l01-arch-warn)" />

          {/* Right Tower: Decoder (Causal Masked on Target English Translation) */}
          <rect x="372" y="92" width="236" height="276" rx="14" fill="var(--color-bg-surface)" />
          <rect x="384" y="104" width="212" height="28" rx="8" fill="var(--color-accent-soft)" />
          <text x="490" y="122" textAnchor="middle" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            ③ 右半边 Decoder（单向写译文）
          </text>
          <text x="490" y="149" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            逐词生成「The cat chases」→ 右上角 -∞
          </text>

          {/* 3x3 Causal Masked Matrix */}
          {tgtWords.map((w, ci) => (
            <text key={w} x={456 + ci * 46} y="169" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontWeight="600" fontFamily={MONO}>
              {w}
            </text>
          ))}
          {tgtWords.map((rw, ri) => (
            <g key={rw}>
              <text x="428" y={197 + ri * 38} textAnchor="end" fill="var(--color-text-secondary)" fontSize="9.5" fontWeight="600" fontFamily={MONO}>
                {rw}
              </text>
              {tgtWords.map((_, ci) => {
                const masked = ci > ri;
                return (
                  <g key={ci}>
                    <rect
                      x={436 + ci * 46}
                      y={178 + ri * 38}
                      width="40"
                      height="31"
                      rx="7"
                      fill={masked ? 'var(--color-bg-nested)' : 'var(--color-accent)'}
                      opacity={masked ? 1 : 0.9}
                    />
                    <text
                      x={456 + ci * 46}
                      y={198 + ri * 38}
                      textAnchor="middle"
                      fill={masked ? 'var(--color-text-muted)' : '#ffffff'}
                      fontSize="10.2"
                      fontWeight="700"
                      fontFamily={MONO}
                    >
                      {masked ? '-∞' : '✓'}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}

          <rect x="384" y="302" width="212" height="54" rx="9" fill="var(--color-bg-nested)" />
          <text x="490" y="322" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
            Masked 自注意力 + Cross-Attn + FFN
          </text>
          <text x="490" y="340" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            边按掩码逐词写译文，边回头查原文
          </text>
        </g>
      )}

      {/* Verdict Footer */}
      <rect x="32" y="378" width="576" height="54" rx="12" fill="var(--color-bg-surface)" />
      <text x="48" y="400" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        历史结论
      </text>
      <text x="48" y="420" fill="var(--color-text-secondary)" fontSize="10.8" fontFamily={FONT}>
        {info.verdict}
      </text>
    </svg>
  );
}
