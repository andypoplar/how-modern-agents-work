const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L03AspectId = 'rlhf-pipeline' | 'ppo-dpo-grpo' | 'flash-attention' | 'open-multimodal';
export type ContextLenId = 4 | 32 | 128;

/* ==========================================================================
   01. RLHF 3-Step Panorama (All 4 Stages Visible Side-by-Side, 920×278)
   ========================================================================== */
export function RlhfPipelineSvg() {
  return (
    <svg
      viewBox="0 0 920 278"
      className="h-full w-full"
      role="img"
      aria-label="RLHF 三步对齐全景图：同一提问从预训练基座模型，经 SFT 监督微调、奖励模型打分到 PPO 强化学习与 KL 散度惩罚的演进"
    >
      <defs>
        <marker
          id="l03-arr"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="8" y="8" width="904" height="262" rx="16" fill="var(--color-bg-nested)" />

      {/* Stage 00: Base Model */}
      <rect x="22" y="22" width="204" height="234" rx="13" fill="var(--color-danger-soft)" />
      <text x="34" y="43" fill="var(--color-danger)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        起点 · 预训练基座模型
      </text>
      <text x="34" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        只会顺着网页续写
      </text>
      <rect x="34" y="76" width="180" height="32" rx="8" fill="var(--color-bg-nested)" />
      <text x="44" y="96" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        问：怎么学好英语？
      </text>
      <rect x="34" y="116" width="180" height="92" rx="9" fill="var(--color-bg-surface)" />
      <text x="44" y="135" fill="var(--color-danger)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        基座续写输出：
      </text>
      <text x="44" y="155" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        “怎么学好日语？点击
      </text>
      <text x="44" y="172" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        下方领取 99 节免费外
      </text>
      <text x="44" y="189" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        语公开课广告……”
      </text>
      <text x="34" y="236" fill="var(--color-danger)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        不知道自己该扮演对话助手
      </text>

      <line x1="228" y1="138" x2="242" y2="138" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l03-arr)" />

      {/* Stage 01: SFT */}
      <rect x="246" y="22" width="204" height="234" rx="13" fill="var(--color-bg-surface)" />
      <text x="258" y="43" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        STEP 01 · SFT 监督微调
      </text>
      <text x="258" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        用示范问答教对话格式
      </text>
      <rect x="258" y="76" width="180" height="32" rx="8" fill="var(--color-signal-soft)" />
      <text x="268" y="96" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        数万条精选“问 → 答”示范
      </text>
      <rect x="258" y="116" width="180" height="92" rx="9" fill="var(--color-bg-nested)" />
      <text x="268" y="135" fill="var(--color-signal)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        SFT 微调后回答：
      </text>
      <text x="268" y="155" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        “可以系统背单词、听
      </text>
      <text x="268" y="172" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        英文播客并练习口语。”
      </text>
      <text x="268" y="196" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
        会回答了，但难分清细微优劣
      </text>
      <text x="258" y="236" fill="var(--color-signal)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        学会指令遵循与一问一答
      </text>

      <line x1="452" y1="138" x2="466" y2="138" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l03-arr)" />

      {/* Stage 02: Reward Model */}
      <rect x="470" y="22" width="204" height="234" rx="13" fill="var(--color-bg-surface)" />
      <text x="482" y="43" fill="var(--color-warning)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        STEP 02 · 奖励模型 (RM)
      </text>
      <text x="482" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        按人类排序学会自动打分
      </text>
      <text x="482" y="84" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        同一问题排优劣（A &gt; B &gt; C）
      </text>

      {[
        { y: 96, name: 'A · 精听+跟读计划', score: '+2.4', tone: 'var(--color-success)', soft: 'var(--color-success-soft)' },
        { y: 136, name: 'B · 先背完词典', score: '+0.6', tone: 'var(--color-signal)', soft: 'var(--color-signal-soft)' },
        { y: 176, name: 'C · 太难不如放弃', score: '−2.1', tone: 'var(--color-danger)', soft: 'var(--color-danger-soft)' },
      ].map((r) => (
        <g key={r.name}>
          <rect x="482" y={r.y} width="180" height="30" rx="8" fill={r.soft} />
          <text x="492" y={r.y + 19} fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
            {r.name}
          </text>
          <text x="652" y={r.y + 19} textAnchor="end" fill={r.tone} fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            {r.score}
          </text>
        </g>
      ))}
      <text x="482" y="236" fill="var(--color-warning)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        排序比手写轻松，自动输出分数
      </text>

      <line x1="676" y1="138" x2="690" y2="138" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l03-arr)" />

      {/* Stage 03: PPO */}
      <rect x="694" y="22" width="204" height="234" rx="13" fill="var(--color-success-soft)" />
      <text x="706" y="43" fill="var(--color-success)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        STEP 03 · PPO 强化学习
      </text>
      <text x="706" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        高分强化 + KL 散度惩罚
      </text>

      <rect x="706" y="78" width="180" height="62" rx="9" fill="var(--color-bg-nested)" />
      <text x="716" y="98" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        反复试错调权重：
      </text>
      <text x="716" y="116" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        生成回答 → 奖励模型打分 →
      </text>
      <text x="716" y="131" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        高分调高概率，低分压低概率
      </text>

      <rect x="706" y="148" width="180" height="60" rx="9" fill="var(--color-bg-surface)" />
      <text x="716" y="167" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        KL 散度惩罚（防奖励劫持）
      </text>
      <text x="716" y="185" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        对照冻结的 SFT 参考模型，
      </text>
      <text x="716" y="200" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        防止钻打分空子说空洞套话
      </text>

      <text x="706" y="236" fill="var(--color-success)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        成为有用、诚实、安全的助手
      </text>
    </svg>
  );
}

/* ==========================================================================
   02. PPO vs DPO vs GRPO Training Components & Resource Matrix (920×310)
   ========================================================================== */
export function AlignAlgoAblationSvg() {
  const rows = [
    {
      y: 54,
      name: 'PPO-RLHF（2022）',
      meta: '2 可训练 + 2 冻结 · 在线 RL',
      tone: 'var(--color-warning)',
      cells: [
        { state: 'train' as const, badge: '可训练 · 显存大头', title: '策略模型 Actor', sub: '现场答题并更新权重' },
        { state: 'frozen' as const, badge: '冻结 · 仅推理', title: '参考模型 Ref', sub: '算 KL 惩罚防跑偏' },
        { state: 'train' as const, badge: '可训练 · 显存大头', title: '价值模型 Critic', sub: '预判每题平均基准分' },
        { state: 'frozen' as const, badge: '冻结 · 仅推理', title: '奖励模型 RM', sub: '给回答打人类偏好分' },
      ],
    },
    {
      y: 138,
      name: 'DPO（2023）',
      meta: '1 可训练 + 1 冻结 · 离线偏好',
      tone: 'var(--color-accent)',
      cells: [
        { state: 'train' as const, badge: '可训练 · 显存大头', title: '策略模型 Actor', sub: '拉高好回答压低差回答' },
        { state: 'frozen' as const, badge: '冻结 · 仅推理', title: '参考模型 Ref', sub: '作为对照基准防偏离' },
        { state: 'removed' as const, badge: '已省去', title: '无需 Critic', sub: '不在线试错，无需估分' },
        { state: 'removed' as const, badge: '数学化简省去', title: '无需独立 RM', sub: '直接学静态好/差样本' },
      ],
    },
    {
      y: 222,
      name: 'GRPO（2024–2025）',
      meta: '1 可训练 + 1 冻结 · 在线 RL',
      tone: 'var(--color-success)',
      cells: [
        { state: 'train' as const, badge: '可训练 · 显存大头', title: '策略模型 Actor', sub: '同题生成一组 G 条回答' },
        { state: 'frozen' as const, badge: '冻结 · 仅推理', title: '参考模型 Ref', sub: '算 KL 惩罚防跑偏' },
        { state: 'removed' as const, badge: '核心减法', title: '省去 Critic', sub: '直接用组内平均当基准' },
        { state: 'flex' as const, badge: '打分方式解耦', title: 'RM 或规则验证器', sub: '数学/代码可零显存验算' },
      ],
    },
  ];

  const colXs = [226, 396, 566, 736];
  const colHeaders = [
    '策略模型（Actor）',
    '参考模型（Reference）',
    '价值模型（Critic）',
    '奖励来源（Reward）',
  ];

  return (
    <svg
      viewBox="0 0 920 310"
      className="h-full w-full"
      role="img"
      aria-label="PPO、DPO 与 GRPO 训练期模型组件与显存结构对比：区分可训练模型与冻结模型，并说明 GRPO 省去价值模型且与奖励来源解耦"
    >
      <rect x="8" y="8" width="904" height="294" rx="16" fill="var(--color-bg-nested)" />

      {/* Column Headers */}
      <text x="24" y="36" fill="var(--color-text-muted)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        算法与演进阶段
      </text>
      {colHeaders.map((h, i) => (
        <text key={h} x={colXs[i] + 6} y="36" fill="var(--color-text-muted)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
          {h}
        </text>
      ))}

      {rows.map((row) => (
        <g key={row.name}>
          {/* Left Label Card */}
          <rect x="22" y={row.y} width="192" height="70" rx="12" fill="var(--color-bg-surface)" />
          <text x="34" y={row.y + 28} fill={row.tone} fontSize="12.5" fontWeight="800" fontFamily={MONO}>
            {row.name}
          </text>
          <text x="34" y={row.y + 50} fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
            {row.meta}
          </text>

          {/* 4 Component Cells */}
          {row.cells.map((cell, ci) => {
            const x = colXs[ci];
            const fill =
              cell.state === 'removed'
                ? 'var(--color-bg-surface)'
                : cell.state === 'flex'
                  ? 'var(--color-signal-soft)'
                  : cell.state === 'train'
                    ? row.name.startsWith('PPO')
                      ? 'var(--color-warning-soft)'
                      : row.name.startsWith('DPO')
                        ? 'var(--color-accent-soft)'
                        : 'var(--color-success-soft)'
                    : 'var(--color-bg-surface)';

            const badgeColor =
              cell.state === 'removed'
                ? 'var(--color-text-muted)'
                : cell.state === 'flex'
                  ? 'var(--color-signal)'
                  : cell.state === 'train'
                    ? row.tone
                    : 'var(--color-text-secondary)';

            return (
              <g key={cell.title} opacity={cell.state === 'removed' ? 0.62 : 1}>
                <rect x={x} y={row.y} width="160" height="70" rx="11" fill={fill} />
                <text x={x + 11} y={row.y + 20} fill={badgeColor} fontSize="9.2" fontWeight="700" fontFamily={MONO}>
                  {cell.badge}
                </text>
                <text
                  x={x + 11}
                  y={row.y + 40}
                  fill={cell.state === 'removed' ? 'var(--color-text-muted)' : 'var(--color-text-primary)'}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily={FONT}
                >
                  {cell.title}
                </text>
                <text x={x + 11} y={row.y + 58} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
                  {cell.sub}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   03. FlashAttention: GPU SRAM vs HBM Interactive Experiment (920×286)
   ========================================================================== */
export function FlashAttentionSvg({
  flashOn,
  ctxLen,
}: {
  flashOn: boolean;
  ctxLen: ContextLenId;
}) {
  // Apples-to-apples extra attention intermediate HBM per head (excluding Q, K, V, O):
  // Standard Attention: single FP16 N×N matrix -> 4K: 32 MB, 32K: 2 GB, 128K: 32 GB
  // FlashAttention-2: single FP32 logsumexp vector L of length N -> 4K: 16 KB, 32K: 128 KB, 128K: 512 KB
  const displayStd = ctxLen === 4 ? '32 MB' : ctxLen === 32 ? '2 GB' : '32 GB';
  const displayFlash = ctxLen === 4 ? '16 KB' : ctxLen === 32 ? '128 KB' : '512 KB';
  const ratioLabel = ctxLen === 4 ? '2,048 倍' : ctxLen === 32 ? '1.6 万倍' : '6.5 万倍';

  const stdBarW = ctxLen === 4 ? 48 : ctxLen === 32 ? 210 : 376;
  const flashBarW = ctxLen === 4 ? 8 : ctxLen === 32 ? 14 : 22;

  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label={`FlashAttention 与标准注意力在 ${ctxLen}K 序列长度下的 GPU 显存与 HBM 读写对比`}
    >
      <defs>
        <marker id="l03-io-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-danger)" />
        </marker>
        <marker id="l03-io-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      {/* Left Panel: GPU SRAM <-> HBM Data Movement */}
      <rect x="8" y="8" width="464" height="270" rx="16" fill="var(--color-bg-nested)" />

      {/* Top: Fast On-Chip SRAM */}
      <rect x="24" y="22" width="432" height="88" rx="12" fill="var(--color-signal-soft)" />
      <text x="38" y="43" fill="var(--color-signal)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        高速工作台 SRAM（A100 约 20 MB · 带宽 ~19 TB/s）
      </text>
      {flashOn ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={38 + i * 103} y="55" width="95" height="43" rx="8" fill="var(--color-bg-nested)" />
              <text x={85 + i * 103} y="73" textAnchor="middle" fill="var(--color-success)" fontSize="10" fontWeight="700" fontFamily={MONO}>
                分块 #{i + 1}
              </text>
              <text x={85 + i * 103} y="89" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
                片内一口气算完
              </text>
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect x="38" y="55" width="404" height="43" rx="8" fill="var(--color-danger-soft)" />
          <text x="240" y="80" textAnchor="middle" fill="var(--color-danger)" fontSize="10.6" fontWeight="700" fontFamily={FONT}>
            20 MB 装不下完整 {ctxLen}K × {ctxLen}K 大表 → 中间结果被迫写回 HBM
          </text>
        </g>
      )}

      {/* Middle: Transfer Arrows */}
      {flashOn ? (
        <g>
          <line x1="60" y1="114" x2="60" y2="164" stroke="var(--color-success)" strokeWidth="2.2" markerEnd="url(#l03-io-green)" />
          <line x1="420" y1="166" x2="420" y2="116" stroke="var(--color-success)" strokeWidth="2.2" markerEnd="url(#l03-io-green)" />
          <rect x="88" y="126" width="304" height="28" rx="14" fill="var(--color-success-soft)" />
          <text x="240" y="144" textAnchor="middle" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            按块读入 Q/K/V，仅写回最终输出与统计量 L
          </text>
        </g>
      ) : (
        <g>
          {[48, 72, 408, 432].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={idx % 2 === 0 ? 114 : 164}
              x2={x}
              y2={idx % 2 === 0 ? 162 : 116}
              stroke="var(--color-danger)"
              strokeWidth="2.2"
              strokeDasharray="4 3"
              markerEnd="url(#l03-io-red)"
            />
          ))}
          <rect x="88" y="126" width="304" height="28" rx="14" fill="var(--color-danger-soft)" />
          <text x="240" y="144" textAnchor="middle" fill="var(--color-danger)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            反复读写 HBM：写得分矩阵 S → 读出算 Softmax → 写回 P
          </text>
        </g>
      )}

      {/* Bottom: Large Slow HBM */}
      <rect x="24" y="172" width="432" height="90" rx="12" fill="var(--color-bg-surface)" />
      <text x="38" y="195" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        主显存大仓库 HBM（A100 80 GB · 带宽 ~2.0 TB/s，慢近 10 倍）
      </text>
      <rect x="38" y="208" width="404" height="38" rx="8" fill={flashOn ? 'var(--color-success-soft)' : 'var(--color-danger-soft)'} />
      <text
        x="240"
        y="231"
        textAnchor="middle"
        fill={flashOn ? 'var(--color-success)' : 'var(--color-danger)'}
        fontSize="10.4"
        fontWeight="700"
        fontFamily={FONT}
      >
        {flashOn
          ? '不把 N×N 中间矩阵写入主显存，只额外保存长度 N 的统计量 L'
          : `被迫把完整的 ${ctxLen}K × ${ctxLen}K 注意力矩阵全部写入主显存`}
      </text>

      {/* Right Panel: Live Side-by-Side Memory Comparison */}
      <rect x="484" y="8" width="428" height="270" rx="16" fill="var(--color-bg-nested)" />
      <text x="502" y="34" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        序列长度 {ctxLen}K：单头额外注意力中间显存（不含 Q/K/V/O）
      </text>
      <text x="502" y="53" fill="var(--color-text-muted)" fontSize="9.6" fontFamily={FONT}>
        当前相差约 {ratioLabel}（条形为非等比示意；长度 ×8 时，标准 ×64，Flash ×8）
      </text>

      {/* Standard Attention Row */}
      <rect
        x="500"
        y="68"
        width="396"
        height="66"
        rx="12"
        fill={!flashOn ? 'var(--color-danger-soft)' : 'var(--color-bg-surface)'}
      />
      <text x="514" y="89" fill={!flashOn ? 'var(--color-danger)' : 'var(--color-text-secondary)'} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        标准注意力 · FP16 N×N 矩阵 O(N²) {!flashOn ? '· 当前' : ''}
      </text>
      <text x="882" y="89" textAnchor="end" fill="var(--color-danger)" fontSize="10.8" fontWeight="800" fontFamily={MONO}>
        {displayStd} / 单头
      </text>
      <rect x="514" y="103" width="376" height="16" rx="8" fill="var(--color-bg-nested)" />
      <rect x="514" y="103" width={stdBarW} height="16" rx="8" fill="var(--color-danger)" opacity={!flashOn ? 1 : 0.45} />

      {/* FlashAttention Row */}
      <rect
        x="500"
        y="144"
        width="396"
        height="66"
        rx="12"
        fill={flashOn ? 'var(--color-success-soft)' : 'var(--color-bg-surface)'}
      />
      <text x="514" y="165" fill={flashOn ? 'var(--color-success)' : 'var(--color-text-secondary)'} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        FlashAttention-2 · FP32 统计量 L O(N) {flashOn ? '· 当前' : ''}
      </text>
      <text x="882" y="165" textAnchor="end" fill="var(--color-success)" fontSize="10.8" fontWeight="800" fontFamily={MONO}>
        {displayFlash} / 单头
      </text>
      <rect x="514" y="179" width="376" height="16" rx="8" fill="var(--color-bg-nested)" />
      <rect x="514" y="179" width={flashBarW} height="16" rx="8" fill="var(--color-success)" opacity={flashOn ? 1 : 0.45} />

      {/* Exact Equivalence & Caveat Callout */}
      <rect x="500" y="220" width="396" height="44" rx="10" fill="var(--color-bg-surface)" />
      <text x="514" y="238" fill="var(--color-text-primary)" fontSize="10.1" fontWeight="600" fontFamily={FONT}>
        数学上严格等价（非近似），训练与长文预填充提速 2～4 倍
      </text>
      <text x="514" y="255" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
        注：FlashAttention 省下显存与搬运开销，注意力计算量仍为 O(N²)
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. Native Multimodal Architecture + 2022–2024 Ecosystem Milestones (920×294)
   ========================================================================== */
export function OpenMultimodalSvg() {
  const milestones = [
    { y: 46, date: '2022.11', name: 'ChatGPT', desc: 'RLHF 让大模型第一次成为大众日常可用的对话助手' },
    { y: 104, date: '2023.03–06', name: 'GPT-4 & Function Calling', desc: '首次在 API 层微调支持输出规范 JSON 调用外部函数' },
    { y: 162, date: '2023.07–24.07', name: 'Llama 2/3.1 · Mistral · Qwen2', desc: '可商用开源权重成熟，大幅缩小与闭源旗舰的代差' },
    { y: 220, date: '2024.02–06', name: 'Gemini 1.5 · GPT-4o · Claude 3.5', desc: '百万多模态输入、端到端实时语音与工程编码突破' },
  ];

  return (
    <svg
      viewBox="0 0 920 294"
      className="h-full w-full"
      role="img"
      aria-label="原生多模态统一向量空间架构与 2022 至 2024 年大模型生态四个关键里程碑"
    >
      <defs>
        <marker id="l03-mm-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Left Panel: Pipeline Comparison (Cascaded vs Native Multimodal) */}
      <rect x="8" y="8" width="470" height="278" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="33" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ① 从多模型拼接 → 原生多模态统一理解
      </text>

      {/* Old Cascaded Pipeline */}
      <rect x="24" y="46" width="438" height="60" rx="11" fill="var(--color-bg-surface)" />
      <text x="36" y="65" fill="var(--color-text-muted)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        旧方案 · 三个模型接力拼接（延迟高，转文字后丢失语气与视觉细节）
      </text>
      <text x="36" y="90" fill="var(--color-text-secondary)" fontSize="10.6" fontWeight="600" fontFamily={FONT}>
        语音 → [ASR 语音识别] → [文本大模型] → [TTS 语音合成]
      </text>

      {/* New Native Multimodal */}
      <rect x="24" y="118" width="438" height="154" rx="12" fill="var(--color-bg-surface)" />
      <text x="36" y="139" fill="var(--color-accent)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        原生多模态 · 文本、图像块与音频帧统一编码为同维度向量
      </text>

      {[
        { y: 152, label: '文本', enc: 'BPE 分词嵌入', color: 'var(--color-accent)', soft: 'var(--color-accent-soft)' },
        { y: 190, label: '图像', enc: 'Patch 切片编码', color: 'var(--color-signal)', soft: 'var(--color-signal-soft)' },
        { y: 228, label: '音频', enc: '声学帧编码', color: 'var(--color-success)', soft: 'var(--color-success-soft)' },
      ].map((m) => (
        <g key={m.label}>
          <rect x="36" y={m.y} width="58" height="28" rx="8" fill={m.soft} />
          <text x="65" y={m.y + 18} textAnchor="middle" fill={m.color} fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            {m.label}
          </text>
          <line x1="96" y1={m.y + 14} x2="114" y2={m.y + 14} stroke={m.color} strokeWidth="1.6" markerEnd="url(#l03-mm-arr)" />
          <rect x="118" y={m.y} width="98" height="28" rx="8" fill="var(--color-bg-nested)" />
          <text x="167" y={m.y + 18} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
            {m.enc}
          </text>
          <line x1="218" y1={m.y + 14} x2="254" y2="204" stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l03-mm-arr)" />
        </g>
      ))}

      <rect x="260" y="152" width="188" height="104" rx="12" fill="var(--color-accent-soft)" />
      <text x="354" y="176" textAnchor="middle" fill="var(--color-accent)" fontSize="11.6" fontWeight="700" fontFamily={FONT}>
        统一 Transformer 主干
      </text>
      <text x="354" y="196" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        跨模态共享注意力计算
      </text>
      <rect x="272" y="208" width="164" height="23" rx="11.5" fill="var(--color-bg-nested)" />
      <text x="354" y="223" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        输出：文本 / 语音 / 函数调用
      </text>
      <text x="354" y="246" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        （端到端语音输出如 GPT-4o）
      </text>

      {/* Right Panel: 2022–2024 Four Key Milestones */}
      <rect x="490" y="8" width="422" height="278" rx="16" fill="var(--color-bg-nested)" />
      <text x="506" y="33" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ② 2022–2024 生态关键节点
      </text>

      {milestones.map((m, idx) => (
        <g key={m.name}>
          <rect
            x="506"
            y={m.y}
            width="390"
            height="48"
            rx="11"
            fill={idx === 3 ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'}
          />
          <text
            x="518"
            y={m.y + 19}
            fill={idx === 3 ? 'var(--color-accent)' : 'var(--color-signal)'}
            fontSize="9.6"
            fontWeight="700"
            fontFamily={MONO}
          >
            {m.date}
          </text>
          <text
            x="612"
            y={m.y + 19}
            fill="var(--color-text-primary)"
            fontSize="10.8"
            fontWeight="700"
            fontFamily={FONT}
          >
            {m.name}
          </text>
          <text x="518" y={m.y + 38} fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            {m.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}
