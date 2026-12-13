const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L03AspectId = 'rlhf-pipeline' | 'ppo-dpo-grpo' | 'flash-attention' | 'open-multimodal';
export type RlhfStageId = 'base' | 'sft' | 'rm' | 'ppo';
export type AlignAlgoId = 'ppo' | 'dpo' | 'grpo';
export type ContextLenId = 4 | 32 | 128;
export type Milestone2224Id = 'chatgpt' | 'gpt4' | 'llama2' | 'multimodal' | 'claude35';

/* ==========================================================================
   01. RLHF 3-Step Pipeline (Base -> SFT -> Reward Model -> PPO)
   ========================================================================== */
export function RlhfPipelineSvg({ stage }: { stage: RlhfStageId }) {
  const nodes: { id: RlhfStageId; step: string; title: string; sub: string; x: number }[] = [
    { id: 'base', step: '00', title: 'GPT-3 基座', sub: '只会续写文本', x: 24 },
    { id: 'sft', step: '01', title: 'SFT 监督微调', sub: '学会助手格式', x: 174 },
    { id: 'rm', step: '02', title: 'Reward Model', sub: '学会好坏打分', x: 324 },
    { id: 'ppo', step: '03', title: 'PPO 强化学习', sub: '对齐偏好输出', x: 474 },
  ];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="RLHF 三步对齐流水线：从 GPT-3 基座到 ChatGPT"
    >
      <defs>
        <marker id="l03-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Top 4-Stage Pipeline */}
      <rect x="16" y="14" width="608" height="106" rx="16" fill="var(--color-bg-nested)" />
      {nodes.map((n, idx) => {
        const active = n.id === stage;
        return (
          <g key={n.id}>
            <rect
              x={n.x}
              y="32"
              width="138"
              height="68"
              rx="12"
              fill={active ? 'var(--color-accent)' : 'var(--color-bg-surface)'}
            />
            <text
              x={n.x + 12}
              y="52"
              fill={active ? 'rgba(255,255,255,0.85)' : 'var(--color-accent)'}
              fontSize="10"
              fontWeight="700"
              fontFamily={MONO}
            >
              STAGE {n.step}
            </text>
            <text
              x={n.x + 12}
              y="72"
              fill={active ? '#ffffff' : 'var(--color-text-primary)'}
              fontSize="12.5"
              fontWeight="700"
              fontFamily={FONT}
            >
              {n.title}
            </text>
            <text
              x={n.x + 12}
              y="90"
              fill={active ? 'rgba(255,255,255,0.82)' : 'var(--color-text-muted)'}
              fontSize="10.5"
              fontFamily={FONT}
            >
              {n.sub}
            </text>
            {idx < 3 && (
              <line x1={n.x + 139} y1="66" x2={n.x + 148} y2="66" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l03-arr)" />
            )}
          </g>
        );
      })}

      {/* Stage Detail Canvas */}
      <rect x="16" y="134" width="608" height="222" rx="16" fill="var(--color-bg-nested)" />

      {stage === 'base' && (
        <g>
          <text x="36" y="164" fill="var(--color-danger)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            起点：未对齐的预训练基座（能力已强，但不听指令）
          </text>
          <rect x="36" y="182" width="568" height="44" rx="10" fill="var(--color-bg-surface)" />
          <text x="52" y="209" fill="var(--color-text-primary)" fontSize="12" fontWeight="600" fontFamily={FONT}>
            用户问："怎么学好英语？"
          </text>
          <rect x="36" y="238" width="568" height="96" rx="12" fill="var(--color-danger-soft)" />
          <text x="52" y="264" fill="var(--color-danger)" fontSize="11" fontWeight="700" fontFamily={MONO}>
            BASE MODEL 续写输出（把提问当成了文章开头）
          </text>
          <text x="52" y="290" fill="var(--color-text-secondary)" fontSize="12" fontFamily={FONT}>
            "怎么学好英语？怎么学好日语？点击下方领取 99 节免费外语公开课……"
          </text>
          <text x="52" y="316" fill="var(--color-text-muted)" fontSize="11" fontFamily={FONT}>
            目标错位：它在预测互联网文本的下一段，不知道自己应当扮演“助手”。
          </text>
        </g>
      )}

      {stage === 'sft' && (
        <g>
          <text x="36" y="164" fill="var(--color-signal)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            Step 1 · SFT（监督微调）：收集几万条人工示范对话微调基座
          </text>
          <rect x="36" y="184" width="268" height="148" rx="12" fill="var(--color-bg-surface)" />
          <text x="52" y="210" fill="var(--color-signal)" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
            人工编写示范集（~1万~10万条）
          </text>
          <text x="52" y="236" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
            User：帮我解释一下黑洞
          </text>
          <text x="52" y="260" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
            Assistant：黑洞是引力极强的天体，
          </text>
          <text x="52" y="278" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
            连光都无法逃脱它的事件视界……
          </text>
          <text x="52" y="312" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
            依然使用 Next-Token 交叉熵 Loss 微调
          </text>

          <line x1="308" y1="258" x2="340" y2="258" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l03-arr)" />

          <rect x="348" y="184" width="256" height="148" rx="12" fill="var(--color-signal-soft)" />
          <text x="364" y="210" fill="var(--color-signal)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            SFT 效果与局限
          </text>
          <text x="364" y="238" fill="var(--color-success)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
            ✓ 学会了「一问一答」助手格式
          </text>
          <text x="364" y="264" fill="var(--color-success)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
            ✓ 能遵循常见任务指令
          </text>
          <text x="364" y="294" fill="var(--color-warning)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
            △ 人工写满分答案太贵，覆盖面有限，
          </text>
          <text x="364" y="314" fill="var(--color-warning)" fontSize="11" fontFamily={FONT}>
            难以区分“80分”与“95分”回答差异
          </text>
        </g>
      )}

      {stage === 'rm' && (
        <g>
          <text x="36" y="164" fill="var(--color-warning)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            Step 2 · Reward Model：人类给多个候选排序，训出“裁判打分模型”
          </text>
          <text x="36" y="186" fill="var(--color-text-muted)" fontSize="11" fontFamily={FONT}>
            人类“写”出满分答案很难，但对 3 个回答“排个序”（A &gt; B &gt; C）非常快且便宜：
          </text>

          {[
            { y: 202, tag: '回答 A', text: '制定每天精听+跟读计划，配合场景输出练习…', score: '+2.4 分（首选）', tone: 'var(--color-success)', soft: 'var(--color-success-soft)' },
            { y: 248, tag: '回答 B', text: '先买一本好词典，把四六级单词全背完。', score: '+0.6 分（一般）', tone: 'var(--color-signal)', soft: 'var(--color-signal-soft)' },
            { y: 294, tag: '回答 C', text: '英语太难了，不如直接用翻译软件放弃吧。', score: '−2.1 分（低分）', tone: 'var(--color-danger)', soft: 'var(--color-danger-soft)' },
          ].map((row) => (
            <g key={row.tag}>
              <rect x="36" y={row.y} width="414" height="36" rx="10" fill="var(--color-bg-surface)" />
              <text x="50" y={row.y + 22} fill={row.tone} fontSize="11.5" fontWeight="700" fontFamily={FONT}>
                {row.tag}
              </text>
              <text x="104" y={row.y + 22} fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
                {row.text}
              </text>
              <rect x="462" y={row.y} width="142" height="36" rx="10" fill={row.soft} />
              <text x="533" y={row.y + 22} textAnchor="middle" fill={row.tone} fontSize="11.5" fontWeight="700" fontFamily={MONO}>
                {row.score}
              </text>
            </g>
          ))}
        </g>
      )}

      {stage === 'ppo' && (
        <g>
          <text x="36" y="164" fill="var(--color-success)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
            Step 3 · PPO 强化学习闭环：高分强化、低分抑制，加 KL 防止跑偏
          </text>

          <rect x="36" y="188" width="166" height="62" rx="12" fill="var(--color-accent-soft)" />
          <text x="119" y="214" textAnchor="middle" fill="var(--color-accent)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            Actor 策略模型
          </text>
          <text x="119" y="234" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
            生成候选回答 y
          </text>

          <line x1="204" y1="219" x2="236" y2="219" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l03-arr)" />

          <rect x="242" y="188" width="166" height="62" rx="12" fill="var(--color-warning-soft)" />
          <text x="325" y="214" textAnchor="middle" fill="var(--color-warning)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            Reward Model
          </text>
          <text x="325" y="234" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
            给出人类偏好分 r(x, y)
          </text>

          <line x1="410" y1="219" x2="442" y2="219" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l03-arr)" />

          <rect x="448" y="188" width="156" height="62" rx="12" fill="var(--color-success-soft)" />
          <text x="526" y="214" textAnchor="middle" fill="var(--color-success)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            PPO 权重更新
          </text>
          <text x="526" y="234" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
            循环数十万次优化
          </text>

          {/* Reference KL guard */}
          <rect x="36" y="268" width="568" height="68" rx="12" fill="var(--color-bg-surface)" />
          <text x="54" y="294" fill="var(--color-signal)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            关键防作弊阀：KL 散度惩罚（对比冻结的 Reference SFT 模型）
          </text>
          <text x="54" y="318" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
            若只追高分，模型会学会讨好裁判的乱码套话（Reward Hacking）；KL 约束逼迫它不能偏离原语言分布太远。
          </text>
        </g>
      )}

      {/* Bottom Summary: Solved vs Unsolved */}
      <rect x="16" y="370" width="298" height="76" rx="14" fill="var(--color-success-soft)" />
      <text x="34" y="396" fill="var(--color-success)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        RLHF 解决了什么
      </text>
      <text x="34" y="416" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
        指令遵循 · 拒答有害内容 · 对话助手对齐
      </text>
      <text x="34" y="434" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
        让预训练基座遵循人类指令（ChatGPT 破圈）
      </text>

      <rect x="326" y="370" width="298" height="76" rx="14" fill="var(--color-bg-nested)" />
      <text x="344" y="396" fill="var(--color-warning)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        仍未彻底解决
      </text>
      <text x="344" y="416" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
        自信幻觉 · 复杂多步推理 · 静态知识截止
      </text>
      <text x="344" y="434" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
        推动 2024–2026 走向 RLVR 推理与 Agent 工具系统
      </text>
    </svg>
  );
}

/* ==========================================================================
   02. Post-Training Ablation: PPO vs DPO vs GRPO GPU Memory Slots
   ========================================================================== */
const ALGO_SPECS: Record<
  AlignAlgoId,
  {
    name: string;
    year: string;
    vramLabel: string;
    slots: { label: string; active: boolean; role: string }[];
    mechanism: string;
    bestFor: string;
  }
> = {
  ppo: {
    name: 'RLHF · PPO（四模型同驻显存）',
    year: '2022 · InstructGPT / ChatGPT',
    vramLabel: '4× 模型显存占用（训练链路重）',
    slots: [
      { label: 'Actor Policy', active: true, role: '训练更新 · 生成回答' },
      { label: 'Ref Policy', active: true, role: '冻结 · KL 散度约束' },
      { label: 'Reward Model', active: true, role: '冻结 · 打偏好分' },
      { label: 'Critic Value', active: true, role: '训练更新 · 估基准分' },
    ],
    mechanism: '在线采样 + 独立裁判打分 + Critic 估计优势函数，效果上限高但超参敏感、显存极贵。',
    bestFor: '算力充沛的头部实验室做精细人类偏好对齐。',
  },
  dpo: {
    name: 'DPO · 直接偏好优化（砍掉 RM 与 Critic）',
    year: '2023 · Stanford · 开源社区普及',
    vramLabel: '2× 模型显存（省一半显存，零在线采样）',
    slots: [
      { label: 'Actor Policy', active: true, role: '训练更新 · 拉高优选概率' },
      { label: 'Ref Policy', active: true, role: '冻结 · 隐式奖励基准' },
      { label: 'Reward Model', active: false, role: '已数学消去（无需训练）' },
      { label: 'Critic Value', active: false, role: '已移除（非在线 RL）' },
    ],
    mechanism: '直接用「好回答 y_w / 差回答 y_l」偏好对构造二分类损失，把强化学习化简成稳定的监督训练。',
    bestFor: '中小团队与开源模型快速做风格、安全与指令对齐。',
  },
  grpo: {
    name: 'GRPO · 组相对策略优化（砍掉 Critic）',
    year: '2024–2025 · DeepSeekMath / DeepSeek-R1',
    vramLabel: '2× 模型显存 + 规则验证器（零 Critic）',
    slots: [
      { label: 'Actor Policy', active: true, role: '每题采样 G 条推理链' },
      { label: 'Ref Policy', active: true, role: '冻结 · KL 约束防崩溃' },
      { label: 'Rule Verifier', active: true, role: '代码单测 / 数学验算（零显存）' },
      { label: 'Critic Value', active: false, role: '用组内均值替代，彻底省掉！' },
    ],
    mechanism: '对同一题并行生成一组回答，按组内平均分计算相对优势，搭配可验证客观奖励（RLVR），引爆推理时代。',
    bestFor: '数学、编程、Agent 工具调用等有客观对错裁判的推理训练。',
  },
};

export function AlignAlgoAblationSvg({ algo }: { algo: AlignAlgoId }) {
  const info = ALGO_SPECS[algo];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label={`后训练算法架构与显存槽位消融对比：${info.name}`}
    >
      <rect x="16" y="14" width="608" height="432" rx="16" fill="var(--color-bg-nested)" />

      {/* Header */}
      <rect x="34" y="32" width="572" height="62" rx="12" fill="var(--color-accent-soft)" />
      <text x="50" y="57" fill="var(--color-accent)" fontSize="14" fontWeight="700" fontFamily={FONT}>
        {info.name}
      </text>
      <text x="50" y="79" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={MONO}>
        {info.year}  ·  {info.vramLabel}
      </text>

      {/* 4 GPU Memory Slots */}
      <text x="34" y="124" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
        训练期 GPU 显存驻留槽位（实时消融对比）
      </text>

      {info.slots.map((slot, idx) => {
        const x = 34 + idx * 146;
        const isVerifier = slot.label === 'Rule Verifier';
        const bg = !slot.active
          ? 'var(--color-bg-surface)'
          : isVerifier
            ? 'var(--color-success-soft)'
            : 'var(--color-signal-soft)';
        const titleColor = !slot.active
          ? 'var(--color-text-muted)'
          : isVerifier
            ? 'var(--color-success)'
            : 'var(--color-signal)';
        return (
          <g key={slot.label}>
            <rect x={x} y="140" width="134" height="148" rx="14" fill={bg} opacity={slot.active ? 1 : 0.65} />
            <rect
              x={x + 12}
              y="154"
              width="66"
              height="20"
              rx="10"
              fill={slot.active ? (isVerifier ? 'var(--color-success)' : 'var(--color-signal)') : 'var(--color-bg-nested)'}
            />
            <text
              x={x + 45}
              y="168"
              textAnchor="middle"
              fill={
                !slot.active
                  ? 'var(--color-text-muted)'
                  : isVerifier
                    ? 'var(--color-bg-canvas)'
                    : '#ffffff'
              }
              fontSize="9.5"
              fontWeight="700"
              fontFamily={MONO}
            >
              {!slot.active ? '已移除' : isVerifier ? '0 VRAM' : '驻留显存'}
            </text>
            <text x={x + 12} y="204" fill={titleColor} fontSize="13" fontWeight="700" fontFamily={MONO}>
              {slot.label}
            </text>
            <foreignObject x={x + 12} y="216" width="110" height="60">
              <div
                style={{
                  color: slot.active ? 'var(--color-text-secondary)' : 'var(--color-text-muted)',
                  fontSize: '11px',
                  lineHeight: '1.4',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                {slot.role}
              </div>
            </foreignObject>
          </g>
        );
      })}

      {/* Mechanism & Best For Cards */}
      <rect x="34" y="306" width="572" height="58" rx="12" fill="var(--color-bg-surface)" />
      <text x="50" y="330" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        核心机制
      </text>
      <text x="50" y="350" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={FONT}>
        {info.mechanism}
      </text>

      <rect x="34" y="376" width="572" height="52" rx="12" fill="var(--color-success-soft)" />
      <text x="50" y="400" fill="var(--color-success)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        最适场景：{info.bestFor}
      </text>
      <text x="50" y="418" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={MONO}>
        趋势：主观对齐用 DPO/RLHF，客观推理与 Agent 行为转向 GRPO + RLVR
      </text>
    </svg>
  );
}

/* ==========================================================================
   03. FlashAttention: HBM vs SRAM IO-Aware Tiling
   ========================================================================== */
export function FlashAttentionSvg({
  flashOn,
  ctxLen,
}: {
  flashOn: boolean;
  ctxLen: ContextLenId;
}) {
  // Approximate single-head N x N FP16 attention matrix size (for intuitive scale)
  const stdMemMb = ctxLen === 4 ? 32 : ctxLen === 32 ? 2048 : 32768;
  const flashMemMb = ctxLen === 4 ? 1 : ctxLen === 32 ? 8 : 32;
  const displayStd = stdMemMb >= 1024 ? `${(stdMemMb / 1024).toFixed(0)} GB` : `${stdMemMb} MB`;
  const displayFlash = `${flashMemMb} MB`;

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="标准 Attention 与 FlashAttention 在 GPU HBM 与 SRAM 之间的数据搬运对比图"
    >
      <defs>
        <marker id="l03-io-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-danger)" />
        </marker>
        <marker id="l03-io-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
        </marker>
      </defs>

      <rect x="16" y="14" width="608" height="432" rx="16" fill="var(--color-bg-nested)" />

      {/* Status Header */}
      <rect
        x="34"
        y="30"
        width="572"
        height="54"
        rx="12"
        fill={flashOn ? 'var(--color-success-soft)' : 'var(--color-danger-soft)'}
      />
      <text
        x="50"
        y="53"
        fill={flashOn ? 'var(--color-success)' : 'var(--color-danger)'}
        fontSize="13.5"
        fontWeight="700"
        fontFamily={FONT}
      >
        {flashOn
          ? `FlashAttention（开启 · 2022）：片上 SRAM 分块融合，显存 O(N)`
          : `标准 Attention（关闭）：把 N×N 完整矩阵写回 HBM，显存 O(N²)`}
      </text>
      <text x="50" y="73" fill="var(--color-text-secondary)" fontSize="11" fontFamily={MONO}>
        当前上下文长度 = {ctxLen}K Tokens  ·  中间注意力矩阵显存 ≈ {flashOn ? displayFlash : displayStd}（精确等价，零近似！）
      </text>

      {/* GPU SRAM (Fast On-Chip) */}
      <rect x="34" y="102" width="572" height="104" rx="14" fill="var(--color-signal-soft)" />
      <text x="52" y="126" fill="var(--color-signal)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
        GPU 片上 SRAM（容量极小 ~20MB · 带宽极快 ~19 TB/s）
      </text>
      {flashOn ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={52 + i * 134} y="142" width="122" height="48" rx="10" fill="var(--color-bg-nested)" />
              <text x={113 + i * 134} y="162" textAnchor="middle" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={MONO}>
                Tile Block #{i + 1}
              </text>
              <text x={113 + i * 134} y="180" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
                片内 Online Softmax
              </text>
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect x="52" y="142" width="536" height="48" rx="10" fill="var(--color-bg-nested)" />
          <text x="320" y="170" textAnchor="middle" fill="var(--color-danger)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            装不下完整 {ctxLen}K × {ctxLen}K 矩阵 → 每步算完被迫往返写回慢速 HBM！
          </text>
        </g>
      )}

      {/* Traffic Arrows between SRAM and HBM (placed strictly left & right of center pill) */}
      {flashOn ? (
        <g>
          <line x1="88" y1="210" x2="88" y2="256" stroke="var(--color-success)" strokeWidth="2.5" markerEnd="url(#l03-io-green)" />
          <line x1="552" y1="258" x2="552" y2="212" stroke="var(--color-success)" strokeWidth="2.5" markerEnd="url(#l03-io-green)" />
          <rect x="154" y="220" width="332" height="24" rx="12" fill="var(--color-success-soft)" />
          <text x="320" y="236" textAnchor="middle" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            只读 Q/K/V、只写最终输出 O（极少 HBM IO）
          </text>
        </g>
      ) : (
        <g>
          {[68, 100, 540, 572].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={idx % 2 === 0 ? 210 : 258}
              x2={x}
              y2={idx % 2 === 0 ? 256 : 212}
              stroke="var(--color-danger)"
              strokeWidth="2.5"
              strokeDasharray="4 3"
              markerEnd="url(#l03-io-red)"
            />
          ))}
          <rect x="132" y="220" width="376" height="24" rx="12" fill="var(--color-danger-soft)" />
          <text x="320" y="236" textAnchor="middle" fill="var(--color-danger)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            反复搬运：写 S=QKᵀ → 读 S 算 Softmax 写 P → 读 P 乘 V！
          </text>
        </g>
      )}

      {/* GPU HBM (Large Slow VRAM) */}
      <rect x="34" y="264" width="572" height="164" rx="14" fill="var(--color-bg-surface)" />
      <text x="52" y="290" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
        GPU 显存 HBM（容量大 80GB · 带宽慢 ~2 TB/s — 真正瓶颈在 IO 而非算力）
      </text>

      {/* Memory bar visualization */}
      <text x="52" y="324" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
        中间矩阵显存占用（{ctxLen}K 上下文）：
      </text>
      <rect x="52" y="336" width="536" height="24" rx="12" fill="var(--color-bg-nested)" />
      <rect
        x="52"
        y="336"
        width={
          flashOn
            ? ctxLen === 4
              ? 18
              : ctxLen === 32
                ? 36
                : 68
            : ctxLen === 4
              ? 88
              : ctxLen === 32
                ? 290
                : 536
        }
        height="24"
        rx="12"
        fill={flashOn ? 'var(--color-success)' : 'var(--color-danger)'}
      />
      <text x="576" y="352" textAnchor="end" fill={flashOn ? 'var(--color-success)' : 'var(--color-danger)'} fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        {flashOn ? `${displayFlash} · 稳跑 128K~1M` : `${displayStd}${ctxLen === 128 ? ' · 显存 OOM 爆掉！' : ''}`}
      </text>

      <text x="52" y="388" fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={FONT}>
        • FlashAttention 不丢精度、不改数学定义，纯靠 IO 感知的分块融合把训练/推理速度提升 2~4×。
      </text>
      <text x="52" y="410" fill="var(--color-text-muted)" fontSize="11" fontFamily={FONT}>
        • 结合 L1 的 RoPE，共同撑起了 2023–2024 年上下文窗口从 4K → 128K → 1M 的大爆发。
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. 2022–2024 Landscape: Closed Pioneers, Open Weights & Native Multimodal
   ========================================================================== */
const MILESTONES_2224: Record<
  Milestone2224Id,
  {
    date: string;
    name: string;
    category: string;
    breakthrough: string;
    impact: string;
    modalities: string[];
  }
> = {
  chatgpt: {
    date: '2022.11',
    name: 'ChatGPT (GPT-3.5 + RLHF)',
    category: '对齐引爆大众时代',
    breakthrough: '用 SFT + RLHF 把 GPT-3.5 变成自然对话界面，首次让普通人直接与通用大模型协作。',
    impact: '确立“对话交互 + 系统提示词 + 多轮上下文”的产品范式。',
    modalities: ['Text'],
  },
  gpt4: {
    date: '2023.03',
    name: 'GPT-4（多模态与复杂推理标杆）',
    category: '闭源旗舰跃升',
    breakthrough: '复杂指令遵循、代码编写与多模态看图（GPT-4V）断层领先；同年 6 月正式推出 Function Calling。',
    impact: 'Function Calling 首次让模型稳定输出结构化 JSON 调用外部函数，埋下 Agent 种子。',
    modalities: ['Text', 'Vision', 'Tool JSON'],
  },
  llama2: {
    date: '2023.07',
    name: 'LLaMA 2 & Mistral 7B（开源生态爆发）',
    category: '开源权重崛起',
    breakthrough: 'Meta 开放可商用的 LLaMA 2，随后 Mistral 7B / Mixtral 8×7B 引入滑动窗口与开源 MoE。',
    impact: '企业与开发者首次能在私有集群微调和部署高质量模型，打破闭源 API 垄断。',
    modalities: ['Text', 'Open Weights', 'GQA / MoE'],
  },
  multimodal: {
    date: '2024.05',
    name: 'GPT-4o & Gemini 1.5 Pro（原生多模态 + 百万窗）',
    category: '统一多模态管线',
    breakthrough: '摆脱“语音转文字 → LLM → 文字转语音”拼接，端到端统一处理文本、图像、音频与百万 Token 视频。',
    impact: '所有模态编码成统一 Token 流进入同一 Transformer，大幅降低延迟并保留语气与视觉细节。',
    modalities: ['Text', 'Vision', 'Audio', '1M Context'],
  },
  claude35: {
    date: '2024.06–07',
    name: 'Claude 3.5 Sonnet & LLaMA 3.1 405B',
    category: '工程编码与开源追平',
    breakthrough: 'Claude 3.5 Sonnet 在真实代码工程与工具使用上跃居开发者首选；LLaMA 3.1 405B 标志着开源追平闭源旗舰。',
    impact: '代码 Agent 具备真正修改多文件仓库的实用能力，直接催生 2025 年 Agentic Coding 爆发。',
    modalities: ['Code', 'Tool Use', 'Open Parity'],
  },
};

export function OpenMultimodalSvg({ milestone }: { milestone: Milestone2224Id }) {
  const cur = MILESTONES_2224[milestone];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label={`2022–2024 大模型生态演进：${cur.name}`}
    >
      <defs>
        <marker id="l03-mm-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Top: Unified Multimodal Token Pipeline */}
      <rect x="16" y="14" width="608" height="206" rx="16" fill="var(--color-bg-nested)" />
      <text x="36" y="42" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        原生多模态架构：把文字、图像与音频统一编码成 Token 流
      </text>

      {[
        { y: 62, label: '文本 Text', enc: 'BPE Tokenizer', color: 'var(--color-accent)', soft: 'var(--color-accent-soft)' },
        { y: 112, label: '图像 Vision', enc: 'Patch ViT 编码', color: 'var(--color-signal)', soft: 'var(--color-signal-soft)' },
        { y: 162, label: '音频 Audio', enc: '帧特征投影', color: 'var(--color-success)', soft: 'var(--color-success-soft)' },
      ].map((m) => (
        <g key={m.label}>
          <rect x="36" y={m.y} width="104" height="36" rx="10" fill={m.soft} />
          <text x="88" y={m.y + 22} textAnchor="middle" fill={m.color} fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            {m.label}
          </text>
          <line x1="142" y1={m.y + 18} x2="174" y2={m.y + 18} stroke={m.color} strokeWidth="1.8" markerEnd="url(#l03-mm-arr)" />
          <rect x="180" y={m.y} width="128" height="36" rx="10" fill="var(--color-bg-surface)" />
          <text x="244" y={m.y + 22} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={MONO}>
            {m.enc}
          </text>
          <line x1="310" y1={m.y + 18} x2="354" y2="130" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l03-mm-arr)" />
        </g>
      ))}

      <rect x="360" y="72" width="244" height="118" rx="14" fill="var(--color-accent-soft)" />
      <text x="482" y="106" textAnchor="middle" fill="var(--color-accent)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
        统一 Transformer 主干
      </text>
      <text x="482" y="130" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
        跨模态共享 Self-Attention 空间
      </text>
      <rect x="382" y="146" width="200" height="28" rx="14" fill="var(--color-bg-nested)" />
      <text x="482" y="164" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
        统一输出：文本 / 工具调用 / 语音
      </text>

      {/* Bottom: Selected Milestone Card */}
      <rect x="16" y="234" width="608" height="212" rx="16" fill="var(--color-bg-nested)" />
      <rect x="36" y="252" width="90" height="26" rx="13" fill="var(--color-accent)" />
      <text x="81" y="269" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily={MONO}>
        {cur.date}
      </text>
      <text x="140" y="270" fill="var(--color-text-primary)" fontSize="15" fontWeight="700" fontFamily={FONT}>
        {cur.name}
      </text>

      <rect x="36" y="290" width="568" height="54" rx="12" fill="var(--color-bg-surface)" />
      <foreignObject x="50" y="297" width="540" height="42">
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '11.5px', lineHeight: '1.45', fontFamily: 'var(--font-sans)' }}>
          <strong style={{ color: 'var(--color-text-primary)' }}>核心突破：</strong>
          {cur.breakthrough}
        </div>
      </foreignObject>

      <rect x="36" y="354" width="568" height="46" rx="12" fill="var(--color-signal-soft)" />
      <foreignObject x="50" y="361" width="540" height="36">
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '11.5px', lineHeight: '1.4', fontFamily: 'var(--font-sans)' }}>
          <strong style={{ color: 'var(--color-signal)' }}>历史影响：</strong>
          {cur.impact}
        </div>
      </foreignObject>

      {/* Capability pills */}
      {cur.modalities.map((tag, idx) => (
        <g key={tag}>
          <rect x={36 + idx * 124} y="410" width="114" height="24" rx="12" fill="var(--color-bg-surface)" />
          <text x={93 + idx * 124} y="426" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
            {tag}
          </text>
        </g>
      ))}
    </svg>
  );
}
