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
      tag: '步骤 1 · 8 层规则汇总',
      title: '拒绝优先 · 企业最高',
      sub1: '企业托管策略本机不可覆盖',
      sub2: '严格按 deny > ask > allow',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 免审前底线',
      title: '敏感路径排在免审之前',
      sub1: '.git/ .claude/ 等不可静默改',
      sub2: '显式 ask 规则不被免审跳过',
      hi: true,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 三路并发确认',
      title: '弹窗 ∥ Hook ∥ 分类器',
      sub1: '弹窗带 200ms 防误触宽限',
      sub2: '谁先出结论用谁并取消其余',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 按协作切换',
      title: '多形态自适应审批',
      sub1: '交互终端并发 · 协调器串行',
      sub2: '子代理发信箱交领导审批',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 196,
      tag: '步骤 1 · 双正交维度',
      title: '沙箱范围 × 审批策略',
      sub1: '两个独立维度打包成预设',
      sub2: '不积累复杂的永久白名单',
      hi: false,
    },
    {
      x: 250,
      w: 204,
      tag: '步骤 2 · 前置直接拦截',
      title: 'never 策略分发前拒签',
      sub1: '审批策略为 never 直接拦住',
      sub2: '排在事件链之前，无法绕过',
      hi: false,
    },
    {
      x: 478,
      w: 204,
      tag: '步骤 3 · 解耦前端审批',
      title: 'ctx.approval 事件转发',
      sub1: '交由 Web / CLI / 外部确认',
      sub2: '无审批端或报错一律拒绝',
      hi: true,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 一次性强审计',
      title: '仅限当次 · 成对写日志',
      sub1: '批准只对本次调用有效',
      sub2: '审计日志写失败直接拒绝',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="权限分级与人工审批对照图：Claude Code 8 层规则链与三路并发确认 vs DeepSeek Harness 双维度预设与一次性强审计审批"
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
        7 种权限模式 + 8 层规则拒绝优先，敏感目录检查排在免审之前，交互确认三路并发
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
        沙箱范围与审批策略两维度解耦，前端解耦审批接口，批准严格仅限当次且成对记审计日志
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
      title: '安全变量剥离 · 危险保留',
      sub1: '剥离 NODE_ENV 等安全变量',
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
      title: '23 项检查 + 软链接核验',
      sub1: '拦命令替换与 Zsh 危险内置',
      sub2: '原路径与 realpath 双重校验',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '关卡 4 · 可选 OS 沙箱',
      title: '文件 / 域名 / 子进程隔离',
      sub1: 'macOS Seatbelt · Linux NS',
      sub2: '域名白名单代理防数据外泄',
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
      aria-label="命令检查与操作系统沙箱对照图：Claude Code 事前语法树解析、23 项静态检查与可选沙箱 vs DeepSeek Harness 跨能力统一三端 OS 沙箱与单次审批提权"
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
        默认终端未强开沙箱，因此在执行前投入重兵做语法树拆解、23 项检查与环境变量过滤，并支持可选 OS 沙箱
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
      tag: '步骤 1 · 隔离自辩',
      title: '剔除主模型正文与思考',
      sub1: '只留用户输入 + CLAUDE.md',
      sub2: '与待审工具参数（防被说服）',
      hi: true,
    },
    {
      x: 258,
      w: 192,
      tag: '步骤 2 · 阶段 1 初筛',
      title: '64 Token 高召回快筛',
      sub1: '不看例外，宁可先拦不漏',
      sub2: '清白动作极短一句直接放行',
      hi: false,
    },
    {
      x: 474,
      w: 208,
      tag: '步骤 3 · 阶段 2 细判',
      title: '4096 Token 带思考复核',
      sub1: '按 4 类自然语言规则从严判',
      sub2: '授权从严 · 用户禁令从宽',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 熔断交回人工',
      title: '连拒 3 次 / 累计 20 次',
      sub1: '触发熔断立刻转回人工弹窗',
      sub2: '无头模式直接报错中止退出',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 204,
      tag: '步骤 1 · 隔离自辩 + 缓存',
      title: '剔除正文、思考与输出',
      sub1: '只留规则 + 用户指令 + 参数',
      sub2: '按序追加审核历史复用缓存',
      hi: true,
    },
    {
      x: 258,
      w: 192,
      tag: '步骤 2 · 拦截覆盖面',
      title: '原生 + PTC 内部调用',
      sub1: '实验插件默认关、会话开启',
      sub2: 'PTC tools.* 子调用一并审查',
      hi: false,
    },
    {
      x: 474,
      w: 208,
      tag: '步骤 3 · 三级风险判定',
      title: '严格 JSON 三档裁决',
      sub1: 'low 放行 · medium 核明确授权',
      sub2: 'high 数据外泄必拒 · 错则不跑',
      hi: false,
    },
    {
      x: 706,
      w: 182,
      tag: '步骤 4 · 拒绝分流',
      title: '交互转人工 · 无头终结',
      sub1: '审核理由只给人看不回流模型',
      sub2: '子代理与无头模式直接拒绝',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="AI 自动安全审核对照图：两家共同剔除主模型正文与思考防止自我辩护，对比 Claude Code 两阶段分类器与 DeepSeek Harness Auto Review 实验插件"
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
        共同铁律（防主模型自我辩护）：审核模型绝不能看主模型的回复正文与思考过程，只看真实用户指令与待审调用参数
      </text>

      {/* Track A: Claude Code Auto Mode */}
      <rect x="16" y="54" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="80" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        Auto Mode 两阶段分类器：64 Token 快筛 + 4096 Token 细判，支持自然语言规则与连续被拒熔断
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
        Auto Review 实验插件：覆盖原生与 PTC 子调用，按序追加审核历史复用前缀缓存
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
      ccLine1: '陌生仓库未确认信任前禁用项目 Hook 与 MCP',
      ccLine2: '分类器硬禁数据外泄 + OS 沙箱域名白名单阻断外连',
      dshLine1: '凭据服务配置只写名称，前端与模型均读不到明文',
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
