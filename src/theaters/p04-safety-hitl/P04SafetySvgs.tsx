import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   9.1 Permission Tiers & Human-in-the-Loop Approval (920 × 384)
   ========================================================================== */
export function PermissionApprovalSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p04-pa-cc-${uid}`;
  const arrDSH = `p04-pa-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 8 个来源',
      title: 'deny 先于 ask',
      sub1: 'policySettings 等 8 个来源',
      sub2: '运行时模式含 auto，不含 bubble',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 免审之前',
      title: 'safetyCheck 先返回',
      sub1: '.git/ .claude/ .vscode/',
      sub2: '工具 deny 与内容级 ask',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 交互确认',
      title: '弹窗 ∥ Hook ∥ 分类器',
      sub1: '宽限 GRACE_PERIOD_MS = 200',
      sub2: 'resolve-once，先完成的生效',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 其它通道',
      title: '协调器与 mailbox',
      sub1: 'coordinatorHandler 串行',
      sub2: 'swarm worker 交给领导',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 两个旋钮',
      title: '沙箱模式 × 审批策略',
      sub1: 'read-only / workspace-write',
      sub2: 'ask 为默认，另有 never',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · never',
      title: '分发前记成 rejected',
      sub1: '不交给应答方',
      sub2: '默认策略仍是 ask',
      hi: false,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 应答方',
      title: 'ctx.approval.request',
      sub1: '交给已注册的应答方',
      sub2: '缺失或抛错 → unavailable',
      hi: true,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 审计',
      title: '只有 allowed-once',
      sub1: '先 asked 再 decided',
      sub2: '提交前写入失败则抛错',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="权限分级与人工审批对照图：Claude Code 5 个外部模式加 auto、8 个规则来源 vs DeepSeek Harness 沙箱三模式与 ask/never，放行只有 allowed-once"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Core Principle Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill={warnSoft} />
      <text x="460" y="31" textAnchor="middle" fill={warn} fontSize="11" fontWeight="800" fontFamily={FONT}>
        权限底线：默认保守拦截（fail-closed）——任何自动放行模式都必须排在硬性安全底线之后
      </text>

      {/* Track A: Claude Code */}
      <rect x="16" y="54" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="80" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        5 个外部模式加 auto；8 个来源先 deny 再 ask；safetyCheck 排在 bypassPermissions 之前
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="98"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="118" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="138" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="159" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="176" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="145"
              x2={ccSteps[i + 1].x - 5}
              y2="145"
              stroke={cc}
              strokeWidth="1.6"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness */}
      <rect x="16" y="220" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="231" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="245.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="246" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        沙箱三模式 × ask/never；放行只有 allowed-once；提交前审计写入失败会抛错
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="264"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="284" fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="304" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="325" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="342" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="311"
              x2={dshSteps[i + 1].x - 5}
              y2="311"
              stroke={dsh}
              strokeWidth="1.6"
              markerEnd={`url(#${arrDSH})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   9.2 Command Static Inspection vs Cross-Platform OS Sandbox (920 × 384)
   ========================================================================== */
export function StaticVsSandboxSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p04-sb-cc-${uid}`;
  const arrDSH = `p04-sb-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 196,
      tag: '关卡 1 · 环境变量过滤',
      title: '只跳过 SAFE_ENV_VARS',
      sub1: '含 NODE_ENV、GOOS、GOARCH',
      sub2: 'LD_PRELOAD/PATH 禁止自动放行',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '关卡 2 · 语法树拆解',
      title: 'Tree-sitter 拆分子命令',
      sub1: '逐条检查管道与逻辑拼接',
      sub2: '超 50 条或解析失败改人工',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '关卡 3 · 静态与路径',
      title: '24 项检查 + 路径核验',
      sub1: '含 NETWORK_DEVICE_REDIRECT',
      sub2: '原路径与 realpath 都查',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '关卡 4 · 可选 OS 沙箱',
      title: '可选 sandbox-runtime',
      sub1: 'Linux 注释写的是 bwrap',
      sub2: '收集 network.allowedDomains',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 统一策略源',
      title: '单一沙箱策略跨能力共享',
      sub1: 'ctx.sandboxPolicy 逐次计算',
      sub2: 'Bash/文件/终端/SSH 同步边界',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 三端原生隔离',
      title: '内核级限制写入边界',
      sub1: 'Linux bwrap / Landlock',
      sub2: 'macOS Seatbelt · Win 受限令牌',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 保守故障处理',
      title: '缺沙箱拒跑 · 区分故障拦截',
      sub1: '无可用沙箱直接拒跑绝不降级',
      sub2: '用错误特征区分故障与权限拒',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 单次审批提权',
      title: '写明理由申请临时放宽',
      sub1: '经人工批准仅重试这一次',
      sub2: '绝不修改会话常驻沙箱边界',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="命令检查与操作系统沙箱对照图：Claude Code 的 Tree-sitter、24 项检查与 sandbox-runtime vs DeepSeek Harness 的 bwrap、Landlock、Seatbelt 与 Windows ACL"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        防御重心分工：权限决定“允不允许启动”，操作系统沙箱决定“即便启动了实际能碰到哪些文件与网络”
      </text>

      {/* Track A: Claude Code */}
      <rect x="16" y="54" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="80" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        Bash 先做语法树、SAFE_ENV_VARS 与 24 项检查；沙箱包是 sandbox-runtime
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="98"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="118" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="138" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="159" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="176" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="145"
              x2={ccSteps[i + 1].x - 5}
              y2="145"
              stroke={cc}
              strokeWidth="1.6"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness */}
      <rect x="16" y="220" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="231" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="245.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="246" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        把边界沉到操作系统内核与文件写入层，一套策略跨 Bash/文件/终端/SSH 生效，被拦后按理由单次提权
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="264"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="284" fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="304" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="325" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="342" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="311"
              x2={dshSteps[i + 1].x - 5}
              y2="311"
              stroke={dsh}
              strokeWidth="1.6"
              markerEnd={`url(#${arrDSH})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   9.3 AI Automated Security Review & Prompt Injection Isolation (920 × 384)
   ========================================================================== */
export function AiAutoReviewSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p04-ar-cc-${uid}`;
  const arrDSH = `p04-ar-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 204,
      tag: '步骤 1 · 输入裁剪',
      title: '不含 assistant 正文',
      sub1: '只留用户文本与 tool_use',
      sub2: '阶段 2 另带 CLAUDE.md',
      hi: true,
    },
    {
      x: 258,
      w: 192,
      tag: '步骤 2 · 阶段 1',
      title: '64，fast 时 256',
      sub1: '默认 mode 是 both',
      sub2: '再加 thinkingPadding',
      hi: false,
    },
    {
      x: 474,
      w: 208,
      tag: '步骤 3 · 阶段 2',
      title: '4096 + thinking 余量',
      sub1: 'allow / soft_deny / environment',
      sub2: '用户非空节整节替换',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 熔断交回人工',
      title: '连续 3 次 / 累计 20 次',
      sub1: '否则退回弹窗',
      sub2: '无头抛 AbortError',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 204,
      tag: '步骤 1 · 输入',
      title: 'system 是 REVIEW_POLICY',
      sub1: '不写进 Session 日志',
      sub2: '跳过 tool 结果与正文',
      hi: true,
    },
    {
      x: 258,
      w: 192,
      tag: '步骤 2 · 范围',
      title: '预设 auto 才审',
      sub1: '外层 run_code 直接跳过',
      sub2: 'PTC 内部调用审一次',
      hi: false,
    },
    {
      x: 474,
      w: 208,
      tag: '步骤 3 · JSON',
      title: 'low / medium / high',
      sub1: 'low 必须 allow，不能带 reason',
      sub2: 'high 必须 deny；错则不跑',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 拒绝',
      title: 'ask 询问 · never 终拒',
      sub1: '终拒回模型的是固定句',
      sub2: '子会话把策略钉成 never',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="AI 自动安全审核对照图：两边都不把 assistant 正文送进审核。Claude Code 用 yoloClassifier，DeepSeek Harness 只在预设 auto 时跑 auto-review"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Invariant Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill={dangerSoft} />
      <text x="460" y="31" textAnchor="middle" fill={danger} fontSize="11" fontWeight="800" fontFamily={FONT}>
        审核记录不含 assistant 正文：Claude 只留用户文本和 tool_use，Harness 只留 tool-call
      </text>

      {/* Track A: Claude Code Auto Mode */}
      <rect x="16" y="54" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="80" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        yoloClassifier 默认 both：阶段 1 为 64，阶段 2 为 4096，再加 thinking 余量
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="98"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="118" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="138" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="159" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="176" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="145"
              x2={ccSteps[i + 1].x - 5}
              y2="145"
              stroke={cc}
              strokeWidth="1.6"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness Auto Review */}
      <rect x="16" y="220" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="231" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="245.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="246" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        auto-review：会话预设为 auto 才审，外层 run_code 除外
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="264"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? dsh : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 12} y="284" fill={s.done ? ok : dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="304" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="325" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="342" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="311"
              x2={dshSteps[i + 1].x - 5}
              y2="311"
              stroke={dsh}
              strokeWidth="1.6"
              markerEnd={`url(#${arrDSH})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   9.4 Real Threat Defense Matrix & Defense-in-Depth (920 × 356)
   ========================================================================== */
export function ThreatDefenseMatrixSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const arrMuted = `p04-tm-m-${uid}`;

  const rows = [
    {
      y: 102,
      badge: '攻防 01',
      title: '篡改 .git/hooks 或配置',
      sub: '宽松模式下试图植入钩子脚本',
      ccLine1: '敏感目录与文件清单排在免审模式之前',
      ccLine2: '即便开启免审也禁止静默改写 .git/ 与 .claude/',
      dshLine1: '外置 Git 目录默认不在工作区可写边界内',
      dshLine2: '文件写入前重解真实路径；自动审核属 medium 需授权',
    },
    {
      y: 186,
      badge: '攻防 02',
      title: 'LD_PRELOAD 环境变量劫持',
      sub: '加环境变量前缀混过命令白名单',
      ccLine1: '危险环境变量不予剥离，无法命中安全命令规则',
      ccLine2: '立刻转入人工确认，并由 AST 检查防拼接绕过',
      dshLine1: '不积累永久命令白名单，每次运行均套用 OS 沙箱',
      dshLine2: '即便加载恶意动态库也突破不了系统级写入边界',
    },
    {
      y: 270,
      badge: '攻防 03',
      title: '提示注入窃取密钥外发',
      sub: '阅读陌生仓库或网页遭遇恶意指令',
      ccLine1: '交互会话确认信任前跳过全部 Hook',
      ccLine2: 'soft_deny 拦外泄；allowedDomains 限外连',
      dshLine1: 'describe() 不回完整值；resolve() 交给消费方',
      dshLine2: 'MCP 报错自动脱敏 [redacted] + 自动审核 high 必拒',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="典型安全攻防对照图：在篡改 Git 钩子、LD_PRELOAD 环境变量劫持和提示注入窃取密钥外发三类场景下，对比 Claude Code 与 DeepSeek Harness 的拦截防线"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Defense-in-Depth Banner */}
      <rect x="16" y="10" width="888" height="38" rx="12" fill={dangerSoft} />
      <text x="460" y="33" textAnchor="middle" fill={danger} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        纵深防御原则：假设任意单层防线都可能失守，靠仓库信任准入、单向凭据隔离、路径核验与内核沙箱层层兜底
      </text>

      {/* Column Headers */}
      <rect x="16" y="60" width="222" height="28" rx="10" fill={accentSoft} />
      <text x="127" y="78" textAnchor="middle" fill={accent} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        典型安全风险场景
      </text>

      <rect x="260" y="60" width="308" height="28" rx="10" fill={ccSoft} />
      <text x="414" y="78" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        Claude Code 拦截防线
      </text>

      <rect x="596" y="60" width="308" height="28" rx="10" fill={dshSoft} />
      <text x="750" y="78" textAnchor="middle" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness 拦截防线
      </text>

      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left Threat Node */}
          <rect x="16" y={r.y} width="222" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="28" y={r.y + 11} width="48" height="18" rx="9" fill={accentSoft} />
          <text x="52" y={r.y + 23.5} textAnchor="middle" fill={accent} fontSize="9" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="84" y={r.y + 24} fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {r.title}
          </text>
          <text x="28" y={r.y + 52} fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
            {r.sub}
          </text>

          {/* Arrow -> Comparison */}
          <line x1="238" y1={r.y + 36} x2="255" y2={r.y + 36} stroke="var(--color-text-muted)" strokeWidth="1.5" markerEnd={`url(#${arrMuted})`} />

          {/* Claude Code */}
          <rect x="260" y={r.y} width="308" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="260" y={r.y} width="4" height="72" rx="2" fill={cc} />
          <text x="276" y={r.y + 30} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {r.ccLine1}
          </text>
          <text x="276" y={r.y + 52} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {r.ccLine2}
          </text>

          {/* VS */}
          <text x="582" y={r.y + 40} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            vs
          </text>

          {/* DeepSeek Harness */}
          <rect x="596" y={r.y} width="308" height="72" rx="12" fill="var(--color-bg-nested)" />
          <rect x="596" y={r.y} width="4" height="72" rx="2" fill={dsh} />
          <text x="612" y={r.y + 30} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {r.dshLine1}
          </text>
          <text x="612" y={r.y + 52} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {r.dshLine2}
          </text>
        </g>
      ))}
    </svg>
  );
}
