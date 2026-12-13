const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

export type L04AspectId = 'moe-mla' | 'reasoning-rlvr' | 'agent-handoff' | 'decade-timeline';
export type MoeTokenType = 'code' | 'math' | 'chat';
export type KvModeId = 'mha' | 'gqa' | 'mla';
export type ThinkingBudgetId = '0' | '2k' | '16k';
export type AgentEraId = 'chat2022' | 'fc2023' | 'agent2026';
export type TimelineFilterId = 'all' | 'arch' | 'train' | 'agent';

/* ==========================================================================
   01. Sparse MoE Routing + KV Compression (MHA -> GQA -> MLA)
   ========================================================================== */
const MOE_ROUTES: Record<MoeTokenType, { token: string; active: number[]; label: string }> = {
  code: { token: 'async fn', active: [1, 5], label: '激活：共享专家 + 代码/类型专家 #2, #6' },
  math: { token: '∑ x²', active: [2, 6], label: '激活：共享专家 + 符号推理专家 #3, #7' },
  chat: { token: '你好', active: [0, 3], label: '激活：共享专家 + 语言常识专家 #1, #4' },
};

const KV_SPECS: Record<
  KvModeId,
  { name: string; pct: number; ratio: string; desc: string; color: string; soft: string }
> = {
  mha: {
    name: 'MHA（原始多头 · GPT-3）',
    pct: 100,
    ratio: '100% 基准显存',
    desc: '每个 Query 头独享一整套 K 和 V 头，长上下文 KV Cache 显存极快见顶。',
    color: 'var(--color-danger)',
    soft: 'var(--color-danger-soft)',
  },
  gqa: {
    name: 'GQA（分组共享 · LLaMA 3 / Qwen）',
    pct: 25,
    ratio: '压至 ~12.5%–25%',
    desc: '把多个 Q 头编成一组共享同一对 K/V 头，大幅削减显存带宽，几乎不掉精度。',
    color: 'var(--color-signal)',
    soft: 'var(--color-signal-soft)',
  },
  mla: {
    name: 'MLA（低秩潜在压缩 · DeepSeek-V2/V3）',
    pct: 8,
    ratio: '压至 ~5%–8%',
    desc: '先将 K/V 投影压缩成极小的低秩潜在向量 c_KV 存入缓存，计算时再即时升维还原。',
    color: 'var(--color-success)',
    soft: 'var(--color-success-soft)',
  },
};

export function MoeAndMlaSvg({
  tokenType,
  kvMode,
}: {
  tokenType: MoeTokenType;
  kvMode: KvModeId;
}) {
  const route = MOE_ROUTES[tokenType];
  const kv = KV_SPECS[kvMode];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="Sparse MoE 稀疏专家路由与 MHA/GQA/MLA KV Cache 压缩对比图"
    >
      <defs>
        <marker id="l04-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      {/* Top Panel: Sparse MoE Router */}
      <rect x="16" y="14" width="608" height="232" rx="16" fill="var(--color-bg-nested)" />
      <text x="34" y="40" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        翼 ① Sparse MoE（条件计算）：总参 671B，每 Token 仅激活 37B（DeepSeek-V3）
      </text>
      <text x="34" y="60" fill="var(--color-accent)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        {route.label}（未选中专家直接跳过计算）
      </text>

      {/* Input Token -> Router */}
      <rect x="34" y="114" width="84" height="44" rx="10" fill="var(--color-accent)" />
      <text x="76" y="133" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="9.5" fontFamily={FONT}>
        当前 Token
      </text>
      <text x="76" y="149" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700" fontFamily={MONO}>
        {route.token}
      </text>

      <line x1="120" y1="136" x2="152" y2="136" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-arr)" />

      <rect x="158" y="106" width="96" height="60" rx="12" fill="var(--color-accent-soft)" />
      <text x="206" y="131" textAnchor="middle" fill="var(--color-accent)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        Router 门控
      </text>
      <text x="206" y="150" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" fontFamily={MONO}>
        Top-K 路由
      </text>

      {/* Shared Expert (always active) */}
      <line x1="254" y1="120" x2="294" y2="92" stroke="var(--color-success)" strokeWidth="2" />
      <rect x="298" y="72" width="128" height="40" rx="10" fill="var(--color-success-soft)" />
      <text x="362" y="90" textAnchor="middle" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        Shared 共享专家
      </text>
      <text x="362" y="104" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        常驻激活（通用常识）
      </text>

      {/* 8 Routed Experts Grid (2x4) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const ex = 298 + col * 78;
        const ey = 124 + row * 52;
        const isHit = route.active.includes(i);
        return (
          <g key={i}>
            {isHit && (
              <line
                x1="254"
                y1="142"
                x2={ex}
                y2={ey + 20}
                stroke="var(--color-accent)"
                strokeWidth="2"
                opacity="0.75"
              />
            )}
            <rect
              x={ex}
              y={ey}
              width="70"
              height="42"
              rx="10"
              fill={isHit ? 'var(--color-accent)' : 'var(--color-bg-surface)'}
            />
            <text
              x={ex + 35}
              y={ey + 19}
              textAnchor="middle"
              fill={isHit ? '#ffffff' : 'var(--color-text-muted)'}
              fontSize="11"
              fontWeight="700"
              fontFamily={MONO}
            >
              Exp #{i + 1}
            </text>
            <text
              x={ex + 35}
              y={ey + 34}
              textAnchor="middle"
              fill={isHit ? 'rgba(255,255,255,0.85)' : 'var(--color-text-muted)'}
              fontSize="9"
              fontFamily={FONT}
            >
              {isHit ? '激活计算' : '未激活跳过'}
            </text>
          </g>
        );
      })}

      {/* Load balance pill */}
      <rect x="438" y="72" width="166" height="40" rx="10" fill="var(--color-bg-surface)" />
      <text x="521" y="90" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        无辅助损失负载均衡
      </text>
      <text x="521" y="104" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        动态偏置防专家过载/闲死
      </text>

      {/* Bottom Panel: KV Cache Compression Comparison */}
      <rect x="16" y="260" width="608" height="186" rx="16" fill={kv.soft} />
      <text x="34" y="288" fill={kv.color} fontSize="13.5" fontWeight="700" fontFamily={FONT}>
        翼 ② 注意力 KV Cache 显存压缩：{kv.name}
      </text>
      <text x="606" y="288" textAnchor="end" fill={kv.color} fontSize="12" fontWeight="700" fontFamily={MONO}>
        {kv.ratio}
      </text>

      {/* Visual head/compression bar */}
      <rect x="34" y="306" width="572" height="58" rx="12" fill="var(--color-bg-nested)" />
      <text x="50" y="328" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        单 Token 驻留显存的 KV 体积对比（越短越能撑起高并发与长窗口）：
      </text>
      <rect x="50" y="338" width="540" height="16" rx="8" fill="var(--color-bg-surface)" />
      <rect
        x="50"
        y="338"
        width={Math.max(24, Math.round((kv.pct / 100) * 540))}
        height="16"
        rx="8"
        fill={kv.color}
      />

      <rect x="34" y="376" width="572" height="54" rx="12" fill="var(--color-bg-nested)" />
      <foreignObject x="48" y="382" width="544" height="44">
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '11.5px', lineHeight: '1.45', fontFamily: 'var(--font-sans)' }}>
          <strong style={{ color: 'var(--color-text-primary)' }}>机制原理：</strong>
          {kv.desc}
        </div>
      </foreignObject>
    </svg>
  );
}

/* ==========================================================================
   02. Test-Time Compute & RLVR (System 1 vs System 2 Thinking Budget)
   ========================================================================== */
export function ReasoningRlvrSvg({ budget }: { budget: ThinkingBudgetId }) {
  const isFast = budget === '0';
  const isMed = budget === '2k';

  const accuracy = isFast ? 34 : isMed ? 71 : 94;
  const latency = isFast ? '0.8s' : isMed ? '4.5s' : '18.2s';

  const steps = isFast
    ? [
        { tag: '直觉抢答', text: '直接按统计直觉顺口给出答案 → 遗漏边界条件，结论错误', tone: 'var(--color-danger)' },
      ]
    : isMed
      ? [
          { tag: '步骤拆解', text: '列出题目约束并按常规公式推进…', tone: 'var(--color-signal)' },
          { tag: '轻量校验', text: '检查基础算术，解决中等难度逻辑题；遇隐藏陷阱仍有遗漏', tone: 'var(--color-warning)' },
        ]
      : [
          { tag: '路径探索', text: '先尝试解法 A，展开中间推导步骤…', tone: 'var(--color-signal)' },
          { tag: '顿悟回溯', text: '代入边界条件验算 → 发现矛盾！主动推翻方案 A，切换方案 B', tone: 'var(--color-warning)' },
          { tag: '规则自验', text: '构造反例二次验算全部通过 → 输出高置信最终答案', tone: 'var(--color-success)' },
        ];

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="Test-Time Compute 思考预算缩放与 RLVR 可验证强化学习图解"
    >
      {/* Top: Live Thinking Trace */}
      <rect x="16" y="14" width="608" height="256" rx="16" fill="var(--color-bg-nested)" />
      <text x="34" y="42" fill="var(--color-text-primary)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
        Test-Time Scaling：用推理期思考时间换复杂题准确率（o1 / o3 / DeepSeek-R1）
      </text>

      {/* Metrics row */}
      <rect x="34" y="56" width="276" height="44" rx="10" fill="var(--color-bg-surface)" />
      <text x="48" y="83" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
        高难数学/代码通过率：
      </text>
      <text
        x="296"
        y="83"
        textAnchor="end"
        fill={isFast ? 'var(--color-danger)' : isMed ? 'var(--color-warning)' : 'var(--color-success)'}
        fontSize="14"
        fontWeight="700"
        fontFamily={MONO}
      >
        {accuracy}%
      </text>

      <rect x="326" y="56" width="278" height="44" rx="10" fill="var(--color-bg-surface)" />
      <text x="340" y="83" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="600" fontFamily={FONT}>
        思考预算 / 响应耗时：
      </text>
      <text x="590" y="83" textAnchor="end" fill="var(--color-accent)" fontSize="13" fontWeight="700" fontFamily={MONO}>
        {budget === '0' ? '0 tok' : budget.toUpperCase()} · {latency}
      </text>

      {/* Trace cards */}
      {steps.map((s, idx) => {
        const y = 114 + idx * 50;
        return (
          <g key={s.tag}>
            <rect x="34" y={y} width="570" height="42" rx="10" fill="var(--color-bg-surface)" />
            <rect x="44" y={y + 10} width="76" height="22" rx="11" fill={s.tone} />
            <text
              x="82"
              y={y + 25}
              textAnchor="middle"
              fill={
                s.tone === 'var(--color-success)' || s.tone === 'var(--color-warning)'
                  ? 'var(--color-bg-canvas)'
                  : '#ffffff'
              }
              fontSize="10.5"
              fontWeight="700"
              fontFamily={FONT}
            >
              {s.tag}
            </text>
            <text x="132" y={y + 25} fill="var(--color-text-primary)" fontSize="11.5" fontWeight="500" fontFamily={FONT}>
              {s.text}
            </text>
          </g>
        );
      })}

      {/* Bottom: Why RLVR changed the game */}
      <rect x="16" y="284" width="608" height="162" rx="16" fill="var(--color-accent-soft)" />
      <text x="34" y="314" fill="var(--color-accent)" fontSize="13.5" fontWeight="700" fontFamily={FONT}>
        底层引擎：RLVR（可验证奖励强化学习）取代纯主观人工打分
      </text>

      <rect x="34" y="330" width="274" height="100" rx="12" fill="var(--color-bg-nested)" />
      <text x="48" y="354" fill="var(--color-text-muted)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        旧范式 · RLHF（人类主观偏好）
      </text>
      <foreignObject x="48" y="362" width="246" height="62">
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '11px', lineHeight: '1.45', fontFamily: 'var(--font-sans)' }}>
          依赖人类标注排序；面对复杂代码或奥数证明，人自己也难快速判对错，易奖励“听起来像对”的废话。
        </div>
      </foreignObject>

      <rect x="324" y="330" width="282" height="100" rx="12" fill="var(--color-bg-nested)" />
      <text x="338" y="354" fill="var(--color-success)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        新范式 · RLVR + GRPO（客观自动裁判）
      </text>
      <foreignObject x="338" y="362" width="254" height="62">
        <div style={{ color: 'var(--color-text-secondary)', fontSize: '11px', lineHeight: '1.45', fontFamily: 'var(--font-sans)' }}>
          用编译器、单元测试、数学最终答案直接给 0/1 客观奖励；模型在数百万次探索中自发学会反思与纠错。
        </div>
      </foreignObject>
    </svg>
  );
}

/* ==========================================================================
   03. From Chatbox -> Function Calling -> Native Agentic Loop + MCP
   ========================================================================== */
export function AgentHandoffSvg({ era }: { era: AgentEraId }) {
  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="大模型从纯对话、单次工具调用演进到现代自主 Agent 循环的架构图"
    >
      <defs>
        <marker id="l04-ag-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
        </marker>
      </defs>

      <rect x="16" y="14" width="608" height="432" rx="16" fill="var(--color-bg-nested)" />

      {era === 'chat2022' && (
        <g>
          <rect x="34" y="32" width="572" height="54" rx="12" fill="var(--color-bg-surface)" />
          <text x="50" y="56" fill="var(--color-text-primary)" fontSize="14" fontWeight="700" fontFamily={FONT}>
            阶段 1（2022）· 纯文本聊天框：模型给建议，人类当搬运工
          </text>
          <text x="50" y="75" fill="var(--color-text-muted)" fontSize="11" fontFamily={FONT}>
            模型与外部环境完全隔离，无工具执行权限与运行反馈。
          </text>

          <rect x="54" y="138" width="132" height="72" rx="14" fill="var(--color-bg-surface)" />
          <text x="120" y="169" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            人类复制代码
          </text>
          <text x="120" y="191" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
            粘贴进对话框
          </text>

          <line x1="190" y1="174" x2="246" y2="174" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

          <rect x="252" y="138" width="136" height="72" rx="14" fill="var(--color-accent-soft)" />
          <text x="320" y="169" textAnchor="middle" fill="var(--color-accent)" fontSize="13" fontWeight="700" fontFamily={FONT}>
            纯文本 LLM
          </text>
          <text x="320" y="191" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
            盲猜一段修改建议
          </text>

          <line x1="392" y1="174" x2="448" y2="174" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

          <rect x="454" y="138" width="132" height="72" rx="14" fill="var(--color-bg-surface)" />
          <text x="520" y="169" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            人类跑测试
          </text>
          <text x="520" y="191" textAnchor="middle" fill="var(--color-danger)" fontSize="10.5" fontFamily={FONT}>
            报错后再手动贴回去
          </text>

          <rect x="34" y="264" width="572" height="156" rx="14" fill="var(--color-bg-surface)" />
          <text x="52" y="294" fill="var(--color-warning)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            核心瓶颈
          </text>
          <text x="52" y="322" fill="var(--color-text-secondary)" fontSize="12" fontFamily={FONT}>
            • 无法自己读取仓库文件、查日志或执行单元测试验证假设
          </text>
          <text x="52" y="348" fill="var(--color-text-secondary)" fontSize="12" fontFamily={FONT}>
            • 人类被迫充当“状态管理与执行循环”，复杂任务效率受限
          </text>
          <text x="52" y="374" fill="var(--color-text-muted)" fontSize="11.5" fontFamily={FONT}>
            • 下一步突破：让模型直接输出结构化工具调用协议（Function Calling）
          </text>
        </g>
      )}

      {era === 'fc2023' && (
        <g>
          <rect x="34" y="32" width="572" height="54" rx="12" fill="var(--color-signal-soft)" />
          <text x="50" y="56" fill="var(--color-signal)" fontSize="14" fontWeight="700" fontFamily={FONT}>
            阶段 2（2023–2024）· Function Calling：首次打通外部 API
          </text>
          <text x="50" y="75" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
            模型经专门微调与约束解码，可稳定输出 JSON 参数触发外部函数，但工具碎片化严重。
          </text>

          <rect x="54" y="126" width="164" height="90" rx="14" fill="var(--color-accent-soft)" />
          <text x="136" y="158" textAnchor="middle" fill="var(--color-accent)" fontSize="13" fontWeight="700" fontFamily={FONT}>
            LLM 输出工具调用
          </text>
          <text x="136" y="182" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={MONO}>
            {'{ name: "search",'}
          </text>
          <text x="136" y="198" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={MONO}>
            {'  args: { q: "..." } }'}
          </text>

          <line x1="222" y1="171" x2="278" y2="171" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

          <rect x="284" y="126" width="144" height="90" rx="14" fill="var(--color-signal-soft)" />
          <text x="356" y="160" textAnchor="middle" fill="var(--color-signal)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            业务胶水代码
          </text>
          <text x="356" y="184" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
            执行 API 并回填结果
          </text>

          <line x1="432" y1="171" x2="480" y2="171" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />

          <rect x="486" y="126" width="104" height="90" rx="14" fill="var(--color-bg-surface)" />
          <text x="538" y="164" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            生成回答
          </text>
          <text x="538" y="186" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
            1~2 步即结束
          </text>

          <rect x="34" y="252" width="572" height="168" rx="14" fill="var(--color-bg-surface)" />
          <text x="52" y="282" fill="var(--color-warning)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            新暴露的工程痛点
          </text>
          <text x="52" y="310" fill="var(--color-text-secondary)" fontSize="12" fontFamily={FONT}>
            • 每个应用都要为 Slack / GitHub / 数据库重写一遍适配接口（M×N 集成爆炸）
          </text>
          <text x="52" y="338" fill="var(--color-text-secondary)" fontSize="12" fontFamily={FONT}>
            • 多步执行时，长日志迅速撑爆上下文窗口、破坏 KV Cache 导致账单飙升
          </text>
          <text x="52" y="366" fill="var(--color-text-secondary)" fontSize="12" fontFamily={FONT}>
            • 缺少权限审批、OS 沙箱与崩溃恢复机制，不敢放权修改真实代码和数据库
          </text>
        </g>
      )}

      {era === 'agent2026' && (
        <g>
          <rect x="34" y="32" width="572" height="54" rx="12" fill="var(--color-success-soft)" />
          <text x="50" y="56" fill="var(--color-success)" fontSize="14" fontWeight="700" fontFamily={FONT}>
            阶段 3（2025–2026）· 推理 + Agentic RL + MCP = 现代 Agent 运行时
          </text>
          <text x="50" y="75" fill="var(--color-text-secondary)" fontSize="11" fontFamily={FONT}>
            模型在训练期已学会多轮工具试错；工程侧用 Harness 补齐状态、缓存、并发与安全护栏。
          </text>

          {/* ReAct Loop Box */}
          <rect x="34" y="104" width="572" height="148" rx="14" fill="var(--color-accent-soft)" />
          <text x="52" y="128" fill="var(--color-accent)" fontSize="12" fontWeight="700" fontFamily={MONO}>
            AGENT HARNESS LOOP（Claude Code · DeepSeek Harness）
          </text>

          {[
            { x: 52, t: '1. 推理规划', s: 'Extended Thinking' },
            { x: 194, t: '2. 并发调工具', s: 'Read/Bash/MCP' },
            { x: 336, t: '3. 观察验真', s: '跑单测看真实报错' },
            { x: 478, t: '4. 持续迭代', s: '直到目标达成' },
          ].map((n, idx) => (
            <g key={n.t}>
              <rect x={n.x} y="144" width="112" height="62" rx="12" fill="var(--color-bg-nested)" />
              <text x={n.x + 56} y="170" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
                {n.t}
              </text>
              <text x={n.x + 56} y="190" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={MONO}>
                {n.s}
              </text>
              {idx < 3 && (
                <line x1={n.x + 114} y1="175" x2={n.x + 138} y2="175" stroke="var(--color-accent)" strokeWidth="2" markerEnd="url(#l04-ag-arr)" />
              )}
            </g>
          ))}

          {/* Feedback loop arrow */}
          <path
            d="M 534 210 L 534 234 L 108 234 L 108 212"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="2"
            strokeDasharray="4 3"
            markerEnd="url(#l04-ag-arr)"
          />

          {/* 4 Engineering Pillars Hand-off */}
          <text x="34" y="280" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
            为什么强模型依然离不开下篇 00–07 的 Agent Harness 工程底座？
          </text>
          {[
            { x: 34, y: 294, code: '01', name: '执行与事件持久化', desc: '并发调度 + 断电恢复' },
            { x: 326, y: 294, code: '02', name: '上下文与 KV Cache 护栏', desc: '前缀锁定 + 5 级压缩防爆费' },
            { x: 34, y: 366, code: '03/04', name: 'MCP / PTC 与 OS 沙箱', desc: '统一工具生态 + 高危审批' },
            { x: 326, y: 366, code: '05–07', name: '记忆 · 多代理 · 回放评测', desc: '按需加载 + 零费回归测试' },
          ].map((p) => (
            <g key={p.code}>
              <rect x={p.x} y={p.y} width="280" height="58" rx="12" fill="var(--color-bg-surface)" />
              <rect x={p.x + 12} y={p.y + 15} width="46" height="26" rx="13" fill="var(--color-signal-soft)" />
              <text x={p.x + 35} y={p.y + 32} textAnchor="middle" fill="var(--color-signal)" fontSize="11" fontWeight="700" fontFamily={MONO}>
                {p.code}
              </text>
              <text x={p.x + 68} y={p.y + 26} fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
                {p.name}
              </text>
              <text x={p.x + 68} y={p.y + 44} fill="var(--color-text-muted)" fontSize="10.5" fontFamily={FONT}>
                {p.desc}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

/* ==========================================================================
   04. 2017–2026 Ten-Year Causal Panorama Timeline
   ========================================================================== */
export interface DecadeNode {
  id: string;
  year: string;
  shortLabel: string;
  title: string;
  tag: 'arch' | 'train' | 'agent';
  era: string;
  solved: string;
  breakthrough: string;
  nextTrigger: string;
}

export const DECADE_NODES: DecadeNode[] = [
  {
    id: '2017-transformer',
    year: '2017',
    shortLabel: 'Transformer',
    title: 'Transformer',
    tag: 'arch',
    era: '第一阶段 · 架构奠基',
    solved: '打破 RNN 串行依赖与长距离梯度消失，首次让整句并行吃满 GPU。',
    breakthrough: '《Attention Is All You Need》提出 Self-Attention、Multi-Head 与位置编码。',
    nextTrigger: '社区分裂出 BERT / T5 / GPT 三条路线，探索预训练范式。',
  },
  {
    id: '2018-gpt1-bert',
    year: '2018',
    shortLabel: 'GPT-1/BERT',
    title: 'GPT-1 / BERT',
    tag: 'train',
    era: '第一阶段 · 架构奠基',
    solved: '解决每个 NLP 任务从零训练缺标注数据的困境。',
    breakthrough: '确立“大规模无监督预训练 + 下游微调”范式；GPT-1 押注纯 Decoder 路线。',
    nextTrigger: '每换任务都要 Fine-tune 太重，OpenAI 尝试扩大规模测试零样本泛化。',
  },
  {
    id: '2019-gpt2',
    year: '2019',
    shortLabel: 'GPT-2',
    title: 'GPT-2（Zero-Shot 初现）',
    tag: 'train',
    era: '第一阶段 · 架构奠基',
    solved: '验证模型无需针对单一任务微调，仅靠提示文本即可完成翻译与摘要。',
    breakthrough: '参数扩大至 1.5B（13×），首次展现零样本泛化与规模化潜力。',
    nextTrigger: '零样本准确率仍有限且偏重文本续写，推动更大规模的 GPT-3 实验。',
  },
  {
    id: '2020-gpt3',
    year: '2020',
    shortLabel: 'GPT-3',
    title: 'GPT-3 & Scaling Laws',
    tag: 'train',
    era: '第一阶段 · 架构奠基',
    solved: '摆脱任务微调束缚，验证 175B 规模下的 In-Context Learning 涌现。',
    breakthrough: 'Scaling Laws 确立幂律规律，Few-Shot 上下文学习逼近专门微调模型。',
    nextTrigger: '暴露“只会续写不听指令、幻觉、长文位置外推弱”等问题。',
  },
  {
    id: '2021-rope-lora',
    year: '2021',
    shortLabel: 'RoPE/LoRA',
    title: 'RoPE 旋转编码 & LoRA 微调',
    tag: 'arch',
    era: '第二阶段 · 长文与适配基建',
    solved: '攻克绝对位置外推崩溃与百亿模型全参微调显存门槛过高的难题。',
    breakthrough: 'RoPE 用相对旋转奠定长上下文基石；LoRA 低秩适配让消费级显卡可微调大模型。',
    nextTrigger: '结合 2022 年 FlashAttention 与 RLHF，大模型正式迈向实用爆发。',
  },
  {
    id: '2022-rlhf-flash',
    year: '2022',
    shortLabel: 'ChatGPT',
    title: 'Chinchilla / FlashAttn / ChatGPT',
    tag: 'train',
    era: '第二阶段 · 对齐与破壁',
    solved: '同时攻克“基座不听指令”“数据配比失衡”和“O(N²) 显存墙”三座大山。',
    breakthrough: 'RLHF 三步对齐引爆 ChatGPT；Chinchilla 确立 20:1 配比；FlashAttention 开启长上下文。',
    nextTrigger: 'RLHF 训练太重且闭源垄断，催生 DPO 与开源权重爆发。',
  },
  {
    id: '2023-gpt4-open',
    year: '2023',
    shortLabel: 'GPT-4/DPO',
    title: 'GPT-4 / LLaMA 2 / DPO / Mixtral',
    tag: 'arch',
    era: '第二阶段 · 对齐与破壁',
    solved: '降低对齐与部署门槛，打破闭源垄断并首次接入结构化工具调用。',
    breakthrough: 'GPT-4 + Function Calling；DPO 去奖励模型；LLaMA 2 & Mixtral MoE 引爆开源。',
    nextTrigger: '纯密集模型推理显存与长上下文带宽吃紧，亟需 KV 压缩与原生多模态。',
  },
  {
    id: '2024-mla-o1-v3',
    year: '2024',
    shortLabel: 'V3 / o1',
    title: 'Claude 3.5 / DeepSeek-V3 / o1',
    tag: 'arch',
    era: '第三阶段 · 高效与推理拐点',
    solved: '攻克千亿模型成本墙与“预训练数据见顶”焦虑，代码能力跃过实用线。',
    breakthrough: 'DeepSeek-V2/V3 推出 MLA 与 671B/37B 稀疏 MoE；OpenAI o1 开辟 Test-Time 推理缩放。',
    nextTrigger: '闭源推理黑盒引发全球追问：能否用纯开源 RL 复现并公开思维链？',
  },
  {
    id: '2025-r1-reasoning',
    year: '2025',
    shortLabel: 'R1 / o3',
    title: 'DeepSeek-R1 / Gemini 2.5 / Qwen 3 / o3',
    tag: 'agent',
    era: '第四阶段 · 推理普及与 Agentic',
    solved: '把深度推理从昂贵闭源黑盒变成普惠标配，开源全面追平闭源旗舰。',
    breakthrough: 'R1 用 GRPO + RLVR 开源推理范式；各旗舰将思考链与代码工具深度融合。',
    nextTrigger: '单次解题已接近饱和，焦点全面转向跨小时自主执行的编程与通用 Agent。',
  },
  {
    id: '2026-agentic-mcp',
    year: '2026',
    shortLabel: 'MCP/Agent',
    title: 'MCP 标准化 & 长程 Agentic RL',
    tag: 'agent',
    era: '第四阶段 · 推理普及与 Agentic',
    solved: '打通“强推理模型”与“真实软件/终端环境”之间的最后一公里。',
    breakthrough: 'MCP 成为统一工具接口标准；Agentic RL 在真实终端与沙箱闭环训练长程自纠错。',
    nextTrigger: '直接衔接下篇 00–07：构建高可靠、低成本、可观测的现代 Agent 运行时！',
  },
];

export function DecadeTimelineSvg({
  filter,
  selectedId,
  onSelect,
}: {
  filter: TimelineFilterId;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const visible = DECADE_NODES.filter((n) => filter === 'all' || n.tag === filter);
  const active = DECADE_NODES.find((n) => n.id === selectedId) ?? visible[0] ?? DECADE_NODES[0];

  const tagColor = (t: DecadeNode['tag']) =>
    t === 'arch'
      ? 'var(--color-accent)'
      : t === 'train'
        ? 'var(--color-signal)'
        : 'var(--color-success)';

  return (
    <svg
      viewBox="0 0 640 460"
      className="h-full w-full"
      role="img"
      aria-label="2017 至 2026 大模型十年演进全景交互时间轴"
    >
      <rect x="16" y="14" width="608" height="218" rx="16" fill="var(--color-bg-nested)" />
      <text x="34" y="42" fill="var(--color-text-primary)" fontSize="13" fontWeight="700" fontFamily={FONT}>
        2017 → 2026 十年演进主轴（点击任意年份节点查看因果链）
      </text>

      {/* Horizontal spine */}
      <line x1="48" y1="126" x2="592" y2="126" stroke="var(--color-border-strong)" strokeWidth="3" strokeLinecap="round" />

      {/* Era bands */}
      {[
        { x: 34, w: 184, label: '架构与规模奠基', c: 'var(--color-accent-soft)' },
        { x: 224, w: 152, label: '对齐与长文破壁', c: 'var(--color-signal-soft)' },
        { x: 382, w: 224, label: '稀疏提效 · 推理 · Agentic', c: 'var(--color-success-soft)' },
      ].map((b) => (
        <g key={b.label}>
          <rect x={b.x} y="56" width={b.w} height="22" rx="11" fill={b.c} />
          <text x={b.x + b.w / 2} y="71" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
            {b.label}
          </text>
        </g>
      ))}

      {/* Clickable 10-Year Nodes (2017..2026) */}
      {DECADE_NODES.map((node, idx) => {
        const cx = 52 + idx * 59.5;
        const isMatch = filter === 'all' || node.tag === filter;
        const isSel = node.id === active.id;
        const color = tagColor(node.tag);
        const staggerBelow = idx % 2 === 0;
        return (
          <g
            key={node.id}
            onClick={() => onSelect(node.id)}
            style={{ cursor: 'pointer', opacity: isMatch ? 1 : 0.25 }}
          >
            {isSel && <circle cx={cx} cy="126" r="15" fill={color} opacity="0.22" />}
            <circle cx={cx} cy="126" r={isSel ? 9 : 6.5} fill={color} />
            <text
              x={cx}
              y="104"
              textAnchor="middle"
              fill={isSel ? color : 'var(--color-text-primary)'}
              fontSize="10.5"
              fontWeight="700"
              fontFamily={MONO}
            >
              {node.year}
            </text>
            <text
              x={cx}
              y={staggerBelow ? 156 : 178}
              textAnchor="middle"
              fill={isSel ? 'var(--color-text-primary)' : 'var(--color-text-muted)'}
              fontSize="9.5"
              fontWeight={isSel ? '700' : '500'}
              fontFamily={FONT}
            >
              {node.shortLabel}
            </text>
          </g>
        );
      })}

      {/* Legend */}
      <circle cx="44" cy="216" r="4" fill="var(--color-accent)" />
      <text x="54" y="220" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        架构突破
      </text>
      <circle cx="122" cy="216" r="4" fill="var(--color-signal)" />
      <text x="132" y="220" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        训练与对齐
      </text>
      <circle cx="212" cy="216" r="4" fill="var(--color-success)" />
      <text x="222" y="220" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        推理与 Agent
      </text>

      {/* Bottom Causal Inspector for Selected Milestone */}
      <rect x="16" y="246" width="608" height="200" rx="16" fill="var(--color-bg-nested)" />
      <rect x="34" y="264" width="64" height="26" rx="13" fill={tagColor(active.tag)} />
      <text
        x="66"
        y="281"
        textAnchor="middle"
        fill={active.tag === 'agent' ? 'var(--color-bg-canvas)' : '#ffffff'}
        fontSize="12"
        fontWeight="700"
        fontFamily={MONO}
      >
        {active.year}
      </text>
      <text x="110" y="282" fill="var(--color-text-primary)" fontSize="14.5" fontWeight="700" fontFamily={FONT}>
        {active.title}
      </text>
      <text x="606" y="281" textAnchor="end" fill="var(--color-text-muted)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        {active.era}
      </text>

      {[
        { y: 302, label: '解决什么问题', text: active.solved, bg: 'var(--color-bg-surface)', color: 'var(--color-text-primary)' },
        { y: 348, label: '核心技术突破', text: active.breakthrough, bg: 'var(--color-accent-soft)', color: 'var(--color-accent)' },
        { y: 394, label: '催生下一跃迁', text: active.nextTrigger, bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
      ].map((row) => (
        <g key={row.label}>
          <rect x="34" y={row.y} width="572" height="38" rx="10" fill={row.bg} />
          <text x="48" y={row.y + 23} fill={row.color} fontSize="11" fontWeight="700" fontFamily={FONT}>
            {row.label}：
          </text>
          <text x="134" y={row.y + 23} fill="var(--color-text-secondary)" fontSize="11.5" fontFamily={FONT}>
            {row.text}
          </text>
        </g>
      ))}
    </svg>
  );
}
