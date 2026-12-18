const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L01AspectId =
  | 'rnn-vs-transformer'
  | 'attention-7-steps'
  | 'kv-cache-prefill'
  | 'position-rope'
  | 'encoder-decoder-split';

export type ArchRouteId = 'encoder' | 'enc-dec' | 'decoder';
export type L01AttnMode = 'causal' | 'bidirectional';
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

/** Illustrative bidirectional (Encoder) attention weights; every row sums to 100. */
const BIDIR_ATTENTION: Record<L01EndingMode, Record<number, AttentionDemoRow>> = {
  tired: {
    0: { weights: [36, 12, 26, 10, 2, 6, 1, 7], primaryTarget: 2 },
    1: { weights: [20, 14, 52, 8, 2, 1, 1, 2], primaryTarget: 2 },
    2: { weights: [34, 18, 10, 32, 2, 1, 1, 2], primaryTarget: 0 },
    3: { weights: [12, 8, 48, 24, 2, 2, 1, 3], primaryTarget: 2 },
    4: { weights: [14, 18, 22, 8, 10, 10, 2, 16], primaryTarget: 2 },
    5: { weights: [52, 2, 3, 6, 3, 6, 2, 26], primaryTarget: 0, clueTarget: 7 },
    6: { weights: [10, 2, 2, 2, 2, 12, 12, 58], primaryTarget: 7 },
    7: { weights: [38, 4, 4, 2, 4, 34, 8, 6], primaryTarget: 0, clueTarget: 5 },
  },
  wide: {
    0: { weights: [38, 12, 28, 12, 2, 4, 1, 3], primaryTarget: 2 },
    1: { weights: [20, 14, 52, 8, 2, 1, 1, 2], primaryTarget: 2 },
    2: { weights: [32, 18, 10, 34, 2, 1, 1, 2], primaryTarget: 3 },
    3: { weights: [10, 6, 42, 22, 2, 6, 1, 11], primaryTarget: 2 },
    4: { weights: [12, 18, 22, 10, 10, 10, 2, 16], primaryTarget: 2 },
    5: { weights: [6, 2, 3, 54, 3, 6, 2, 24], primaryTarget: 3, clueTarget: 7 },
    6: { weights: [2, 2, 2, 10, 2, 12, 12, 58], primaryTarget: 7 },
    7: { weights: [2, 4, 4, 40, 4, 32, 8, 6], primaryTarget: 3, clueTarget: 5 },
  },
};

/**
 * Illustrative causal (Decoder-only) attention weights; strictly zero for j > i,
 * and every row sums to 100. Note that at idx=5 ("它"), future tokens ("太", "累了"/"宽了")
 * are masked out, so coreference resolves when processing idx=7 ("累了"/"宽了").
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
  attnMode,
  onSelectRnnStep,
  onSelectAttnFocus,
}: {
  rnnStep: number;
  attnFocusIdx: number;
  endingMode: L01EndingMode;
  attnMode: L01AttnMode;
  onSelectRnnStep: (idx: number) => void;
  onSelectAttnFocus: (idx: number) => void;
}) {
  const words = L01_SENTENCES[endingMode];
  const currentPct = RNN_SIGNAL_PCT[rnnStep] ?? 8;
  const currentSignalColor = signalTone(currentPct);
  const attnTable = attnMode === 'causal' ? CAUSAL_ATTENTION : BIDIR_ATTENTION;
  const attnData = attnTable[endingMode][attnFocusIdx] ?? attnTable[endingMode][7];
  const isCausal = attnMode === 'causal';

  const wordCenter = (idx: number) => 226 + idx * 90;

  return (
    <svg
      viewBox="0 0 920 374"
      className="h-full w-full"
      role="img"
      aria-label={`以动物没有穿过马路因为它太${endingMode === 'tired' ? '累了' : '宽了'}为例，对比 RNN 串行隐藏状态递推与 Transformer 自注意力机制`}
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

      {/* Left Label Column */}
      <text x="24" y="38" fill="var(--color-text-primary)" fontSize="15" fontWeight="800" fontFamily={FONT}>
        RNN
      </text>
      <text x="24" y="57" fill="var(--color-text-secondary)" fontSize="11.2" fontWeight="500" fontFamily={FONT}>
        串行递推 · 固定维度状态
      </text>
      <rect x="22" y="70" width="142" height="28" rx="14" fill="var(--color-bg-surface)" />
      <text x="93" y="88" textAnchor="middle" fill={currentSignalColor} fontSize="11" fontWeight="700" fontFamily={MONO}>
        0.7^{rnnStep} ≈ {currentPct}%（示意）
      </text>
      <text x="24" y="118" fill="var(--color-text-muted)" fontSize="10" fontWeight="500" fontFamily={FONT}>
        首词影响按 0.7ᵏ 衰减示意
      </text>
      <text x="24" y="138" fill="var(--color-text-muted)" fontSize="10" fontWeight="500" fontFamily={FONT}>
        路径长度 O(N) · 不可并行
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
                  fontFamily={MONO}
                >
                  {idx === 0 ? '起点' : `隔 ${idx} 步`}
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
                等待 h{idx}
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
          BOTTOM HALF: TRANSFORMER — SELF-ATTENTION (CAUSAL OR BIDIRECTIONAL)
         ================================================================ */}
      <rect x="8" y="176" width="904" height="190" rx="16" fill="var(--color-accent-soft)" />

      {/* Left Label Column */}
      <text x="24" y="208" fill="var(--color-accent)" fontSize="15" fontWeight="800" fontFamily={FONT}>
        Self-Attention
      </text>
      <text x="24" y="227" fill="var(--color-text-secondary)" fontSize="11.2" fontWeight="500" fontFamily={FONT}>
        {isCausal ? '因果掩码 · 只看左侧' : '双向注意力 · 全句可见'}
      </text>
      <rect x="22" y="242" width="142" height="28" rx="14" fill="var(--color-bg-nested)" />
      <text x="93" y="260" textAnchor="middle" fill="var(--color-accent)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        「{words[attnFocusIdx]}」→「{words[attnData.primaryTarget]}」{attnData.weights[attnData.primaryTarget]}%
      </text>
      <text x="24" y="294" fill="var(--color-text-muted)" fontSize="10.2" fontWeight="500" fontFamily={FONT}>
        点击右侧位置切换（示意）
      </text>
      <text x="24" y="316" fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        路径长度 O(1) · 计算 O(N²)
      </text>
      <text x="24" y="338" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        {isCausal ? '右侧未来位置置为 -∞ 遮蔽' : 'Encoder 视角可双向关联'}
      </text>

      <line x1="178" y1="192" x2="178" y2="350" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Attention Arcs */}
      {(() => {
        const fromX = wordCenter(attnFocusIdx);
        const toX = wordCenter(attnData.primaryTarget);
        const isSelfOnly = attnFocusIdx === attnData.primaryTarget;
        const isCausalPronounAmbiguous = isCausal && attnFocusIdx === 5;
        const midX = (fromX + toX) / 2;
        const pillW = isSelfOnly ? 148 : isCausalPronounAmbiguous ? 216 : 176;
        const pillX = Math.max(194, Math.min(894 - pillW, midX - pillW / 2));
        const clueIdx = attnData.clueTarget;
        const showClue = clueIdx !== undefined && (!isCausal || clueIdx <= attnFocusIdx);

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
            {isCausalPronounAmbiguous && (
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
            <text x={pillX + pillW / 2} y="213" textAnchor="middle" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
              {isSelfOnly
                ? '仅可见自身 · 100%'
                : isCausalPronounAmbiguous
                  ? '尚未见句尾 · 动物/马路各 34%（示意）'
                  : `主权重「${words[attnData.primaryTarget]}」${attnData.weights[attnData.primaryTarget]}%（示意）`}
            </text>
          </g>
        );
      })()}

      {/* 8 Token Columns */}
      {words.map((word, idx) => {
        const cx = wordCenter(idx);
        const masked = isCausal && idx > attnFocusIdx;
        const w = masked ? 0 : attnData.weights[idx];
        const isSelected = idx === attnFocusIdx;
        const isTopTarget = !masked && idx === attnData.primaryTarget;
        const isClueTarget = !masked && idx === attnData.clueTarget;
        const barH = masked ? 0 : Math.max(5, Math.round((w / 100) * 44));

        return (
          <g
            key={`tf-${idx}-${word}`}
            onClick={() => onSelectAttnFocus(idx)}
            style={{ cursor: 'pointer' }}
          >
            {masked ? (
              <text
                x={cx}
                y="286"
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize="10.2"
                fontWeight="600"
                fontFamily={MONO}
                opacity="0.75"
              >
                -∞ 遮蔽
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
                  : masked
                    ? 'var(--color-bg-surface)'
                    : isClueTarget
                      ? 'var(--color-signal-soft)'
                      : 'var(--color-bg-nested)'
              }
              opacity={masked ? 0.55 : 1}
            />
            <text
              x={cx}
              y="335"
              textAnchor="middle"
              fill={
                isSelected
                  ? '#ffffff'
                  : masked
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
   02. Transformer Forward Pipeline ("it was tired") — 4 Coherent Decoder-only Plates
   ========================================================================== */
const TOKENS = ['it', '␣was', '␣tired'] as const;

/** Illustrative 4-dim single-head Q, K, V vectors for "it", "␣was", "␣tired" */
const Q_VECS: number[][] = [
  [0.8, 0.6, 0.1, -0.2],
  [0.2, 0.3, 0.8, 0.4],
  [0.6, 0.8, 0.0, 0.4],
];
const K_VECS: number[][] = [
  [0.6, 0.9, 0.0, 0.5],
  [0.2, 0.1, 0.8, 0.2],
  [0.5, 0.6, 0.1, -0.2],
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

function fmtSigned(n: number): string {
  return n < 0 ? `(${n.toFixed(1)})` : n.toFixed(1);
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

/** Plate 2.2: Position Encoding + Q / K / V Linear Projections (920 × 282) */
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
      role: 'Q · Query（查询）',
      desc: '当前 Token 用于匹配历史的向量',
      val: '[0.8, 0.6, 0.1, -0.2]',
      color: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
      marker: 'url(#l01-qkv-acc)',
    },
    {
      y: 120,
      mat: '× Wk',
      role: 'K · Key（键）',
      desc: '供其他 Token 计算相关度的向量',
      val: '[0.6, 0.9, 0.0, 0.5]',
      color: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
      marker: 'url(#l01-qkv-sig)',
    },
    {
      y: 188,
      mat: '× Wv',
      role: 'V · Value（值）',
      desc: '被按权重加权聚合的特征向量',
      val: '[0.7, -0.3, 0.4, 0.8]',
      color: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
      marker: 'url(#l01-qkv-suc)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 282"
      className="h-full w-full"
      role="img"
      aria-label="词嵌入加上位置编码后，分别乘以三组独立权重矩阵 Wq、Wk、Wv 线性投影得到 Query、Key 和 Value"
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

      <rect x="8" y="8" width="904" height="266" rx="16" fill="var(--color-bg-nested)" />

      {/* Left Zone: Classical Absolute Position Encoding */}
      <text x="26" y="36" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ① 经典位置编码：Emb + 正弦/余弦 PE（d = 4）
      </text>
      <text x="26" y="258" fill="var(--color-text-muted)" fontSize="10.2" fontFamily={FONT}>
        现代大模型不在输入端相加，而是在投影 Q/K 后施加 RoPE（见 1.4 节）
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
            fontSize="10"
            fontFamily={MONO}
          >
            {r.emb} + {r.pe}
          </text>
          <text
            x="420"
            y={r.y + 30}
            textAnchor="end"
            fill={r.hi ? 'var(--color-accent)' : 'var(--color-text-primary)'}
            fontSize="10.6"
            fontWeight="700"
            fontFamily={MONO}
          >
            = {r.sum}
          </text>
        </g>
      ))}

      <line x1="452" y1="24" x2="452" y2="256" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Right Zone: Three Independent Linear Projections */}
      <text x="472" y="36" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        ② 线性投影：以 "it" 为例，生成 Q / K / V（示意向量）
      </text>
      <text x="472" y="258" fill="var(--color-warning)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        Wq ≠ Wk：语言依赖天然非对称；若共用矩阵，得分矩阵 Q·Qᵀ 被迫对称
      </text>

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
          <text x="600" y={b.y + 23} fill={b.color} fontSize="12.2" fontWeight="700" fontFamily={FONT}>
            {b.role}
          </text>
          <text x="600" y={b.y + 43} fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="500" fontFamily={FONT}>
            {b.desc}
          </text>
          <rect x="752" y={b.y + 13} width="134" height="30" rx="8" fill="var(--color-bg-nested)" />
          <text x="819" y={b.y + 32} textAnchor="middle" fill={b.color} fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            {b.val}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Plate 2.3: Causal-Masked 3×3 Attention + Live Math + Full Pre-LN Transformer Block (920 × 364) */
export function TransformerAttnAndStackSvg({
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
  const rowWeights = CAUSAL_ATTN_WEIGHTS[selectedToken];
  const outVec = CAUSAL_OUT_VECS[selectedToken];
  const terms = qv.map((q, i) => `${fmtSigned(q)}×${fmtSigned(kv[i])}`).join('+');

  return (
    <svg
      viewBox="0 0 920 378"
      className="h-full w-full"
      role="img"
      aria-label="交互式 3×3 因果掩码自注意力矩阵、缩放点积与 Softmax 拆解、加权求和 V，以及单层 Pre-LN Transformer Block 完整结构"
    >
      <defs>
        <marker id="l01-blk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
        <marker id="l01-res-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-signal)" />
        </marker>
      </defs>

      {/* Upper Card: Causal 3×3 Matrix | Live Math | Weighted V */}
      <rect x="8" y="8" width="904" height="248" rx="16" fill="var(--color-bg-nested)" />

      {/* Panel 1: 3×3 Causal Attention Matrix */}
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 因果注意力矩阵（点击格子）
      </text>
      {TOKENS.map((colTok, cIdx) => (
        <text
          key={colTok}
          x={108 + cIdx * 68}
          y="58"
          textAnchor="middle"
          fill={cIdx === selectedCol ? 'var(--color-accent)' : 'var(--color-text-muted)'}
          fontSize="10.5"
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
              fontSize="10.5"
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
                    x={76 + cIdx * 68}
                    y={68 + rIdx * 58}
                    width="62"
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
                    x={107 + cIdx * 68}
                    y={89 + rIdx * 58}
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
                    fontSize={cellMasked ? '11.5' : '11.8'}
                    fontWeight="700"
                    fontFamily={MONO}
                  >
                    {cellMasked ? '-∞' : `${(w * 100).toFixed(1)}%`}
                  </text>
                  <text
                    x={107 + cIdx * 68}
                    y={106 + rIdx * 58}
                    textAnchor="middle"
                    fill={isCellSel ? 'rgba(255,255,255,0.84)' : 'var(--color-text-muted)'}
                    fontSize="8.8"
                    fontFamily={MONO}
                  >
                    {cellMasked ? '遮蔽 0%' : RAW_SCORES[rIdx][cIdx].toFixed(2)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <line x1="292" y1="24" x2="292" y2="240" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Panel 2: Exact 3-Step Math or Causal Mask Explanation */}
      <text x="310" y="34" fill="var(--color-accent)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 拆解 (Q:{TOKENS[selectedToken]}, K:{TOKENS[selectedCol]}) → {isMasked ? '0.0%（因果遮蔽）' : `${(weight * 100).toFixed(1)}%`}
      </text>

      {isMasked ? (
        <>
          <rect x="310" y="48" width="294" height="62" rx="10" fill="var(--color-bg-surface)" />
          <text x="322" y="68" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            因果掩码（Causal Mask）屏蔽未来 Token
          </text>
          <text x="322" y="88" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            位置 pos {selectedToken} ("{TOKENS[selectedToken]}") 不能访问右侧 pos {selectedCol} ("{TOKENS[selectedCol]}")
          </text>
          <text x="322" y="103" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
            原始点积 {raw.toFixed(2)} 在 Softmax 前强制替换为 -∞
          </text>

          <rect x="310" y="118" width="294" height="54" rx="10" fill="var(--color-bg-surface)" />
          <text x="322" y="137" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            取指数后概率归零
          </text>
          <text x="322" y="158" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            e^(-∞) = 0  →  权重 = 0.0%
          </text>

          <rect x="310" y="180" width="294" height="62" rx="10" fill="var(--color-signal-soft)" />
          <text x="322" y="200" fill="var(--color-signal)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            保证自回归因果性与训练/推理一致
          </text>
          <text x="322" y="220" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            第 0 行只看 "it"，第 1 行只看 "it was"，
          </text>
          <text x="322" y="235" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            只有末行 "␣tired" 汇集了全部前文上下文
          </text>
        </>
      ) : (
        <>
          <rect x="310" y="48" width="294" height="62" rx="10" fill="var(--color-bg-surface)" />
          <text x="322" y="66" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            点积 Q·K（对应维度相乘后求和）
          </text>
          <text x="322" y="84" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
            {terms}
          </text>
          <text x="322" y="101" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            = {raw.toFixed(2)}
          </text>

          <rect x="310" y="118" width="294" height="54" rx="10" fill="var(--color-bg-surface)" />
          <text x="322" y="136" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            除以 √d_k 稳定方差（本例 d_k = 4，√4 = 2）
          </text>
          <text x="322" y="158" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            {raw.toFixed(2)} ÷ 2 = {scaled.toFixed(3)}
          </text>

          <rect x="310" y="180" width="294" height="62" rx="10" fill="var(--color-accent-soft)" />
          <text x="322" y="198" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            对可见列做 Softmax（遮蔽列 e^-∞ = 0）
          </text>
          <text x="322" y="216" fill="var(--color-text-secondary)" fontSize="10" fontFamily={MONO}>
            e^{scaled.toFixed(3)} = {expVal.toFixed(3)} · 可见项 Σe^x = {expSum.toFixed(3)}
          </text>
          <text x="322" y="234" fill="var(--color-accent)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
            {expVal.toFixed(3)} ÷ {expSum.toFixed(3)} = {(weight * 100).toFixed(1)}%
          </text>
        </>
      )}

      <line x1="620" y1="24" x2="620" y2="240" stroke="var(--color-border-subtle)" strokeWidth="1" />

      {/* Panel 3: Weighted Sum of V (Causal Row) */}
      <text x="638" y="34" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 用该行权重对 V 加权求和
      </text>

      <rect x="638" y="48" width="258" height="124" rx="10" fill="var(--color-bg-surface)" />
      <text x="650" y="67" fill="var(--color-text-muted)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        行权重 × 对应 Token 的 V 向量：
      </text>
      {TOKENS.map((t, ti) => {
        const w = rowWeights[ti];
        const colMasked = ti > selectedToken;
        const isColHi = ti === selectedCol;
        const vecStr = V_VECS[ti].map((v) => (v >= 0 ? ` ${v.toFixed(1)}` : v.toFixed(1))).join(',');
        return (
          <text
            key={t}
            x="650"
            y={94 + ti * 26}
            fill={
              colMasked
                ? 'var(--color-text-muted)'
                : isColHi
                  ? 'var(--color-accent)'
                  : 'var(--color-text-secondary)'
            }
            fontSize="10"
            fontWeight={isColHi && !colMasked ? '700' : '600'}
            fontFamily={MONO}
            opacity={colMasked ? 0.55 : 1}
          >
            {colMasked ? `0.000 × [${vecStr}] (遮蔽)` : `${w.toFixed(3)} × [${vecStr}]`}
          </text>
        );
      })}

      <rect x="638" y="180" width="258" height="62" rx="10" fill="var(--color-accent-soft)" />
      <text x="650" y="199" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        单头注意力输出 attn({TOKENS[selectedToken]})
      </text>
      <text x="650" y="220" fill="var(--color-accent)" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        [{outVec.map((v) => v.toFixed(3)).join(', ')}]
      </text>
      <text x="650" y="235" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
        还需经多头拼接 W_O、残差连接与 FFN（见下方）
      </text>

      {/* ================================================================
          LOWER STRIP: COMPLETE SINGLE PRE-LN TRANSFORMER BLOCK
         ================================================================ */}
      <rect x="8" y="266" width="904" height="104" rx="14" fill="var(--color-bg-nested)" />
      <text x="24" y="286" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        ④ 完整单层 Transformer Block（现代 Pre-LN 结构，堆叠 N 层，张量形状始终保持 T × d）
      </text>

      {/* Residual Skip Arc 1: Input x -> First Add */}
      <path
        d="M 79 322 L 79 306 L 376 306 L 376 322"
        fill="none"
        stroke="var(--color-signal)"
        strokeWidth="1.4"
        strokeDasharray="3.5 2.5"
        markerEnd="url(#l01-res-arr)"
      />
      <rect x="180" y="297" width="96" height="17" rx="6" fill="var(--color-bg-nested)" />
      <text x="228" y="309" textAnchor="middle" fill="var(--color-signal)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        残差连接 (+ x)
      </text>

      {/* Residual Skip Arc 2: First Add -> Second Add */}
      <path
        d="M 412 322 L 412 306 L 732 306 L 732 322"
        fill="none"
        stroke="var(--color-signal)"
        strokeWidth="1.4"
        strokeDasharray="3.5 2.5"
        markerEnd="url(#l01-res-arr)"
      />
      <rect x="522" y="297" width="100" height="17" rx="6" fill="var(--color-bg-nested)" />
      <text x="572" y="309" textAnchor="middle" fill="var(--color-signal)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
        残差连接 (+ h′)
      </text>

      {/* Block 1: Input x */}
      <rect x="24" y="324" width="110" height="34" rx="9" fill="var(--color-bg-surface)" />
      <text x="79" y="345" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        输入 x (T×d)
      </text>
      <line x1="136" y1="341" x2="152" y2="341" stroke="var(--color-accent)" strokeWidth="1.5" markerEnd="url(#l01-blk-arr)" />

      {/* Block 2: RMSNorm + Multi-Head Causal Attention + Wo */}
      <rect x="156" y="324" width="174" height="34" rx="9" fill="var(--color-accent-soft)" />
      <text x="243" y="345" textAnchor="middle" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        RMSNorm → 多头注意力 + W_O
      </text>
      <line x1="332" y1="341" x2="348" y2="341" stroke="var(--color-accent)" strokeWidth="1.5" markerEnd="url(#l01-blk-arr)" />

      {/* Block 3: Residual Add 1 */}
      <rect x="352" y="324" width="84" height="34" rx="9" fill="var(--color-signal-soft)" />
      <text x="394" y="345" textAnchor="middle" fill="var(--color-signal)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        + 残差 h′
      </text>
      <line x1="438" y1="341" x2="454" y2="341" stroke="var(--color-accent)" strokeWidth="1.5" markerEnd="url(#l01-blk-arr)" />

      {/* Block 4: RMSNorm + FFN (SwiGLU) */}
      <rect x="458" y="324" width="224" height="34" rx="9" fill="var(--color-accent-soft)" />
      <text x="570" y="345" textAnchor="middle" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        RMSNorm → 前馈网络 FFN (如 SwiGLU)
      </text>
      <line x1="684" y1="341" x2="700" y2="341" stroke="var(--color-accent)" strokeWidth="1.5" markerEnd="url(#l01-blk-arr)" />

      {/* Block 5: Residual Add 2 -> Next Layer */}
      <rect x="704" y="324" width="192" height="34" rx="9" fill="var(--color-success-soft)" />
      <text x="800" y="345" textAnchor="middle" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        + 残差 → 输出 (T×d) 进下层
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
      <text x="296" y="34" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        {isGreedy
          ? '② 温度 T = 0.0（贪心解码 argmax）：直接选择 Logit 最高的 Token'
          : `② Logits ÷ 温度 T (${temperature.toFixed(1)}) → ③ 全词表 Softmax（含 49,996 项长尾）`}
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

      {/* Right Readout 1: Semantic Angle + Position Rotation */}
      <rect x="642" y="72" width="258" height="104" rx="12" fill="var(--color-bg-nested)" />
      <text x="656" y="93" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        旋转后角度 = 原语义角 + pos × 30°
      </text>
      <circle cx="658" cy="116" r="3.8" fill="var(--color-signal)" />
      <text x="668" y="120" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="600" fontFamily={MONO}>
        K(猫) @{offset}
      </text>
      <text x="890" y="120" textAnchor="end" fill="var(--color-signal)" fontSize="9.6" fontWeight="700" fontFamily={MONO}>
        20°+{rotK}°={totalDegK}°
      </text>

      <circle cx="658" cy="146" r="3.8" fill="var(--color-accent)" />
      <text x="668" y="150" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="600" fontFamily={MONO}>
        Q(追) @{offset + 1}
      </text>
      <text x="890" y="150" textAnchor="end" fill="var(--color-accent)" fontSize="9.6" fontWeight="700" fontFamily={MONO}>
        55°+{rotQ}°={totalDegQ}°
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
            {arch === 'encoder' ? '4 个位置全部可见' : '仅可见 The 与 cat'}
          </text>
          <text x="294" y="218" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {arch === 'encoder' ? '左右上下文同时编码' : '右侧未来位置置为 -∞'}
          </text>
          <text x="294" y="238" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={MONO}>
            {arch === 'encoder' ? '适合表示与分类任务' : 'Softmax(-∞) = 0'}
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
                双向注意力（↔）：每个 Token 同时结合左右上下文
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
                因果注意力（→）：仅依赖左侧历史，逐 Token 自回归生成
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
