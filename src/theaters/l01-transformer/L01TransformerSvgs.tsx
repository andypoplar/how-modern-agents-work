const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L01AspectId =
  | 'rnn-vs-transformer'
  | 'attention-7-steps'
  | 'kv-cache-prefill'
  | 'position-rope'
  | 'encoder-decoder-split';

export type ArchRouteId = 'encoder' | 'enc-dec' | 'decoder';
export type KvCacheStep = 0 | 1 | 2 | 3;

/* ==========================================================================
   01. RNN Serial Hidden-State Chain vs Transformer Self-Attention (Wide Format)
   ========================================================================== */
export type L01EndingMode = 'tired' | 'wide';

export const L01_SENTENCES: Record<L01EndingMode, readonly string[]> = {
  tired: ['动物', '没有', '穿过', '马路', '因为', '它', '太', '累了'],
  wide: ['动物', '没有', '穿过', '马路', '因为', '它', '太', '宽了'],
};

/**
 * Illustrative BPTT attenuation under a constant per-step factor r = 0.7:
 * r^k for k = 0..7 => [100, 70, 49, 34, 24, 17, 12, 8] (%).
 * Transparently labeled in UI as a mathematical illustration (0.7^k), not a measured benchmark.
 */
const RNN_DECAY_BASE = 0.7;
const RNN_SIGNAL_PCT = Array.from({ length: 8 }, (_, k) =>
  Math.round(Math.pow(RNN_DECAY_BASE, k) * 100),
);

interface AttentionDemoRow {
  weights: number[];
  primaryTarget: number;
  clueTarget?: number;
}

/**
 * Illustrative causal attention weights; strictly zero for j > i,
 * and every row sums to 100.
 */
const CAUSAL_ATTENTION: Record<L01EndingMode, Record<number, AttentionDemoRow>> = {
  tired: {
    0: { weights: [100, 0, 0, 0, 0, 0, 0, 0], primaryTarget: 0 },
    1: { weights: [62, 38, 0, 0, 0, 0, 0, 0], primaryTarget: 0 },
    2: { weights: [48, 30, 22, 0, 0, 0, 0, 0], primaryTarget: 0 },
    3: { weights: [18, 10, 52, 20, 0, 0, 0, 0], primaryTarget: 2 },
    4: { weights: [22, 20, 28, 16, 14, 0, 0, 0], primaryTarget: 2 },
    5: { weights: [34, 4, 8, 34, 12, 8, 0, 0], primaryTarget: 0 },
    6: { weights: [16, 4, 6, 16, 10, 34, 14, 0], primaryTarget: 5 },
    7: { weights: [38, 4, 4, 4, 4, 32, 8, 6], primaryTarget: 0, clueTarget: 5 },
  },
  wide: {
    0: { weights: [100, 0, 0, 0, 0, 0, 0, 0], primaryTarget: 0 },
    1: { weights: [62, 38, 0, 0, 0, 0, 0, 0], primaryTarget: 0 },
    2: { weights: [48, 30, 22, 0, 0, 0, 0, 0], primaryTarget: 0 },
    3: { weights: [18, 10, 52, 20, 0, 0, 0, 0], primaryTarget: 2 },
    4: { weights: [22, 20, 28, 16, 14, 0, 0, 0], primaryTarget: 2 },
    5: { weights: [34, 4, 8, 34, 12, 8, 0, 0], primaryTarget: 0 },
    6: { weights: [16, 4, 6, 16, 10, 34, 14, 0], primaryTarget: 5 },
    7: { weights: [4, 4, 4, 40, 4, 30, 8, 6], primaryTarget: 3, clueTarget: 5 },
  },
};

function signalTone(pct: number): string {
  if (pct >= 49) return 'var(--color-success)';
  if (pct >= 24) return 'var(--color-warning)';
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
  const currentPct = RNN_SIGNAL_PCT[rnnStep] ?? 8;
  const currentSignalColor = signalTone(currentPct);
  const attnData = CAUSAL_ATTENTION[endingMode][attnFocusIdx] ?? CAUSAL_ATTENTION[endingMode][7];

  const wordCenter = (idx: number) => 226 + idx * 90;

  return (
    <svg
      viewBox="0 0 920 374"
      className="h-full w-full"
      role="img"
      aria-label={`以动物没有穿过马路因为它太${endingMode === 'tired' ? '累了' : '宽了'}为例，对比 RNN 逐词往后传话与 Transformer 自注意力直接关联`}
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
      <rect x="8" y="8" width="904" height="156" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Label Column (Plain Beginner Language) */}
      <text x="24" y="38" fill="var(--color-text-primary)" fontSize="14.5" fontWeight="800" fontFamily={FONT}>
        RNN（旧做法）
      </text>
      <text x="24" y="57" fill="var(--color-text-secondary)" fontSize="11" fontWeight="500" fontFamily={FONT}>
        像传话：逐词往后递
      </text>
      <rect x="22" y="70" width="144" height="28" rx="14" fill="var(--color-bg-surface)" />
      <text x="94" y="88" textAnchor="middle" fill={currentSignalColor} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        {rnnStep === 0 ? '刚读到「动物」' : rnnStep <= 2 ? '「动物」记忆仍清晰' : rnnStep <= 4 ? '「动物」记忆变淡' : '「动物」几乎忘光'}
      </text>
      <text x="24" y="118" fill="var(--color-text-muted)" fontSize="10" fontWeight="500" fontFamily={FONT}>
        颜色条：首词残留示意
      </text>
      <text x="24" y="138" fill="var(--color-text-muted)" fontSize="10" fontWeight="500" fontFamily={FONT}>
        必须排队等前一步算完
      </text>

      <line x1="178" y1="22" x2="178" y2="148" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* 8 Steps + Serial h1→h8 Chain */}
      {words.map((word, idx) => {
        const cx = wordCenter(idx);
        const pct = RNN_SIGNAL_PCT[idx] ?? 8;
        const isCurrent = idx === rnnStep;
        const isProcessed = idx <= rnnStep;
        const barColor = signalTone(pct);
        const miniBarW = Math.max(3, Math.round((pct / 100) * 44));

        return (
          <g
            key={`rnn-${idx}-${word}`}
            onClick={() => onSelectRnnStep(idx)}
            style={{ cursor: 'pointer' }}
          >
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
              fontSize="12.2"
              fontWeight={isCurrent ? '700' : '600'}
              fontFamily={FONT}
            >
              {word}
            </text>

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

            <rect
              x={cx - 30}
              y="76"
              width="60"
              height="46"
              rx="10"
              fill={isProcessed ? 'var(--color-bg-surface)' : 'transparent'}
              stroke={isCurrent ? 'var(--color-warning)' : isProcessed ? 'none' : 'var(--color-border-strong)'}
              strokeWidth={isCurrent ? '1.8' : '1'}
              strokeDasharray={isProcessed ? undefined : '3 3'}
            />
            <text
              x={cx}
              y="94"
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
                <rect x={cx - 22} y="103" width="44" height="6" rx="3" fill="var(--color-bg-nested)" />
                <rect x={cx - 22} y="103" width={miniBarW} height="6" rx="3" fill={barColor} />
                <text
                  x={cx}
                  y="141"
                  textAnchor="middle"
                  fill={isCurrent ? barColor : 'var(--color-text-muted)'}
                  fontSize="10"
                  fontWeight={isCurrent ? '700' : '600'}
                  fontFamily={FONT}
                >
                  {idx === 0 ? '第 1 步' : `传第 ${idx + 1} 步`}
                </text>
              </>
            ) : (
              <text
                x={cx}
                y="141"
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize="10"
                fontFamily={FONT}
              >
                等上一步
              </text>
            )}

            {idx < words.length - 1 && (
              <line
                x1={cx + 32}
                y1="99"
                x2={wordCenter(idx + 1) - 33}
                y2="99"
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
          BOTTOM HALF: TRANSFORMER — SELF-ATTENTION DIRECT CONNECTION
         ================================================================ */}
      <rect x="8" y="176" width="904" height="190" rx="16" fill="var(--color-accent-soft)" />

      {/* Left Label Column (Plain Beginner Language, Concrete Meaning of Arcs & Bars) */}
      <text x="24" y="206" fill="var(--color-accent)" fontSize="14.5" fontWeight="800" fontFamily={FONT}>
        自注意力（新做法）
      </text>
      <text x="24" y="225" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="500" fontFamily={FONT}>
        直接翻前文原话，不靠转述
      </text>
      <rect x="22" y="238" width="144" height="28" rx="14" fill="var(--color-bg-nested)" />
      <text x="94" y="256" textAnchor="middle" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        {attnFocusIdx === 5
          ? '参考「动物」「马路」各 34%'
          : `参考「${words[attnData.primaryTarget]}」${attnData.weights[attnData.primaryTarget]}%`}
      </text>
      <text x="24" y="289" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        弧线：重点参考谁的原话
      </text>
      <text x="24" y="308" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        柱子：各词的参考比重
      </text>
      <text x="24" y="328" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        按比重混合词义 · 可点词切换
      </text>

      <line x1="178" y1="192" x2="178" y2="350" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Attention Arcs */}
      {(() => {
        const fromX = wordCenter(attnFocusIdx);
        const toX = wordCenter(attnData.primaryTarget);
        const isSelfOnly = attnFocusIdx === attnData.primaryTarget;
        const isPronounBeforeEnd = attnFocusIdx === 5;
        const midX = (fromX + toX) / 2;
        const clueIdx = attnData.clueTarget;
        const showClue = clueIdx !== undefined && clueIdx <= attnFocusIdx;
        const pillText = isSelfOnly
          ? '句首第 1 词：100% 只参考自己'
          : isPronounBeforeEnd
            ? '还没读到句尾：暂按各 34% 同时参考「动物」和「马路」'
            : showClue && clueIdx !== undefined
              ? `理解「${words[attnFocusIdx]}」：重点参考「${words[attnData.primaryTarget]}」${attnData.weights[attnData.primaryTarget]}% +「${words[clueIdx]}」${attnData.weights[clueIdx]}%`
              : `理解「${words[attnFocusIdx]}」：主要参考「${words[attnData.primaryTarget]}」${attnData.weights[attnData.primaryTarget]}%`;
        const pillW = isSelfOnly ? 172 : isPronounBeforeEnd ? 286 : showClue ? 268 : 210;
        const pillX = Math.max(192, Math.min(896 - pillW, midX - pillW / 2));

        return (
          <g>
            {showClue && clueIdx !== undefined && (
              <path
                d={`M ${fromX} 252 Q ${(fromX + wordCenter(clueIdx)) / 2} 220, ${wordCenter(clueIdx)} 252`}
                fill="none"
                stroke="var(--color-signal)"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                opacity="0.72"
                markerEnd="url(#l01-signal-arr)"
              />
            )}
            {isPronounBeforeEnd && (
              <path
                d={`M ${fromX} 252 Q ${(fromX + wordCenter(3)) / 2} 214, ${wordCenter(3)} 252`}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="2.2"
                strokeDasharray="4 3"
                markerEnd="url(#l01-accent-arr)"
              />
            )}
            {!isSelfOnly && (
              <path
                d={`M ${fromX} 252 Q ${midX} 194, ${toX} 252`}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="2.5"
                markerEnd="url(#l01-accent-arr)"
              />
            )}
            <rect x={pillX} y="198" width={pillW} height="22" rx="11" fill="var(--color-bg-nested)" />
            <text x={pillX + pillW / 2} y="213" textAnchor="middle" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
              {pillText}
            </text>
          </g>
        );
      })()}

      {/* 8 Token Columns */}
      {words.map((word, idx) => {
        const cx = wordCenter(idx);
        const notYetRead = idx > attnFocusIdx;
        const w = notYetRead ? 0 : attnData.weights[idx];
        const isSelected = idx === attnFocusIdx;
        const isTopTarget = !notYetRead && idx === attnData.primaryTarget;
        const isClueTarget = !notYetRead && idx === attnData.clueTarget;
        const barH = notYetRead ? 0 : Math.max(5, Math.round((w / 100) * 44));

        return (
          <g
            key={`tf-${idx}-${word}`}
            onClick={() => onSelectAttnFocus(idx)}
            style={{ cursor: 'pointer' }}
          >
            {notYetRead ? (
              <text
                x={cx}
                y="286"
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize="9.8"
                fontWeight="500"
                fontFamily={FONT}
                opacity="0.7"
              >
                还未读到
              </text>
            ) : (
              <>
                <text
                  x={cx}
                  y={304 - barH - 5}
                  textAnchor="middle"
                  fill={
                    isTopTarget
                      ? 'var(--color-accent)'
                      : isClueTarget
                        ? 'var(--color-signal)'
                        : 'var(--color-text-muted)'
                  }
                  fontSize="10.2"
                  fontWeight={isTopTarget || isClueTarget ? '700' : '600'}
                  fontFamily={MONO}
                >
                  {w}%
                </text>
                <rect
                  x={cx - 12}
                  y={304 - barH}
                  width="24"
                  height={barH}
                  rx="6"
                  fill={isTopTarget ? 'var(--color-accent)' : 'var(--color-signal)'}
                  opacity={isTopTarget ? 1 : isClueTarget ? 0.78 : Math.max(0.22, w / 45)}
                />
              </>
            )}

            <rect
              x={cx - 30}
              y="314"
              width="60"
              height="34"
              rx="10"
              fill={
                isSelected
                  ? 'var(--color-accent)'
                  : notYetRead
                    ? 'var(--color-bg-surface)'
                    : isClueTarget
                      ? 'var(--color-signal-soft)'
                      : 'var(--color-bg-nested)'
              }
              opacity={notYetRead ? 0.55 : 1}
            />
            <text
              x={cx}
              y="335"
              textAnchor="middle"
              fill={
                isSelected
                  ? '#ffffff'
                  : notYetRead
                    ? 'var(--color-text-muted)'
                    : isTopTarget
                      ? 'var(--color-accent)'
                      : isClueTarget
                        ? 'var(--color-signal)'
                        : 'var(--color-text-primary)'
              }
              fontSize="12.2"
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
   02. Transformer 8-Step Forward Pipeline ("it was tired") — End-to-End Exact Math
   ========================================================================== */
export type QkvMatrixKind = 'Q' | 'K' | 'V';

const TOKENS = ['it', '␣was', '␣tired'] as const;

/** Step 1 Embedding vectors E (3 × 4, illustrative) */
const EMB_VECS: number[][] = [
  [0.2, -0.5, 0.8, 0.1],
  [0.6, -0.1, 0.3, 0.8],
  [-0.3, 0.7, 0.2, -0.4],
];

/** Step 2 Vaswani sinusoidal PE(pos, d=4) */
const PE_VECS: number[][] = [
  [0.0, 1.0, 0.0, 1.0],
  [0.84, 0.54, 0.01, 1.0],
  [0.91, -0.42, 0.02, 1.0],
];

/** Exact X = Emb + PE (3 × 4) */
const X_VECS: number[][] = EMB_VECS.map((e, r) =>
  e.map((v, c) => Number((v + PE_VECS[r][c]).toFixed(2))),
);

/** Step 3 Concrete 4 × 4 learned projection matrices (1 decimal for easy hand-checking) */
const W_MATRICES: Record<QkvMatrixKind, number[][]> = {
  Q: [
    [0.5, -0.2, 0.4, 0.2],
    [0.3, 0.6, -0.2, 0.5],
    [-0.1, 0.4, 0.5, -0.2],
    [0.4, 0.2, -0.1, 0.6],
  ],
  K: [
    [-0.3, 0.2, 0.4, -0.2],
    [0.5, 0.6, -0.1, 0.4],
    [0.9, 0.7, 0.2, 0.8],
    [0.2, -0.1, 0.1, 0.3],
  ],
  V: [
    [-0.2, 0.4, -0.1, 0.1],
    [0.3, -0.2, 0.5, 0.4],
    [0.8, -0.3, 0.4, 0.7],
    [0.1, 0.2, -0.2, 0.2],
  ],
};

function matmul(A: number[][], B: number[][]): number[][] {
  return A.map((row) =>
    [0, 1, 2, 3].map((col) =>
      row.reduce((sum, val, k) => sum + val * B[k][col], 0),
    ),
  );
}

/** Exact Q, K, V computed directly from X × W_Q / W_K / W_V */
const Q_VECS: number[][] = matmul(X_VECS, W_MATRICES.Q);
const K_VECS: number[][] = matmul(X_VECS, W_MATRICES.K);
const V_VECS: number[][] = matmul(X_VECS, W_MATRICES.V);

function dotVec(a: number[], b: number[]): number {
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}

const RAW_SCORES: number[][] = Q_VECS.map((q) => K_VECS.map((k) => dotVec(q, k)));
const SCALED_SCORES: number[][] = RAW_SCORES.map((row) => row.map((v) => v / 2)); // d_k = 4, sqrt(4) = 2

/** Strictly causal (Decoder-only) attention: c > r is masked to -Infinity => exp = 0 */
const CAUSAL_EXP_SCORES: number[][] = SCALED_SCORES.map((row, r) =>
  row.map((v, c) => (c > r ? 0 : Math.exp(v))),
);
const CAUSAL_EXP_SUMS: number[] = CAUSAL_EXP_SCORES.map((row) =>
  row.reduce((a, b) => a + b, 0),
);
const CAUSAL_ATTN_WEIGHTS: number[][] = CAUSAL_EXP_SCORES.map((row, r) =>
  row.map((v) => v / CAUSAL_EXP_SUMS[r]),
);
const CAUSAL_OUT_VECS: number[][] = CAUSAL_ATTN_WEIGHTS.map((weights) =>
  [0, 1, 2, 3].map((d) =>
    weights.reduce((sum, w, ti) => sum + w * V_VECS[ti][d], 0),
  ),
);

/** Step 6 Exact Residual Addition (X + AttnOut) & RMSNorm (with gamma = 1) */
const RESIDUAL_VECS: number[][] = X_VECS.map((x, r) =>
  x.map((v, d) => v + CAUSAL_OUT_VECS[r][d]),
);
const RMS_VALS: number[] = RESIDUAL_VECS.map((row) =>
  Math.sqrt(row.reduce((sum, v) => sum + v * v, 0) / row.length),
);
const RMSNORM_VECS: number[][] = RESIDUAL_VECS.map((row, r) =>
  row.map((v) => v / RMS_VALS[r]),
);

/** Single source of truth for all intermediate vectors across Steps 1–6 */
export const L01_FORWARD_TRACE = {
  tokens: TOKENS,
  emb: EMB_VECS,
  pe: PE_VECS,
  x: X_VECS,
  q: Q_VECS,
  k: K_VECS,
  v: V_VECS,
  attnWeights: CAUSAL_ATTN_WEIGHTS,
  attnOut: CAUSAL_OUT_VECS,
  residual: RESIDUAL_VECS,
  rms: RMS_VALS,
  rmsNorm: RMSNORM_VECS,
} as const;

function fmtSigned(n: number, digits = 2): string {
  return n < 0 ? `(${n.toFixed(digits)})` : n.toFixed(digits);
}

const STAGE4_CANDIDATES = [
  { word: '␣so', logit: 4.20, tone: 'var(--color-accent)' },
  { word: '␣and', logit: 3.30, tone: 'var(--color-signal)' },
  { word: '.', logit: 2.80, tone: 'var(--color-signal)' },
  { word: '␣banana', logit: -1.90, tone: 'var(--color-warning)' },
] as const;

/** Illustrative aggregate for the remaining 49,996 tokens (average logit = -10.0) */
const REMAINING_VOCAB_COUNT = 49996;
const REMAINING_AVG_LOGIT = -10.0;

/** Plate 2.1: Text → Byte-level BPE Tokens → Token IDs → Embedding Matrix (920 × 292) */
export function TransformerInputPipelineSvg() {
  const rows = [
    { tok: 'it', id: '270', vec: [0.2, -0.5, 0.8, 0.1], y: 54 },
    { tok: '␣was', id: '373', vec: [0.6, -0.1, 0.3, 0.8], y: 100 },
    { tok: '␣tired', id: '10032', vec: [-0.3, 0.7, 0.2, -0.4], y: 146 },
  ];

  const edgeCases = [
    { x: 24, src: '"running"', res: '["running"]', note: '高频保留整词', tone: 'var(--color-success)' },
    { x: 244, src: '"tokenization"', res: '["token","ization"]', note: '低频按常见子词切分', tone: 'var(--color-signal)' },
    { x: 464, src: '"AIGC"', res: '["AI","GC"]', note: '未登录词拆为已知子词', tone: 'var(--color-accent)' },
    { x: 684, src: '"龘"', res: '[0xE9,0xBE,0x98]', note: 'UTF-8 基础字节回退', tone: 'var(--color-warning)' },
  ];

  return (
    <svg
      viewBox="0 0 920 292"
      className="h-full w-full"
      role="img"
      aria-label="原句 it was tired 依次经过 Byte-level BPE 分词、词表 ID 映射与 Embedding 查表，变为 3 Token × 4 维的词嵌入矩阵"
    >
      <defs>
        <marker id="l01-in-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="196" rx="16" fill="var(--color-bg-nested)" />

      <text x="86" y="34" textAnchor="middle" fill="var(--color-text-muted)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        原始文本
      </text>
      <text x="256" y="34" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        ① Byte-level BPE 分词
      </text>
      <text x="416" y="34" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        ② 词表 ID（示意）
      </text>
      <text x="706" y="34" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        ③ Embedding 查表（3 Token × 4 维，示意）
      </text>

      <rect x="24" y="84" width="124" height="58" rx="12" fill="var(--color-bg-surface)" />
      <text x="86" y="112" textAnchor="middle" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={MONO}>
        "it was tired"
      </text>
      <text x="86" y="131" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        空格 ␣ 随子词保留
      </text>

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

      {rows.map((r) => (
        <g key={r.tok}>
          <rect x="196" y={r.y} width="120" height="36" rx="10" fill="var(--color-accent-soft)" />
          <text x="256" y={r.y + 22} textAnchor="middle" fill="var(--color-accent)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
            "{r.tok}"
          </text>

          <line x1="320" y1={r.y + 18} x2="354" y2={r.y + 18} stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-in-arr)" />

          <rect x="362" y={r.y} width="108" height="36" rx="10" fill="var(--color-bg-surface)" />
          <text x="416" y={r.y + 22} textAnchor="middle" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
            {r.id}
          </text>

          <line x1="474" y1={r.y + 18} x2="508" y2={r.y + 18} stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-in-arr)" />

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

      {(['d0', 'd1', 'd2', 'd3'] as const).map((d, di) => (
        <text
          key={d}
          x={559 + di * 96}
          y="196"
          textAnchor="middle"
          fill="var(--color-text-muted)"
          fontSize="10"
          fontFamily={MONO}
        >
          {d}
        </text>
      ))}

      {/* Bottom Compact Strip: 4 BPE Cases */}
      <rect x="8" y="214" width="904" height="70" rx="14" fill="var(--color-bg-nested)" />
      {edgeCases.map((ex) => (
        <g key={ex.src}>
          <rect x={ex.x} y="224" width="208" height="50" rx="10" fill="var(--color-bg-surface)" />
          <text x={ex.x + 12} y="242" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={MONO}>
            {ex.src}
          </text>
          <text x={ex.x + 196} y="242" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
            {ex.note}
          </text>
          <text x={ex.x + 12} y="262" fill={ex.tone} fontSize="10.8" fontWeight="700" fontFamily={MONO}>
            → {ex.res}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Step 2/8: Position Encoding Addition E + PE = X (920 × 270) */
export function Step2PositionAddSvg() {
  const rows = TOKENS.map((tok, i) => ({
    pos: i,
    tok,
    emb: `[${EMB_VECS[i].map((v) => v.toFixed(1)).join(', ')}]`,
    pe: `[${PE_VECS[i].map((v) => v.toFixed(2)).join(', ')}]`,
    sum: `[${X_VECS[i].map((v) => v.toFixed(2)).join(', ')}]`,
    y: 66 + i * 58,
  }));

  return (
    <svg
      viewBox="0 0 920 270"
      className="h-full w-full"
      role="img"
      aria-label="步骤 2：词向量 Emb 逐维加上位置编码 PE，得到带顺序信息的输入矩阵 X"
    >
      <rect x="8" y="8" width="904" height="254" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Zone: Exact 3-Row Elementwise Addition */}
      <text x="26" y="34" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        按位置给 3 个词逐维加上位置编码：Emb + PE(pos) = 带顺序输入 X
      </text>

      <text x="150" y="55" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        第 1 步得到的词向量 Emb
      </text>
      <text x="330" y="55" textAnchor="middle" fill="var(--color-signal)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        位置编码 PE (sin/cos)
      </text>
      <text x="502" y="55" textAnchor="middle" fill="var(--color-accent)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        相加后的输入 X
      </text>

      {rows.map((r) => (
        <g key={r.tok}>
          <rect x="24" y={r.y} width="554" height="48" rx="11" fill="var(--color-bg-surface)" />
          <rect x="32" y={r.y + 9} width="64" height="30" rx="8" fill="var(--color-accent-soft)" />
          <text x="64" y={r.y + 22} textAnchor="middle" fill="var(--color-accent)" fontSize="8.8" fontWeight="700" fontFamily={MONO}>
            pos {r.pos}
          </text>
          <text x="64" y={r.y + 34} textAnchor="middle" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={MONO}>
            "{r.tok}"
          </text>

          <text x="176" y={r.y + 28} textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="600" fontFamily={MONO}>
            {r.emb}
          </text>
          <text x="256" y={r.y + 28} textAnchor="middle" fill="var(--color-text-muted)" fontSize="12" fontWeight="700" fontFamily={MONO}>
            +
          </text>
          <text x="334" y={r.y + 28} textAnchor="middle" fill="var(--color-signal)" fontSize="10.2" fontWeight="600" fontFamily={MONO}>
            {r.pe}
          </text>
          <text x="416" y={r.y + 28} textAnchor="middle" fill="var(--color-text-muted)" fontSize="12" fontWeight="700" fontFamily={MONO}>
            =
          </text>
          <rect x="428" y={r.y + 9} width="142" height="30" rx="8" fill="var(--color-accent-soft)" />
          <text x="499" y={r.y + 28} textAnchor="middle" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            {r.sum}
          </text>
        </g>
      ))}

      <text x="26" y="250" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        说明：这里先用 2017 原版加法方便看清位置标记；现代主流模型改在算出 Q/K 后用 RoPE 旋转（见 1.4 节）
      </text>

      {/* Right Zone: Why Order Matters */}
      <line x1="596" y1="24" x2="596" y2="246" stroke="var(--color-border-subtle)" strokeWidth="1" />
      <text x="614" y="34" fill="var(--color-text-primary)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        如果不加位置信息会怎样？
      </text>

      <rect x="614" y="50" width="282" height="84" rx="12" fill="var(--color-warning-soft)" />
      <text x="628" y="72" fill="var(--color-warning)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        ✗ 没加位置：两句话在模型眼里一模一样
      </text>
      <text x="628" y="95" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        「猫 追 狗」  ≡  「狗 追 猫」
      </text>
      <text x="628" y="117" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        自注意力把所有词同时放桌面，本身不自带先后顺序
      </text>

      <rect x="614" y="146" width="282" height="94" rx="12" fill="var(--color-success-soft)" />
      <text x="628" y="168" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        ✓ 加上位置编码：每个词带上了坐标印记
      </text>
      <text x="628" y="191" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
        「猫(pos 0)」与「猫(pos 2)」数字不同
      </text>
      <text x="628" y="211" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        不用整数 0,1,2 直接加，是怕大数字淹没 [-1,1]
      </text>
      <text x="628" y="227" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        量级的词义向量；sin/cos 把数值稳在 [-1, 1] 内
      </text>
    </svg>
  );
}

/** Step 3/8: Interactive Real 4×4 Matrix Multiplication X × Wq / Wk / Wv (920 × 322) */
export function Step3QkvMatmulSvg({
  tokenIdx,
  matrixKind,
  colIdx,
  onSelectCol,
}: {
  tokenIdx: 0 | 1 | 2;
  matrixKind: QkvMatrixKind;
  colIdx: 0 | 1 | 2 | 3;
  onSelectCol: (col: 0 | 1 | 2 | 3) => void;
}) {
  const xVec = X_VECS[tokenIdx];
  const W = W_MATRICES[matrixKind];
  const outMatrix = matrixKind === 'Q' ? Q_VECS : matrixKind === 'K' ? K_VECS : V_VECS;
  const outVec = outMatrix[tokenIdx];

  const tone =
    matrixKind === 'Q'
      ? 'var(--color-accent)'
      : matrixKind === 'K'
        ? 'var(--color-signal)'
        : 'var(--color-success)';
  const soft =
    matrixKind === 'Q'
      ? 'var(--color-accent-soft)'
      : matrixKind === 'K'
        ? 'var(--color-signal-soft)'
        : 'var(--color-success-soft)';
  const roleLabel =
    matrixKind === 'Q'
      ? 'Query（查询：我要找什么）'
      : matrixKind === 'K'
        ? 'Key（索引：能被什么匹配）'
        : 'Value（内容：提供什么信息）';

  const products = [0, 1, 2, 3].map((k) => ({
    k,
    x: xVec[k],
    w: W[k][colIdx],
    prod: xVec[k] * W[k][colIdx],
  }));

  return (
    <svg
      viewBox="0 0 920 322"
      className="h-full w-full"
      role="img"
      aria-label={`步骤 3：输入向量 X(${TOKENS[tokenIdx]}) 乘以 4×4 权重矩阵 W_${matrixKind.toLowerCase()} 生成 ${matrixKind} 向量的逐列计算过程`}
    >
      <rect x="8" y="8" width="904" height="306" rx="16" fill="var(--color-bg-nested)" />

      {/* Header */}
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        矩阵乘法展开：X("{TOKENS[tokenIdx]}") × W_{matrixKind.toLowerCase()} (4×4) → {roleLabel}
      </text>

      {/* Left: Input Vector X (4 stacked rows aligned with W rows) */}
      <text x="86" y="58" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        输入 X("{TOKENS[tokenIdx]}")
      </text>
      {xVec.map((v, k) => (
        <g key={`x-${k}`}>
          <rect x="24" y={68 + k * 46} width="124" height="38" rx="9" fill={soft} />
          <text x="36" y={91 + k * 46} fill="var(--color-text-muted)" fontSize="9.6" fontWeight="700" fontFamily={MONO}>
            x{k}
          </text>
          <text x="136" y={91 + k * 46} textAnchor="end" fill={tone} fontSize="11.5" fontWeight="700" fontFamily={MONO}>
            {v.toFixed(2)}
          </text>
        </g>
      ))}
      <text x="86" y="274" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        来自第 2 步 (1×4)
      </text>

      {/* Multiply Symbol */}
      <text x="168" y="164" textAnchor="middle" fill="var(--color-text-muted)" fontSize="18" fontWeight="700" fontFamily={MONO}>
        ×
      </text>

      {/* Center: Clickable 4×4 Weight Matrix W */}
      <text x="330" y="58" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        权重矩阵 W_{matrixKind.toLowerCase()}（点击任意列查看乘法）
      </text>
      {[0, 1, 2, 3].map((c) => {
        const isColSel = c === colIdx;
        const colX = 192 + c * 70;
        return (
          <g
            key={`col-${c}`}
            onClick={() => onSelectCol(c as 0 | 1 | 2 | 3)}
            style={{ cursor: 'pointer' }}
          >
            {/* Column Highlight Frame */}
            <rect
              x={colX - 3}
              y="64"
              width="66"
              height="186"
              rx="11"
              fill={isColSel ? soft : 'transparent'}
              stroke={isColSel ? tone : 'none'}
              strokeWidth={isColSel ? '1.6' : '0'}
            />
            {[0, 1, 2, 3].map((r) => (
              <g key={`cell-${r}-${c}`}>
                <rect
                  x={colX}
                  y={68 + r * 46}
                  width="60"
                  height="38"
                  rx="8"
                  fill={isColSel ? tone : 'var(--color-bg-surface)'}
                />
                <text
                  x={colX + 30}
                  y={91 + r * 46}
                  textAnchor="middle"
                  fill={isColSel ? '#ffffff' : 'var(--color-text-primary)'}
                  fontSize="10.8"
                  fontWeight={isColSel ? '700' : '600'}
                  fontFamily={MONO}
                >
                  {W[r][c] >= 0 ? `+${W[r][c].toFixed(1)}` : W[r][c].toFixed(1)}
                </text>
              </g>
            ))}
            <text
              x={colX + 30}
              y="268"
              textAnchor="middle"
              fill={isColSel ? tone : 'var(--color-text-muted)'}
              fontSize="9.6"
              fontWeight={isColSel ? '700' : '600'}
              fontFamily={FONT}
            >
              第 {c} 列
            </text>
          </g>
        );
      })}
      <text x="330" y="294" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        这 16 个权重数字由预训练学出（第 02 章详解）
      </text>

      {/* Equals Symbol */}
      <text x="488" y="164" textAnchor="middle" fill="var(--color-text-muted)" fontSize="18" fontWeight="700" fontFamily={MONO}>
        =
      </text>

      {/* Right Top: Exact 4-Term Multiplication Breakdown for Selected Column */}
      <rect x="506" y="48" width="390" height="148" rx="12" fill="var(--color-bg-surface)" />
      <text x="520" y="70" fill={tone} fontSize="10.6" fontWeight="700" fontFamily={FONT}>
        计算输出第 {colIdx} 维：{matrixKind}("{TOKENS[tokenIdx]}")[{colIdx}] = 输入 X · 第 {colIdx} 列
      </text>

      {products.map((p, idx) => (
        <g key={`p-${p.k}`}>
          <text x="520" y={93 + idx * 20} fill="var(--color-text-secondary)" fontSize="10" fontFamily={MONO}>
            x{p.k} × w[{p.k},{colIdx}]  =  {p.x.toFixed(2)} × {fmtSigned(p.w, 1)}
          </text>
          <text x="880" y={93 + idx * 20} textAnchor="end" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            = {p.prod >= 0 ? `+${p.prod.toFixed(3)}` : p.prod.toFixed(3)}
          </text>
        </g>
      ))}

      <line x1="520" y1="165" x2="880" y2="165" stroke="var(--color-border-strong)" strokeWidth="1" />
      <text x="520" y="185" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        4 项全部相加 → 输出第 {colIdx} 维
      </text>
      <text x="880" y="185" textAnchor="end" fill={tone} fontSize="12" fontWeight="700" fontFamily={MONO}>
        = {outVec[colIdx].toFixed(2)}
      </text>

      {/* Right Bottom: Full 4-Dim Output Vector */}
      <rect x="506" y="206" width="390" height="92" rx="12" fill={soft} />
      <text x="520" y="227" fill={tone} fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        4 列都算完，得到完整 {matrixKind}("{TOKENS[tokenIdx]}")（点击格子切换列）：
      </text>
      {outVec.map((val, c) => {
        const isSel = c === colIdx;
        return (
          <g
            key={`out-${c}`}
            onClick={() => onSelectCol(c as 0 | 1 | 2 | 3)}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={520 + c * 92}
              y="238"
              width="82"
              height="32"
              rx="8"
              fill={isSel ? tone : 'var(--color-bg-nested)'}
            />
            <text
              x={561 + c * 92}
              y="258"
              textAnchor="middle"
              fill={isSel ? '#ffffff' : tone}
              fontSize="11"
              fontWeight="700"
              fontFamily={MONO}
            >
              {val.toFixed(2)}
            </text>
          </g>
        );
      })}
      <text x="520" y="288" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        3 个词分别乘以 Wq / Wk / Wv，就得到第 4、5 步用的完整 Q、K、V 矩阵
      </text>
    </svg>
  );
}

/** Step 4/8: Spacious Causal 3×3 Attention Matrix + 3-Step Math Breakdown with Explicit Q/K Source Vectors (920 × 320) */
export function Step4CausalAttentionSvg({
  selectedToken,
  selectedCol,
  onSelectCell,
}: {
  selectedToken: 0 | 1 | 2;
  selectedCol: 0 | 1 | 2;
  onSelectCell: (row: 0 | 1 | 2, col: 0 | 1 | 2) => void;
}) {
  const isMasked = selectedCol > selectedToken;
  const qv = Q_VECS[selectedToken];
  const kv = K_VECS[selectedCol];
  const raw = RAW_SCORES[selectedToken][selectedCol];
  const scaled = SCALED_SCORES[selectedToken][selectedCol];
  const expVal = CAUSAL_EXP_SCORES[selectedToken][selectedCol];
  const expSum = CAUSAL_EXP_SUMS[selectedToken];
  const weight = CAUSAL_ATTN_WEIGHTS[selectedToken][selectedCol];
  const terms = qv.map((q, i) => `${fmtSigned(q, 2)}×${fmtSigned(kv[i], 2)}`).join(' + ');

  return (
    <svg
      viewBox="0 0 920 320"
      className="h-full w-full"
      role="img"
      aria-label="步骤 4：3×3 因果掩码自注意力权重矩阵与点积、缩放、Softmax 实时拆解"
    >
      <rect x="8" y="8" width="904" height="304" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Panel: Spacious 3×3 Causal Matrix */}
      <text x="26" y="36" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ① 3×3 因果注意力权重矩阵（点击任意格子）
      </text>
      {TOKENS.map((colTok, cIdx) => (
        <text
          key={colTok}
          x={136 + cIdx * 82}
          y="64"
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
              x="88"
              y={104 + rIdx * 58}
              textAnchor="end"
              fill={isRowSel ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
              fontSize="10.8"
              fontWeight={isRowSel ? '700' : '600'}
              fontFamily={MONO}
            >
              Q:{rowTok}
            </text>
            {CAUSAL_ATTN_WEIGHTS[rIdx].map((w, cIdx) => {
              const cellMasked = cIdx > rIdx;
              const isCellSel = isRowSel && cIdx === selectedCol;
              return (
                <g
                  key={cIdx}
                  onClick={() => onSelectCell(rIdx as 0 | 1 | 2, cIdx as 0 | 1 | 2)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={98 + cIdx * 82}
                    y={76 + rIdx * 58}
                    width="74"
                    height="48"
                    rx="10"
                    fill={
                      isCellSel
                        ? cellMasked
                          ? 'var(--color-signal)'
                          : 'var(--color-accent)'
                        : cellMasked
                          ? 'var(--color-bg-canvas)'
                          : isRowSel
                            ? 'var(--color-accent-soft)'
                            : 'var(--color-bg-surface)'
                    }
                    stroke={cellMasked && !isCellSel ? 'var(--color-border-strong)' : 'none'}
                    strokeDasharray={cellMasked && !isCellSel ? '3 2.5' : undefined}
                  />
                  <text
                    x={135 + cIdx * 82}
                    y={97 + rIdx * 58}
                    textAnchor="middle"
                    fill={
                      isCellSel
                        ? '#ffffff'
                        : cellMasked
                          ? 'var(--color-text-muted)'
                          : isRowSel
                            ? 'var(--color-accent)'
                            : 'var(--color-text-primary)'
                    }
                    fontSize="12"
                    fontWeight="700"
                    fontFamily={MONO}
                  >
                    {cellMasked ? '-∞' : `${(w * 100).toFixed(1)}%`}
                  </text>
                  <text
                    x={135 + cIdx * 82}
                    y={114 + rIdx * 58}
                    textAnchor="middle"
                    fill={isCellSel ? 'rgba(255,255,255,0.84)' : 'var(--color-text-muted)'}
                    fontSize="8.8"
                    fontFamily={MONO}
                  >
                    {cellMasked ? '看不到 (0%)' : `点积 ${RAW_SCORES[rIdx][cIdx].toFixed(2)}`}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <rect x="26" y="258" width="314" height="38" rx="9" fill="var(--color-bg-surface)" />
      <text x="183" y="274" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        每行所有可见格的百分比相加恒为 100%
      </text>
      <text x="183" y="289" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        结果直接作为第 5 步混合 V 的比重
      </text>

      <line x1="364" y1="24" x2="364" y2="296" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Right Panel: Spacious 3-Step Live Arithmetic with Explicit Q & K Provenance */}
      <text x="384" y="36" fill="var(--color-accent)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ② 拆解 (Q:{TOKENS[selectedToken]}, K:{TOKENS[selectedCol]}) → {isMasked ? '0.0%（因果屏蔽）' : `${(weight * 100).toFixed(1)}%`}
      </text>

      {isMasked ? (
        <>
          <rect x="384" y="52" width="510" height="74" rx="11" fill="var(--color-bg-surface)" />
          <text x="400" y="76" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            因果掩码（Causal Mask）：右边还没写出来的词不能提前偷看
          </text>
          <text x="400" y="100" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
            当前处理 pos {selectedToken} ("{TOKENS[selectedToken]}")，右侧 pos {selectedCol} ("{TOKENS[selectedCol]}") 的得分强制改为 −∞
          </text>

          <rect x="384" y="138" width="510" height="72" rx="11" fill="var(--color-bg-surface)" />
          <text x="400" y="164" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            经 Softmax 取指数后权重严格归零
          </text>
          <text x="400" y="190" fill="var(--color-signal)" fontSize="11.6" fontWeight="700" fontFamily={MONO}>
            e^(-∞) = 0   →   占比 = 0.0%（完全不参与第 5 步 V 的混合）
          </text>

          <rect x="384" y="222" width="510" height="74" rx="11" fill="var(--color-signal-soft)" />
          <text x="400" y="248" fill="var(--color-signal)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            为什么第 8 步只取最后一行预测下一个词？
          </text>
          <text x="400" y="274" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
            因为第 0 行只看过 "it"，第 1 行只看过 "it was"，只有第 2 行 "␣tired" 看过了完整前文！
          </text>
        </>
      ) : (
        <>
          <rect x="384" y="50" width="510" height="108" rx="11" fill="var(--color-bg-surface)" />
          <text x="400" y="70" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="700" fontFamily={FONT}>
            步骤 A · 取第 3 步算出的 Q 与 K，按对应位相乘再相加（点积）
          </text>

          {/* Explicit Q and K Source Pills */}
          <rect x="400" y="80" width="238" height="24" rx="6" fill="var(--color-accent-soft)" />
          <text x="408" y="96" fill="var(--color-accent)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            Q("{TOKENS[selectedToken]}")=[{qv.map((v) => v.toFixed(2)).join(', ')}]
          </text>
          <rect x="646" y="80" width="234" height="24" rx="6" fill="var(--color-signal-soft)" />
          <text x="654" y="96" fill="var(--color-signal)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            K("{TOKENS[selectedCol]}")=[{kv.map((v) => v.toFixed(2)).join(', ')}]
          </text>

          <text x="400" y="124" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={MONO}>
            {terms}
          </text>
          <text x="400" y="145" fill="var(--color-accent)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
            = {raw.toFixed(2)}（两向量方向越一致，点积越高）
          </text>

          <rect x="384" y="168" width="510" height="54" rx="11" fill="var(--color-bg-surface)" />
          <text x="400" y="189" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="700" fontFamily={FONT}>
            步骤 B · 除以 √d_k 稳住数值尺度（本例单头维度 d_k = 4，√4 = 2）
          </text>
          <text x="400" y="210" fill="var(--color-signal)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
            {raw.toFixed(2)} ÷ 2 = {scaled.toFixed(3)}
          </text>
          <text x="878" y="210" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            防高维点积过大把 Softmax 推成 99.8%/0%
          </text>

          <rect x="384" y="232" width="510" height="64" rx="11" fill="var(--color-accent-soft)" />
          <text x="400" y="253" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            步骤 C · 行内 Softmax（e^x 把正负分全变正、−∞ 变 0，再 ÷ Σe^x 凑满 100%）
          </text>
          <text x="400" y="276" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={MONO}>
            e^{scaled.toFixed(3)} = {expVal.toFixed(3)}，本行可见总和 Σe^x = {expSum.toFixed(3)}
          </text>
          <text x="878" y="276" textAnchor="end" fill="var(--color-accent)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
            → {(weight * 100).toFixed(1)}%
          </text>
        </>
      )}
    </svg>
  );
}

/** Step 5/8: Dedicated Wide Weighted Blending of V (Attn × V) (920 × 296) */
export function Step5BlendVSvg({ selectedToken }: { selectedToken: 0 | 1 | 2 }) {
  const rowWeights = CAUSAL_ATTN_WEIGHTS[selectedToken];
  const origV = V_VECS[selectedToken];
  const outVec = CAUSAL_OUT_VECS[selectedToken];

  return (
    <svg
      viewBox="0 0 920 296"
      className="h-full w-full"
      role="img"
      aria-label={`步骤 5：按第 4 步的注意力百分比逐维加权混合 V 向量，得到融合前文的新向量 attn(${TOKENS[selectedToken]})`}
    >
      <rect x="8" y="8" width="904" height="280" rx="16" fill="var(--color-bg-nested)" />

      {/* Panel 1: Selected Row Weights × V Vectors */}
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
        ① 第 4 步权重 × 第 3 步 V 向量
      </text>
      {TOKENS.map((t, ti) => {
        const w = rowWeights[ti];
        const masked = ti > selectedToken;
        const y = 50 + ti * 74;
        return (
          <g key={`vrow-${t}`}>
            <rect
              x="24"
              y={y}
              width="252"
              height="62"
              rx="11"
              fill={masked ? 'var(--color-bg-canvas)' : ti === 0 ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'}
              stroke={masked ? 'var(--color-border-strong)' : 'none'}
              strokeDasharray={masked ? '3 2.5' : undefined}
              opacity={masked ? 0.6 : 1}
            />
            <text
              x="36"
              y={y + 23}
              fill={masked ? 'var(--color-text-muted)' : ti === 0 ? 'var(--color-accent)' : 'var(--color-text-primary)'}
              fontSize="10.6"
              fontWeight="700"
              fontFamily={MONO}
            >
              {masked ? '0.0%（屏蔽）' : `${(w * 100).toFixed(1)}%`} × V("{t}")
            </text>
            <text
              x="36"
              y={y + 46}
              fill="var(--color-text-secondary)"
              fontSize="10.2"
              fontFamily={MONO}
            >
              [{V_VECS[ti].map((v) => v.toFixed(2)).join(', ')}]
            </text>
          </g>
        );
      })}

      <line x1="292" y1="24" x2="292" y2="274" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Panel 2: Full Spacious 4-Dimension Arithmetic Breakdown */}
      <text x="308" y="34" fill="var(--color-accent)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
        ② 4 个维度各自按列相乘再相加（就像按比例调颜料）
      </text>
      {[0, 1, 2, 3].map((d) => {
        const y = 50 + d * 56;
        const visibleParts = TOKENS.slice(0, selectedToken + 1).map((_, ti) => {
          const w = rowWeights[ti];
          const v = V_VECS[ti][d];
          return `${w.toFixed(3)}×${fmtSigned(v, 2)}`;
        });
        const isBigShift = Math.abs(outVec[d] - origV[d]) >= 0.25;
        return (
          <g key={`dim-${d}`}>
            <rect
              x="308"
              y={y}
              width="370"
              height="46"
              rx="10"
              fill={isBigShift ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'}
            />
            <text
              x="320"
              y={y + 18}
              fill={isBigShift ? 'var(--color-accent)' : 'var(--color-text-primary)'}
              fontSize="9.8"
              fontWeight="700"
              fontFamily={MONO}
            >
              第 {d} 维 (d{d})：
            </text>
            <text
              x="320"
              y={y + 36}
              fill="var(--color-text-secondary)"
              fontSize="9.6"
              fontFamily={MONO}
            >
              {visibleParts.join(' + ')}
            </text>
            <text
              x="666"
              y={y + 28}
              textAnchor="end"
              fill={isBigShift ? 'var(--color-accent)' : 'var(--color-text-primary)'}
              fontSize="11.5"
              fontWeight="700"
              fontFamily={MONO}
            >
              = {outVec[d].toFixed(2)}
            </text>
          </g>
        );
      })}

      <line x1="694" y1="24" x2="694" y2="274" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Panel 3: Before vs After Semantic Comparison */}
      <text x="710" y="34" fill="var(--color-text-primary)" fontSize="11.4" fontWeight="700" fontFamily={FONT}>
        ③ 混合前后对比
      </text>
      <rect x="710" y="50" width="186" height="162" rx="12" fill="var(--color-bg-surface)" />
      <text x="722" y="72" fill="var(--color-text-muted)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        原孤立 V("{TOKENS[selectedToken]}") → 融合后
      </text>
      {[0, 1, 2, 3].map((d) => {
        const diff = outVec[d] - origV[d];
        const shifted = Math.abs(diff) >= 0.25;
        return (
          <g key={`cmp-${d}`}>
            <text x="722" y={98 + d * 28} fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={MONO}>
              d{d}
            </text>
            <text x="752" y={98 + d * 28} fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={MONO}>
              {origV[d].toFixed(2)}
            </text>
            <text x="798" y={98 + d * 28} fill="var(--color-text-muted)" fontSize="10" fontFamily={MONO}>
              →
            </text>
            <text
              x="884"
              y={98 + d * 28}
              textAnchor="end"
              fill={shifted ? 'var(--color-accent)' : 'var(--color-text-primary)'}
              fontSize="10.8"
              fontWeight="700"
              fontFamily={MONO}
            >
              {outVec[d].toFixed(2)}
            </text>
          </g>
        );
      })}

      <rect x="710" y="222" width="186" height="52" rx="11" fill="var(--color-accent-soft)" />
      <text x="722" y="242" fill="var(--color-accent)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        {selectedToken === 2
          ? 'd0 (0.20→0.51)、d3 (0.45→0.83)'
          : selectedToken === 1
            ? 'd0 (0.27→0.68) 明显吸收 "it"'
            : '句首词只能看自己'}
      </text>
      <text x="722" y="261" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        {selectedToken === 0
          ? '输出等于原本的 V("it")'
          : '前文特征已写进当前词坐标！'}
      </text>
    </svg>
  );
}

/** Step 6/8: Multi-Head Concat + W_O, Real-Number Residual Add & RMSNorm (920 × 324) */
export function Step6MultiHeadResidualSvg({ selectedToken }: { selectedToken: 0 | 1 | 2 }) {
  const xVec = X_VECS[selectedToken];
  const attnVec = CAUSAL_OUT_VECS[selectedToken];
  const resVec = RESIDUAL_VECS[selectedToken];
  const rms = RMS_VALS[selectedToken];
  const normVec = RMSNORM_VECS[selectedToken];

  return (
    <svg
      viewBox="0 0 920 324"
      className="h-full w-full"
      role="img"
      aria-label="步骤 6：多头注意力拼接与 W_O 融合，以及真实数字演示残差相加和 RMSNorm 刻度校准"
    >
      <defs>
        <marker id="l01-s6-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Top Half: Multi-Head Attention + W_O */}
      <rect x="8" y="8" width="904" height="128" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="32" fill="var(--color-text-primary)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        ① 多头并行（Multi-Head）：同时跑多组注意力抓不同线索，拼接后乘 W_O 合并回原维度
      </text>

      {[
        { title: '注意力头 1', desc: '擅长抓主谓指代', y: 46, tone: 'var(--color-accent)', soft: 'var(--color-accent-soft)' },
        { title: '注意力头 2', desc: '擅长抓动作时态', y: 74, tone: 'var(--color-signal)', soft: 'var(--color-signal-soft)' },
        { title: '注意力头 3…H', desc: '擅长抓短语搭配', y: 102, tone: 'var(--color-success)', soft: 'var(--color-success-soft)' },
      ].map((h) => (
        <g key={h.title}>
          <rect x="24" y={h.y} width="232" height="24" rx="7" fill={h.soft} />
          <text x="36" y={h.y + 16} fill={h.tone} fontSize="10" fontWeight="700" fontFamily={FONT}>
            {h.title}
          </text>
          <text x="244" y={h.y + 16} textAnchor="end" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {h.desc}
          </text>
          <line x1="258" y1={h.y + 12} x2="296" y2="86" stroke={h.tone} strokeWidth="1.5" markerEnd="url(#l01-s6-arr)" />
        </g>
      ))}

      <rect x="304" y="54" width="160" height="64" rx="11" fill="var(--color-bg-surface)" />
      <text x="384" y="80" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        横向拼接（Concat）
      </text>
      <text x="384" y="100" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
        把多组头的结果拼回总维度
      </text>

      <line x1="466" y1="86" x2="496" y2="86" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l01-s6-arr)" />

      <rect x="504" y="54" width="154" height="64" rx="11" fill="var(--color-accent-soft)" />
      <text x="581" y="80" textAnchor="middle" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        × W_O 融合矩阵
      </text>
      <text x="581" y="100" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        跨头综合各组线索
      </text>

      <line x1="660" y1="86" x2="690" y2="86" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l01-s6-arr)" />

      <rect x="698" y="54" width="198" height="64" rx="11" fill="var(--color-success-soft)" />
      <text x="797" y="79" textAnchor="middle" fill="var(--color-success)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        注意力模块总输出
      </text>
      <text x="797" y="100" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={MONO}>
        形状仍为 3 Token × 4 维
      </text>

      {/* Bottom Half: Concrete Real-Number Residual Add & RMSNorm */}
      <rect x="8" y="148" width="904" height="168" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="172" fill="var(--color-text-primary)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        ② 用 "{TOKENS[selectedToken]}" 的真实数字看两项防崩保护：残差相加（保留原稿）+ RMSNorm（校准刻度）
      </text>

      {/* Bottom Left: Residual Add */}
      <rect x="24" y="186" width="424" height="116" rx="12" fill="var(--color-bg-surface)" />
      <text x="38" y="207" fill="var(--color-signal)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        残差连接：原稿 X + 注意力输出 = h′（逐维直接相加）
      </text>
      <text x="38" y="230" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={MONO}>
        原稿 X（第 2 步）： [{xVec.map((v) => v.toFixed(2)).join(', ')}]
      </text>
      <text x="38" y="250" fill="var(--color-accent)" fontSize="10.2" fontFamily={MONO}>
        + 注意力（第 5 步）：[{attnVec.map((v) => v.toFixed(2)).join(', ')}]
      </text>
      <line x1="38" y1="260" x2="432" y2="260" stroke="var(--color-border-strong)" strokeWidth="1" />
      <text x="38" y="281" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
        = 残差结果 h′：     [{resVec.map((v) => v.toFixed(2)).join(', ')}]
      </text>
      <text x="38" y="297" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        既保住了词原本的意思，又叠加了刚借来的上下文特征
      </text>

      <line x1="452" y1="244" x2="474" y2="244" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l01-s6-arr)" />

      {/* Bottom Right: RMSNorm */}
      <rect x="480" y="186" width="416" height="116" rx="12" fill="var(--color-accent-soft)" />
      <text x="494" y="207" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        RMSNorm 校准刻度（防止叠几十层后数字越加越大）
      </text>
      <text x="494" y="230" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
        先算均方根 RMS = √(4 项平方均值) = {rms.toFixed(2)}
      </text>
      <text x="494" y="251" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
        每个数都 ÷ {rms.toFixed(2)}（再乘可学习缩放系数 γ）
      </text>
      <line x1="494" y1="261" x2="880" y2="261" stroke="var(--color-border-strong)" strokeWidth="1" />
      <text x="494" y="281" fill="var(--color-accent)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
        校准后向量： [{normVec.map((v) => v.toFixed(2)).join(', ')}]
      </text>
      <text x="494" y="297" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        {selectedToken === 1
          ? '留意 "␣was" 原本加到了 2.77，经 ÷1.79 后立刻稳回 1.55！'
          : '现代 Pre-LN 结构在进注意力和进 FFN 之前都会做一次校准'}
      </text>
    </svg>
  );
}

/** Step 7/8: FFN (4 -> 16 -> 4) & N-Layer Stack (920 × 288) */
export function Step7FfnAndStackSvg() {
  return (
    <svg
      viewBox="0 0 920 288"
      className="h-full w-full"
      role="img"
      aria-label="步骤 7：前馈神经网络 FFN 逐词升维过滤降维，以及 N 层 Transformer Block 像积木一样堆叠"
    >
      <defs>
        <marker id="l01-s7-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Left Half: Inside FFN for 1 Token */}
      <rect x="8" y="8" width="540" height="272" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        ① 每个 Token 独立进 FFN 深加工（互不串门）
      </text>

      {/* 4 vertical-feeling horizontal pipeline boxes */}
      <rect x="24" y="64" width="84" height="120" rx="11" fill="var(--color-bg-surface)" />
      <text x="66" y="106" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        单 Token
      </text>
      <text x="66" y="126" textAnchor="middle" fill="var(--color-accent)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        4 维
      </text>
      <text x="66" y="148" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        已校准输入
      </text>

      <line x1="110" y1="124" x2="128" y2="124" stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-s7-arr)" />

      {/* Expand 4 -> 16 */}
      <rect x="134" y="48" width="128" height="152" rx="12" fill="var(--color-accent-soft)" />
      <text x="198" y="76" textAnchor="middle" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        × W_up 升维
      </text>
      <text x="198" y="98" textAnchor="middle" fill="var(--color-accent)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
        4 → 16 维
      </text>
      <text x="198" y="124" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        展开成更宽的特征空间
      </text>
      <text x="198" y="142" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        并行匹配记忆里的
      </text>
      <text x="198" y="158" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        语言规律与知识特征
      </text>
      <text x="198" y="182" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
        (宽矩阵占主体参数量)
      </text>

      <line x1="264" y1="124" x2="282" y2="124" stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-s7-arr)" />

      {/* Nonlinear Activation */}
      <rect x="288" y="64" width="112" height="120" rx="11" fill="var(--color-signal-soft)" />
      <text x="344" y="96" textAnchor="middle" fill="var(--color-signal)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        非线性激活
      </text>
      <text x="344" y="116" textAnchor="middle" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        GELU / SwiGLU
      </text>
      <text x="344" y="142" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        保留命中的强特征
      </text>
      <text x="344" y="160" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        压低无关的弱信号
      </text>

      <line x1="402" y1="124" x2="420" y2="124" stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-s7-arr)" />

      {/* Compress 16 -> 4 + Residual */}
      <rect x="426" y="64" width="106" height="120" rx="11" fill="var(--color-success-soft)" />
      <text x="479" y="96" textAnchor="middle" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        × W_down 压回
      </text>
      <text x="479" y="118" textAnchor="middle" fill="var(--color-success)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        16 → 4 维
      </text>
      <text x="479" y="144" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        再 ⊕ 加上原稿
      </text>
      <text x="479" y="162" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        （第 2 次残差）
      </text>

      <rect x="24" y="216" width="508" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="36" y="236" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        注：现代大模型（LLaMA / DeepSeek / Qwen）常用 SwiGLU 门控三矩阵
      </text>
      <text x="36" y="253" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        包含 Gate、Up、Down 三组矩阵，中间层宽度约 8/3 倍隐藏维度，与传统 4 倍两矩阵参数量相当
      </text>

      {/* Right Half: Stacking N Layers like Lego */}
      <rect x="564" y="8" width="348" height="272" rx="16" fill="var(--color-bg-nested)" />
      <text x="580" y="34" fill="var(--color-text-primary)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        ② 形状不变，像积木一样叠 N 层
      </text>

      {[
        { y: 48, label: '第 1 层 Block（注意力 + FFN）', note: '提取词法与基础语法', fill: 'var(--color-bg-surface)', tone: 'var(--color-text-primary)' },
        { y: 100, label: '第 2 层 Block（注意力 + FFN）', note: '建立短语与主谓关系', fill: 'var(--color-bg-surface)', tone: 'var(--color-text-primary)' },
        { y: 162, label: '第 N 层 Block（共 32～96 层）', note: '汇总长距离语义与推理线索', fill: 'var(--color-accent-soft)', tone: 'var(--color-accent)' },
      ].map((layer, idx) => (
        <g key={layer.label}>
          <rect x="580" y={layer.y} width="316" height="42" rx="10" fill={layer.fill} />
          <text x="594" y={layer.y + 18} fill={layer.tone} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {layer.label}
          </text>
          <text x="594" y={layer.y + 34} fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {layer.note}
          </text>
          <text x="884" y={layer.y + 25} textAnchor="end" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={MONO}>
            3×4
          </text>
          {idx === 0 && (
            <line x1="738" y1="90" x2="738" y2="99" stroke="var(--color-accent)" strokeWidth="1.5" markerEnd="url(#l01-s7-arr)" />
          )}
        </g>
      ))}

      <text x="738" y="155" textAnchor="middle" fill="var(--color-text-muted)" fontSize="12" fontWeight="700" fontFamily={MONO}>
        ⋮   （每层进出都是 3 Token × 4 维）
      </text>

      <line x1="738" y1="204" x2="738" y2="218" stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l01-s7-arr)" />

      <rect x="580" y="222" width="316" height="42" rx="10" fill="var(--color-success-soft)" />
      <text x="738" y="241" textAnchor="middle" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        末层归一化（Final RMSNorm）→ 送入第 8 步
      </text>
      <text x="738" y="256" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        走出最后一层，准备把向量映射回全词表概率
      </text>
    </svg>
  );
}

/** Plate 2.4: Last-Token Slice × LM Head → ÷ Temperature T → Honest Full-Vocab Softmax (920 × 298) */
export function TransformerOutputSamplingSvg({
  temperature,
}: {
  temperature: 0 | 0.5 | 1 | 2;
}) {
  const isGreedy = temperature === 0;
  const scaled = STAGE4_CANDIDATES.map((c) => (isGreedy ? c.logit : c.logit / temperature));
  const exps = scaled.map((z) => Math.exp(z));
  const topExpSum = exps.reduce((a, b) => a + b, 0);
  const tailExpSum = isGreedy ? 0 : REMAINING_VOCAB_COUNT * Math.exp(REMAINING_AVG_LOGIT / temperature);
  const totalExpSum = topExpSum + tailExpSum;
  const probs = isGreedy ? [1, 0, 0, 0] : exps.map((e) => e / totalExpSum);
  const tailProb = isGreedy ? 0 : tailExpSum / totalExpSum;
  const isTailExploding = !isGreedy && tailProb > 0.5;
  const fmtExp = (v: number) => (v >= 100 ? v.toFixed(1) : v < 0.01 && v > 0 ? '<0.01' : v.toFixed(2));

  return (
    <svg
      viewBox="0 0 920 298"
      className="h-full w-full"
      role="img"
      aria-label={`取末位 Token 隐藏状态乘以输出投影层 LM Head，经采样温度 T=${temperature.toFixed(1)} 与全词表 Softmax 计算下一个 Token 概率分布`}
    >
      <defs>
        <marker id="l01-out-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="282" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Column: Slice Last Token Hidden State → × LM Head → Autoregressive Loop */}
      <text x="26" y="34" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 取第 N 层末位 Token 隐藏状态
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

      <rect x="24" y="162" width="236" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="142" y="181" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
        × LM Head (4 维 × 50,000)
      </text>
      <text x="142" y="199" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        输出全词表 50,000 个 Logits
      </text>

      <rect x="24" y="218" width="236" height="50" rx="10" fill="var(--color-accent-soft)" />
      <text x="36" y="238" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        ④ 采样输出并追加进序列循环
      </text>
      <text x="36" y="256" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={MONO}>
        "it was tired" + "␣so" → 下一轮
      </text>

      <line x1="264" y1="185" x2="286" y2="185" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l01-out-arr)" />

      {/* Right Area: Full-Vocab Temperature & Softmax Table */}
      <text x="296" y="34" fill="var(--color-text-primary)" fontSize="11.3" fontWeight="700" fontFamily={FONT}>
        {isGreedy
          ? '② 温度 T = 0.0（贪心解码 argmax）：直接选择 Logit 最高的 Token'
          : `② Logits ÷ T (${temperature.toFixed(1)}) → ③ 全词表 Softmax（正负分转总和 100% 概率）`}
      </text>

      <rect x="296" y="48" width="600" height="224" rx="12" fill="var(--color-bg-surface)" />

      <text x="312" y="70" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        候选 Token
      </text>
      <text x="448" y="70" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        Logit（示意）
      </text>
      <text x="568" y="70" textAnchor="middle" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        {isGreedy ? 'T=0 贪心规则' : `÷ 温度 T (${temperature.toFixed(1)})`}
      </text>
      <text x="680" y="70" textAnchor="middle" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        {isGreedy ? '结果' : 'e^z'}
      </text>
      <text x="808" y="70" textAnchor="middle" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        {isGreedy ? '最终概率' : '概率 (÷ Σe^z)'}
      </text>
      <line x1="308" y1="80" x2="884" y2="80" stroke="var(--color-border-strong)" strokeWidth="1" opacity="0.6" />

      {STAGE4_CANDIDATES.map((c, idx) => {
        const y = 88 + idx * 28;
        const z = scaled[idx];
        const ez = exps[idx];
        const p = probs[idx];
        const barW = p === 0 ? 0 : Math.max(2, Math.round(p * 100));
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
              x="448"
              y={y + 16}
              textAnchor="middle"
              fill="var(--color-text-secondary)"
              fontSize="10.4"
              fontWeight="600"
              fontFamily={MONO}
            >
              {c.logit > 0 ? `+${c.logit.toFixed(2)}` : c.logit.toFixed(2)}
            </text>
            <text
              x="568"
              y={y + 16}
              textAnchor="middle"
              fill={isGreedy && idx > 0 ? 'var(--color-text-muted)' : 'var(--color-signal)'}
              fontSize="10"
              fontWeight="600"
              fontFamily={isGreedy ? FONT : MONO}
            >
              {isGreedy
                ? idx === 0
                  ? 'argmax 最高分'
                  : '非最高分，跳过'
                : `${c.logit.toFixed(2)} ÷ ${temperature.toFixed(1)} = ${z.toFixed(2)}`}
            </text>
            <text
              x="680"
              y={y + 16}
              textAnchor="middle"
              fill={idx === 0 ? 'var(--color-accent)' : 'var(--color-text-muted)'}
              fontSize="10.4"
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
              fontSize="10.6"
              fontWeight="700"
              fontFamily={MONO}
            >
              {(p * 100).toFixed(1)}%
            </text>
          </g>
        );
      })}

      {/* Honest Remaining 49,996 Vocab Tail Row */}
      {isTailExploding && (
        <rect x="306" y="200" width="580" height="26" rx="7" fill="var(--color-danger-soft)" />
      )}
      <text
        x="314"
        y="217"
        fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-text-muted)'}
        fontSize="9.8"
        fontWeight={isTailExploding ? '700' : '500'}
        fontFamily={FONT}
      >
        其余 49,996 项
      </text>
      <text
        x="448"
        y="217"
        textAnchor="middle"
        fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-text-muted)'}
        fontSize="9.8"
        fontFamily={MONO}
      >
        均约 -10.0
      </text>
      <text
        x="568"
        y="217"
        textAnchor="middle"
        fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-text-muted)'}
        fontSize="9.8"
        fontFamily={isGreedy ? FONT : MONO}
      >
        {isGreedy ? '非最高分，跳过' : `-10.0 ÷ ${temperature.toFixed(1)} = ${(REMAINING_AVG_LOGIT / temperature).toFixed(1)}`}
      </text>
      <text
        x="680"
        y="217"
        textAnchor="middle"
        fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-text-muted)'}
        fontSize="10"
        fontWeight={isTailExploding ? '700' : '500'}
        fontFamily={MONO}
      >
        {isGreedy ? '0' : fmtExp(tailExpSum)}
      </text>
      <rect x="730" y="207" width="100" height="12" rx="4" fill="var(--color-bg-nested)" />
      {tailProb > 0.001 && (
        <rect
          x="730"
          y="207"
          width={Math.max(2, Math.round(tailProb * 100))}
          height="12"
          rx="4"
          fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-text-muted)'}
        />
      )}
      <text
        x="882"
        y="217"
        textAnchor="end"
        fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-text-muted)'}
        fontSize="10.4"
        fontWeight={isTailExploding ? '700' : '600'}
        fontFamily={MONO}
      >
        {(tailProb * 100).toFixed(1)}%
      </text>

      {/* Footer Sum Row */}
      <rect
        x="306"
        y="234"
        width="580"
        height="28"
        rx="7"
        fill={isTailExploding ? 'var(--color-danger-soft)' : 'var(--color-accent-soft)'}
      />
      <text
        x="318"
        y="252"
        fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-accent)'}
        fontSize="10"
        fontWeight="700"
        fontFamily={FONT}
      >
        {isGreedy
          ? 'T = 0 确定可复现，但无法消除模型本身的事实错误'
          : isTailExploding
            ? '高温导致 49,996 项长尾概率膨胀，工程上需配合 Top-p / Top-k 截断'
            : '全词表 50,000 个 Token 合并归一化（含长尾累计）'}
      </text>
      {!isTailExploding && (
        <text
          x="676"
          y="252"
          textAnchor="middle"
          fill="var(--color-accent)"
          fontSize="10"
          fontWeight="700"
          fontFamily={isGreedy ? FONT : MONO}
        >
          {isGreedy ? '仅取第 1 名' : `Σe^z = ${fmtExp(totalExpSum)}`}
        </text>
      )}
      <text
        x="878"
        y="252"
        textAnchor="end"
        fill={isTailExploding ? 'var(--color-danger)' : 'var(--color-accent)'}
        fontSize="10.2"
        fontWeight="700"
        fontFamily={MONO}
      >
        总和 = 100.0%
      </text>
    </svg>
  );
}

/* ==========================================================================
   02.5. KV Cache & Prefill vs Decode Interactive Plate (Wide Format 920×308)
   ========================================================================== */
const KV_SEQ_TOKENS = ['it', '␣was', '␣tired', '␣so', '␣it', '␣slept'] as const;
const KV_NEXT_PREDICTED = ['␣so', '␣it', '␣slept', '.'] as const;

export function KvCachePrefillDecodeSvg({
  step,
  kvCacheEnabled,
}: {
  step: KvCacheStep;
  kvCacheEnabled: boolean;
}) {
  const isPrefill = step === 0;
  // Number of active sequence tokens participating in this step:
  // step 0 (Prefill): 0..2 (3 input tokens) -> predicts "␣so"
  // step 1 (Decode 1): 0..3 (new token 3 "␣so") -> predicts "␣it"
  // step 2 (Decode 2): 0..4 (new token 4 "␣it") -> predicts "␣slept"
  // step 3 (Decode 3): 0..5 (new token 5 "␣slept") -> predicts "."
  const activeEndIdx = 2 + step;
  const computedCount = isPrefill ? 3 : kvCacheEnabled ? 1 : activeEndIdx + 1;
  const cachedCount = isPrefill ? 0 : kvCacheEnabled ? activeEndIdx : 0;
  const nextPred = KV_NEXT_PREDICTED[step];

  const stageTitle = isPrefill
    ? '当前阶段：Prefill（预填充）— 一次并行处理全部 3 个输入 Token'
    : `当前阶段：Decode 第 ${step} 步 — 刚拼入 "${KV_SEQ_TOKENS[activeEndIdx]}"，预测下一个 Token "${nextPred}"`;

  const badgeText = isPrefill
    ? '本步并行算 3 个 Token'
    : kvCacheEnabled
      ? '本步只算 1 个新 Token'
      : `关闭缓存：全量重算 ${computedCount} 个 Token`;

  const badgeTone = isPrefill
    ? 'var(--color-accent)'
    : kvCacheEnabled
      ? 'var(--color-success)'
      : 'var(--color-danger)';
  const badgeSoft = isPrefill
    ? 'var(--color-accent-soft)'
    : kvCacheEnabled
      ? 'var(--color-success-soft)'
      : 'var(--color-danger-soft)';

  return (
    <svg
      viewBox="0 0 920 308"
      className="h-full w-full"
      role="img"
      aria-label={`演示 ${isPrefill ? 'Prefill 预填充' : `Decode 第 ${step} 步`} 在 ${kvCacheEnabled ? '开启' : '关闭'} KV Cache 时的计算范围与显存复用`}
    >
      {/* ================================================================
          TOP PANEL: CURRENT STEP COMPUTATION SCOPE
         ================================================================ */}
      <rect x="8" y="8" width="904" height="140" rx="16" fill="var(--color-bg-nested)" />

      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        {stageTitle}
      </text>

      <rect x="698" y="18" width="198" height="24" rx="12" fill={badgeSoft} />
      <text x="797" y="34" textAnchor="middle" fill={badgeTone} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        {badgeText}
      </text>

      {/* 6 Sequence Slots */}
      {KV_SEQ_TOKENS.map((tok, idx) => {
        const x = 24 + idx * 146;
        const isFuture = idx > activeEndIdx;
        const isNewlyComputed = isPrefill
          ? idx <= 2
          : kvCacheEnabled
            ? idx === activeEndIdx
            : idx <= activeEndIdx;
        const isReused = !isPrefill && kvCacheEnabled && idx < activeEndIdx;

        const cardFill = isFuture
          ? 'var(--color-bg-canvas)'
          : isReused
            ? 'var(--color-success-soft)'
            : !kvCacheEnabled && !isPrefill
              ? 'var(--color-danger-soft)'
              : 'var(--color-accent-soft)';
        const textTone = isFuture
          ? 'var(--color-text-muted)'
          : isReused
            ? 'var(--color-success)'
            : !kvCacheEnabled && !isPrefill
              ? 'var(--color-danger)'
              : 'var(--color-accent)';

        const statusLabel = isFuture
          ? '尚未生成'
          : isPrefill
            ? '并行计算 Q/K/V'
            : isReused
              ? '复用 KV（免重算）'
              : kvCacheEnabled
                ? '仅算此新 Token'
                : '从头重算 Q/K/V';

        return (
          <g key={`${idx}-${tok}`}>
            <rect
              x={x}
              y="50"
              width="134"
              height="68"
              rx="11"
              fill={cardFill}
              stroke={isFuture ? 'var(--color-border-strong)' : 'none'}
              strokeDasharray={isFuture ? '3 2.5' : undefined}
              opacity={isFuture ? 0.6 : 1}
            />
            <text
              x={x + 67}
              y="68"
              textAnchor="middle"
              fill="var(--color-text-muted)"
              fontSize="9.4"
              fontWeight="600"
              fontFamily={MONO}
            >
              pos {idx} · {idx <= 2 ? '输入' : '生成'}
            </text>
            <text
              x={x + 67}
              y="88"
              textAnchor="middle"
              fill={isFuture ? 'var(--color-text-muted)' : 'var(--color-text-primary)'}
              fontSize="12"
              fontWeight="700"
              fontFamily={MONO}
            >
              "{tok}"
            </text>
            <text
              x={x + 67}
              y="108"
              textAnchor="middle"
              fill={textTone}
              fontSize="9.6"
              fontWeight={isNewlyComputed || isReused ? '700' : '500'}
              fontFamily={FONT}
            >
              {statusLabel}
            </text>
          </g>
        );
      })}

      <text x="24" y="137" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        {isPrefill
          ? 'Prefill 阶段将 3 个输入 Token 打包成一个矩阵，一次前向算完并产出第 1 个输出 Token "␣so"，同时把 3 份 K/V 存入显存。'
          : kvCacheEnabled
            ? `开启 KV Cache 后，前面 ${cachedCount} 个历史 Token 直接查缓存，GPU 只需为最新 1 个 Token 计算 Q/K/V 与 FFN → 输出 "${nextPred}"。`
            : `关闭 KV Cache 后，本步不得不把全部 ${computedCount} 个 Token 的 Q/K/V 和 FFN 从头再算一遍——回答越长，重复计算越多。`}
      </text>

      {/* ================================================================
          BOTTOM LEFT: KV CACHE SLOTS IN GPU MEMORY
         ================================================================ */}
      <rect x="8" y="158" width="576" height="142" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="182" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        显存中的 KV Cache（只存历史 K 与 V，新 Token 的 Q 每步现算）
      </text>

      {KV_SEQ_TOKENS.map((tok, idx) => {
        const x = 24 + idx * 91;
        const isInCache = kvCacheEnabled && idx <= activeEndIdx;
        const isJustWritten = kvCacheEnabled && (isPrefill ? idx <= 2 : idx === activeEndIdx);
        const isPreviouslyCached = kvCacheEnabled && !isPrefill && idx < activeEndIdx;

        return (
          <g key={`cache-${idx}-${tok}`}>
            <rect
              x={x}
              y="196"
              width="83"
              height="68"
              rx="10"
              fill={
                !kvCacheEnabled
                  ? 'var(--color-bg-surface)'
                  : isJustWritten
                    ? 'var(--color-accent-soft)'
                    : isPreviouslyCached
                      ? 'var(--color-success-soft)'
                      : 'var(--color-bg-canvas)'
              }
              stroke={!isInCache ? 'var(--color-border-strong)' : 'none'}
              strokeDasharray={!isInCache ? '3 2.5' : undefined}
              opacity={kvCacheEnabled && !isInCache ? 0.55 : 1}
            />
            <text x={x + 41.5} y="214" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
              pos {idx}
            </text>
            <text
              x={x + 41.5}
              y="233"
              textAnchor="middle"
              fill={
                !kvCacheEnabled
                  ? 'var(--color-text-muted)'
                  : isJustWritten
                    ? 'var(--color-accent)'
                    : isPreviouslyCached
                      ? 'var(--color-success)'
                      : 'var(--color-text-muted)'
              }
              fontSize="10.8"
              fontWeight="700"
              fontFamily={MONO}
            >
              {isInCache ? `K${idx}, V${idx}` : '—'}
            </text>
            <text
              x={x + 41.5}
              y="252"
              textAnchor="middle"
              fill={
                !kvCacheEnabled
                  ? 'var(--color-danger)'
                  : isJustWritten
                    ? 'var(--color-accent)'
                    : isPreviouslyCached
                      ? 'var(--color-success)'
                      : 'var(--color-text-muted)'
              }
              fontSize="9"
              fontWeight="600"
              fontFamily={FONT}
            >
              {!kvCacheEnabled
                ? '未缓存'
                : isJustWritten
                  ? '本步写入'
                  : isPreviouslyCached
                    ? '已缓存复用'
                    : '空闲'}
            </text>
          </g>
        );
      })}

      <text x="24" y="286" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        因果掩码保证历史 Token 的 K/V 不受新词影响；但若改动前缀（如系统提示词），改动点后的缓存会全部失效
      </text>

      {/* ================================================================
          BOTTOM RIGHT: WHY OUTPUT TOKENS COST 3-5x MORE THAN INPUT
         ================================================================ */}
      <rect x="596" y="158" width="316" height="142" rx="16" fill="var(--color-bg-nested)" />
      <text x="612" y="182" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        为何输出定价常为输入的 3～5 倍？
      </text>

      <rect x="610" y="196" width="288" height="44" rx="10" fill={isPrefill ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'} />
      <text x="622" y="214" fill={isPrefill ? 'var(--color-accent)' : 'var(--color-text-primary)'} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        Prefill（处理输入）· 多 Token 并行
      </text>
      <text x="622" y="231" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        整段输入一次算完，GPU 算力利用率高（计算受限）
      </text>

      <rect x="610" y="248" width="288" height="44" rx="10" fill={!isPrefill ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'} />
      <text x="622" y="266" fill={!isPrefill ? 'var(--color-accent)' : 'var(--color-text-primary)'} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        Decode（生成输出）· 逐 Token 串行
      </text>
      <text x="622" y="283" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        每步只算 1 Token，仍须重读权重与缓存（带宽受限）
      </text>
    </svg>
  );
}

/* ==========================================================================
   03. Absolute Position Encoding vs RoPE (Wide Format 920×316)
   Shows BOTH semantic base angles (phi_K = 20°, phi_Q = 55°) AND RoPE rotation,
   and honestly flags extrapolation limits beyond the 2048 training window.
   ========================================================================== */
export function PositionRopeSvg({ offset }: { offset: 0 | 100 | 3500 }) {
  const tokens = [
    { label: '猫', rel: 0, emb: [0.2, -0.5] as const, color: 'var(--color-signal)' },
    { label: '追', rel: 1, emb: [0.6, -0.1] as const, color: 'var(--color-accent)' },
    { label: '狗', rel: 2, emb: [-0.3, 0.7] as const, color: 'var(--color-success)' },
  ];
  const isBeyondTrainLen = offset >= 3500;
  const cx = 550;
  const cy = 180;
  const radius = 58;
  const stepDeg = 30;

  // Distinct initial semantic angles on this 2D subspace: K("猫") = 20°, Q("追") = 55° (Δφ = 35°)
  const baseDegK = 20;
  const baseDegQ = 55;
  const rotK = offset * stepDeg;
  const rotQ = (offset + 1) * stepDeg;
  const totalDegK = baseDegK + rotK;
  const totalDegQ = baseDegQ + rotQ;
  const semanticDelta = baseDegQ - baseDegK; // 35°
  const totalDelta = semanticDelta + stepDeg; // 65°

  const radK = (totalDegK * Math.PI) / 180;
  const radQ = (totalDegQ * Math.PI) / 180;
  const radMid = (((totalDegK + totalDegQ) / 2) * Math.PI) / 180;

  const wedgeR = 42;
  const wx0 = cx + Math.cos(-radK) * wedgeR;
  const wy0 = cy + Math.sin(-radK) * wedgeR;
  const wx1 = cx + Math.cos(-radQ) * wedgeR;
  const wy1 = cy + Math.sin(-radQ) * wedgeR;
  const wmx = cx + Math.cos(-radMid) * 28;
  const wmy = cy + Math.sin(-radMid) * 28;

  const kx = cx + Math.cos(-radK) * (radius - 6);
  const ky = cy + Math.sin(-radK) * (radius - 6);
  const klx = cx + Math.cos(-radK) * (radius + 16);
  const kly = cy + Math.sin(-radK) * (radius + 16);

  const qx = cx + Math.cos(-radQ) * (radius - 6);
  const qy = cy + Math.sin(-radQ) * (radius - 6);
  const qlx = cx + Math.cos(-radQ) * (radius + 16);
  const qly = cy + Math.sin(-radQ) * (radius + 16);

  return (
    <svg
      viewBox="0 0 920 316"
      className="h-full w-full"
      role="img"
      aria-label="绝对位置编码与 RoPE 旋转位置编码在序列位置偏移与超出训练窗口时的对比"
    >
      {/* Left Card: Absolute Position Encoding */}
      <rect
        x="8"
        y="8"
        width="436"
        height="300"
        rx="16"
        fill={isBeyondTrainLen ? 'var(--color-danger-soft)' : 'var(--color-bg-nested)'}
      />
      <text x="26" y="36" fill="var(--color-text-primary)" fontSize="13.2" fontWeight="700" fontFamily={FONT}>
        绝对位置编码（输入端直接相加 Emb + PE）
      </text>
      <text x="26" y="56" fill="var(--color-text-muted)" fontSize="10.6" fontFamily={FONT}>
        以 3 个 Token ["猫","追","狗"] 位于 pos {offset}～{offset + 2} 为例（设训练上限 2048）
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
              fontSize="12.2"
              fontWeight="700"
              fontFamily={FONT}
            >
              {t.label}
            </text>
            <text x="78" y={y + 21} fill="var(--color-text-muted)" fontSize="9.8" fontWeight="600" fontFamily={MONO}>
              pos {pos} · Emb + PE({pos})
            </text>
            <text x="78" y={y + 39} fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
              [{t.emb[0].toFixed(1)}, {t.emb[1].toFixed(1)}] + [{pe0.toFixed(2)}, {pe1.toFixed(2)}] = [{sum0.toFixed(2)}, {sum1.toFixed(2)}]
            </text>
            {isBeyondTrainLen && (
              <text
                x="416"
                y={y + 21}
                textAnchor="end"
                fill="var(--color-danger)"
                fontSize="9.6"
                fontWeight="700"
                fontFamily={FONT}
              >
                &gt;2048 超出训练窗
              </text>
            )}
          </g>
        );
      })}

      <rect x="24" y="246" width="404" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text
        x="38"
        y="265"
        fill={isBeyondTrainLen ? 'var(--color-danger)' : 'var(--color-text-secondary)'}
        fontSize="10.4"
        fontWeight={isBeyondTrainLen ? '700' : '600'}
        fontFamily={FONT}
      >
        {isBeyondTrainLen
          ? '✗ 超出 2048 训练窗口：可学习位置表直接越界；'
          : offset === 100
            ? '平移到 pos 100～102 后，输入向量与 pos 0～2 数值完全不同'
            : '位于序列开头（pos 0～2）：叠加的 PE(0/1/2) 处于训练分布内'}
      </text>
      <text
        x="38"
        y="282"
        fill={isBeyondTrainLen ? 'var(--color-danger)' : 'var(--color-text-muted)'}
        fontSize="10"
        fontFamily={FONT}
      >
        {isBeyondTrainLen
          ? '正弦/余弦公式虽可算值，但模型未见过该区间组合，精度下滑'
          : '输入表示与绝对位置编号强绑定，泛化到新位置需额外学习'}
      </text>

      {/* Right Card: RoPE */}
      <rect
        x="460"
        y="8"
        width="452"
        height="300"
        rx="16"
        fill={isBeyondTrainLen ? 'var(--color-warning-soft)' : 'var(--color-accent-soft)'}
      />
      <text
        x="478"
        y="36"
        fill={isBeyondTrainLen ? 'var(--color-warning)' : 'var(--color-accent)'}
        fontSize="13.2"
        fontWeight="700"
        fontFamily={FONT}
      >
        RoPE 旋转位置编码（点积前旋转 Q 与 K，V 不旋转）
      </text>
      <text x="478" y="56" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
        某二维子空间示意：K(猫) 原语义角 20°，Q(追) 原语义角 55°，步进 θ = 30°
      </text>

      {/* 2D Subspace Circle */}
      <circle cx={cx} cy={cy} r={radius} fill="var(--color-bg-nested)" />
      <line x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
      <line x1={cx} y1={cy - radius} x2={cx} y2={cy + radius} stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />

      {/* Constant Total Angle Wedge (65° = 35° semantic + 30° relative) */}
      <path
        d={`M ${cx} ${cy} L ${wx0} ${wy0} A ${wedgeR} ${wedgeR} 0 0 0 ${wx1} ${wy1} Z`}
        fill={isBeyondTrainLen ? 'var(--color-warning)' : 'var(--color-accent)'}
        opacity="0.22"
      />
      <text
        x={wmx}
        y={wmy + 3}
        textAnchor="middle"
        fill={isBeyondTrainLen ? 'var(--color-warning)' : 'var(--color-accent)'}
        fontSize="9.5"
        fontWeight="700"
        fontFamily={MONO}
      >
        {totalDelta}°
      </text>

      {/* K(猫) Vector */}
      <line x1={cx} y1={cy} x2={kx} y2={ky} stroke="var(--color-signal)" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx={kx} cy={ky} r="3.6" fill="var(--color-signal)" />
      <text x={klx} y={kly + 4} textAnchor="middle" fill="var(--color-signal)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        K(猫)
      </text>

      {/* Q(追) Vector */}
      <line x1={cx} y1={cy} x2={qx} y2={qy} stroke="var(--color-accent)" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx={qx} cy={qy} r="3.6" fill="var(--color-accent)" />
      <text x={qlx} y={qly + 4} textAnchor="middle" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        Q(追)
      </text>
      <circle cx={cx} cy={cy} r="3.4" fill="var(--color-text-primary)" />

      {/* Right Readout 1: Plain Clock-Hand Rotation */}
      <rect x="642" y="72" width="258" height="104" rx="12" fill="var(--color-bg-nested)" />
      <text x="656" y="93" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        每往后移 1 位，两根指针同步多转 30°
      </text>
      <circle cx="658" cy="116" r="3.8" fill="var(--color-signal)" />
      <text x="668" y="120" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        K(猫) 第 {offset} 位
      </text>
      <text x="890" y="120" textAnchor="end" fill="var(--color-signal)" fontSize="9.6" fontWeight="700" fontFamily={MONO}>
        原 20° + 转 {rotK}°
      </text>

      <circle cx="658" cy="146" r="3.8" fill="var(--color-accent)" />
      <text x="668" y="150" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        Q(追) 第 {offset + 1} 位
      </text>
      <text x="890" y="150" textAnchor="end" fill="var(--color-accent)" fontSize="9.6" fontWeight="700" fontFamily={MONO}>
        原 55° + 转 {rotQ}°
      </text>

      {/* Right Readout 2: Total Angle Invariance + Honest Extrapolation Note */}
      <rect x="642" y="186" width="258" height="106" rx="12" fill="var(--color-bg-nested)" />
      <text x="656" y="206" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        夹角 = 语义角差 + 相对距离角
      </text>
      <text x="656" y="226" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        (55°−20°) + 1×30° = 65°
      </text>
      {isBeyondTrainLen ? (
        <>
          <text x="656" y="250" fill="var(--color-warning)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            注意：原生 RoPE 仍不能免训练外推
          </text>
          <text x="656" y="267" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
            当 pos 3500 回看句首（相对距离 &gt;2048）时
          </text>
          <text x="656" y="281" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
            低频相对转角未见过，需 YaRN / PI 缩放微调
          </text>
        </>
      ) : (
        <>
          <text x="656" y="250" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            绝对位置偏移 ({rotK}°) 相减抵消，
          </text>
          <text x="656" y="267" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            点积同时由语义方向与相对距离 (m−n)
          </text>
          <text x="656" y="281" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            共同决定（V 不旋转以保留语义特征）
          </text>
        </>
      )}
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
      title: 'Encoder-only（双向自注意力）',
      models: '代表：BERT · RoBERTa · BGE / Embedding 模型',
      color: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
    },
    'enc-dec': {
      title: 'Encoder-Decoder（编码器 + 交叉注意力 + 解码器）',
      models: '代表：原始 Transformer (2017) · T5 · BART',
      color: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
    },
    decoder: {
      title: 'Decoder-only（单向因果自注意力）',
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
      aria-label={`Transformer 三类架构路线对比：${info.title}`}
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

      <rect x="24" y="20" width="872" height="34" rx="10" fill={info.soft} />
      <text x="38" y="42" fill={info.color} fontSize="12.5" fontWeight="700" fontFamily={FONT}>
        {info.title}
      </text>
      <text x="882" y="42" textAnchor="end" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={MONO}>
        {info.models}
      </text>

      {arch !== 'enc-dec' && (
        <g>
          {/* Left Panel: 4×4 Attention Visibility Matrix */}
          <rect x="24" y="66" width="424" height="208" rx="14" fill="var(--color-bg-surface)" />
          <text x="38" y="88" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder'
              ? '注意力分数矩阵 Q·Kᵀ（双向可见，无因果掩码）'
              : '注意力分数矩阵 Q·Kᵀ（Softmax 前施加因果掩码）'}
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

          <rect x="282" y="106" width="152" height="152" rx="11" fill="var(--color-bg-nested)" />
          <text x="294" y="128" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            行 = 当前 Token (Q)
          </text>
          <text x="294" y="144" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            列 = 可见 Token (K)
          </text>
          <line x1="294" y1="156" x2="422" y2="156" stroke="var(--color-border-subtle)" strokeWidth="1" />
          <text x="294" y="176" fill={info.color} fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            以 "cat" 一行为例
          </text>
          <text x="294" y="198" fill="var(--color-text-primary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
            {arch === 'encoder' ? '左右 4 个词全部可见' : '只能看 The 与 cat'}
          </text>
          <text x="294" y="218" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {arch === 'encoder' ? '左看 The，右看 is/tired' : '右侧未来词置为 -∞'}
          </text>
          <text x="294" y="238" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {arch === 'encoder' ? '像做完形填空（双向）' : '像从左到右写作文（单向）'}
          </text>

          {/* Right Panel: Information Flow + Module Stack */}
          <rect x="462" y="66" width="434" height="208" rx="14" fill="var(--color-bg-surface)" />
          <text x="478" y="88" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            信息流向与模块结构
          </text>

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
                双向（↔ 像完形填空）：每个词同时看左边和右边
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
                单向（→ 像写作文续写）：只能看左边已写出的词
              </text>
            </g>
          )}

          {/* 3-Stage Module Strip */}
          <rect x="478" y="180" width="124" height="78" rx="11" fill={info.soft} />
          <text x="540" y="206" textAnchor="middle" fill={info.color} fontSize="10.6" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder' ? '双向自注意力' : '因果自注意力'}
          </text>
          <text x="540" y="226" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
            {arch === 'encoder' ? '全矩阵可见' : '上三角置 -∞'}
          </text>
          <text x="540" y="244" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            + 残差与 Norm
          </text>

          <line x1="604" y1="219" x2="616" y2="219" stroke={info.color} strokeWidth="1.6" markerEnd={arch === 'encoder' ? 'url(#l01-arch-sig)' : 'url(#l01-arch-arr)'} />

          <rect x="620" y="180" width="112" height="78" rx="11" fill="var(--color-bg-nested)" />
          <text x="676" y="206" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            前馈神经网络
          </text>
          <text x="676" y="226" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={MONO}>
            FFN × N 层
          </text>
          <text x="676" y="244" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            + 残差与 Norm
          </text>

          <line x1="734" y1="219" x2="746" y2="219" stroke={info.color} strokeWidth="1.6" markerEnd={arch === 'encoder' ? 'url(#l01-arch-sig)' : 'url(#l01-arch-arr)'} />

          <rect x="750" y="180" width="130" height="78" rx="11" fill={arch === 'encoder' ? 'var(--color-signal-soft)' : 'var(--color-success-soft)'} />
          <text x="815" y="206" textAnchor="middle" fill={arch === 'encoder' ? 'var(--color-signal)' : 'var(--color-success)'} fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            {arch === 'encoder' ? '句向量 / 分类头' : 'LM Head 预测输出'}
          </text>
          <text x="815" y="226" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {arch === 'encoder' ? '[CLS] 或 Pooling' : '自回归逐 Token 生成'}
          </text>
          <text x="815" y="244" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {arch === 'encoder' ? '检索 (RAG) / 排序' : '天然适配 KV Cache'}
          </text>
        </g>
      )}

      {/* ENCODER-DECODER 3-COLUMN LAYOUT */}
      {arch === 'enc-dec' && (
        <g>
          {/* Col 1: Encoder */}
          <rect x="24" y="66" width="322" height="208" rx="14" fill="var(--color-bg-surface)" />
          <rect x="36" y="76" width="298" height="26" rx="8" fill="var(--color-signal-soft)" />
          <text x="185" y="93" textAnchor="middle" fill="var(--color-signal)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            ① Encoder（双向编码源序列）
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
          <text x="220" y="148" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            输入「猫 追 狗」
          </text>
          <text x="220" y="168" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
            双向自注意力编码
          </text>
          <text x="220" y="196" fill="var(--color-signal)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            输出源序列 K、V
          </text>
          <text x="220" y="216" fill="var(--color-text-muted)" fontSize="9.3" fontFamily={FONT}>
            供解码器交叉检索
          </text>

          {/* Col 2: Cross-Attention */}
          <line x1="348" y1="170" x2="366" y2="170" stroke="var(--color-warning)" strokeWidth="2" markerEnd="url(#l01-arch-warn)" />
          <rect x="372" y="96" width="176" height="148" rx="14" fill="var(--color-warning-soft)" />
          <text x="460" y="124" textAnchor="middle" fill="var(--color-warning)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            ② 交叉注意力
          </text>
          <text x="460" y="140" textAnchor="middle" fill="var(--color-warning)" fontSize="9.6" fontWeight="600" fontFamily={MONO}>
            Cross-Attention
          </text>
          <rect x="386" y="150" width="148" height="44" rx="9" fill="var(--color-bg-nested)" />
          <text x="460" y="168" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="700" fontFamily={MONO}>
            Q = 解码器隐藏态
          </text>
          <text x="460" y="185" textAnchor="middle" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={MONO}>
            K, V = 编码器输出
          </text>
          <text x="460" y="214" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            生成每个目标 Token 时检索源文
          </text>
          <text x="460" y="232" textAnchor="middle" fill="var(--color-warning)" fontSize="9.3" fontWeight="600" fontFamily={FONT}>
            参数分散在两套独立模块中
          </text>
          <line x1="550" y1="170" x2="568" y2="170" stroke="var(--color-warning)" strokeWidth="2" markerEnd="url(#l01-arch-warn)" />

          {/* Col 3: Decoder */}
          <rect x="574" y="66" width="322" height="208" rx="14" fill="var(--color-bg-surface)" />
          <rect x="586" y="76" width="298" height="26" rx="8" fill="var(--color-accent-soft)" />
          <text x="735" y="93" textAnchor="middle" fill="var(--color-accent)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            ③ Decoder（因果生成目标序列）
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
            单向生成目标文
          </text>
          <text x="774" y="168" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
            上三角 -∞ 遮蔽未来
          </text>
          <text x="774" y="196" fill="var(--color-accent)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
            自注意力 + 交叉
          </text>
          <text x="774" y="216" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            经 FFN 与 LM Head
          </text>
        </g>
      )}
    </svg>
  );
}
