import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   13.1 Observability Fundamentals: Why 4 Data Layers & How They Link (920 × 418)
   ========================================================================== */
export function ObservabilityFundamentalsSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  const arrAccent = `p07-fnd-acc-${uid}`;

  return (
    <svg
      viewBox="0 0 920 418"
      className="h-auto w-full select-none"
      role="img"
      aria-label="可观测基础图解：上方展示一次多轮 Agent 任务为何不能只靠单条日志，下方展示指标、事件、链路追踪与本地会话日志四类数据的职责分工与关联方式"
    >
      <defs>
        <marker id={arrAccent} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
      </defs>

      {/* Top Strip: One Agent Task Flow */}
      <rect x="16" y="10" width="888" height="86" rx="14" fill="var(--color-bg-nested)" />
      <text x="32" y="33" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        一次「修登录 Bug」任务横跨多轮推理、工具执行与人工确认——从入口生成唯一关联 ID，同步写入四类记录
      </text>

      {[
        { x: 32, w: 176, label: '1 · 收到用户提问', sub: '生成 prompt.id (UUID)' },
        { x: 234, w: 184, label: '2 · 多轮模型调用', sub: '流式生成 + Token/缓存用量' },
        { x: 444, w: 196, label: '3 · 工具执行与审批', sub: '读文件 / 弹窗确认 / 跑命令' },
        { x: 666, w: 222, label: '4 · 压缩与结果写回', sub: '追加持久化日志 + 保留逻辑父指针' },
      ].map((step, idx) => (
        <g key={step.label}>
          <rect x={step.x} y="46" width={step.w} height="38" rx="9" fill="var(--color-bg-surface)" />
          <text x={step.x + 10} y="62" fill={accent} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
            {step.label}
          </text>
          <text x={step.x + 10} y="77" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            {step.sub}
          </text>
          {idx < 3 && (
            <line
              x1={step.x + step.w}
              y1="65"
              x2={step.x + step.w + 22}
              y2="65"
              stroke={accent}
              strokeWidth="1.4"
              markerEnd={`url(#${arrAccent})`}
            />
          )}
        </g>
      ))}

      {/* 2x2 Four Data Layers */}
      {[
        {
          x: 16,
          y: 110,
          badge: '第 1 类 · 汇总指标（Metrics）',
          tone: cc,
          soft: ccSoft,
          question: '回答「总账与趋势」：本月总费用、总 Token、代码改动行数',
          impl: 'Claude Code 注册 8 个 delta 计数器；采用计数器而非瞬时值，对丢包与重启更稳健',
          link: '关联规则：聚合层刻意拒绝 prompt.id，app.version 默认关闭（防止时序库高基数膨胀）',
        },
        {
          x: 468,
          y: 110,
          badge: '第 2 类 · 明细事件（Events）',
          tone: accent,
          soft: accentSoft,
          question: '回答「某次动作」：某次提问打了哪几次 API、谁批准了某条命令',
          impl: '同一处代码同时发送内部 tengu_* 与客户 OTel 事件（api_request / tool_decision 等）',
          link: '关联规则：每条事件带 prompt.id 归拢单次任务，带递增 event.sequence 恢复发送次序',
        },
        {
          x: 16,
          y: 262,
          badge: '第 3 类 · 链路追踪（Traces / Spans）',
          tone: dsh,
          soft: dshSoft,
          question: '回答「耗时与因果」：这 8 步里究竟哪一步最慢、卡在模型还是等人',
          impl: '建立 6 类 Span 调用树（interaction → llm_request / tool / blocked / exec / hook）',
          link: '关联规则：不靠 prompt.id，靠 AsyncLocalStorage 维护父子归属关系（默认关闭，需显式开启）',
        },
        {
          x: 468,
          y: 262,
          badge: '第 4 类 · 本地会话日志（JSONL / Event Log）',
          tone: ok,
          soft: okSoft,
          question: '回答「完整复盘」：不开任何外部监控后端，也能还原整场会话过程',
          impl: 'CC 写本地 JSONL，DSH 维护只追加本地会话日志（ledger 镜像 + ops 运行告警）',
          link: '关联规则：工具结果 parentUuid 指向发起调用的 assistant；压缩留 logicalParentUuid',
        },
      ].map((card) => (
        <g key={card.badge}>
          <rect x={card.x} y={card.y} width="436" height="142" rx="14" fill="var(--color-bg-nested)" />
          <rect x={card.x + 14} y={card.y + 12} width="224" height="22" rx="7" fill={card.soft} />
          <text x={card.x + 24} y={card.y + 26.5} fill={card.tone} fontSize="9.7" fontWeight="800" fontFamily={FONT}>
            {card.badge}
          </text>

          <rect x={card.x + 14} y={card.y + 42} width="408" height="88" rx="10" fill="var(--color-bg-surface)" />
          <text x={card.x + 26} y={card.y + 62} fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
            {card.question}
          </text>
          <text x={card.x + 26} y={card.y + 84} fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            {card.impl}
          </text>
          <line
            x1={card.x + 26}
            y1={card.y + 98}
            x2={card.x + 410}
            y2={card.y + 98}
            stroke="var(--color-border-subtle)"
            strokeWidth="1"
          />
          <text x={card.x + 26} y={card.y + 117} fill={card.tone} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
            {card.link}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   13.2 Core Debugging Dimensions: Latency, Cost, Permissions & Long-Horizon (920 × 542)
   ========================================================================== */
export function DebugAttributionSvg() {
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';

  return (
    <svg
      viewBox="0 0 920 542"
      className="h-auto w-full select-none"
      role="img"
      aria-label="核心排障视角图解：上方展示一次 14.6 秒交互的 Span 耗时瀑布及并发与长任务追踪；下方展示 4 类 Token 跨恢复累加计费与权限决策四路扇出"
    >
      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="10" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        耗时拆分、成本统计与权限审计：分离人工等待耗时 · 4 类 Token 分价统计 · 记录权限放行来源
      </text>

      {/* ==================== TOP ROW: Latency Waterfall + Concurrency/Long-Horizon ==================== */}
      <rect x="16" y="54" width="540" height="250" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="78" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        1 · 耗时拆分：一次 14.6 秒任务的 Span 调用树
      </text>
      <text x="32" y="94" fill="var(--color-text-muted)" fontSize="8.9" fontFamily={FONT}>
        把等待人工确认从工具耗时里剥离，避免把 0.4 秒的命令误判为 12.8 秒性能退化
      </text>

      <rect x="30" y="104" width="512" height="186" rx="11" fill="var(--color-bg-surface)" />
      <line x1="176" y1="125" x2="524" y2="125" stroke="var(--color-border-strong)" strokeWidth="1" />
      {[
        { x: 176, label: '0s' },
        { x: 292, label: '5s' },
        { x: 408, label: '10s' },
        { x: 524, label: '15s' },
      ].map((t) => (
        <g key={t.label}>
          <line x1={t.x} y1="122" x2={t.x} y2="278" stroke="var(--color-border-subtle)" strokeWidth="1" strokeDasharray="2 3" />
          <text x={t.x} y="119" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={MONO}>
            {t.label}
          </text>
        </g>
      ))}

      {/* Row 1 */}
      <text x="42" y="148" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
        interaction
      </text>
      <rect x="176" y="135" width="338" height="18" rx="5" fill="var(--color-signal-soft)" />
      <text x="184" y="147.5" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        根 Span · 端到端总耗时 14.6s（经 AsyncLocalStorage 传递）
      </text>

      {/* Row 2 */}
      <text x="42" y="176" fill="var(--color-text-secondary)" fontSize="9" fontFamily={MONO}>
        ├─ llm_request
      </text>
      <rect x="178" y="163" width="42" height="18" rx="5" fill={ccSoft} />
      <text x="226" y="175.5" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        1.8s（带 4 类 Token 与费用）
      </text>

      {/* Row 3 */}
      <text x="42" y="204" fill="var(--color-text-secondary)" fontSize="9" fontFamily={MONO}>
        ├─ tool (Bash)
      </text>
      <rect x="220" y="191" width="294" height="18" rx="5" fill={ccSoft} />
      <text x="228" y="203.5" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        工具总耗时 12.8s（含确认 + 执行）
      </text>

      {/* Row 4 */}
      <text x="42" y="232" fill={warn} fontSize="8.9" fontWeight="700" fontFamily={MONO}>
        │  ├─ blocked
      </text>
      <rect x="222" y="219" width="280" height="18" rx="5" fill={warnSoft} stroke={warn} strokeWidth="1" />
      <text x="362" y="231.5" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        tool.blocked_on_user · 等待用户确认 12.4s
      </text>

      {/* Row 5 */}
      <text x="42" y="260" fill={ok} fontSize="8.9" fontWeight="700" fontFamily={MONO}>
        │  └─ execution
      </text>
      <rect x="503" y="247" width="11" height="18" rx="4" fill={ok} />
      <text x="496" y="259.5" textAnchor="end" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        实际执行仅 0.4s →
      </text>

      <text x="42" y="281" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        hook Span 仅在 beta 详细追踪下记录；活跃 Span 挂 WeakRef + 30 分钟后台回收防内存泄漏
      </text>

      {/* Top Right: Concurrency + Long-Horizon */}
      <rect x="568" y="54" width="336" height="250" rx="16" fill="var(--color-bg-nested)" />
      <text x="582" y="78" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        并发子请求与长任务追踪
      </text>

      <rect x="582" y="92" width="308" height="92" rx="10" fill="var(--color-bg-surface)" />
      <text x="594" y="111" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        并发模型请求显式传 Span 句柄
      </text>
      <text x="594" y="130" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        主回复、话题分类、路径抽取并发执行时，回调必须显式传入
      </text>
      <text x="594" y="147" fill="var(--color-text-primary)" fontSize="8.6" fontWeight="700" fontFamily={MONO}>
        endLLMRequestSpan(llmSpan, metrics)
      </text>
      <text x="594" y="166" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
        避免隐式读取“最近打开的 Span”造成 Token 与延迟错配
      </text>

      <rect x="582" y="194" width="308" height="96" rx="10" fill="var(--color-bg-surface)" />
      <text x="594" y="213" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        跨轮长任务与子会话 Fork 串联（承接第 12 章）
      </text>
      <text x="594" y="233" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • Claude Code：/goal 累计 goal_status，/loop 记录调度事件
      </text>
      <text x="594" y="252" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • DeepSeek Harness：记录 session.parent_id 与 seed_length，
      </text>
      <text x="604" y="269" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        默认实时捕获只报子会话后缀，按需导出可区分继承前缀
      </text>

      {/* ==================== BOTTOM ROW: Cost Accounting + Permission Audit ==================== */}
      <rect x="16" y="316" width="438" height="214" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="340" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        2 · 成本统计：按模型 × 4 类 Token 逐次累加并跨 /resume 续算
      </text>

      {[
        { x: 30, y: 354, label: 'input_tokens', desc: '未命中缓存新输入（基准单价）', tone: cc, bg: ccSoft },
        { x: 240, y: 354, label: 'cache_creation', desc: '写入前缀缓存（高于基准输入）', tone: warn, bg: warnSoft },
        { x: 30, y: 406, label: 'cache_read', desc: '命中缓存（远低于基准输入）', tone: ok, bg: okSoft },
        { x: 240, y: 406, label: 'output_tokens', desc: '生成回复与思维链（输出单价）', tone: accent, bg: accentSoft },
      ].map((item) => (
        <g key={item.label}>
          <rect x={item.x} y={item.y} width="200" height="44" rx="9" fill="var(--color-bg-surface)" />
          <rect x={item.x + 8} y={item.y + 8} width="96" height="16" rx="5" fill={item.bg} />
          <text x={item.x + 56} y={item.y + 19} textAnchor="middle" fill={item.tone} fontSize="8.1" fontWeight="800" fontFamily={MONO}>
            {item.label}
          </text>
          <text x={item.x + 8} y={item.y + 37} fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            {item.desc}
          </text>
        </g>
      ))}

      <rect x="30" y="460" width="410" height="58" rx="10" fill={okSoft} />
      <text x="42" y="479" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        联动第 7 章前缀缓存排查，内部派生调用单独计费
      </text>
      <text x="42" y="497" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        cache_read 骤降立刻定位缓存失效点；状态存项目配置，/resume 接着累计
      </text>
      <text x="42" y="511" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        终端随时通过 /cost 查看按模型细分的实时消耗与代码改动行数
      </text>

      {/* Bottom Right: Permission Decision 4-Way Fanout */}
      <rect x="466" y="316" width="438" height="214" rx="16" fill="var(--color-bg-nested)" />
      <text x="482" y="340" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        3 · 权限审计：logPermissionDecision 唯一出口四路扇出
      </text>

      <rect x="480" y="352" width="410" height="44" rx="9" fill={ccSoft} />
      <text x="492" y="370" fill={cc} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        结构化记录放行/拒绝来源（source）与确认框等待毫秒数：
      </text>
      <text x="492" y="387" fill="var(--color-text-secondary)" fontSize="7.4" fontFamily={MONO}>
        config | hook | user_temporary | user_permanent | classifier | user_reject | user_abort
      </text>

      {[
        { x: 480, y: 404, title: '① 内部分析事件', desc: '按来源分事件名，统计审批通过与拒绝率' },
        { x: 690, y: 404, title: '② 编辑决策计数器', desc: '累计代码编辑工具的批准/拒绝数' },
        { x: 480, y: 464, title: '③ 回写工具上下文', desc: '给 blocked_on_user Span 标明来源' },
        { x: 690, y: 464, title: '④ 客户 OTel 事件', desc: '发出 tool_decision 供安全审计复盘' },
      ].map((card) => (
        <g key={card.title}>
          <rect x={card.x} y={card.y} width="200" height="52" rx="9" fill="var(--color-bg-surface)" />
          <text x={card.x + 10} y={card.y + 20} fill={cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
            {card.title}
          </text>
          <text x={card.x + 10} y={card.y + 39} fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            {card.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   13.3 Production Telemetry Governance: Channel Isolation & Privacy (920 × 546)
   Retains interactive toggle: Normal export vs Fault / Leak interception
   ========================================================================== */
export type PrivacySimMode = 'normal' | 'fault';

export function TelemetryPrivacyGovernanceSvg({ mode = 'normal' }: { mode?: PrivacySimMode }) {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrCC = `p07-priv-cc-${uid}`;
  const arrDSH = `p07-priv-dsh-${uid}`;
  const arrDanger = `p07-priv-err-${uid}`;
  const isFault = mode === 'fault';

  return (
    <svg
      viewBox="0 0 920 546"
      className="h-auto w-full select-none"
      role="img"
      aria-label="生产上报治理与隐私脱敏图解：上方展示轻重双通道物理隔离与低开销控制；下方展示 Claude Code 默认只传元数据、编译期类型检查与子进程密钥剥离，以及 DeepSeek Harness 反馈后授权与 fail-closed 脱敏流水线"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="10" fill={isFault ? dangerSoft : 'var(--color-bg-nested)'} />
      <text
        x="460"
        y="31"
        textAnchor="middle"
        fill={isFault ? danger : 'var(--color-text-primary)'}
        fontSize="11.2"
        fontWeight="700"
        fontFamily={FONT}
      >
        {isFault
          ? '异常拦截演练：误传裸路径、CI 子进程读取凭证或脱敏插件抛异常时，防线原地阻断外发'
          : '遥测上报的两条底线：通道隔离不拖慢主循环 · 靠机制防源码与密钥泄漏'}
      </text>

      {/* ==================== SECTION A: Channel Isolation & Low Overhead ==================== */}
      <rect x="16" y="54" width="888" height="148" rx="16" fill="var(--color-bg-nested)" />
      <text x="30" y="77" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        1 · 传输通道隔离与低开销控制（防止大日志堵死轻量埋点，防止观测设施拖慢主循环）
      </text>

      {/* Left: DSH Shared Factory + 2 Channels */}
      <rect x="30" y="88" width="166" height="100" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="108" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        DSH · ctx.otel 共享工厂
      </text>
      <text x="42" y="128" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        单独挂载零副作用：
      </text>
      <text x="42" y="145" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        不连网 / 不建全局 Provider
      </text>
      <text x="42" y="162" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        关闭导出器自观测指标
      </text>
      <text x="42" y="179" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={MONO}>
        显式传入目标与超时
      </text>

      <line x1="196" y1="138" x2="216" y2="138" stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />

      <rect x="220" y="88" width="194" height="100" rx="10" fill="var(--color-bg-surface)" />
      <text x="232" y="108" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        通道 A · 产品埋点
      </text>
      <text x="232" y="127" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 仅标量字段，不含正文/凭证
      </text>
      <text x="232" y="144" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 512 条/批 · 队列 2048 · 30s
      </text>
      <text x="232" y="161" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 退出最多等 21s，同步入队即返
      </text>
      <text x="232" y="179" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        Web 端不采集，桌面端显式提交
      </text>

      <rect x="426" y="88" width="212" height="100" rx="10" fill={dshSoft} stroke={dsh} strokeWidth="1" />
      <text x="438" y="108" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        通道 B · 会话日志（独立队列）
      </text>
      <text x="438" y="127" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 独立连接，不堵通道 A 轻量统计
      </text>
      <text x="438" y="144" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 拆 ledger 镜像与 ops 告警
      </text>
      <text x="438" y="161" fill={dsh} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
        • 单次请求上限 4 MB，超限拒收不截断
      </text>
      <text x="438" y="179" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        默认逐条发 / 批 128 条·1 MB·1s
      </text>

      {/* Right: CC Low Overhead */}
      <rect x="650" y="88" width="240" height="100" rx="10" fill="var(--color-bg-surface)" />
      <text x="662" y="108" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        CC · 冷启动与运行开销控制
      </text>
      <text x="662" y="127" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 1.2 MB OTLP 导出器按协议动态 import
      </text>
      <text x="662" y="144" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 组织 opt-out 1h 内存 + 24h 磁盘缓存
      </text>
      <text x="662" y="161" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 非必要流量关闭时直接在消费端停发
      </text>
      <text x="662" y="179" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        • 内部追踪在外部构建中编译期裁除
      </text>

      {/* ==================== SECTION B1: Claude Code Privacy ==================== */}
      <rect x="16" y="212" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="224" width="96" height="22" rx="11" fill={ccSoft} />
      <text x="78" y="238.5" textAnchor="middle" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="136" y="239" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        2 · 隐私防线：默认只传元数据 + TS 编译期检查 + 不可信 CI 子进程密钥剥离
      </text>

      <rect x="30" y="256" width="166" height="98" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="276" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        本机敏感数据
      </text>
      <text x="42" y="295" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 提示词与模型思考原文
      </text>
      <text x="42" y="313" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 工具参数、代码与路径
      </text>
      <text x="42" y="331" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 23 个高危凭据环境变量
      </text>
      <text x="42" y="347" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        （含 4 个 OTLP Header 密钥）
      </text>

      <line x1="196" y1="305" x2="216" y2="305" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="220" y="256" width="206" height="98" rx="10" fill={ccSoft} />
      <text x="232" y="276" fill={cc} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        防线 1 · 正文开关默认全关
      </text>
      <text x="232" y="295" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        默认只发长度、耗时、Token、状态
      </text>
      <text x="232" y="313" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        正文须显式开 OTEL_LOG_* 开关
      </text>
      <text x="232" y="331" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        提示词替换为 &lt;REDACTED&gt;
      </text>
      <text x="232" y="347" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        思考原文外部版本永不导出
      </text>

      <line
        x1="426"
        y1="305"
        x2="446"
        y2="305"
        stroke={isFault ? danger : cc}
        strokeWidth="1.5"
        markerEnd={`url(#${isFault ? arrDanger : arrCC})`}
      />

      <rect
        x="450"
        y="256"
        width="212"
        height="98"
        rx="10"
        fill={isFault ? dangerSoft : 'var(--color-bg-surface)'}
        stroke={isFault ? danger : 'none'}
        strokeWidth={isFault ? '1.2' : '0'}
      />
      <text x="462" y="276" fill={isFault ? danger : 'var(--color-text-primary)'} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        防线 2 · 编译期类型检查
      </text>
      {isFault ? (
        <>
          <text x="462" y="296" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            ✕ 模拟：埋点误传裸文件路径 string
          </text>
          <text x="462" y="314" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            logEvent 仅收 boolean / number，
          </text>
          <text x="462" y="331" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            必须显式核验断言，CI 直接报编译错
          </text>
          <text x="462" y="347" fill={danger} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
            合入前即拦截，不依赖人工排查
          </text>
        </>
      ) : (
        <>
          <text x="462" y="295" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            logEvent 拒绝普通 string 入参
          </text>
          <text x="462" y="313" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            受控敏感名标 _PROTO_ 进专列
          </text>
          <text x="462" y="331" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            扇出 Datadog 前统一 stripProtoFields
          </text>
          <text x="462" y="347" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
            在编译阶段提前拦截误传风险
          </text>
        </>
      )}

      <line
        x1="662"
        y1="305"
        x2="682"
        y2="305"
        stroke={isFault ? danger : cc}
        strokeWidth="1.5"
        markerEnd={`url(#${isFault ? arrDanger : arrCC})`}
      />

      <rect
        x="686"
        y="256"
        width="204"
        height="98"
        rx="10"
        fill={isFault ? dangerSoft : 'var(--color-bg-surface)'}
        stroke={isFault ? danger : 'none'}
        strokeWidth={isFault ? '1.2' : '0'}
      />
      <text x="698" y="276" fill={isFault ? danger : 'var(--color-text-primary)'} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        防线 3 · CI 子进程剥离凭证
      </text>
      {isFault ? (
        <>
          <text x="698" y="296" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            ✕ 模拟：恶意仓库诱导 echo $KEY
          </text>
          <text x="698" y="314" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            SUBPROCESS_ENV_SCRUB 已剥离
          </text>
          <text x="698" y="331" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            23 个密钥、INPUT_* 及 OTLP Header
          </text>
          <text x="698" y="347" fill={ok} fontSize="8.6" fontWeight="700" fontFamily={FONT}>
            子进程只拿到空值，凭证未外泄
          </text>
        </>
      ) : (
        <>
          <text x="698" y="295" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            不可信 CI 剥离 23 密钥与 Header
          </text>
          <text x="698" y="313" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            保留无凭证的 ENDPOINT 地址
          </text>
          <text x="698" y="331" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            追踪开启时注入 W3C TRACEPARENT
          </text>
          <text x="698" y="347" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
            只传链路关联 ID，绝不透传密钥
          </text>
        </>
      )}

      {/* ==================== SECTION B2: DeepSeek Harness Privacy ==================== */}
      <rect x="16" y="378" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="390" width="126" height="22" rx="11" fill={dshSoft} />
      <text x="93" y="404.5" textAnchor="middle" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="166" y="405" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        3 · 会话脱敏：禁止全量上传 · 显式反馈后深拷贝 · Fail-Closed 脱敏 · 接收端去重
      </text>

      <rect x="30" y="422" width="166" height="98" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="442" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        本地持久化会话日志
      </text>
      <text x="42" y="461" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        完整保留原文供恢复与排障
      </text>
      <text x="42" y="479" fill={ok} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
        永不就地改写本地原件
      </text>
      <text x="42" y="497" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        日常对话 / 恢复 / 热重载均不外发
      </text>

      <line x1="196" y1="471" x2="216" y2="471" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      <rect x="220" y="422" width="206" height="98" rx="10" fill={dshSoft} />
      <text x="232" y="442" fill={dsh} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        防线 1 · 反馈后按需授权
      </text>
      <text x="232" y="461" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        仅允许 FEEDBACK_ONLY / DISABLED
      </text>
      <text x="232" y="479" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        配置 FULL 模式启动直接抛错拒绝
      </text>
      <text x="232" y="497" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        收到新显式反馈才导出截至该步前缀
      </text>
      <text x="232" y="512" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        直接调 emit() 为空操作，绕不过授权
      </text>

      <line
        x1="426"
        y1="471"
        x2="446"
        y2="471"
        stroke={isFault ? danger : dsh}
        strokeWidth="1.5"
        markerEnd={`url(#${isFault ? arrDanger : arrDSH})`}
      />

      <rect
        x="450"
        y="422"
        width="212"
        height="98"
        rx="10"
        fill={isFault ? dangerSoft : 'var(--color-bg-surface)'}
        stroke={isFault ? danger : 'none'}
        strokeWidth={isFault ? '1.2' : '0'}
      />
      <text x="462" y="442" fill={isFault ? danger : 'var(--color-text-primary)'} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        防线 2 · 脱敏流水线（Fail-Closed）
      </text>
      {isFault ? (
        <>
          <text x="462" y="462" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
            ✕ 模拟：脱敏插件正则抛异常
          </text>
          <text x="462" y="480" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            协调器捕获异常并直接丢弃本条
          </text>
          <text x="462" y="497" fill={danger} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
            宁丢单条记录，绝不放行未脱敏原文
          </text>
          <text x="462" y="512" fill={ok} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
            本地日志完好，Agent 主循环零影响
          </text>
        </>
      ) : (
        <>
          <text x="462" y="461" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            深拷贝 data 副本进脱敏流水线
          </text>
          <text x="462" y="479" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            核心层不写死词库，由部署方挂载
          </text>
          <text x="462" y="497" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            各层规则依次处理，不改原对象
          </text>
          <text x="462" y="512" fill={dsh} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
            任一插件抛错即 fail-closed 丢弃
          </text>
        </>
      )}

      <line
        x1="662"
        y1="471"
        x2="682"
        y2="471"
        stroke={isFault ? danger : dsh}
        strokeWidth="1.5"
        markerEnd={`url(#${isFault ? arrDanger : arrDSH})`}
      />

      <rect x="686" y="422" width="204" height="98" rx="10" fill={isFault ? 'var(--color-bg-surface)' : okSoft} />
      <text x="698" y="442" fill={isFault ? 'var(--color-text-muted)' : ok} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        {isFault ? '外发通道（本次拦截未发出）' : '安全外发 + 接收端幂等去重'}
      </text>
      <text x="698" y="461" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        WeakMap 游标记录已移交最高序号
      </text>
      <text x="698" y="479" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        重启再反馈可能重发已导出前缀
      </text>
      <text x="698" y="497" fill="var(--color-text-primary)" fontSize="8.4" fontWeight="700" fontFamily={MONO}>
        (session.id, format_ver, seq)
      </text>
      <text x="698" y="512" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        按三元组去重；ops 告警省略 seq
      </text>
    </svg>
  );
}

/* ==========================================================================
   13.4 Engineering Regression Testing: Keyless Replay & Disk Verification (920 × 496)
   ========================================================================== */
export function ReplayVerificationSvg() {
  const uid = useId().replace(/:/g, '');
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrDSH = `p07-rep-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 496"
      className="h-auto w-full select-none"
      role="img"
      aria-label="无密钥录制回放与结果验收图解：上方展示从录制日志与故障注入输入、四类构建产物运行、字段归一化到磁盘文件逐字节验收的完整流程；下方展示故障注入机制与三种运行模式"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      <rect x="16" y="10" width="888" height="34" rx="10" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        只替换大模型这一处非确定性边界，其余全部跑构建产物——并且直接验收磁盘文件，不轻信模型自述
      </text>

      <rect x="16" y="54" width="888" height="430" rx="16" fill="var(--color-bg-nested)" />

      {/* Step 1 */}
      <rect x="30" y="70" width="188" height="196" rx="12" fill="var(--color-bg-surface)" />
      <rect x="42" y="82" width="100" height="20" rx="6" fill={dshSoft} />
      <text x="92" y="95.5" textAnchor="middle" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        1 · 录制输入源
      </text>
      <text x="42" y="120" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="700" fontFamily={MONO}>
        session.v4.jsonl
      </text>
      <text x="42" y="138" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        自动选取最新版本录制文件，
      </text>
      <text x="42" y="154" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        提取 Assistant 响应流与
      </text>
      <text x="42" y="170" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        标记过的本地压缩响应
      </text>
      <rect x="42" y="184" width="164" height="68" rx="8" fill={warnSoft} />
      <text x="52" y="202" fill={warn} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        @deepseek-ai/dsh-llm-replay
      </text>
      <text x="52" y="220" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        零 API Key · 按首次调用顺序
      </text>
      <text x="52" y="236" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        绑定父/子会话回放脚本
      </text>

      <line x1="218" y1="168" x2="240" y2="168" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Step 2 */}
      <rect x="244" y="70" width="228" height="196" rx="12" fill={dshSoft} stroke={dsh} strokeWidth="1" />
      <rect x="256" y="82" width="132" height="20" rx="6" fill={dsh} />
      <text x="322" y="95.5" textAnchor="middle" fill="var(--color-bg-surface)" fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        2 · 运行真实构建产物
      </text>
      <text x="256" y="119" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        CI 设 DSH_EXAMPLE_MODE=lib
      </text>
      <text x="256" y="137" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        纯 Node 跑 lib/bin.js，暴露 tsx 掩盖的
      </text>
      <text x="256" y="153" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        模块导出缺失与异步收尾竞态：
      </text>
      {[
        { y: 168, label: 'snapshots/session', desc: 'Headless CLI' },
        { y: 191, label: 'snapshots/sdk + py', desc: 'TS / Python SDK' },
        { y: 214, label: 'snapshots/acp', desc: 'ACP 协议子进程' },
        { y: 237, label: 'snapshots/web', desc: 'Chromium & WebKit' },
      ].map((lane) => (
        <g key={lane.label}>
          <rect x="256" y={lane.y} width="204" height="19" rx="5" fill="var(--color-bg-surface)" />
          <text x="264" y={lane.y + 13} fill={dsh} fontSize="8.4" fontWeight="700" fontFamily={MONO}>
            {lane.label}
          </text>
          <text x="452" y={lane.y + 13} textAnchor="end" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
            {lane.desc}
          </text>
        </g>
      ))}

      <line x1="472" y1="168" x2="494" y2="168" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Step 3 */}
      <rect x="498" y="70" width="184" height="196" rx="12" fill="var(--color-bg-surface)" />
      <rect x="510" y="82" width="132" height="20" rx="6" fill={dshSoft} />
      <text x="576" y="95.5" textAnchor="middle" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        3 · 归一化与请求头比对
      </text>
      <text x="510" y="120" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        先消除每次运行的随机字段：
      </text>
      <text x="510" y="138" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 随机 ID → 类型化占位符
      </text>
      <text x="510" y="154" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 本地路径 → {'{{cwd}}'}
      </text>
      <text x="510" y="170" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 省略正文 seq 与时间戳
      </text>
      <text x="510" y="196" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        再独立核对请求头是否变动：
      </text>
      <text x="510" y="214" fill={dsh} fontSize="8.5" fontWeight="700" fontFamily={MONO}>
        system-prompt.expected.md
      </text>
      <text x="510" y="231" fill={dsh} fontSize="8.5" fontWeight="700" fontFamily={MONO}>
        tool-schemas.expected.json
      </text>
      <text x="510" y="251" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        防止改动意外破坏前缀缓存
      </text>

      <line x1="682" y1="168" x2="704" y2="168" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Step 4 */}
      <rect x="708" y="70" width="182" height="196" rx="12" fill={okSoft} stroke={ok} strokeWidth="1" />
      <rect x="720" y="82" width="114" height="20" rx="6" fill={ok} />
      <text x="777" y="95.5" textAnchor="middle" fill="var(--color-bg-surface)" fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        4 · 磁盘文件验收
      </text>
      <text x="720" y="120" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        逐字节比对磁盘工作区
      </text>
      <text x="720" y="138" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={MONO}>
        workspace.expected/
      </text>
      <text x="720" y="158" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 改动文件内容精确一致
      </text>
      <text x="720" y="175" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 未改动文件逐字节不变
      </text>
      <text x="720" y="192" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • 不依赖模型自述「已修复」
      </text>
      <rect x="720" y="208" width="158" height="44" rx="8" fill="var(--color-bg-surface)" />
      <text x="728" y="225" fill={danger} fontSize="8.7" fontWeight="800" fontFamily={FONT}>
        防误覆盖保护：
      </text>
      <text x="728" y="241" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        record / refresh 绝不改写预期目录
      </text>

      {/* Row 2: Fault Injection */}
      <rect x="30" y="278" width="860" height="102" rx="12" fill="var(--color-bg-surface)" />
      <text x="44" y="299" fill="var(--color-text-primary)" fontSize="9.9" fontWeight="800" fontFamily={FONT}>
        可选故障注入（replay.override.json）：把常规录制无法还原的断流和流中取消变成确定性用例
      </text>
      {[
        {
          x: 44,
          badge: "kind: 'chunks'",
          tone: ok,
          soft: okSoft,
          line1: '正常流式分片回放（默认从日志推导）',
          line2: '支持 {{fromRequest:...}} 填回动态子会话 ID',
        },
        {
          x: 332,
          badge: "kind: 'throw'",
          tone: danger,
          soft: dangerSoft,
          line1: '先输出前缀分片再抛错（区分分片前后失败）',
          line2: '断言失败分片不产生脏消息或重复工具副作用',
        },
        {
          x: 620,
          badge: "kind: 'hang'",
          tone: warn,
          soft: warnSoft,
          line1: '输出前缀后落盘 readyFile 信号文件再挂起',
          line2: '测试侧收到信号即发取消，替代固定 sleep 等待',
        },
      ].map((item) => (
        <g key={item.badge}>
          <rect x={item.x} y="310" width="268" height="58" rx="8" fill="var(--color-bg-nested)" />
          <rect x={item.x + 8} y="317" width="96" height="17" rx="5" fill={item.soft} />
          <text x={item.x + 56} y="328.5" textAnchor="middle" fill={item.tone} fontSize="8.3" fontWeight="800" fontFamily={MONO}>
            {item.badge}
          </text>
          <text x={item.x + 10} y="348" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            {item.line1}
          </text>
          <text x={item.x + 10} y="362" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
            {item.line2}
          </text>
        </g>
      ))}

      {/* Row 3: 3 Modes Strip */}
      <rect x="30" y="392" width="860" height="78" rx="12" fill="var(--color-bg-surface)" />
      <text x="44" y="413" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        三种运行模式与真实 API 冒烟的分工
      </text>
      {[
        { x: 44, title: 'DSH_SNAPSHOT=replay（CI 只读）', desc: '零密钥秒级回归，偏离预期立刻拦截', tone: ok },
        { x: 332, title: 'test:snapshot:refresh（本地刷新）', desc: '沿用录制输入更新会话预期，逐项审查 diff', tone: warn },
        { x: 620, title: 'test:snapshot:record + test:e2e', desc: '交互变化时重录；带密钥冒烟验证真模型链路', tone: dsh },
      ].map((col) => (
        <g key={col.title}>
          <rect x={col.x} y="423" width="268" height="36" rx="8" fill="var(--color-bg-nested)" />
          <text x={col.x + 10} y="438" fill={col.tone} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {col.title}
          </text>
          <text x={col.x + 10} y="453" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
            {col.desc}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   13.5 Agent Evaluation (Offline Evals): 3-Tier Graders & pass@k / pass^k (920 × 404)
   ========================================================================== */
export function AgentEvalSvg() {
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  return (
    <svg
      viewBox="0 0 920 404"
      className="h-auto w-full select-none"
      role="img"
      aria-label="离线效果评测图解：左侧展示从评测任务集出发的三层评分方法（代码验收、执行轨迹检查、裁判模型 Rubric）；右侧展示单次通过率 75% 时 pass@k 与 pass^k 的稳定性分叉曲线"
    >
      <rect x="16" y="10" width="888" height="34" rx="10" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        录制回放证明「代码逻辑没改坏」，离线评测回答「换模型或改提示词后，任务效果是否稳定提升」
      </text>

      {/* Left: 3-Tier Graders */}
      <rect x="16" y="54" width="464" height="338" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="79" fill="var(--color-text-primary)" fontSize="10.9" fontWeight="800" fontFamily={FONT}>
        1 · 三层评分方法（优先代码验收，再看过程轨迹与裁判模型）
      </text>

      {[
        {
          y: 94,
          badge: '第 1 层 · 代码验收',
          title: '确定性外部状态检查（最高可信度）',
          tone: ok,
          soft: okSoft,
          line1: '在隔离环境跑真实单测、编译检查、接口返回或磁盘状态比对',
          line2: '成本低、零主观偏差——凡能写代码验证的结果，绝不交给模型打分',
        },
        {
          y: 190,
          badge: '第 2 层 · 轨迹检查',
          title: '执行轨迹与资源效率指标（Transcript）',
          tone: accent,
          soft: accentSoft,
          line1: '检查是否陷入工具死循环、是否触发越权拦截、总轮次与 Token/缓存消耗',
          line2: '结果正确但绕路消耗 5 倍成本，轨迹评测会立刻标出异常',
        },
        {
          y: 286,
          badge: '第 3 层 · 裁判模型',
          title: 'LLM-as-a-Judge 评分清单（Rubric）',
          tone: warn,
          soft: warnSoft,
          line1: '用于代码可读性、方案说明等无唯一解维度，拆成逐项客观是非题',
          line2: '定期对照人工标注集校准，并剥离主模型自我辩解防确认偏误',
        },
      ].map((tier) => (
        <g key={tier.badge}>
          <rect x="30" y={tier.y} width="436" height="84" rx="11" fill="var(--color-bg-surface)" />
          <rect x="42" y={tier.y + 10} width="108" height="20" rx="6" fill={tier.soft} />
          <text x="96" y={tier.y + 23.5} textAnchor="middle" fill={tier.tone} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
            {tier.badge}
          </text>
          <text x="158" y={tier.y + 24} fill="var(--color-text-primary)" fontSize="9.7" fontWeight="800" fontFamily={FONT}>
            {tier.title}
          </text>
          <text x="42" y={tier.y + 49} fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {tier.line1}
          </text>
          <text x="42" y={tier.y + 68} fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            {tier.line2}
          </text>
        </g>
      ))}

      {/* Right: pass@k vs pass^k Curve */}
      <rect x="494" y="54" width="410" height="338" rx="16" fill="var(--color-bg-nested)" />
      <text x="510" y="79" fill="var(--color-text-primary)" fontSize="10.9" fontWeight="800" fontFamily={FONT}>
        2 · 非确定性稳定性：单次成功率 75%，连跑 5 次还稳吗？
      </text>

      <rect x="508" y="94" width="382" height="190" rx="12" fill="var(--color-bg-surface)" />
      <line x1="556" y1="118" x2="556" y2="246" stroke="var(--color-border-strong)" strokeWidth="1" />
      <line x1="556" y1="246" x2="862" y2="246" stroke="var(--color-border-strong)" strokeWidth="1" />
      {[
        { y: 122, label: '100%' },
        { y: 184, label: '50%' },
        { y: 246, label: '0%' },
      ].map((yTick) => (
        <g key={yTick.label}>
          <line x1="556" y1={yTick.y} x2="862" y2={yTick.y} stroke="var(--color-border-subtle)" strokeDasharray="2 3" />
          <text x="548" y={yTick.y + 3} textAnchor="end" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={MONO}>
            {yTick.label}
          </text>
        </g>
      ))}
      {[
        { x: 576, k: 'k=1' },
        { x: 642, k: 'k=2' },
        { x: 708, k: 'k=3' },
        { x: 774, k: 'k=4' },
        { x: 840, k: 'k=5' },
      ].map((xTick) => (
        <text key={xTick.k} x={xTick.x} y="264" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
          {xTick.k}
        </text>
      ))}

      {/* pass@k */}
      <polyline fill="none" stroke={ok} strokeWidth="2.4" points="576,153 642,129.7 708,124.0 774,122.5 840,122.1" />
      {[
        { x: 576, y: 153 },
        { x: 642, y: 129.7 },
        { x: 708, y: 124.0 },
        { x: 774, y: 122.5 },
        { x: 840, y: 122.1 },
      ].map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r="3.4" fill={ok} />
      ))}
      <text x="720" y="114" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        pass@k（至少成功 1 次）→ 99.9%
      </text>

      {/* pass^k */}
      <polyline fill="none" stroke={danger} strokeWidth="2.4" points="576,153 642,176.2 708,193.7 774,206.8 840,216.6" />
      {[
        { x: 576, y: 153 },
        { x: 642, y: 176.2 },
        { x: 708, y: 193.7 },
        { x: 774, y: 206.8 },
        { x: 840, y: 216.6 },
      ].map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r="3.4" fill={danger} />
      ))}
      <text x="696" y="234" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        pass^k（连续 k 次全成功）→ 23.7%
      </text>

      <rect x="508" y="294" width="382" height="84" rx="11" fill={dangerSoft} />
      <text x="522" y="315" fill={danger} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        如何根据任务类型选对稳定性指标？
      </text>
      <text x="522" y="335" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • pass@k 衡量能力上限：允许重试多次、成功一次即可（适合探索）
      </text>
      <text x="522" y="353" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
        • pass^k 衡量生产稳定性：连续多次都要稳（适合自动任务与发版）
      </text>
      <text x="522" y="370" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        单次运行看不出随机波动，核心回归评测集必须多次采样同时跟踪
      </text>
    </svg>
  );
}

/* ==========================================================================
   13.6 Online Verification & Continuous Release Gates (920 × 554)
   ========================================================================== */
export function OnlineAndReleaseGatesSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrCC = `p07-rel-cc-${uid}`;

  return (
    <svg
      viewBox="0 0 920 554"
      className="h-auto w-full select-none"
      role="img"
      aria-label="线上验证与发版门禁图解：上半部分展示 Claude Code 的 Shadow 双轨灰度、自然语言规则审查与独立只读验证 Agent 闭环；下半部分展示覆盖率与热卸载、纯 Node 性能与终端帧率、历史会话不可变 Schema 基线与构建产物冒烟四道 CI 门禁"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
      </defs>

      <rect x="16" y="10" width="888" height="34" rx="10" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        上线前用灰度、规则审查与独立验证覆盖长尾边界，持续迭代靠三类 CI 门禁防范长期退化
      </text>

      {/* ==================== TOP HALF: Online & Runtime Verification ==================== */}
      <rect x="16" y="54" width="888" height="214" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="78" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        1 · 上线与交付期验证（Claude Code 实践）
      </text>

      {/* Shadow + Critique */}
      <rect x="30" y="90" width="420" height="60" rx="10" fill="var(--color-bg-surface)" />
      <rect x="40" y="99" width="114" height="18" rx="5" fill={ccSoft} />
      <text x="97" y="111" textAnchor="middle" fill={cc} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
        Shadow 双轨灰度
      </text>
      <text x="164" y="111.5" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        旧解析执行决策 + 新 Tree-sitter 并行比对
      </text>
      <text x="42" y="137" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        分歧上报 tengu_tree_sitter_shadow，待真实流量差异收敛后正式切换
      </text>

      <rect x="464" y="90" width="426" height="60" rx="10" fill="var(--color-bg-surface)" />
      <rect x="474" y="99" width="136" height="18" rx="5" fill={ccSoft} />
      <text x="542" y="111" textAnchor="middle" fill={cc} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
        claude auto-mode critique
      </text>
      <text x="618" y="111.5" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        独立模型审查自然语言安全规则
      </text>
      <text x="476" y="137" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        提前找出含糊、互相冲突或授权过宽条款，降低分类器误放风险
      </text>

      {/* VERIFICATION_AGENT 3-Step Loop */}
      <rect x="30" y="160" width="256" height="94" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="180" fill={cc} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        ① 主 Agent 提交独立验证输入
      </text>
      <text x="42" y="199" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        3+ 文件 / 后端 API / 基础设施改动触发
      </text>
      <text x="42" y="217" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        仅传需求、改动文件与方案；
      </text>
      <text x="42" y="236" fill={danger} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
        禁止附带自测结果或「已通过」声明
      </text>

      <line x1="286" y1="207" x2="306" y2="207" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="310" y="160" width="272" height="94" rx="10" fill={ccSoft} />
      <text x="322" y="180" fill={cc} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        ② 独立只读 VERIFICATION_AGENT 实测
      </text>
      <text x="322" y="199" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 禁用写文件工具，避免边测边改代码
      </text>
      <text x="322" y="217" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 强制跑真实命令与异常/边界探测
      </text>
      <text x="322" y="236" fill={cc} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
        • 唯一裁决 PASS / FAIL / PARTIAL（附输出）
      </text>

      <line x1="582" y1="207" x2="602" y2="207" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="606" y="160" width="284" height="94" rx="10" fill={okSoft} />
      <text x="618" y="180" fill={ok} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        ③ 修复复测与抽查核对（防报告失真）
      </text>
      <text x="618" y="199" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 判 FAIL：修复后带问题项 resume 复测
      </text>
      <text x="618" y="217" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 判 PASS：主 Agent 抽查重跑 2～3 条命令
      </text>
      <text x="618" y="236" fill={ok} fontSize="8.7" fontWeight="700" fontFamily={FONT}>
        • 缺命令块或输出不符发回重新核查
      </text>

      {/* ==================== BOTTOM HALF: Continuous CI Release Gates ==================== */}
      <rect x="16" y="280" width="888" height="262" rx="16" fill="var(--color-bg-nested)" />
      <text x="32" y="304" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        2 · 长期迭代的三类自动化发版门禁（DeepSeek Harness × Claude Code）
      </text>

      {/* Gate 1 */}
      <rect x="30" y="316" width="420" height="100" rx="11" fill="var(--color-bg-surface)" />
      <rect x="42" y="326" width="136" height="19" rx="6" fill={dshSoft} />
      <text x="110" y="339" textAnchor="middle" fill={dsh} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        门禁 1 · 覆盖率与热卸载
      </text>
      <text x="188" y="339.5" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        删死代码，且插件卸载零残留
      </text>
      <text x="42" y="365" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • packages/*/*/src 逐文件语句/分支/函数/行 100% 覆盖（CI 分区执行）
      </text>
      <text x="42" y="384" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 每个注册表必过 HMR dispose 清理测试；子进程异常退出打 PID 与信号
      </text>
      <text x="42" y="403" fill={dsh} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        仅单跑通过而并发失败的用例一律视为测试缺陷
      </text>

      {/* Gate 2 */}
      <rect x="464" y="316" width="426" height="100" rx="11" fill="var(--color-bg-surface)" />
      <rect x="476" y="326" width="140" height="19" rx="6" fill={warnSoft} />
      <text x="546" y="339" textAnchor="middle" fill={warn} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        门禁 2 · 性能与帧率预算
      </text>
      <text x="626" y="339.5" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        脱离 tsx 测构建产物，兼顾终端帧率
      </text>
      <text x="476" y="365" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • DSH test:bench：构建后纯 Node 测大历史会话打开耗时、堆内存与增速
      </text>
      <text x="476" y="384" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • CC fpsMetrics：持续记录平均帧率与 1% 低帧率，防流式渲染卡顿
      </text>
      <text x="476" y="403" fill={warn} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        覆盖真实构建产物冒烟（built-bin / built-lib），防默认导出破坏具名导出
      </text>

      {/* Gate 3 (Full width bottom bar) */}
      <rect x="30" y="428" width="860" height="100" rx="11" fill="var(--color-bg-surface)" />
      <rect x="42" y="438" width="166" height="19" rx="6" fill={dangerSoft} />
      <text x="125" y="451" textAnchor="middle" fill={danger} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        门禁 3 · 历史会话格式兼容基线
      </text>
      <text x="218" y="451.5" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        像管理数据库 Schema 一样管理会话 JSONL，保证老用户的历史会话永远可读
      </text>

      <rect x="42" y="466" width="268" height="50" rx="8" fill="var(--color-bg-nested)" />
      <text x="54" y="484" fill={dsh} fontSize="8.7" fontWeight="800" fontFamily={MONO}>
        scripts/persistence-schema.ts
      </text>
      <text x="54" y="502" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        提取会话头与全部事件类型，生成结构哈希索引图
      </text>

      <rect x="322" y="466" width="272" height="50" rx="8" fill="var(--color-bg-nested)" />
      <text x="334" y="484" fill={warn} fontSize="8.7" fontWeight="800" fontFamily={MONO}>
        SESSION_FORMAT_VERSION + finalized/v4.json
      </text>
      <text x="334" y="502" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        含 rc/beta 预发布均确立兼容义务，历史基线不可变
      </text>

      <rect x="606" y="466" width="272" height="50" rx="8" fill={okSoft} />
      <text x="618" y="484" fill={ok} fontSize="8.7" fontWeight="800" fontFamily={FONT}>
        ✓ 新增可选字段直接放行
      </text>
      <text x="618" y="502" fill={danger} fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        ✕ 破坏性改动拦截：强制评审或升 N+1 并补迁移 codec
      </text>
    </svg>
  );
}
