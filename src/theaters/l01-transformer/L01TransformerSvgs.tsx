const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L01AspectId =
  | 'rnn-vs-transformer'
  | 'attention-7-steps'
  | 'position-rope'
  | 'encoder-decoder-split';

export type ArchRouteId = 'encoder' | 'enc-dec' | 'decoder';

/* ==========================================================================
   01. RNN Serial Hidden-State Chain vs Transformer Self-Attention (Wide Format)
   ========================================================================== */
export type L01EndingMode = 'tired' | 'wide';

export const L01_SENTENCES: Record<L01EndingMode, readonly string[]> = {
  tired: ['动物', '没有', '穿过', '马路', '因为', '它', '太', '累了'],
  wide: ['动物', '没有', '穿过', '马路', '因为', '它', '太', '宽了'],
};

const RNN_RETENTION_PCT = [100, 58, 36, 22, 14, 9, 6, 4] as const;

interface TransformerFocusItem {
  weights: number[];
  primaryTarget: number;
  clueTarget?: number;
}

const TRANSFORMER_FOCUS_BY_ENDING: Record<L01EndingMode, Record<number, TransformerFocusItem>> = {
  tired: {
    0: { weights: [36, 12, 26, 10, 2, 6, 1, 7], primaryTarget: 2 },
    1: { weights: [20, 14, 52, 8, 2, 1, 1, 2], primaryTarget: 2 },
    2: { weights: [34, 18, 10, 32, 2, 1, 1, 2], primaryTarget: 0 },
    3: { weights: [12, 8, 48, 24, 2, 2, 1, 3], primaryTarget: 2 },
    4: { weights: [14, 18, 22, 8, 10, 10, 2, 16], primaryTarget: 2 },
    5: { weights: [64, 2, 3, 5, 2, 2, 1, 21], primaryTarget: 0, clueTarget: 7 },
    6: { weights: [10, 2, 2, 2, 2, 12, 12, 58], primaryTarget: 7 },
    7: { weights: [36, 4, 4, 2, 4, 34, 10, 6], primaryTarget: 0 },
  },
  wide: {
    0: { weights: [38, 12, 28, 12, 2, 4, 1, 3], primaryTarget: 2 },
    1: { weights: [20, 14, 52, 8, 2, 1, 1, 2], primaryTarget: 2 },
    2: { weights: [32, 18, 10, 34, 2, 1, 1, 2], primaryTarget: 3 },
    3: { weights: [10, 6, 42, 22, 2, 6, 1, 11], primaryTarget: 2 },
    4: { weights: [12, 18, 22, 10, 10, 10, 2, 16], primaryTarget: 2 },
    5: { weights: [5, 2, 3, 66, 2, 1, 1, 20], primaryTarget: 3, clueTarget: 7 },
    6: { weights: [2, 2, 2, 10, 2, 12, 12, 58], primaryTarget: 7 },
    7: { weights: [2, 4, 4, 38, 4, 32, 10, 6], primaryTarget: 3 },
  },
};

function retentionColor(pct: number): string {
  if (pct >= 36) return 'var(--color-success)';
  if (pct >= 14) return 'var(--color-warning)';
  return 'var(--color-danger)';
}

export function RnnVsTransformerSvg({
  rnnStep,
  attnFocusIdx,
  endingMode,
  onSelectRnnStep,
  onSelectAttnFocus,
}: {
  rnnStep: number;
  attnFocusIdx: number;
  endingMode: L01EndingMode;
  onSelectRnnStep: (idx: number) => void;
  onSelectAttnFocus: (idx: number) => void;
}) {
  const words = L01_SENTENCES[endingMode];
  const currentPct = RNN_RETENTION_PCT[rnnStep] ?? 4;
  const currentRetentionColor = retentionColor(currentPct);
  const attnData =
    TRANSFORMER_FOCUS_BY_ENDING[endingMode][attnFocusIdx] ??
    TRANSFORMER_FOCUS_BY_ENDING[endingMode][5];

  // Shared 8-column alignment for both RNN (top) and Self-Attention (bottom)
  const wordCenter = (idx: number) => 226 + idx * 90;

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-full w-full"
      role="img"
      aria-label={`以动物没有穿过马路因为它太${endingMode === 'tired' ? '累了' : '宽了'}为例，对比 RNN 串行隐状态衰减与 Transformer 自注意力并行直连`}
    >
      <defs>
        <marker id="l01-muted-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
        <marker id="l01-accent-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker id="l01-signal-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-signal)" />
        </marker>
        <marker id="l01-warn-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-warning)" />
        </marker>
      </defs>

      {/* ================================================================
          TOP HALF: RNN — SERIAL HIDDEN STATE CHAIN (h1 → h2 → ... → h8)
         ================================================================ */}
      <rect x="8" y="8" width="904" height="148" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Label Column */}
      <text x="26" y="42" fill="var(--color-text-primary)" fontSize="15" fontWeight="800" fontFamily={FONT}>
        RNN
      </text>
      <text x="26" y="61" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="500" fontFamily={FONT}>
        串行递推 · 固定维度向量
      </text>
      <rect x="24" y="76" width="132" height="28" rx="14" fill="var(--color-bg-surface)" />
      <text x="90" y="94" textAnchor="middle" fill={currentRetentionColor} fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        「动物」信息 {currentPct}%
      </text>
      <text x="26" y="132" fill="var(--color-text-muted)" fontSize="10.8" fontWeight="500" fontFamily={FONT}>
        每步须等 hₜ₋₁ 算完
      </text>

      <line x1="176" y1="24" x2="176" y2="140" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* 8 Words + Serial h1→h8 Chain showing step-by-step decay */}
      {words.map((word, idx) => {
        const cx = wordCenter(idx);
        const pct = RNN_RETENTION_PCT[idx] ?? 4;
        const isCurrent = idx === rnnStep;
        const isProcessed = idx <= rnnStep;
        const barColor = retentionColor(pct);
        const miniBarW = Math.max(3, Math.round((pct / 100) * 44));

        return (
          <g
            key={`rnn-${idx}-${word}`}
            onClick={() => onSelectRnnStep(idx)}
            style={{ cursor: 'pointer' }}
          >
            {/* Input Word Pill */}
            <rect
              x={cx - 30}
              y="22"
              width="60"
              height="30"
              rx="9"
              fill={
                isCurrent
                  ? 'var(--color-warning)'
                  : isProcessed
                    ? 'var(--color-bg-surface)'
                    : 'var(--color-bg-canvas)'
              }
              opacity={isProcessed ? 1 : 0.55}
            />
            <text
              x={cx}
              y="41"
              textAnchor="middle"
              fill={
                isCurrent
                  ? 'var(--color-bg-canvas)'
                  : isProcessed
                    ? 'var(--color-text-primary)'
                    : 'var(--color-text-muted)'
              }
              fontSize="12.5"
              fontWeight={isCurrent ? '700' : '600'}
              fontFamily={FONT}
            >
              {word}
            </text>

            {/* Down Arrow: xₜ → hₜ */}
            <line
              x1={cx}
              y1="54"
              x2={cx}
              y2="72"
              stroke={isCurrent ? 'var(--color-warning)' : 'var(--color-text-muted)'}
              strokeWidth={isCurrent ? '1.8' : '1.2'}
              strokeDasharray={isProcessed ? undefined : '2.5 2.5'}
              opacity={isProcessed ? 0.85 : 0.35}
              markerEnd={isCurrent ? 'url(#l01-warn-arr)' : 'url(#l01-muted-arr)'}
            />

            {/* Hidden State Node hₜ with live signal-decay bar inside */}
            <rect
              x={cx - 30}
              y="76"
              width="60"
              height="44"
              rx="10"
              fill={isProcessed ? 'var(--color-bg-surface)' : 'transparent'}
              stroke={isCurrent ? 'var(--color-warning)' : isProcessed ? 'none' : 'var(--color-border-strong)'}
              strokeWidth={isCurrent ? '1.8' : '1'}
              strokeDasharray={isProcessed ? undefined : '3 3'}
            />
            <text
              x={cx}
              y="93"
              textAnchor="middle"
              fill={isCurrent ? 'var(--color-warning)' : isProcessed ? 'var(--color-text-primary)' : 'var(--color-text-muted)'}
              fontSize="11.2"
              fontWeight="700"
              fontFamily={MONO}
            >
              h{idx + 1}
            </text>

            {isProcessed ? (
              <>
                <rect x={cx - 22} y="101" width="44" height="6" rx="3" fill="var(--color-bg-nested)" />
                <rect x={cx - 22} y="101" width={miniBarW} height="6" rx="3" fill={barColor} />
                <text
                  x={cx}
                  y="137"
                  textAnchor="middle"
                  fill={isCurrent ? barColor : 'var(--color-text-muted)'}
                  fontSize="10.5"
                  fontWeight={isCurrent ? '700' : '600'}
                  fontFamily={MONO}
                >
                  {pct}%
                </text>
              </>
            ) : (
              <text
                x={cx}
                y="137"
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize="10"
                fontFamily={FONT}
              >
                等待 h{idx}
              </text>
            )}

            {/* Serial Arrow: hₜ → hₜ₊₁ */}
            {idx < words.length - 1 && (
              <line
                x1={cx + 32}
                y1="98"
                x2={wordCenter(idx + 1) - 33}
                y2="98"
                stroke={idx < rnnStep ? 'var(--color-warning)' : 'var(--color-text-muted)'}
                strokeWidth={idx < rnnStep ? '1.8' : '1.2'}
                strokeDasharray={idx < rnnStep ? undefined : '3 3'}
                opacity={idx < rnnStep ? 0.9 : 0.38}
                markerEnd={idx < rnnStep ? 'url(#l01-warn-arr)' : 'url(#l01-muted-arr)'}
              />
            )}
          </g>
        );
      })}

      {/* ================================================================
          BOTTOM HALF: TRANSFORMER — SELF-ATTENTION PARALLEL DIRECT LINKS
         ================================================================ */}
      <rect x="8" y="168" width="904" height="180" rx="16" fill="var(--color-accent-soft)" />

      {/* Left Label Column */}
      <text x="26" y="202" fill="var(--color-accent)" fontSize="15" fontWeight="800" fontFamily={FONT}>
        Self-Attention
      </text>
      <text x="26" y="221" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="500" fontFamily={FONT}>
        并行计算 · 直接关联
      </text>
      <rect x="24" y="236" width="136" height="28" rx="14" fill="var(--color-bg-nested)" />
      <text x="92" y="254" textAnchor="middle" fill="var(--color-accent)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        「{words[attnFocusIdx]}」→「{words[attnData.primaryTarget]}」{attnData.weights[attnData.primaryTarget]}%
      </text>
      <text x="26" y="294" fill="var(--color-text-muted)" fontSize="10.8" fontWeight="500" fontFamily={FONT}>
        点击右侧任意词查看权重
      </text>
      <text x="26" y="316" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        代价：计算量 O(N²)
      </text>

      <line x1="176" y1="184" x2="176" y2="332" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Attention Arcs in Clean Sky Lane */}
      {(() => {
        const fromX = wordCenter(attnFocusIdx);
        const toX = wordCenter(attnData.primaryTarget);
        const midX = (fromX + toX) / 2;
        const pillW = 148;
        const pillX = Math.max(194, Math.min(890 - pillW, midX - pillW / 2));
        const clueIdx = attnData.clueTarget;
        return (
          <g>
            {clueIdx !== undefined && (
              <path
                d={`M ${fromX} 242 Q ${(fromX + wordCenter(clueIdx)) / 2} 212, ${wordCenter(clueIdx)} 242`}
                fill="none"
                stroke="var(--color-signal)"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                opacity="0.72"
                markerEnd="url(#l01-signal-arr)"
              />
            )}
            <path
              d={`M ${fromX} 242 Q ${midX} 186, ${toX} 242`}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.6"
              markerEnd="url(#l01-accent-arr)"
            />
            <rect x={pillX} y="191" width={pillW} height="22" rx="11" fill="var(--color-bg-nested)" />
            <text x={pillX + pillW / 2} y="206" textAnchor="middle" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={FONT}>
              最关注「{words[attnData.primaryTarget]}」{attnData.weights[attnData.primaryTarget]}%
            </text>
          </g>
        );
      })()}

      {/* All 8 Intact Words Aligned Directly Below RNN Row */}
      {words.map((word, idx) => {
        const cx = wordCenter(idx);
        const w = attnData.weights[idx];
        const isSelected = idx === attnFocusIdx;
        const isTopTarget = idx === attnData.primaryTarget;
        const isClueTarget = idx === attnData.clueTarget;
        const barH = Math.max(5, Math.round((w / 70) * 32));

        return (
          <g
            key={`tf-${idx}-${word}`}
            onClick={() => onSelectAttnFocus(idx)}
            style={{ cursor: 'pointer' }}
          >
            <text
              x={cx}
              y={292 - barH - 5}
              textAnchor="middle"
              fill={
                isTopTarget
                  ? 'var(--color-accent)'
                  : isClueTarget
                    ? 'var(--color-signal)'
                    : 'var(--color-text-muted)'
              }
              fontSize="10.5"
              fontWeight={isTopTarget || isClueTarget ? '700' : '600'}
              fontFamily={MONO}
            >
              {w}%
            </text>
            <rect
              x={cx - 12}
              y={292 - barH}
              width="24"
              height={barH}
              rx="6"
              fill={isTopTarget ? 'var(--color-accent)' : 'var(--color-signal)'}
              opacity={isTopTarget ? 1 : isClueTarget ? 0.78 : Math.max(0.2, w / 45)}
            />
            <rect
              x={cx - 30}
              y="300"
              width="60"
              height="34"
              rx="10"
              fill={
                isSelected
                  ? 'var(--color-accent)'
                  : isClueTarget
                    ? 'var(--color-signal-soft)'
                    : 'var(--color-bg-nested)'
              }
            />
            <text
              x={cx}
              y="321"
              textAnchor="middle"
              fill={
                isSelected
                  ? '#ffffff'
                  : isTopTarget
                    ? 'var(--color-accent)'
                    : isClueTarget
                      ? 'var(--color-signal)'
                      : 'var(--color-text-primary)'
              }
              fontSize="12.5"
              fontWeight={isSelected || isTopTarget || isClueTarget ? '700' : '600'}
              fontFamily={FONT}
            >
              {word}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ==========================================================================
   02. Transformer Forward Pipeline ("it was tired") — 4 Compact Wide Plates
   ========================================================================== */
const TOKENS = ['it', '␣was', '␣tired'] as const;

const Q_VECS: number[][] = [
  [0.8, 0.6, 0.1, -0.2],
  [0.2, 0.3, 0.8, 0.4],
  [0.5, 0.7, -0.1, -0.3],
];
const K_VECS: number[][] = [
  [0.3, 0.9, -0.1, 0.5],
  [0.4, 0.2, 0.6, 0.3],
  [0.8, 0.7, 0.2, -0.2],
];
const V_VECS: number[][] = [
  [0.7, -0.3, 0.4, 0.8],
  [-0.1, 0.5, -0.2, 0.3],
  [0.3, 0.2, 0.1, -0.1],
];

function dotVec(a: number[], b: number[]): number {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

const RAW_SCORES: number[][] = Q_VECS.map((q) => K_VECS.map((k) => dotVec(q, k)));
const SCALED_SCORES: number[][] = RAW_SCORES.map((row) => row.map((v) => v / 2)); // d = 4, sqrt(4) = 2
const EXP_SCORES: number[][] = SCALED_SCORES.map((row) => row.map((v) => Math.exp(v)));
const EXP_SUMS: number[] = EXP_SCORES.map((row) => row.reduce((a, b) => a + b, 0));
const ATTN_WEIGHTS: number[][] = EXP_SCORES.map((row, ri) => row.map((v) => v / EXP_SUMS[ri]));
const OUT_VECS: number[][] = ATTN_WEIGHTS.map((weights) =>
  [0, 1, 2, 3].map((d) =>
    weights.reduce((sum, w, ti) => sum + w * V_VECS[ti][d], 0),
  ),
);

function fmtSigned(n: number): string {
  return n < 0 ? `(${n.toFixed(1)})` : n.toFixed(1);
}

const STEP8_CANDIDATES = [
  { word: '␣so', id: 812, logit: 4.16, tone: 'var(--color-accent)' },
  { word: '␣and', id: 290, logit: 3.30, tone: 'var(--color-signal)' },
  { word: '.', id: 13, logit: 2.80, tone: 'var(--color-signal)' },
  { word: '␣banana', id: 18402, logit: -1.90, tone: 'var(--color-warning)' },
] as const;

/** Plate 2.1: Text → BPE Subwords → Token IDs → Embedding Matrix (920 × 286) */
export function TransformerInputPipelineSvg() {
  const rows = [
    { tok: 'it', id: '1234', vec: [0.2, -0.5, 0.8, 0.1], y: 54 },
    { tok: '␣was', id: '892', vec: [0.6, -0.1, 0.3, 0.8], y: 100 },
    { tok: '␣tired', id: '4401', vec: [-0.3, 0.7, 0.2, -0.4], y: 146 },
  ];

  const edgeCases = [
    { x: 24, src: '"running"', res: '["running"]', note: '高频保整词', tone: 'var(--color-success)' },
    { x: 244, src: '"tokenization"', res: '["token","ization"]', note: '低频拆词根', tone: 'var(--color-signal)' },
    { x: 464, src: '"AIGC"', res: '["AI","GC"]', note: '新词可切分', tone: 'var(--color-accent)' },
    { x: 684, src: '"龘"', res: '[0xE9,0xBE,0x98]', note: '256字节兜底', tone: 'var(--color-warning)' },
  ];

  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label="原句 it was tired 依次经过 Byte-level BPE 子词切分、词表查 ID 与 Embedding 查表，变为 3 词 × 4 维稠密矩阵"
    >
      <defs>
        <marker id="l01-in-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Main 4-Column Pipeline Card */}
      <rect x="8" y="8" width="904" height="190" rx="16" fill="var(--color-bg-nested)" />

      {/* Column Headers */}
      <text x="86" y="34" textAnchor="middle" fill="var(--color-text-muted)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        原始文本
      </text>
      <text x="256" y="34" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        ① BPE 子词切分
      </text>
      <text x="416" y="34" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        ② 词表行号 ID
      </text>
      <text x="706" y="34" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        ③ 查 Embedding 表（3 词 × 4 维向量矩阵）
      </text>

      {/* Col 1: Raw text */}
      <rect x="24" y="84" width="124" height="58" rx="12" fill="var(--color-bg-surface)" />
      <text x="86" y="112" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={MONO}>
        "it was tired"
      </text>
      <text x="86" y="131" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        空格 ␣ 随词保留
      </text>

      {/* Fan-out lines from Raw Text -> 3 Tokens */}
      {rows.map((r) => (
        <line
          key={`fan-${r.tok}`}
          x1="150"
          y1="113"
          x2="188"
          y2={r.y + 18}
          stroke="var(--color-accent)"
          strokeWidth="1.6"
          opacity="0.7"
          markerEnd="url(#l01-in-arr)"
        />
      ))}

      {/* Rows across Col 2 (Tokens) -> Col 3 (IDs) -> Col 4 (4-dim Embedding) */}
      {rows.map((r) => (
        <g key={r.tok}>
          {/* Token chip */}
          <rect x="196" y={r.y} width="120" height="36" rx="10" fill="var(--color-accent-soft)" />
          <text x="256" y={r.y + 22} textAnchor="middle" fill="var(--color-accent)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
            "{r.tok}"
          </text>

          <line x1="320" y1={r.y + 18} x2="354" y2={r.y + 18} stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-in-arr)" />

          {/* ID chip */}
          <rect x="362" y={r.y} width="108" height="36" rx="10" fill="var(--color-bg-surface)" />
          <text x="416" y={r.y + 22} textAnchor="middle" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
            {r.id}
          </text>

          <line x1="474" y1={r.y + 18} x2="508" y2={r.y + 18} stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-in-arr)" />

          {/* 4-dim Embedding cells */}
          {r.vec.map((v, vi) => (
            <g key={vi}>
              <rect
                x={516 + vi * 96}
                y={r.y}
                width="86"
                height="36"
                rx="9"
                fill={v >= 0 ? 'var(--color-signal-soft)' : 'var(--color-warning-soft)'}
              />
              <text
                x={559 + vi * 96}
                y={r.y + 22}
                textAnchor="middle"
                fill={v >= 0 ? 'var(--color-signal)' : 'var(--color-warning)'}
                fontSize="12"
                fontWeight="700"
                fontFamily={MONO}
              >
                {v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1)}
              </text>
            </g>
          ))}
        </g>
      ))}

      {/* Dimension Labels d0..d3 */}
      {(['d0', 'd1', 'd2', 'd3'] as const).map((d, di) => (
        <text
          key={d}
          x={559 + di * 96}
          y="193"
          textAnchor="middle"
          fill="var(--color-text-muted)"
          fontSize="10"
          fontFamily={MONO}
        >
          {d}
        </text>
      ))}

      {/* Bottom Compact Strip: 4 BPE Edge Cases */}
      <rect x="8" y="208" width="904" height="70" rx="14" fill="var(--color-bg-nested)" />
      {edgeCases.map((ex) => (
        <g key={ex.src}>
          <rect x={ex.x} y="218" width="208" height="50" rx="10" fill="var(--color-bg-surface)" />
          <text x={ex.x + 12} y="237" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={MONO}>
            {ex.src}
          </text>
          <text x={ex.x + 196} y="237" textAnchor="end" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
            {ex.note}
          </text>
          <text x={ex.x + 12} y="257" fill={ex.tone} fontSize="11" fontWeight="700" fontFamily={MONO}>
            → {ex.res}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Plate 2.2: Position Encoding + Q / K / V Linear Projections (920 × 278) */
export function TransformerPosQkvSvg() {
  const posRows = [
    { pos: 0, tok: 'it', emb: '[0.2, -0.5, 0.8, 0.1]', pe: '[0.00, 1.00, 0.00, 1.00]', sum: '[0.20, 0.50, 0.80, 1.10]', y: 56, hi: true },
    { pos: 1, tok: '␣was', emb: '[0.6, -0.1, 0.3, 0.8]', pe: '[0.84, 0.54, 0.01, 1.00]', sum: '[1.44, 0.44, 0.31, 1.80]', y: 118, hi: false },
    { pos: 2, tok: '␣tired', emb: '[-0.3, 0.7, 0.2, -0.4]', pe: '[0.91, -0.42, 0.02, 1.00]', sum: '[0.61, 0.28, 0.22, 0.60]', y: 180, hi: false },
  ];

  const qkvBranches = [
    {
      y: 52,
      mat: '× Wq',
      role: 'Q · Query',
      desc: '查询：我在找什么状态？',
      val: '[0.8, 0.6, 0.1, -0.2]',
      color: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
      marker: 'url(#l01-qkv-acc)',
    },
    {
      y: 120,
      mat: '× Wk',
      role: 'K · Key',
      desc: '索引：我能被什么匹配？',
      val: '[0.3, 0.9, -0.1, 0.5]',
      color: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
      marker: 'url(#l01-qkv-sig)',
    },
    {
      y: 188,
      mat: '× Wv',
      role: 'V · Value',
      desc: '内容：被选中后交付的语义',
      val: '[0.7, -0.3, 0.4, 0.8]',
      color: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
      marker: 'url(#l01-qkv-suc)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 278"
      className="h-full w-full"
      role="img"
      aria-label="词向量加上位置编码后，分别乘以三组独立权重矩阵 Wq、Wk、Wv 投影生成 Q、K、V"
    >
      <defs>
        <marker id="l01-qkv-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker id="l01-qkv-sig" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-signal)" />
        </marker>
        <marker id="l01-qkv-suc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="262" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Zone: Position Encoding (Emb + PE = x) */}
      <text x="26" y="36" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ① 注入词序：Emb + 位置编码 PE(sin/cos)
      </text>
      <text x="26" y="256" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
        现代模型改在投影 Q/K 后施加 RoPE 旋转编码（见 1.3 节）
      </text>

      {posRows.map((r) => (
        <g key={r.pos}>
          <rect
            x="24"
            y={r.y}
            width="408"
            height="50"
            rx="11"
            fill={r.hi ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'}
          />
          <text
            x="38"
            y={r.y + 21}
            fill={r.hi ? 'var(--color-accent)' : 'var(--color-text-muted)'}
            fontSize="10"
            fontWeight="700"
            fontFamily={MONO}
          >
            pos {r.pos} · "{r.tok}"
          </text>
          <text
            x="38"
            y={r.y + 39}
            fill="var(--color-text-secondary)"
            fontSize="10.2"
            fontFamily={MONO}
          >
            {r.emb} + {r.pe}
          </text>
          <text
            x="420"
            y={r.y + 30}
            textAnchor="end"
            fill={r.hi ? 'var(--color-accent)' : 'var(--color-text-primary)'}
            fontSize="10.8"
            fontWeight="700"
            fontFamily={MONO}
          >
            = {r.sum}
          </text>
        </g>
      ))}

      {/* Vertical Divider */}
      <line x1="452" y1="24" x2="452" y2="254" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Right Zone: Three Linear Projections (Wq != Wk != Wv) */}
      <text x="472" y="36" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ② 线性投影：以 "it" 为例，经 Wq / Wk / Wv 投影为三组角色
      </text>
      <text x="472" y="256" fill="var(--color-warning)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
        Wq ≠ Wk：若共用同一矩阵，每个词与自身点积 Q·Q 往往最大且矩阵被迫对称，难以关联异词
      </text>

      {/* Connector arrows from x_it (left row 0) to right 3 branches */}
      {qkvBranches.map((b) => (
        <g key={b.role}>
          <path
            d={`M 436 81 C 460 81, 464 ${b.y + 28}, 490 ${b.y + 28}`}
            fill="none"
            stroke={b.color}
            strokeWidth="1.8"
            markerEnd={b.marker}
          />
          <rect x="498" y={b.y + 14} width="54" height="28" rx="8" fill="var(--color-bg-surface)" />
          <text x="525" y={b.y + 32} textAnchor="middle" fill={b.color} fontSize="11" fontWeight="700" fontFamily={MONO}>
            {b.mat}
          </text>
          <line x1="556" y1={b.y + 28} x2="578" y2={b.y + 28} stroke={b.color} strokeWidth="1.6" markerEnd={b.marker} />
          <rect x="586" y={b.y} width="310" height="56" rx="12" fill={b.soft} />
          <text x="602" y={b.y + 24} fill={b.color} fontSize="13" fontWeight="700" fontFamily={MONO}>
            {b.role}
          </text>
          <text x="602" y={b.y + 44} fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="500" fontFamily={FONT}>
            {b.desc}
          </text>
          <rect x="748" y={b.y + 13} width="136" height="30" rx="8" fill="var(--color-bg-nested)" />
          <text x="816" y={b.y + 32} textAnchor="middle" fill={b.color} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
            {b.val}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Plate 2.3: Interactive 3×3 Attention Matrix + Live 3-Step Math + Weighted V (920 × 266) */
export function TransformerAttnAndStackSvg({
  selectedToken,
  selectedCol,
  onSelectCell,
}: {
  selectedToken: 0 | 1 | 2;
  selectedCol: 0 | 1 | 2;
  onSelectCell: (row: 0 | 1 | 2, col: 0 | 1 | 2) => void;
}) {
  const qv = Q_VECS[selectedToken];
  const kv = K_VECS[selectedCol];
  const raw = RAW_SCORES[selectedToken][selectedCol];
  const scaled = SCALED_SCORES[selectedToken][selectedCol];
  const expVal = EXP_SCORES[selectedToken][selectedCol];
  const expSum = EXP_SUMS[selectedToken];
  const weight = ATTN_WEIGHTS[selectedToken][selectedCol];
  const rowWeights = ATTN_WEIGHTS[selectedToken];
  const outVec = OUT_VECS[selectedToken];
  const terms = qv.map((q, i) => `${fmtSigned(q)}×${fmtSigned(kv[i])}`).join('+');

  return (
    <svg
      viewBox="0 0 920 266"
      className="h-full w-full"
      role="img"
      aria-label="交互式 3×3 注意力权重矩阵、点积缩放 Softmax 实时拆解与加权融合 V"
    >
      {/* Unified Interactive Card: Matrix | 3-Step Math | Weighted V Output */}
      <rect x="8" y="8" width="904" height="250" rx="16" fill="var(--color-bg-nested)" />

      {/* Panel 1: 3×3 Interactive Matrix */}
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ① 点击任意格子查看算式
      </text>
      {TOKENS.map((colTok, cIdx) => (
        <text
          key={colTok}
          x={108 + cIdx * 68}
          y="58"
          textAnchor="middle"
          fill={cIdx === selectedCol ? 'var(--color-accent)' : 'var(--color-text-muted)'}
          fontSize="10.8"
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
              y={96 + rIdx * 58}
              textAnchor="end"
              fill={isRowSel ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
              fontSize="10.8"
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
                    x={76 + cIdx * 68}
                    y={68 + rIdx * 58}
                    width="62"
                    height="48"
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
                    x={107 + cIdx * 68}
                    y={89 + rIdx * 58}
                    textAnchor="middle"
                    fill={
                      isCellSel
                        ? '#ffffff'
                        : isRowSel
                          ? 'var(--color-accent)'
                          : 'var(--color-text-primary)'
                    }
                    fontSize="12"
                    fontWeight="700"
                    fontFamily={MONO}
                  >
                    {(w * 100).toFixed(1)}%
                  </text>
                  <text
                    x={107 + cIdx * 68}
                    y={106 + rIdx * 58}
                    textAnchor="middle"
                    fill={isCellSel ? 'rgba(255,255,255,0.84)' : 'var(--color-text-muted)'}
                    fontSize="9"
                    fontFamily={MONO}
                  >
                    {RAW_SCORES[rIdx][cIdx].toFixed(2)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Divider 1 */}
      <line x1="292" y1="24" x2="292" y2="242" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Panel 2: Exact 3-Step Math for (selectedToken, selectedCol) */}
      <text x="310" y="34" fill="var(--color-accent)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ② 拆解 (Q:{TOKENS[selectedToken]}, K:{TOKENS[selectedCol]}) → {(weight * 100).toFixed(1)}%
      </text>

      <rect x="310" y="48" width="294" height="62" rx="10" fill="var(--color-bg-surface)" />
      <text x="322" y="66" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        点积 Q·K（对应位相乘相加）
      </text>
      <text x="322" y="84" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
        {terms}
      </text>
      <text x="322" y="101" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        = {raw.toFixed(2)}
      </text>

      <rect x="310" y="118" width="294" height="54" rx="10" fill="var(--color-bg-surface)" />
      <text x="322" y="136" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        除以 √d 防饱和（本例 d=4，√4 = 2）
      </text>
      <text x="322" y="158" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        {raw.toFixed(2)} ÷ 2 = {scaled.toFixed(3)}
      </text>

      <rect x="310" y="180" width="294" height="62" rx="10" fill="var(--color-accent-soft)" />
      <text x="322" y="198" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        整行 Softmax（e^x ÷ 整行指数和）
      </text>
      <text x="322" y="216" fill="var(--color-text-secondary)" fontSize="10" fontFamily={MONO}>
        e^{scaled.toFixed(3)} = {expVal.toFixed(3)} · 整行 Σe^x = {expSum.toFixed(3)}
      </text>
      <text x="322" y="234" fill="var(--color-accent)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        {expVal.toFixed(3)} ÷ {expSum.toFixed(3)} = {(weight * 100).toFixed(1)}%
      </text>

      {/* Divider 2 */}
      <line x1="620" y1="24" x2="620" y2="242" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Panel 3: Live Weighted Sum with V for selectedToken */}
      <text x="638" y="34" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ③ 用整行权重加权求和 V
      </text>

      <rect x="638" y="48" width="258" height="124" rx="10" fill="var(--color-bg-surface)" />
      <text x="650" y="67" fill="var(--color-text-muted)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        权重行 × 全部词的 V 向量：
      </text>
      {TOKENS.map((t, ti) => {
        const w = rowWeights[ti];
        const isColHi = ti === selectedCol;
        const vecStr = V_VECS[ti].map((v) => (v >= 0 ? ` ${v.toFixed(1)}` : v.toFixed(1))).join(',');
        return (
          <text
            key={t}
            x="650"
            y={94 + ti * 26}
            fill={isColHi ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
            fontSize="10.2"
            fontWeight={isColHi ? '700' : '600'}
            fontFamily={MONO}
          >
            {w.toFixed(3)} × [{vecStr}]
          </text>
        );
      })}

      <rect x="638" y="180" width="258" height="62" rx="10" fill="var(--color-accent-soft)" />
      <text x="650" y="199" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        按维度相加 → 新向量 out({TOKENS[selectedToken]})
      </text>
      <text x="650" y="220" fill="var(--color-accent)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        [{outVec.map((v) => v.toFixed(3)).join(', ')}]
      </text>
      <text x="650" y="235" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        输出保持 3词×4维，可直接送入下一层
      </text>
    </svg>
  );
}

/** Plate 2.4: Last-Row Slice × LM Head → ÷ Temperature T → Full-Vocab Softmax (920 × 288) */
export function TransformerOutputSamplingSvg({
  temperature,
}: {
  temperature: 0 | 0.5 | 1 | 2;
}) {
  const isGreedy = temperature === 0;
  const scaled = STEP8_CANDIDATES.map((c) => (isGreedy ? c.logit : c.logit / temperature));
  const exps = scaled.map((z) => Math.exp(z));
  const expSum = exps.reduce((a, b) => a + b, 0);
  const probs = isGreedy ? [1, 0, 0, 0] : exps.map((e) => e / expSum);
  const fmtExp = (v: number) => (v >= 100 ? v.toFixed(1) : v.toFixed(2));

  return (
    <svg
      viewBox="0 0 920 288"
      className="h-full w-full"
      role="img"
      aria-label={`取末位向量乘以 LM Head 输出矩阵，经温度 T=${temperature.toFixed(1)} 与全词表 Softmax 计算候选词概率`}
    >
      <defs>
        <marker id="l01-out-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="272" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Column: Slice Last Row → × LM Head → Autoregressive Loop */}
      <text x="26" y="34" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ① 取第 N 层末位向量 × LM Head
      </text>

      <rect x="24" y="48" width="236" height="84" rx="11" fill="var(--color-bg-surface)" />
      <text x="36" y="68" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={MONO}>
        h_N(it)     [0.52, -0.18, …]
      </text>
      <text x="36" y="88" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={MONO}>
        h_N(␣was)   [0.41, 0.29, …]
      </text>
      <rect x="30" y="98" width="224" height="26" rx="7" fill="var(--color-accent-soft)" />
      <text x="38" y="115" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        h_N(␣tired) [0.84, 0.36, …]
      </text>

      <line x1="142" y1="134" x2="142" y2="156" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l01-out-arr)" />

      <rect x="24" y="162" width="236" height="44" rx="10" fill="var(--color-bg-surface)" />
      <text x="142" y="181" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        × LM Head (4 维 × 50,000 词)
      </text>
      <text x="142" y="198" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        输出全词表 50,000 个原始分 Logits
      </text>

      <rect x="24" y="216" width="236" height="46" rx="10" fill="var(--color-accent-soft)" />
      <text x="36" y="235" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        ④ 采样输出并拼回句尾循环
      </text>
      <text x="36" y="253" fill="var(--color-text-primary)" fontSize="10" fontWeight="600" fontFamily={MONO}>
        "it was tired" + "␣so" → 下一轮
      </text>

      {/* Connector to Right Table */}
      <line x1="264" y1="184" x2="286" y2="184" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l01-out-arr)" />

      {/* Right Area: Full-Vocab Temperature & Softmax Table */}
      <text x="296" y="34" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        {isGreedy
          ? '② 温度 T = 0.0（贪心解码）：跳过 ÷0，直接 100% 锁定最高分候选词'
          : `② 除以温度 T = ${temperature.toFixed(1)} → ③ 全词表 Softmax（e^z ÷ Σe^z）`}
      </text>

      <rect x="296" y="48" width="600" height="214" rx="12" fill="var(--color-bg-surface)" />

      {/* Table Column Headers */}
      <text x="312" y="70" fill="var(--color-text-muted)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        候选词
      </text>
      <text x="430" y="70" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        原始 Logit
      </text>
      <text x="556" y="70" textAnchor="middle" fill="var(--color-signal)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        {isGreedy ? 'T=0 贪心规则' : `÷ 温度 T (${temperature.toFixed(1)})`}
      </text>
      <text x="676" y="70" textAnchor="middle" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        {isGreedy ? '选中结果' : '算 e^z'}
      </text>
      <text x="808" y="70" textAnchor="middle" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        {isGreedy ? '最终概率' : '最终概率 (÷Σe^z)'}
      </text>
      <line x1="308" y1="80" x2="884" y2="80" stroke="var(--color-border-strong)" strokeWidth="1" opacity="0.6" />

      {/* 4 Representative Rows */}
      {STEP8_CANDIDATES.map((c, idx) => {
        const y = 88 + idx * 28;
        const z = scaled[idx];
        const ez = exps[idx];
        const p = probs[idx];
        const barW = p === 0 ? 0 : Math.max(3, Math.round(p * 100));
        return (
          <g key={c.word}>
            {idx === 0 && (
              <rect x="306" y={y} width="580" height="24" rx="7" fill="var(--color-accent-soft)" />
            )}
            <text
              x="314"
              y={y + 16}
              fill={idx === 0 ? 'var(--color-accent)' : 'var(--color-text-primary)'}
              fontSize="10.8"
              fontWeight={idx === 0 ? '700' : '600'}
              fontFamily={MONO}
            >
              "{c.word}"
            </text>
            <text
              x="430"
              y={y + 16}
              textAnchor="middle"
              fill="var(--color-text-secondary)"
              fontSize="10.5"
              fontWeight="600"
              fontFamily={MONO}
            >
              {c.logit > 0 ? `+${c.logit.toFixed(2)}` : c.logit.toFixed(2)}
            </text>
            <text
              x="556"
              y={y + 16}
              textAnchor="middle"
              fill={isGreedy && idx > 0 ? 'var(--color-text-muted)' : 'var(--color-signal)'}
              fontSize="10.2"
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
              x="676"
              y={y + 16}
              textAnchor="middle"
              fill={idx === 0 ? 'var(--color-accent)' : 'var(--color-text-muted)'}
              fontSize="10.5"
              fontWeight={idx === 0 ? '700' : '600'}
              fontFamily={isGreedy ? FONT : MONO}
            >
              {isGreedy ? (idx === 0 ? '唯一选中' : '0') : fmtExp(ez)}
            </text>
            <rect x="730" y={y + 6} width="100" height="12" rx="4" fill="var(--color-bg-nested)" />
            {barW > 0 && <rect x="730" y={y + 6} width={barW} height="12" rx="4" fill={c.tone} />}
            <text
              x="882"
              y={y + 16}
              textAnchor="end"
              fill={p === 0 ? 'var(--color-text-muted)' : c.tone}
              fontSize="10.8"
              fontWeight="700"
              fontFamily={MONO}
            >
              {(p * 100).toFixed(1)}%
            </text>
          </g>
        );
      })}

      {/* Remaining 49,996 Vocab Words */}
      <text x="314" y="216" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        其余 49,996 词
      </text>
      <text x="430" y="216" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        极低负分
      </text>
      <text x="556" y="216" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        {isGreedy ? '非最高分，丢弃' : `同除以 ${temperature.toFixed(1)}`}
      </text>
      <text x="676" y="216" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily={MONO}>
        {isGreedy ? '0' : '≈ 0'}
      </text>
      <text x="882" y="216" textAnchor="end" fill="var(--color-text-muted)" fontSize="10" fontFamily={MONO}>
        {isGreedy ? '0.0%' : '≈ 0.0%'}
      </text>

      {/* Footer Sum Row */}
      <rect x="306" y="228" width="580" height="26" rx="7" fill="var(--color-accent-soft)" />
      <text x="318" y="245" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        {isGreedy ? 'T=0 更稳定可复现，但不消除幻觉' : '全词表 50,000 词合并归一化'}
      </text>
      <text x="676" y="245" textAnchor="middle" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={isGreedy ? FONT : MONO}>
        {isGreedy ? '仅取第 1 名' : `Σe^z = ${fmtExp(expSum)}`}
      </text>
      <text x="878" y="245" textAnchor="end" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        总和 = 100.0%
      </text>
    </svg>
  );
}

/* ==========================================================================
   03. Absolute Position Encoding vs RoPE Rotation Dial (Wide Format 920×304)
   ========================================================================== */
export function PositionRopeSvg({ offset }: { offset: 0 | 100 | 3500 }) {
  const tokens = [
    { label: '猫', rel: 0, emb: [0.2, -0.5] as const, color: 'var(--color-signal)' },
    { label: '追', rel: 1, emb: [0.6, -0.1] as const, color: 'var(--color-accent)' },
    { label: '狗', rel: 2, emb: [-0.3, 0.7] as const, color: 'var(--color-success)' },
  ];
  const isExtrapolateDanger = offset >= 3500;
  const cx = 564;
  const cy = 182;
  const radius = 66;
  const stepDeg = 30;
  const rad0 = ((offset * stepDeg) * Math.PI) / 180;
  const rad1 = (((offset + 1) * stepDeg) * Math.PI) / 180;
  const radMid = (((offset + 0.5) * stepDeg) * Math.PI) / 180;
  const wedgeR = 44;
  const wx0 = cx + Math.cos(-rad0) * wedgeR;
  const wy0 = cy + Math.sin(-rad0) * wedgeR;
  const wx1 = cx + Math.cos(-rad1) * wedgeR;
  const wy1 = cy + Math.sin(-rad1) * wedgeR;
  const wmx = cx + Math.cos(-radMid) * 30;
  const wmy = cy + Math.sin(-radMid) * 30;

  return (
    <svg
      viewBox="0 0 920 304"
      className="h-full w-full"
      role="img"
      aria-label="绝对位置编码与 RoPE 旋转位置编码在文本后移时的对比图"
    >
      {/* Left Card: Absolute Position Encoding */}
      <rect
        x="8"
        y="8"
        width="436"
        height="288"
        rx="16"
        fill={isExtrapolateDanger ? 'var(--color-danger-soft)' : 'var(--color-bg-nested)'}
      />
      <text x="26" y="36" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
        绝对位置编码（按全文第几个词加固定向量）
      </text>
      <text x="26" y="56" fill="var(--color-text-muted)" fontSize="11" fontFamily={FONT}>
        当前「猫追狗」位于全文第 {offset}～{offset + 2} 位（假设模型训练上限 = 2048 词）
      </text>

      {tokens.map((t, idx) => {
        const pos = offset + t.rel;
        const pe0 = Math.sin(pos);
        const pe1 = Math.cos(pos);
        const sum0 = t.emb[0] + pe0;
        const sum1 = t.emb[1] + pe1;
        const y = 72 + idx * 56;
        return (
          <g key={t.label}>
            <rect x="24" y={y} width="404" height="48" rx="11" fill="var(--color-bg-surface)" />
            <rect x="34" y={y + 10} width="32" height="28" rx="8" fill={t.color} />
            <text
              x="50"
              y={y + 29}
              textAnchor="middle"
              fill={t.color === 'var(--color-success)' ? 'var(--color-bg-canvas)' : '#ffffff'}
              fontSize="12.5"
              fontWeight="700"
              fontFamily={FONT}
            >
              {t.label}
            </text>
            <text x="78" y={y + 21} fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={MONO}>
              全文第 {pos} 词 · Emb + PE({pos})
            </text>
            <text x="78" y={y + 39} fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={MONO}>
              [{t.emb[0].toFixed(1)}, {t.emb[1].toFixed(1)}] + [{pe0.toFixed(2)}, {pe1.toFixed(2)}] = [{sum0.toFixed(2)}, {sum1.toFixed(2)}]
            </text>
            {isExtrapolateDanger && (
              <text
                x="416"
                y={y + 21}
                textAnchor="end"
                fill="var(--color-danger)"
                fontSize="9.8"
                fontWeight="700"
                fontFamily={FONT}
              >
                &gt;2048 未见过
              </text>
            )}
          </g>
        );
      })}

      {/* Compact Left Status Strip */}
      <rect x="24" y="244" width="404" height="38" rx="10" fill="var(--color-bg-surface)" />
      <text
        x="38"
        y="267"
        fill={isExtrapolateDanger ? 'var(--color-danger)' : 'var(--color-text-secondary)'}
        fontSize="10.8"
        fontWeight={isExtrapolateDanger ? '700' : '600'}
        fontFamily={FONT}
      >
        {isExtrapolateDanger
          ? '✗ 超过 2048 上限：位置表直接越界；sin/cos 算出的新数字组合训练时从未见过'
          : offset === 100
            ? '同样是「猫追狗」，后移到第 100 词后，叠加出的输入向量数值已经完全不同'
            : '同一句在句首（第 0～2 词）：叠加的 PE(0/1/2) 是训练时熟悉的位置组合'}
      </text>

      {/* Right Card: RoPE Rotary Position Embedding */}
      <rect x="460" y="8" width="452" height="288" rx="16" fill="var(--color-accent-soft)" />
      <text x="478" y="36" fill="var(--color-accent)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
        RoPE 旋转位置编码（只看两词相对距离）
      </text>
      <text x="478" y="56" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
        不加到词向量，在点积前按位置旋转 Q/K（每移 1 词转 30°，V 不转）
      </text>

      {/* Unit Circle Dial (Left side of right card) */}
      <circle cx={cx} cy={cy} r={radius} fill="var(--color-bg-nested)" />
      <line x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
      <line x1={cx} y1={cy - radius} x2={cx} y2={cy + radius} stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />

      {/* Highlighted Constant 30-degree Wedge Between 猫 and 追 */}
      <path
        d={`M ${cx} ${cy} L ${wx0} ${wy0} A ${wedgeR} ${wedgeR} 0 0 0 ${wx1} ${wy1} Z`}
        fill="var(--color-accent)"
        opacity="0.24"
      />
      <text
        x={wmx}
        y={wmy + 3}
        textAnchor="middle"
        fill="var(--color-accent)"
        fontSize="9.5"
        fontWeight="700"
        fontFamily={MONO}
      >
        30°
      </text>

      {/* 3 rotated vectors for 猫, 追, 狗 */}
      {tokens.map((t) => {
        const deg = (offset + t.rel) * stepDeg;
        const rad = (deg * Math.PI) / 180;
        const x2 = cx + Math.cos(-rad) * (radius - 9);
        const y2 = cy + Math.sin(-rad) * (radius - 9);
        const lx = cx + Math.cos(-rad) * (radius + 17);
        const ly = cy + Math.sin(-rad) * (radius + 17);
        return (
          <g key={t.label}>
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={t.color} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx={x2} cy={y2} r="3.6" fill={t.color} />
            <text x={lx} y={ly + 4} textAnchor="middle" fill={t.color} fontSize="11" fontWeight="700" fontFamily={FONT}>
              {t.label}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="3.5" fill="var(--color-text-primary)" />

      {/* Right-Side Live Readout Panel */}
      <rect x="676" y="76" width="218" height="108" rx="12" fill="var(--color-bg-nested)" />
      <text x="690" y="98" fill="var(--color-text-muted)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        当前旋转角（全文位置 × 30°）
      </text>
      {tokens.map((t, idx) => (
        <g key={`deg-${t.label}`}>
          <circle cx="695" cy={119 + idx * 24} r="4" fill={t.color} />
          <text x="706" y={123 + idx * 24} fill="var(--color-text-primary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
            {t.label}（第 {offset + t.rel} 词）
          </text>
          <text x="882" y={123 + idx * 24} textAnchor="end" fill={t.color} fontSize="11" fontWeight="700" fontFamily={MONO}>
            {(offset + t.rel) * stepDeg}°
          </text>
        </g>
      ))}

      {/* Constant Angle Difference Result */}
      <rect x="676" y="194" width="218" height="88" rx="12" fill="var(--color-bg-nested)" />
      <text x="690" y="215" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        「追」在「猫」后 1 格 → 夹角恒定
      </text>
      <text x="690" y="238" fill="var(--color-success)" fontSize="12" fontWeight="700" fontFamily={MONO}>
        {(offset + 1) * stepDeg}° − {offset * stepDeg}° = 30°
      </text>
      <text x="690" y="261" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        无论在全文哪个位置，点积只看相隔 1 格
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. Encoder-only vs Encoder-Decoder vs Decoder-only (Wide Format 920×296)
   ========================================================================== */
export function ArchitectureSplitSvg({ arch }: { arch: ArchRouteId }) {
  const words = ['The', 'cat', 'is', 'tired'];
  const srcWords = ['猫', '追', '狗'];
  const tgtWords = ['The', 'cat', 'chases'];
  const titleMap: Record<ArchRouteId, { title: string; models: string; color: string; soft: string }> = {
    encoder: {
      title: 'Encoder-only（双向全通注意力）',
      models: '代表：BERT · RoBERTa · BGE / text-embedding',
      color: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
    },
    'enc-dec': {
      title: 'Encoder-Decoder（左双向读原文 + 中间桥接 + 右单向生成）',
      models: '代表：原始 Transformer (2017) · T5 · BART',
      color: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
    },
    decoder: {
      title: 'Decoder-only（单向因果掩码 · 只看左侧历史）',
      models: '代表：GPT · Claude · Gemini · LLaMA · DeepSeek · Qwen',
      color: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
    },
  };
  const info = titleMap[arch];

  return (
    <svg
      viewBox="0 0 920 296"
      className="h-full w-full"
      role="img"
      aria-label={`Transformer 三大架构变体对比：${info.title}`}
    >
      <defs>
        <marker id="l01-arch-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker id="l01-arch-sig" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-signal)" />
        </marker>
        <marker id="l01-arch-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-warning)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="280" rx="16" fill="var(--color-bg-nested)" />

      {/* Compact Single-Line Header */}
      <rect x="24" y="20" width="872" height="34" rx="10" fill={info.soft} />
      <text x="38" y="42" fill={info.color} fontSize="12.8" fontWeight="700" fontFamily={FONT}>
        {info.title}
      </text>
      <text x="882" y="42" textAnchor="end" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={MONO}>
        {info.models}
      </text>

      {/* ENCODER-ONLY & DECODER-ONLY WIDE LAYOUT */}
      {arch !== 'enc-dec' && (
        <g>
          {/* Left Panel: 4×4 Visibility Matrix + Concrete Row Readout */}
          <rect x="24" y="66" width="424" height="208" rx="14" fill="var(--color-bg-surface)" />
          <text x="38" y="88" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder'
              ? '注意力 Q·Kᵀ 分数矩阵（双向全通，无因果掩码）'
              : '注意力 Q·Kᵀ 分数矩阵（Softmax 前施加因果掩码）'}
          </text>

          {words.map((w, ci) => (
            <text
              key={w}
              x={106 + ci * 46}
              y="112"
              textAnchor="middle"
              fill="var(--color-text-muted)"
              fontSize="10"
              fontWeight="600"
              fontFamily={MONO}
            >
              {w}
            </text>
          ))}

          {words.map((rowW, ri) => {
            const isDemoRow = ri === 1;
            return (
              <g key={rowW}>
                <text
                  x="76"
                  y={140 + ri * 36}
                  textAnchor="end"
                  fill={isDemoRow ? info.color : 'var(--color-text-secondary)'}
                  fontSize="10"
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
                        x={84 + ci * 46}
                        y={121 + ri * 36}
                        width="42"
                        height="30"
                        rx="7"
                        fill={masked ? 'var(--color-bg-nested)' : info.color}
                        opacity={masked ? 1 : isDemoRow ? 1 : 0.72}
                      />
                      <text
                        x={105 + ci * 46}
                        y={140 + ri * 36}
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

          {/* Side Callout Next to Matrix */}
          <rect x="282" y="106" width="152" height="152" rx="11" fill="var(--color-bg-nested)" />
          <text x="294" y="128" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            行 = 当前词 (Q)
          </text>
          <text x="294" y="144" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            列 = 可见词 (K)
          </text>
          <line x1="294" y1="156" x2="422" y2="156" stroke="var(--color-border-subtle)" strokeWidth="1" />
          <text x="294" y="176" fill={info.color} fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            例：看 "cat" 这一行
          </text>
          <text x="294" y="198" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
            {arch === 'encoder' ? '4 格全部 ✓ 可见' : '只见 The 与 cat'}
          </text>
          <text x="294" y="218" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            {arch === 'encoder' ? '前后文同时参与理解' : '右侧未来词置为 -∞'}
          </text>
          <text x="294" y="238" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
            {arch === 'encoder' ? '双向语义最完整' : 'Softmax(-∞) = 0'}
          </text>

          {/* Right Panel: Information Flow + Single Block Anatomy */}
          <rect x="462" y="66" width="434" height="208" rx="14" fill="var(--color-bg-surface)" />
          <text x="478" y="88" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            词间信息流向与网络出口
          </text>

          {/* Token Flow Strip */}
          <rect x="478" y="102" width="402" height="62" rx="11" fill="var(--color-bg-nested)" />
          {arch === 'encoder' ? (
            <g>
              {words.map((w, i) => (
                <g key={w}>
                  <rect x={510 + i * 90} y="112" width="62" height="26" rx="8" fill="var(--color-signal-soft)" />
                  <text x={541 + i * 90} y="129" textAnchor="middle" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={MONO}>
                    {w}
                  </text>
                  {i < 3 && (
                    <line
                      x1={575 + i * 90}
                      y1="125"
                      x2={597 + i * 90}
                      y2="125"
                      stroke="var(--color-signal)"
                      strokeWidth="1.6"
                      markerStart="url(#l01-arch-sig)"
                      markerEnd="url(#l01-arch-sig)"
                    />
                  )}
                </g>
              ))}
              <text x="679" y="155" textAnchor="middle" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={FONT}>
                双向全通（↔）：每个词同时结合左右上下文
              </text>
            </g>
          ) : (
            <g>
              {['The', 'cat', 'is', '?'].map((w, i) => (
                <g key={w}>
                  <rect
                    x={510 + i * 90}
                    y="112"
                    width="62"
                    height="26"
                    rx="8"
                    fill={i === 3 ? 'var(--color-accent)' : 'var(--color-accent-soft)'}
                  />
                  <text
                    x={541 + i * 90}
                    y="129"
                    textAnchor="middle"
                    fill={i === 3 ? '#ffffff' : 'var(--color-accent)'}
                    fontSize="11"
                    fontWeight="700"
                    fontFamily={MONO}
                  >
                    {w}
                  </text>
                  {i < 3 && (
                    <line
                      x1={575 + i * 90}
                      y1="125"
                      x2={597 + i * 90}
                      y2="125"
                      stroke="var(--color-accent)"
                      strokeWidth="1.6"
                      markerEnd="url(#l01-arch-arr)"
                    />
                  )}
                </g>
              ))}
              <text x="679" y="155" textAnchor="middle" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={FONT}>
                单向因果（→）：只看左侧前文，逐词向后预测
              </text>
            </g>
          )}

          {/* Horizontal 3-Stage Architecture Strip */}
          <rect x="478" y="180" width="124" height="78" rx="11" fill={info.soft} />
          <text x="540" y="206" textAnchor="middle" fill={info.color} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder' ? '双向自注意力' : '因果掩码注意力'}
          </text>
          <text x="540" y="226" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {arch === 'encoder' ? '全矩阵可见' : '右上角设 -∞'}
          </text>
          <text x="540" y="244" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
            {arch === 'encoder' ? '融合全文语义' : '屏蔽后续未来词'}
          </text>

          <line x1="604" y1="219" x2="616" y2="219" stroke={info.color} strokeWidth="1.6" markerEnd={arch === 'encoder' ? 'url(#l01-arch-sig)' : 'url(#l01-arch-arr)'} />

          <rect x="620" y="180" width="112" height="78" rx="11" fill="var(--color-bg-nested)" />
          <text x="676" y="208" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            FFN 前馈网
          </text>
          <text x="676" y="228" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={MONO}>
            × N 层堆叠
          </text>
          <text x="676" y="245" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {arch === 'encoder' ? '深层语义编码' : '单一统一结构'}
          </text>

          <line x1="734" y1="219" x2="746" y2="219" stroke={info.color} strokeWidth="1.6" markerEnd={arch === 'encoder' ? 'url(#l01-arch-sig)' : 'url(#l01-arch-arr)'} />

          <rect x="750" y="180" width="130" height="78" rx="11" fill={arch === 'encoder' ? 'var(--color-signal-soft)' : 'var(--color-success-soft)'} />
          <text x="815" y="206" textAnchor="middle" fill={arch === 'encoder' ? 'var(--color-signal)' : 'var(--color-success)'} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder' ? '池化 (Pooling) 句向量' : '末位词预测下词'}
          </text>
          <text x="815" y="226" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {arch === 'encoder' ? 'RAG 检索 · 分类' : '自回归逐词生成'}
          </text>
          <text x="815" y="244" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {arch === 'encoder' ? '不做自回归生成' : '天然适配 KV Cache'}
          </text>
        </g>
      )}

      {/* ENCODER-DECODER SPACIOUS 3-COLUMN WIDE LAYOUT */}
      {arch === 'enc-dec' && (
        <g>
          {/* Col 1: Encoder (Bidirectional on Source) */}
          <rect x="24" y="66" width="322" height="208" rx="14" fill="var(--color-bg-surface)" />
          <rect x="36" y="76" width="298" height="26" rx="8" fill="var(--color-signal-soft)" />
          <text x="185" y="93" textAnchor="middle" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            ① 左半边 Encoder（双向读懂原文）
          </text>

          {srcWords.map((w, ci) => (
            <text key={w} x={88 + ci * 44} y="122" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
              {w}
            </text>
          ))}
          {srcWords.map((rw, ri) => (
            <g key={rw}>
              <text x="58" y={149 + ri * 36} textAnchor="end" fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
                {rw}
              </text>
              {srcWords.map((_, ci) => (
                <g key={ci}>
                  <rect x={68 + ci * 44} y={130 + ri * 36} width="38" height="30" rx="7" fill="var(--color-signal)" opacity="0.88" />
                  <text x={87 + ci * 44} y={149 + ri * 36} textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
                    ✓
                  </text>
                </g>
              ))}
            </g>
          ))}

          <rect x="208" y="126" width="126" height="114" rx="10" fill="var(--color-bg-nested)" />
          <text x="220" y="148" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            输入「猫 追 狗」
          </text>
          <text x="220" y="168" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            双向全通理解原文
          </text>
          <text x="220" y="196" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={FONT}>
            输出原文 K、V
          </text>
          <text x="220" y="216" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
            供右半边随时查询
          </text>

          {/* Col 2: Center Cross-Attention Bridge */}
          <line x1="348" y1="170" x2="366" y2="170" stroke="var(--color-warning)" strokeWidth="2" markerEnd="url(#l01-arch-warn)" />
          <rect x="372" y="96" width="176" height="148" rx="14" fill="var(--color-warning-soft)" />
          <text x="460" y="124" textAnchor="middle" fill="var(--color-warning)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            ② Cross-Attention 桥接
          </text>
          <rect x="386" y="138" width="148" height="44" rx="9" fill="var(--color-bg-nested)" />
          <text x="460" y="156" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            Q = 右侧译文
          </text>
          <text x="460" y="173" textAnchor="middle" fill="var(--color-signal)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            K, V = 左侧原文
          </text>
          <text x="460" y="206" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            每写一个译文词都回头查原文
          </text>
          <text x="460" y="226" textAnchor="middle" fill="var(--color-warning)" fontSize="9.5" fontWeight="600" fontFamily={FONT}>
            参数拆成两套 · 扩展成本更高
          </text>
          <line x1="550" y1="170" x2="568" y2="170" stroke="var(--color-warning)" strokeWidth="2" markerEnd="url(#l01-arch-warn)" />

          {/* Col 3: Decoder (Causal Masked on Target) */}
          <rect x="574" y="66" width="322" height="208" rx="14" fill="var(--color-bg-surface)" />
          <rect x="586" y="76" width="298" height="26" rx="8" fill="var(--color-accent-soft)" />
          <text x="735" y="93" textAnchor="middle" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            ③ 右半边 Decoder（单向逐词写译文）
          </text>

          {tgtWords.map((w, ci) => (
            <text key={w} x={646 + ci * 44} y="122" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontWeight="600" fontFamily={MONO}>
              {w}
            </text>
          ))}
          {tgtWords.map((rw, ri) => (
            <g key={rw}>
              <text x="618" y={149 + ri * 36} textAnchor="end" fill="var(--color-text-secondary)" fontSize="9.2" fontWeight="600" fontFamily={MONO}>
                {rw}
              </text>
              {tgtWords.map((_, ci) => {
                const masked = ci > ri;
                return (
                  <g key={ci}>
                    <rect
                      x={626 + ci * 44}
                      y={130 + ri * 36}
                      width="38"
                      height="30"
                      rx="7"
                      fill={masked ? 'var(--color-bg-nested)' : 'var(--color-accent)'}
                      opacity={masked ? 1 : 0.9}
                    />
                    <text
                      x={645 + ci * 44}
                      y={149 + ri * 36}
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

          <rect x="762" y="126" width="122" height="114" rx="10" fill="var(--color-bg-nested)" />
          <text x="774" y="148" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            单向生成译文
          </text>
          <text x="774" y="168" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            右上角 -∞ 屏蔽未来
          </text>
          <text x="774" y="196" fill="var(--color-accent)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            自注意力 + 桥接
          </text>
          <text x="774" y="216" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
            再经 FFN 预测下词
          </text>
        </g>
      )}
    </svg>
  );
}
