const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L04AspectId =
  | 'moe-mla'
  | 'reasoning-rlvr'
  | 'agent-handoff'
  | 'four-layer-stack'
  | 'decade-timeline';
export type MoeTokenType = 'code' | 'math' | 'chat';
export type ThinkingBudgetId = '0' | '2k' | '16k';

/* ==========================================================================
   01. Sparse MoE Routing (Interactive Token Type) + KV Compression (All 3 Side-by-Side)
   Wide Format 920×278 — Single Clean Control Only
   ========================================================================== */
const MOE_ROUTES: Record<MoeTokenType, { token: string; active: number[]; label: string }> = {
  code: { token: 'async fn', active: [1, 5], label: '激活：共享专家 + 代码专长专家 #2、#6' },
  math: { token: '∑ x²', active: [2, 6], label: '激活：共享专家 + 数学推理专家 #3、#7' },
  chat: { token: '你好', active: [0, 3], label: '激活：共享专家 + 语言常识专家 #1、#4' },
};

export function MoeAndMlaSvg({ tokenType }: { tokenType: MoeTokenType }) {
  const route = MOE_ROUTES[tokenType];

  const kvRows = [
    {
      y: 66,
      name: 'MHA（原始多头 · GPT-3）',
      ratio: '100% 基准',
      barW: 328,
      desc: '每个查询头 Q 独配一套 K/V 存入缓存，最占显存',
      tone: 'var(--color-danger)',
      soft: 'var(--color-danger-soft)',
    },
    {
      y: 132,
      name: 'GQA（分组共享 · LLaMA 3 / Qwen）',
      ratio: '约 12.5%–25%',
      barW: 72,
      desc: '多个 Q 头合用同一套 K/V，显存立刻缩减 4～8 倍',
      tone: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
    },
    {
      y: 198,
      name: 'MLA（浓缩向量 · DeepSeek-V2/V3）',
      ratio: '约 5%–8%',
      barW: 26,
      desc: '把 K/V 压成极短低维向量存入缓存，省 90%+ 显存',
      tone: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 278"
      className="h-full w-full"
      role="img"
      aria-label="Sparse MoE 稀疏专家路由演示与 MHA、GQA、MLA 三代 KV Cache 显存压缩同屏对照"
    >
      <defs>
        <marker
          id="l04-arr"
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

      {/* Left Panel: Sparse MoE Interactive Router */}
      <rect x="8" y="8" width="508" height="262" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="33" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ① Sparse MoE 稀疏路由：总参数 671B，每词仅激活 37B（DeepSeek-V3）
      </text>
      <text x="24" y="52" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        {route.label}（其余专家直接跳过，不算也不读）
      </text>

      {/* Token -> Router */}
      <rect x="22" y="122" width="76" height="46" rx="10" fill="var(--color-accent)" />
      <text x="60" y="140" textAnchor="middle" fill="rgba(255,255,255,0.82)" fontSize="9.2" fontFamily={FONT}>
        当前输入词
      </text>
      <text x="60" y="157" textAnchor="middle" fill="#ffffff" fontSize="11.2" fontWeight="700" fontFamily={MONO}>
        {route.token}
      </text>

      <line x1="100" y1="145" x2="118" y2="145" stroke="var(--color-accent)" strokeWidth="1.8" markerEnd="url(#l04-arr)" />

      <rect x="122" y="114" width="72" height="62" rx="11" fill="var(--color-accent-soft)" />
      <text x="158" y="139" textAnchor="middle" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        路由器
      </text>
      <text x="158" y="157" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={MONO}>
        Router
      </text>

      {/* Shared Expert + Balance Note */}
      <line x1="194" y1="128" x2="212" y2="92" stroke="var(--color-success)" strokeWidth="1.8" />
      <rect x="214" y="70" width="138" height="40" rx="10" fill="var(--color-success-soft)" />
      <text x="283" y="88" textAnchor="middle" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        常驻共享专家
      </text>
      <text x="283" y="102" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        每个词都会经过（通用常识）
      </text>

      <rect x="362" y="70" width="138" height="40" rx="10" fill="var(--color-bg-surface)" />
      <text x="431" y="88" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        负载均衡偏置
      </text>
      <text x="431" y="102" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        防止热门专家过载、冷门闲置
      </text>

      {/* Active Routing Bus Paths (rendered BEFORE expert cards, routed cleanly in the row gap y=171) */}
      {route.active.map((i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const exCenter = 214 + col * 73 + 33;
        const targetY = row === 0 ? 166 : 176;
        return (
          <path
            key={`route-${i}`}
            d={`M 194 148 L 204 148 L 204 171 L ${exCenter} 171 L ${exCenter} ${targetY}`}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="1.8"
            strokeLinejoin="round"
            opacity="0.85"
          />
        );
      })}

      {/* 8 Routed Experts Grid (2×4) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const ex = 214 + col * 73;
        const ey = 122 + row * 54;
        const isHit = route.active.includes(i);
        return (
          <g key={i}>
            <rect
              x={ex}
              y={ey}
              width="66"
              height="44"
              rx="10"
              fill={isHit ? 'var(--color-accent)' : 'var(--color-bg-surface)'}
            />
            <text
              x={ex + 33}
              y={ey + 19}
              textAnchor="middle"
              fill={isHit ? '#ffffff' : 'var(--color-text-muted)'}
              fontSize="10.2"
              fontWeight="700"
              fontFamily={MONO}
            >
              专家 #{i + 1}
            </text>
            <text
              x={ex + 33}
              y={ey + 35}
              textAnchor="middle"
              fill={isHit ? 'rgba(255,255,255,0.88)' : 'var(--color-text-muted)'}
              fontSize="8.8"
              fontFamily={FONT}
            >
              {isHit ? '激活计算' : '跳过'}
            </text>
          </g>
        );
      })}

      <text x="24" y="254" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        把「总知识容量」与「单步计算量」解耦：推理速度接近 30B～40B 中小模型
      </text>

      {/* Right Panel: All 3 KV Cache Compression Schemes Side-by-Side */}
      <rect x="528" y="8" width="384" height="262" rx="16" fill="var(--color-bg-nested)" />
      <text x="544" y="33" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ② KV Cache 显存压缩：三代结构对照
      </text>
      <text x="544" y="52" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        单个 Token 占用缓存体积对比（越短越能撑起长窗口与高并发）
      </text>

      {kvRows.map((r) => (
        <g key={r.name}>
          <rect x="544" y={r.y} width="352" height="58" rx="11" fill={r.soft} />
          <text x="556" y={r.y + 19} fill={r.tone} fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            {r.name}
          </text>
          <text x="884" y={r.y + 19} textAnchor="end" fill={r.tone} fontSize="10.5" fontWeight="800" fontFamily={MONO}>
            {r.ratio}
          </text>
          <rect x="556" y={r.y + 27} width="328" height="9" rx="4.5" fill="var(--color-bg-nested)" />
          <rect x="556" y={r.y + 27} width={r.barW} height="9" rx="4.5" fill={r.tone} />
          <text x="556" y={r.y + 50} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {r.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   02. Test-Time Compute & RLVR Interactive Thinking Budget Experiment (920×276)
   Genuine Causal Experiment: Slide Thinking Budget (0 / 2K / 16K)
   ========================================================================== */
export function ReasoningRlvrSvg({ budget }: { budget: ThinkingBudgetId }) {
  const isFast = budget === '0';
  const isMed = budget === '2k';

  const accuracy = isFast ? 34 : isMed ? 71 : 94;
  const latency = isFast ? '0.8s' : isMed ? '4.5s' : '18.2s';

  const steps = isFast
    ? [
        {
          tag: '直接抢答',
          text: '不打草稿，凭直觉顺口输出结论 → 漏掉隐藏边界条件，答错',
          tone: 'var(--color-danger)',
        },
      ]
    : isMed
      ? [
          { tag: '拆解步骤', text: '列出题目已知条件，按常规套路一步步往下推…', tone: 'var(--color-signal)' },
          { tag: '轻量复查', text: '检查基础算术，解出中等难度题；遇隐藏反例仍有遗漏', tone: 'var(--color-warning)' },
        ]
      : [
          { tag: '路径探索', text: '先尝试方案 A，在内部草稿里展开中间推导…', tone: 'var(--color-signal)' },
          { tag: '反思回溯', text: '代入边界条件验算 → 发现矛盾！主动推翻方案 A，改走方案 B', tone: 'var(--color-warning)' },
          { tag: '自验通过', text: '构造反例二次验算全部通过 → 整理出严谨最终答案', tone: 'var(--color-success)' },
        ];

  return (
    <svg
      viewBox="0 0 920 276"
      className="h-full w-full"
      role="img"
      aria-label="思考预算缩放与 RLVR 可验证强化学习机制对比图"
    >
      {/* Left Panel: Live Thinking Budget Trace */}
      <rect x="8" y="8" width="528" height="260" rx="16" fill="var(--color-bg-nested)" />
      <text x="24" y="34" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ① 推理期思考预算实验：给草稿纸越多，高难题准确率越高
      </text>

      {/* Metrics Row */}
      <rect x="24" y="48" width="242" height="40" rx="10" fill="var(--color-bg-surface)" />
      <text x="36" y="72" fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
        高难数学/代码示意通过率：
      </text>
      <text
        x="252"
        y="73"
        textAnchor="end"
        fill={isFast ? 'var(--color-danger)' : isMed ? 'var(--color-warning)' : 'var(--color-success)'}
        fontSize="14"
        fontWeight="800"
        fontFamily={MONO}
      >
        {accuracy}%
      </text>

      <rect x="278" y="48" width="242" height="40" rx="10" fill="var(--color-bg-surface)" />
      <text x="290" y="72" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        思考草稿 / 耗时：
      </text>
      <text x="506" y="73" textAnchor="end" fill="var(--color-accent)" fontSize="12.5" fontWeight="800" fontFamily={MONO}>
        {budget === '0' ? '0 词' : budget.toUpperCase()} · {latency}
      </text>

      {/* Thinking Trace Rows */}
      {steps.map((s, idx) => {
        const y = 102 + idx * 52;
        return (
          <g key={s.tag}>
            <rect x="24" y={y} width="496" height="42" rx="10" fill="var(--color-bg-surface)" />
            <rect x="34" y={y + 10} width="68" height="22" rx="11" fill={s.tone} />
            <text
              x="68"
              y={y + 25}
              textAnchor="middle"
              fill={
                s.tone === 'var(--color-success)' || s.tone === 'var(--color-warning)'
                  ? 'var(--color-bg-canvas)'
                  : '#ffffff'
              }
              fontSize="10"
              fontWeight="700"
              fontFamily={FONT}
            >
              {s.tag}
            </text>
            <text x="114" y={y + 25} fill="var(--color-text-primary)" fontSize="10.8" fontWeight="500" fontFamily={FONT}>
              {s.text}
            </text>
          </g>
        );
      })}

      {/* Right Panel: Why RLVR Works Where Subjective RLHF Hit A Wall */}
      <rect x="548" y="8" width="364" height="260" rx="16" fill="var(--color-bg-nested)" />
      <text x="564" y="34" fill="var(--color-text-primary)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ② 为什么这次能练出反思与纠错？
      </text>

      <rect x="564" y="48" width="332" height="96" rx="12" fill="var(--color-bg-surface)" />
      <text x="578" y="70" fill="var(--color-text-muted)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        旧做法 · RLHF（人类主观打分，第 3 章）
      </text>
      <text x="578" y="92" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        • 面对复杂证明和算法题，人类自己也难快速判对错
      </text>
      <text x="578" y="112" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        • 容易奖励“格式工整、听起来像对”的错误推导
      </text>
      <text x="578" y="132" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        → 擅长教说话礼貌，教不出硬核推演能力
      </text>

      <rect x="564" y="156" width="332" height="98" rx="12" fill="var(--color-success-soft)" />
      <text x="578" y="178" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        新做法 · RLVR + GRPO（客观程序裁判）
      </text>
      <text x="578" y="200" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="600" fontFamily={FONT}>
        • 代码跑测试通不通过、数学答案对不对 → 0/1 硬分
      </text>
      <text x="578" y="220" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        • 无法靠套话骗分，模型在海量试错中自发学会验算
      </text>
      <text x="578" y="240" fill="var(--color-success)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        → 催生 OpenAI o1/o3、DeepSeek-R1 与深度思考模式
      </text>
    </svg>
  );
}

/* ==========================================================================
   03. From Chatbox -> Function Calling -> Modern Agent (All 3 Side-by-Side, 920×286)
   Zero Hidden Tabs — Read The Complete Evolution & Handoff To Part II In One Glance
   ========================================================================== */
export function AgentHandoffSvg() {
  return (
    <svg
      viewBox="0 0 920 286"
      className="h-full w-full"
      role="img"
      aria-label="大模型从 2022 纯聊天框、2023 函数调用演进到 2025 至 2026 现代 Agent 运行时闭环的三阶段全景"
    >
      <defs>
        <marker
          id="l04-ag-arr"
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

      <rect x="8" y="8" width="904" height="270" rx="16" fill="var(--color-bg-nested)" />

      {/* Stage 1: 2022 Chatbox */}
      <rect x="22" y="22" width="278" height="242" rx="14" fill="var(--color-bg-surface)" />
      <text x="36" y="45" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        阶段 1 · 2022
      </text>
      <text x="36" y="66" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        纯文本聊天框
      </text>
      <text x="36" y="84" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        模型只给建议，人类当复制粘贴搬运工
      </text>

      <rect x="36" y="98" width="250" height="86" rx="10" fill="var(--color-bg-nested)" />
      <text x="48" y="119" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="600" fontFamily={FONT}>
        1. 人类复制代码贴进对话框
      </text>
      <text x="48" y="143" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
        2. 模型凭印象盲猜一段改法
      </text>
      <text x="48" y="167" fill="var(--color-danger)" fontSize="10.5" fontFamily={FONT}>
        3. 人类手动跑测试，报错再贴回去
      </text>

      <rect x="36" y="196" width="250" height="54" rx="10" fill="var(--color-danger-soft)" />
      <text x="48" y="216" fill="var(--color-danger)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        瓶颈：与真实环境完全隔离
      </text>
      <text x="48" y="236" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        看不到本地文件，也无法运行命令验证真假
      </text>

      <line x1="302" y1="142" x2="316" y2="142" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

      {/* Stage 2: 2023 Function Calling */}
      <rect x="321" y="22" width="278" height="242" rx="14" fill="var(--color-bg-surface)" />
      <text x="335" y="45" fill="var(--color-signal)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        阶段 2 · 2023–2024
      </text>
      <text x="335" y="66" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        函数调用（Function Calling）
      </text>
      <text x="335" y="84" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        首次稳定输出 JSON 触发外部程序
      </text>

      <rect x="335" y="98" width="250" height="86" rx="10" fill="var(--color-signal-soft)" />
      <text x="347" y="119" fill="var(--color-signal)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        1. 输出规范 JSON 调用参数
      </text>
      <text x="347" y="143" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
        2. 外部对接代码执行 API 并回填结果
      </text>
      <text x="347" y="167" fill="var(--color-text-primary)" fontSize="10.5" fontFamily={FONT}>
        3. 模型结合结果生成 1～2 步回答
      </text>

      <rect x="335" y="196" width="250" height="54" rx="10" fill="var(--color-warning-soft)" />
      <text x="347" y="216" fill="var(--color-warning)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        瓶颈：接口碎片化，缺工程护栏
      </text>
      <text x="347" y="236" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        每连一个工具重写对接；缺沙箱、缓存与持久化
      </text>

      <line x1="601" y1="142" x2="615" y2="142" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

      {/* Stage 3: 2025-2026 Modern Agent */}
      <rect x="620" y="22" width="278" height="242" rx="14" fill="var(--color-accent-soft)" />
      <text x="634" y="45" fill="var(--color-accent)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        阶段 3 · 2025–2026
      </text>
      <text x="634" y="66" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        现代 Agent（大脑 + 外壳）
      </text>
      <text x="634" y="84" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        强推理模型 + 工具调用 + Harness 运行时外壳
      </text>

      <rect x="634" y="98" width="250" height="86" rx="10" fill="var(--color-bg-nested)" />
      <text x="646" y="119" fill="var(--color-accent)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        循环闭环：思考 → 调工具 → 看报错 → 修正
      </text>
      <text x="646" y="143" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        • 内置读文件与终端，也可按需用 MCP 接外部服务
      </text>
      <text x="646" y="167" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        • 自己跑测试验证结果，直到真正通过
      </text>

      <rect x="634" y="196" width="250" height="54" rx="10" fill="var(--color-success-soft)" />
      <text x="646" y="216" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        正式衔接第二卷（第 05–12 章）
      </text>
      <text x="646" y="236" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        拆解执行循环、KV 缓存省费、工具与安全沙箱
      </text>
    </svg>
  );
}

/* ==========================================================================
   04. Full 4-Layer Runtime Stack: From Agent Harness Down To GPU Silicon (920×324)
   Zero Hidden Tabs — Clarify Agent Harness vs Inference Engine vs Weights vs GPU
   ========================================================================== */
export function FourLayerStackSvg() {
  const layers = [
    {
      y: 20,
      badge: '第 1 层 · Agent 外壳',
      subBadge: '第二卷（第 05–12 章）',
      name: '业务应用 / Agent Harness',
      examples: 'Claude Code · DeepSeek Harness · 你的后端',
      duties: '拼提示词 · 锁前缀 · 执行读文件/命令 · 校验重试',
      tone: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
      arrowText: '发 HTTP 请求（系统提示词 + 历史对话 + 工具格式 Schema + 温度 + 约束开关）',
    },
    {
      y: 96,
      badge: '第 2 层 · 推理引擎',
      subBadge: '把权重跑起来的发动机',
      name: '大模型推理服务引擎',
      examples: '云端 API 引擎 · vLLM · SGLang · llama.cpp',
      duties: 'BPE 分词 · KV Cache 复用 · 约束解码 · 温度采样',
      tone: 'var(--color-signal)',
      soft: 'var(--color-signal-soft)',
      arrowText: '将静态权重文件加载进显存，按前向传播步进驱动计算',
    },
    {
      y: 172,
      badge: '第 3 层 · 模型权重',
      subBadge: '静态浮点数文件',
      name: '模型权重参数文件',
      examples: '几十～几百 GB 的 .safetensors 文件',
      duties: 'Emb · QKV/Wo · FFN/MoE · LM Head 四块矩阵',
      tone: 'var(--color-warning)',
      soft: 'var(--color-warning-soft)',
      arrowText: '由第 2 层推理引擎读取权重，将矩阵乘法与注意力算子下发至显卡',
    },
    {
      y: 248,
      badge: '第 4 层 · GPU 与算子',
      subBadge: '物理硬件（第 03 章 3.3）',
      name: 'GPU 芯片与底层算子',
      examples: 'H100 / A100 / 昇腾 · CUDA / CANN / FlashAttn',
      duties: '片上高速缓存 SRAM 分块计算 + 主显存 HBM 存储',
      tone: 'var(--color-text-primary)',
      soft: 'var(--color-bg-surface)',
      arrowText: '',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 324"
      className="h-full w-full"
      role="img"
      aria-label="一次大模型请求穿透的四层系统栈：Agent 外壳、推理引擎、静态模型权重文件与 GPU 硬件算子"
    >
      <defs>
        <marker
          id="l04-st-arr"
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

      <rect x="8" y="8" width="904" height="308" rx="16" fill="var(--color-bg-nested)" />

      {/* Left 4 Stacked Layers */}
      {layers.map((l, idx) => (
        <g key={l.badge}>
          <rect x="22" y={l.y} width="698" height="54" rx="12" fill={l.soft} />

          {/* Layer Index Badge */}
          <text x="36" y={l.y + 23} fill={l.tone} fontSize="11.5" fontWeight="800" fontFamily={FONT}>
            {l.badge}
          </text>
          <text x="36" y={l.y + 41} fill="var(--color-text-muted)" fontSize="9.4" fontWeight="600" fontFamily={FONT}>
            {l.subBadge}
          </text>

          {/* Divider */}
          <line x1="176" y1={l.y + 10} x2="176" y2={l.y + 44} stroke="var(--color-border-subtle)" strokeWidth="1" />

          {/* Middle: Role & Examples */}
          <text x="190" y={l.y + 23} fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            {l.name}
          </text>
          <text x="190" y={l.y + 41} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {l.examples}
          </text>

          {/* Divider */}
          <line x1="454" y1={l.y + 10} x2="454" y2={l.y + 44} stroke="var(--color-border-subtle)" strokeWidth="1" />

          {/* Right: Core Responsibilities */}
          <text x="468" y={l.y + 22} fill="var(--color-text-muted)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
            核心职责
          </text>
          <text x="468" y={l.y + 40} fill="var(--color-text-primary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
            {l.duties}
          </text>

          {/* Downward Arrow & Label Between Layers */}
          {idx < 3 && (
            <g>
              <line
                x1="96"
                y1={l.y + 55}
                x2="96"
                y2={l.y + 73}
                stroke="var(--color-accent)"
                strokeWidth="1.8"
                markerEnd="url(#l04-st-arr)"
              />
              <text x="112" y={l.y + 68} fill="var(--color-text-muted)" fontSize="9.5" fontWeight="600" fontFamily={FONT}>
                {l.arrowText}
              </text>
            </g>
          )}
        </g>
      ))}

      {/* Right Summary Bracket: Part II (Layer 1) vs Part I (Layers 2–4) */}
      <rect x="734" y="20" width="164" height="54" rx="12" fill="var(--color-accent-soft)" />
      <text x="748" y="42" fill="var(--color-accent)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        第二卷重点（05–12）
      </text>
      <text x="748" y="60" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        控制流 · 缓存 · 沙箱
      </text>

      <rect x="734" y="96" width="164" height="206" rx="12" fill="var(--color-success-soft)" />
      <text x="748" y="120" fill="var(--color-success)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        第一卷全貌（01–04）
      </text>
      <text x="748" y="140" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        模型底层与推理运行
      </text>

      <rect x="746" y="154" width="140" height="38" rx="8" fill="var(--color-bg-nested)" />
      <text x="756" y="170" fill="var(--color-signal)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        第 2 层 · 推理引擎
      </text>
      <text x="756" y="185" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        管缓存、采样与约束解码
      </text>

      <rect x="746" y="200" width="140" height="38" rx="8" fill="var(--color-bg-nested)" />
      <text x="756" y="216" fill="var(--color-warning)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        第 3 层 · 静态权重
      </text>
      <text x="756" y="231" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        存知识与推理习惯
      </text>

      <rect x="746" y="246" width="140" height="44" rx="8" fill="var(--color-bg-nested)" />
      <text x="756" y="262" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        第 4 层 · GPU 硬件
      </text>
      <text x="756" y="277" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        SRAM/HBM 真正算乘法
      </text>
    </svg>
  );
}

/* ==========================================================================
   05. 2017–2026 Ten-Year Causal Panorama (All 3 Eras Visible Simultaneously, 920×278)
   Zero Hidden Tabs Or Filters — Read The Entire Decade As One Causal Chain
   ========================================================================== */
export function DecadeTimelineSvg() {
  const eras = [
    {
      x: 22,
      period: '2017–2020 · 第 01–02 章',
      title: '奠基与规模化',
      tone: 'var(--color-signal)',
      soft: 'var(--color-bg-surface)',
      items: [
        { year: '2017', name: 'Transformer', desc: '自注意力取代 RNN，解放 GPU 并行' },
        { year: '2018–19', name: 'GPT-1 / GPT-2', desc: '纯 Decoder 预训练走向零样本提示' },
        { year: '2020', name: 'GPT-3 & Scaling', desc: '175B 规模涌现上下文学习能力' },
      ],
      baton: '留下痛点：只会续写、不听指令、窗口短',
      batonTone: 'var(--color-warning)',
    },
    {
      x: 321,
      period: '2021–2024 · 第 01–03 章',
      title: '对齐、长文与多模态',
      tone: 'var(--color-accent)',
      soft: 'var(--color-bg-surface)',
      items: [
        { year: '2021–22', name: 'RoPE & FlashAttn', desc: '打破位置偏移与 O(N²) 显存墙' },
        { year: '2022', name: 'Chinchilla & ChatGPT', desc: '20:1 配比 + RLHF 训出对话助手' },
        { year: '2023–24', name: 'DPO / 开源 / GPT-4o', desc: '开源追平、原生多模态与函数调用' },
      ],
      baton: '留下痛点：公开语料见顶、推理仍昂贵',
      batonTone: 'var(--color-warning)',
    },
    {
      x: 620,
      period: '2024–2026 · 第 04 & 05–12 章',
      title: '提效、推理与 Agent',
      tone: 'var(--color-success)',
      soft: 'var(--color-success-soft)',
      items: [
        { year: '2024', name: 'Sparse MoE & MLA', desc: '稀疏激活降算力，KV 压缩省显存' },
        { year: '2024–25', name: 'o1 / DeepSeek-R1', desc: 'RLVR 开启“先打草稿再回答”曲线' },
        { year: '2025–26', name: 'Tool Use & Harness', desc: '接入真实环境，多轮闭环自主执行' },
      ],
      baton: '下一步：进入第二卷拆解 Agent 源码架构',
      batonTone: 'var(--color-success)',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 278"
      className="h-full w-full"
      role="img"
      aria-label="2017 至 2026 年大模型十年演进三阶段全景图"
    >
      <defs>
        <marker
          id="l04-tl-arr"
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

      {eras.map((era, idx) => (
        <g key={era.title}>
          <rect x={era.x} y="22" width="278" height="234" rx="14" fill={era.soft} />
          <text x={era.x + 14} y="43" fill={era.tone} fontSize="9.8" fontWeight="700" fontFamily={MONO}>
            {era.period}
          </text>
          <text x={era.x + 14} y="64" fill="var(--color-text-primary)" fontSize="13.2" fontWeight="700" fontFamily={FONT}>
            {era.title}
          </text>

          {era.items.map((item, ii) => {
            const iy = 76 + ii * 46;
            return (
              <g key={item.name}>
                <rect x={era.x + 12} y={iy} width="254" height="39" rx="9" fill="var(--color-bg-nested)" />
                <text x={era.x + 22} y={iy + 16} fill={era.tone} fontSize="9.5" fontWeight="700" fontFamily={MONO}>
                  {item.year}
                </text>
                <text x={era.x + 76} y={iy + 16} fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
                  {item.name}
                </text>
                <text x={era.x + 22} y={iy + 32} fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
                  {item.desc}
                </text>
              </g>
            );
          })}

          <rect x={era.x + 12} y="218" width="254" height="28" rx="8" fill="var(--color-bg-nested)" />
          <text x={era.x + 22} y="236" fill={era.batonTone} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
            {era.baton}
          </text>

          {idx < 2 && (
            <line
              x1={era.x + 280}
              y1="138"
              x2={era.x + 294}
              y2="138"
              stroke="var(--color-accent)"
              strokeWidth="2"
              markerEnd="url(#l04-tl-arr)"
            />
          )}
        </g>
      ))}
    </svg>
  );
}
