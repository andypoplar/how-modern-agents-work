const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L03AspectId = 'rlhf-pipeline' | 'ppo-dpo-grpo' | 'flash-attention' | 'open-multimodal';
export type ContextLenId = 4 | 32 | 128;

/* ==========================================================================
   01. RLHF 3-Step Panorama (All 4 Stages Visible Side-by-Side, 920×278)
   Zero Hidden Tabs — Watch The Exact Same Question Evolve Across All 4 Stages
   ========================================================================== */
export function RlhfPipelineSvg() {
  return (
    <svg
      viewBox="0 0 920 278"
      className="h-full w-full"
      role="img"
      aria-label="RLHF 三步对齐全景图：同一问题从预训练基座，经 SFT 监督微调、奖励模型打分到 PPO 强化学习的完整演进"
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
        起点 · 预训练基座
      </text>
      <text x="34" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        只会接着续写网页
      </text>
      <rect x="34" y="76" width="180" height="32" rx="8" fill="var(--color-bg-nested)" />
      <text x="44" y="96" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        问：怎么学好英语？
      </text>
      <rect x="34" y="116" width="180" height="92" rx="9" fill="var(--color-bg-surface)" />
      <text x="44" y="135" fill="var(--color-danger)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        基座续写结果：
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
        不知道自己在扮演助手
      </text>

      <line x1="228" y1="138" x2="242" y2="138" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l03-arr)" />

      {/* Stage 01: SFT */}
      <rect x="246" y="22" width="204" height="234" rx="13" fill="var(--color-bg-surface)" />
      <text x="258" y="43" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        STEP 01 · SFT 监督微调
      </text>
      <text x="258" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        人工示范教对话格式
      </text>
      <rect x="258" y="76" width="180" height="32" rx="8" fill="var(--color-signal-soft)" />
      <text x="268" y="96" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        人工写几万条标准问答
      </text>
      <rect x="258" y="116" width="180" height="92" rx="9" fill="var(--color-bg-nested)" />
      <text x="268" y="135" fill="var(--color-signal)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        微调后回答：
      </text>
      <text x="268" y="155" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        “可以多背单词、听英
      </text>
      <text x="268" y="172" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        文播客并练习口语。”
      </text>
      <text x="268" y="196" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        会回答了，但好坏不够细
      </text>
      <text x="258" y="236" fill="var(--color-signal)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        学会「一问一答」助手角色
      </text>

      <line x1="452" y1="138" x2="466" y2="138" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l03-arr)" />

      {/* Stage 02: Reward Model */}
      <rect x="470" y="22" width="204" height="234" rx="13" fill="var(--color-bg-surface)" />
      <text x="482" y="43" fill="var(--color-warning)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        STEP 02 · 奖励模型
      </text>
      <text x="482" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        人类排序训出打分裁判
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
        排序比手写快 10 倍，自动打分
      </text>

      <line x1="676" y1="138" x2="690" y2="138" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l03-arr)" />

      {/* Stage 03: PPO */}
      <rect x="694" y="22" width="204" height="234" rx="13" fill="var(--color-success-soft)" />
      <text x="706" y="43" fill="var(--color-success)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        STEP 03 · PPO 强化学习
      </text>
      <text x="706" y="63" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        高分强化 + 安全绳约束
      </text>

      <rect x="706" y="78" width="180" height="62" rx="9" fill="var(--color-bg-nested)" />
      <text x="716" y="98" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        反复试错调权重：
      </text>
      <text x="716" y="116" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        生成回答 → 裁判打分 →
      </text>
      <text x="716" y="131" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        高分加大概率，低分压低
      </text>

      <rect x="706" y="148" width="180" height="60" rx="9" fill="var(--color-bg-surface)" />
      <text x="716" y="167" fill="var(--color-accent)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        KL 散度安全绳（防作弊）
      </text>
      <text x="716" y="185" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        对照锁死的 SFT 原模型，
      </text>
      <text x="716" y="200" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        不许为刷高分胡说套话
      </text>

      <text x="706" y="236" fill="var(--color-success)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        成为有用、诚实、无害的助手
      </text>
    </svg>
  );
}

/* ==========================================================================
   02. PPO vs DPO vs GRPO GPU Memory Slot Matrix (All 3 Stacked, 920×296)
   Zero Hidden Tabs — Compare All 3 Algorithms Across The Same 4 GPU Slots
   ========================================================================== */
export function AlignAlgoAblationSvg() {
  const rows = [
    {
      y: 52,
      name: 'PPO-RLHF（2022 普及）',
      meta: '4 模型驻留 · 在线探索',
      tone: 'var(--color-warning)',
      slots: [
        { state: 'active' as const, badge: '占显存 · 更新', title: '主模型 Actor', sub: '现场生成回答' },
        { state: 'active' as const, badge: '占显存 · 锁死', title: '参考模型 Ref', sub: 'KL 约束防跑偏' },
        { state: 'active' as const, badge: '占显存 · 锁死', title: '奖励模型 RM', sub: '给回答打主观分' },
        { state: 'active' as const, badge: '占显存 · 更新', title: '估分模型 Critic', sub: '估计每步基准分' },
      ],
    },
    {
      y: 134,
      name: 'DPO（2023）',
      meta: '2 模型驻留 · 离线题库',
      tone: 'var(--color-accent)',
      slots: [
        { state: 'active' as const, badge: '占显存 · 更新', title: '主模型 Actor', sub: '拉高好回答概率' },
        { state: 'active' as const, badge: '占显存 · 锁死', title: '参考模型 Ref', sub: '对比基准防跑偏' },
        { state: 'removed' as const, badge: '已省去', title: '无需奖励模型', sub: '数学公式直接消掉' },
        { state: 'removed' as const, badge: '已省去', title: '无需 Critic', sub: '不用在线试错估分' },
      ],
    },
    {
      y: 216,
      name: 'GRPO（2024–2025）',
      meta: '2 模型驻留 · 在线探索',
      tone: 'var(--color-success)',
      slots: [
        { state: 'active' as const, badge: '占显存 · 更新', title: '主模型 Actor', sub: '每题生成一组回答' },
        { state: 'active' as const, badge: '占显存 · 锁死', title: '参考模型 Ref', sub: 'KL 约束防跑偏' },
        { state: 'rule' as const, badge: '0 显存 · 规则', title: '程序裁判', sub: '代码测试 / 数学验算' },
        { state: 'removed' as const, badge: '已省去', title: '无需 Critic', sub: '用组内平均分代替' },
      ],
    },
  ];

  const colXs = [226, 396, 566, 736];
  const colHeaders = ['槽位 1 · 正在训练的模型', '槽位 2 · 锁死的参考模型', '槽位 3 · 回答打分裁判', '槽位 4 · 估分模型 Critic'];

  return (
    <svg
      viewBox="0 0 920 296"
      className="h-full w-full"
      role="img"
      aria-label="PPO、DPO 与 GRPO 三代后训练算法的 GPU 显存驻留模型数量同屏对照表"
    >
      <rect x="8" y="8" width="904" height="280" rx="16" fill="var(--color-bg-nested)" />

      {/* Column Headers */}
      <text x="24" y="34" fill="var(--color-text-muted)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        算法与演进阶段
      </text>
      {colHeaders.map((h, i) => (
        <text key={h} x={colXs[i] + 6} y="34" fill="var(--color-text-muted)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
          {h}
        </text>
      ))}

      {rows.map((row) => (
        <g key={row.name}>
          {/* Left Label Card */}
          <rect x="22" y={row.y} width="192" height="68" rx="12" fill="var(--color-bg-surface)" />
          <text x="36" y={row.y + 28} fill={row.tone} fontSize="13" fontWeight="800" fontFamily={MONO}>
            {row.name}
          </text>
          <text x="36" y={row.y + 50} fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
            {row.meta}
          </text>

          {/* 4 GPU Slot Cells */}
          {row.slots.map((slot, si) => {
            const x = colXs[si];
            const fill =
              slot.state === 'removed'
                ? 'var(--color-bg-surface)'
                : slot.state === 'rule'
                  ? 'var(--color-success-soft)'
                  : row.name.startsWith('PPO')
                    ? 'var(--color-warning-soft)'
                    : row.name.startsWith('DPO')
                      ? 'var(--color-accent-soft)'
                      : 'var(--color-success-soft)';
            const badgeColor =
              slot.state === 'removed'
                ? 'var(--color-text-muted)'
                : slot.state === 'rule'
                  ? 'var(--color-success)'
                  : row.tone;

            return (
              <g key={slot.title} opacity={slot.state === 'removed' ? 0.62 : 1}>
                <rect x={x} y={row.y} width="160" height="68" rx="11" fill={fill} />
                <text x={x + 12} y={row.y + 19} fill={badgeColor} fontSize="9.4" fontWeight="700" fontFamily={MONO}>
                  {slot.badge}
                </text>
                <text
                  x={x + 12}
                  y={row.y + 39}
                  fill={slot.state === 'removed' ? 'var(--color-text-muted)' : 'var(--color-text-primary)'}
                  fontSize="11.2"
                  fontWeight="700"
                  fontFamily={FONT}
                >
                  {slot.title}
                </text>
                <text x={x + 12} y={row.y + 56} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
                  {slot.sub}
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
   03. FlashAttention: GPU SRAM vs HBM Interactive Experiment (920×276)
   Genuine Causal Controls: FlashAttention Toggle + Context Length (4K/32K/128K)
   ========================================================================== */
export function FlashAttentionSvg({
  flashOn,
  ctxLen,
}: {
  flashOn: boolean;
  ctxLen: ContextLenId;
}) {
  // Single-head FP16 N×N intermediate score matrix size for intuitive order-of-magnitude comparison
  const stdMemMb = ctxLen === 4 ? 32 : ctxLen === 32 ? 2048 : 32768;
  const flashMemMb = ctxLen === 4 ? 1 : ctxLen === 32 ? 8 : 32;
  const displayStd = stdMemMb >= 1024 ? `${(stdMemMb / 1024).toFixed(0)} GB` : `${stdMemMb} MB`;
  const displayFlash = `${flashMemMb} MB`;

  const stdBarW = ctxLen === 4 ? 46 : ctxLen === 32 ? 210 : 376;
  const flashBarW = ctxLen === 4 ? 12 : ctxLen === 32 ? 24 : 44;

  return (
    <svg
      viewBox="0 0 920 276"
      className="h-full w-full"
      role="img"
      aria-label={`FlashAttention 与标准注意力在 ${ctxLen}K 窗口下的 GPU 显存与搬运对比`}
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
      <rect x="8" y="8" width="464" height="260" rx="16" fill="var(--color-bg-nested)" />

      {/* Top: Fast On-Chip SRAM */}
      <rect x="24" y="22" width="432" height="86" rx="12" fill="var(--color-signal-soft)" />
      <text x="38" y="43" fill="var(--color-signal)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        GPU 片上高速缓存 SRAM（容量极小 ~20 MB · 速度极快 ~19 TB/s）
      </text>
      {flashOn ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={38 + i * 103} y="54" width="95" height="42" rx="8" fill="var(--color-bg-nested)" />
              <text x={85 + i * 103} y="72" textAnchor="middle" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
                小块 #{i + 1}
              </text>
              <text x={85 + i * 103} y="88" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
                片内增量算完
              </text>
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect x="38" y="54" width="404" height="42" rx="8" fill="var(--color-danger-soft)" />
          <text x="240" y="79" textAnchor="middle" fill="var(--color-danger)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            20 MB 装不下完整 {ctxLen}K × {ctxLen}K 矩阵 → 每算一步都得写回慢显存
          </text>
        </g>
      )}

      {/* Middle: Transfer Arrows */}
      {flashOn ? (
        <g>
          <line x1="60" y1="112" x2="60" y2="160" stroke="var(--color-success)" strokeWidth="2.2" markerEnd="url(#l03-io-green)" />
          <line x1="420" y1="162" x2="420" y2="114" stroke="var(--color-success)" strokeWidth="2.2" markerEnd="url(#l03-io-green)" />
          <rect x="92" y="124" width="296" height="26" rx="13" fill="var(--color-success-soft)" />
          <text x="240" y="141" textAnchor="middle" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            只读 Q/K/V、只写最终输出（极少来回搬运）
          </text>
        </g>
      ) : (
        <g>
          {[48, 72, 408, 432].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={idx % 2 === 0 ? 112 : 160}
              x2={x}
              y2={idx % 2 === 0 ? 158 : 114}
              stroke="var(--color-danger)"
              strokeWidth="2.2"
              strokeDasharray="4 3"
              markerEnd="url(#l03-io-red)"
            />
          ))}
          <rect x="92" y="124" width="296" height="26" rx="13" fill="var(--color-danger-soft)" />
          <text x="240" y="141" textAnchor="middle" fill="var(--color-danger)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            反复往返：写分数矩阵 → 读出算 Softmax → 写回再乘 V
          </text>
        </g>
      )}

      {/* Bottom: Large Slow HBM */}
      <rect x="24" y="168" width="432" height="86" rx="12" fill="var(--color-bg-surface)" />
      <text x="38" y="191" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        GPU 主显存 HBM（容量大 ~80 GB · 速度慢 ~2 TB/s，慢近 10 倍）
      </text>
      <rect x="38" y="204" width="404" height="36" rx="8" fill={flashOn ? 'var(--color-success-soft)' : 'var(--color-danger-soft)'} />
      <text
        x="240"
        y="226"
        textAnchor="middle"
        fill={flashOn ? 'var(--color-success)' : 'var(--color-danger)'}
        fontSize="10.8"
        fontWeight="700"
        fontFamily={FONT}
      >
        {flashOn
          ? '不存放 N×N 中间矩阵，主显存只存输入 Q/K/V 与最终结果'
          : `被迫把完整的 ${ctxLen}K × ${ctxLen}K 中间得分矩阵全部写入主显存`}
      </text>

      {/* Right Panel: Live Side-by-Side Memory Comparison */}
      <rect x="484" y="8" width="428" height="260" rx="16" fill="var(--color-bg-nested)" />
      <text x="502" y="34" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        当前窗口 {ctxLen}K Tokens：单头 FP16 理论显存估算
      </text>
      <text x="502" y="53" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        窗口每拉长 8 倍，标准算法显存暴涨 64 倍；FlashAttention 只涨 8 倍
      </text>

      {/* Standard Attention Row */}
      <rect
        x="500"
        y="68"
        width="396"
        height="64"
        rx="12"
        fill={!flashOn ? 'var(--color-danger-soft)' : 'var(--color-bg-surface)'}
      />
      <text x="514" y="89" fill={!flashOn ? 'var(--color-danger)' : 'var(--color-text-secondary)'} fontSize="11" fontWeight="700" fontFamily={FONT}>
        标准注意力 · 显存 O(N²) {!flashOn ? '（当前模式）' : ''}
      </text>
      <text x="882" y="89" textAnchor="end" fill="var(--color-danger)" fontSize="10.6" fontWeight="800" fontFamily={MONO}>
        {displayStd}
        {ctxLen === 128 ? ' · 单头即爆多头更惨' : ''}
      </text>
      <rect x="514" y="102" width="376" height="16" rx="8" fill="var(--color-bg-nested)" />
      <rect x="514" y="102" width={stdBarW} height="16" rx="8" fill="var(--color-danger)" opacity={!flashOn ? 1 : 0.45} />

      {/* FlashAttention Row */}
      <rect
        x="500"
        y="142"
        width="396"
        height="64"
        rx="12"
        fill={flashOn ? 'var(--color-success-soft)' : 'var(--color-bg-surface)'}
      />
      <text x="514" y="163" fill={flashOn ? 'var(--color-success)' : 'var(--color-text-secondary)'} fontSize="11" fontWeight="700" fontFamily={FONT}>
        FlashAttention · 显存 O(N) {flashOn ? '（当前模式）' : ''}
      </text>
      <text x="882" y="163" textAnchor="end" fill="var(--color-success)" fontSize="11.2" fontWeight="800" fontFamily={MONO}>
        {displayFlash} · 稳跑长文
      </text>
      <rect x="514" y="176" width="376" height="16" rx="8" fill="var(--color-bg-nested)" />
      <rect x="514" y="176" width={flashBarW} height="16" rx="8" fill="var(--color-success)" opacity={flashOn ? 1 : 0.45} />

      {/* Zero Approximation Callout */}
      <rect x="500" y="216" width="396" height="38" rx="10" fill="var(--color-bg-surface)" />
      <text x="514" y="239" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="600" fontFamily={FONT}>
        数学公式严格等价（非近似），训练与推理提速 2～4 倍
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. Native Multimodal Architecture + 2022–2024 Ecosystem Milestones (920×286)
   Zero Hidden Tabs — Read Architecture & All 4 Milestones In One Glance
   ========================================================================== */
export function OpenMultimodalSvg() {
  const milestones = [
    { y: 46, date: '2022.11', name: 'ChatGPT', desc: 'RLHF 让大模型首次走进大众日常对话' },
    { y: 102, date: '2023.03–06', name: 'GPT-4 & Function Calling', desc: '首次支持稳定输出 JSON 调用外部函数' },
    { y: 158, date: '2023.07–24.07', name: 'LLaMA 2/3 · Qwen · Mistral', desc: '开源权重可商用，能力追平闭源旗舰' },
    { y: 214, date: '2024.05–06', name: 'GPT-4o & Claude 3.5', desc: '原生多模态统一 + 工程编码跨过实用门槛' },
  ];

  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label="原生多模态统一 Token 流架构与 2022 至 2024 年大模型生态四大里程碑全景"
    >
      <defs>
        <marker id="l03-mm-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Left Panel: Pipeline Comparison (Cascaded vs Native Multimodal) */}
      <rect x="8" y="8" width="470" height="270" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="33" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ① 从多模型拼接 → 原生多模态统一 Token 流
      </text>

      {/* Old Cascaded Pipeline */}
      <rect x="24" y="46" width="438" height="58" rx="11" fill="var(--color-bg-surface)" />
      <text x="36" y="65" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        旧方案 · 三个独立模型接力拼接（延迟高，丢失语气与视觉细节）
      </text>
      <text x="36" y="88" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        语音 → [语音转文字模型] → [文本大模型] → [文字转语音模型]
      </text>

      {/* New Native Multimodal */}
      <rect x="24" y="116" width="438" height="148" rx="12" fill="var(--color-bg-surface)" />
      <text x="36" y="137" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        新方案 · 原生多模态（文字、图片、声音统一编码为同维度向量）
      </text>

      {[
        { y: 150, label: '文字', enc: 'BPE 分词转向量', color: 'var(--color-accent)', soft: 'var(--color-accent-soft)' },
        { y: 186, label: '图片', enc: '切小块转向量', color: 'var(--color-signal)', soft: 'var(--color-signal-soft)' },
        { y: 222, label: '声音', enc: '切帧转向量', color: 'var(--color-success)', soft: 'var(--color-success-soft)' },
      ].map((m) => (
        <g key={m.label}>
          <rect x="36" y={m.y} width="58" height="28" rx="8" fill={m.soft} />
          <text x="65" y={m.y + 18} textAnchor="middle" fill={m.color} fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            {m.label}
          </text>
          <line x1="96" y1={m.y + 14} x2="114" y2={m.y + 14} stroke={m.color} strokeWidth="1.6" markerEnd="url(#l03-mm-arr)" />
          <rect x="118" y={m.y} width="96" height="28" rx="8" fill="var(--color-bg-nested)" />
          <text x="166" y={m.y + 18} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
            {m.enc}
          </text>
          <line x1="216" y1={m.y + 14} x2="254" y2="200" stroke="var(--color-accent)" strokeWidth="1.6" markerEnd="url(#l03-mm-arr)" />
        </g>
      ))}

      <rect x="260" y="150" width="188" height="100" rx="12" fill="var(--color-accent-soft)" />
      <text x="354" y="177" textAnchor="middle" fill="var(--color-accent)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        同一个 Transformer 主干
      </text>
      <text x="354" y="199" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        跨模态共享注意力计算
      </text>
      <rect x="274" y="214" width="160" height="24" rx="12" fill="var(--color-bg-nested)" />
      <text x="354" y="230" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        输出：文字 / 语音 / 函数调用
      </text>

      {/* Right Panel: 2022–2024 Four Key Milestones */}
      <rect x="490" y="8" width="422" height="270" rx="16" fill="var(--color-bg-nested)" />
      <text x="506" y="33" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ② 2022–2024 生态跃迁四大节点
      </text>

      {milestones.map((m, idx) => (
        <g key={m.name}>
          <rect
            x="506"
            y={m.y}
            width="390"
            height="46"
            rx="11"
            fill={idx === 3 ? 'var(--color-accent-soft)' : 'var(--color-bg-surface)'}
          />
          <text
            x="518"
            y={m.y + 19}
            fill={idx === 3 ? 'var(--color-accent)' : 'var(--color-signal)'}
            fontSize="9.8"
            fontWeight="700"
            fontFamily={MONO}
          >
            {m.date}
          </text>
          <text
            x="612"
            y={m.y + 19}
            fill="var(--color-text-primary)"
            fontSize="11.2"
            fontWeight="700"
            fontFamily={FONT}
          >
            {m.name}
          </text>
          <text x="518" y={m.y + 37} fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
            {m.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}
