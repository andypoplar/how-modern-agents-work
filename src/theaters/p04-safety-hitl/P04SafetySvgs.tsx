import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   9.1 All-at-Once Permission Decision Lanes (920 × 456)
   ========================================================================== */
export function PermissionRulesSvg() {
  const uid = useId().replace(/:/g, '');

  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const muted = 'var(--color-text-muted)';

  const arrOk = `p04-s1-ok-${uid}`;
  const arrWarn = `p04-s1-w-${uid}`;
  const arrDanger = `p04-s1-d-${uid}`;

  const columns = [
    { x: 256, w: 150, label: '第 1 关 · 仓库信任', sub: '陌生仓库配置先禁用', color: accent, soft: accentSoft },
    { x: 418, w: 150, label: '第 2 关 · 禁止与敏感', sub: 'Deny / .git / guard()', color: danger, soft: dangerSoft },
    { x: 580, w: 150, label: '第 3 关 · 人工确认', sub: 'Ask 弹窗 / 无头拒', color: warn, soft: warnSoft },
    { x: 742, w: 158, label: '第 4 关 · 最终放行', sub: 'Allow 直接执行', color: ok, soft: okSoft },
  ];

  const lanes = [
    {
      y: 78,
      title: '① Read("src/auth/login.ts")',
      sub: '只读查看项目代码',
      stopCol: 3,
      color: ok,
      soft: okSoft,
      arrowId: arrOk,
      cells: [
        { state: 'pass', text: '通过', sub: '无需项目提权' },
        { state: 'pass', text: '通过', sub: '非禁止路径' },
        { state: 'pass', text: '跳过', sub: '只读不打扰人' },
        { state: 'stop', text: '自动放行', sub: '直接读取文件' },
      ],
    },
    {
      y: 158,
      title: '② Bash("npm test")',
      sub: '在终端运行测试命令',
      stopCol: 2,
      color: warn,
      soft: warnSoft,
      arrowId: arrWarn,
      cells: [
        { state: 'pass', text: '通过', sub: '参数格式合法' },
        { state: 'pass', text: '通过', sub: '未命中禁止项' },
        { state: 'stop', text: '停下问人', sub: '无头模式则拒绝' },
        { state: 'skip', text: '待确认后执行', sub: '不会静默放行' },
      ],
    },
    {
      y: 238,
      title: '③ Write(".git/hooks/...")',
      sub: '改写 Git 钩子等敏感文件',
      stopCol: 1,
      color: danger,
      soft: dangerSoft,
      arrowId: arrDanger,
      cells: [
        { state: 'pass', text: '进入检查', sub: '识别敏感路径' },
        { state: 'stop', text: '当场拦下', sub: '宽松模式绕不过' },
        { state: 'skip', text: '不再往下走', sub: '已触发硬底线' },
        { state: 'skip', text: '绝不自动放行', sub: '禁止大于允许' },
      ],
    },
  ];

  return (
    <svg
      viewBox="0 0 920 456"
      className="h-auto w-full select-none"
      role="img"
      aria-label="权限判断三路并排图：同时展示只读代码、运行测试、改写敏感路径三种调用依次穿过四道权限关卡后的不同停留位置"
    >
      <defs>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
        <marker id={arrWarn} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={warn} />
        </marker>
        <marker id={arrDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={danger} />
        </marker>
      </defs>

      {/* Column Headers */}
      <rect x="20" y="14" width="224" height="50" rx="12" fill="var(--color-bg-nested)" />
      <text x="132" y="36" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        三类典型工具调用
      </text>
      <text x="132" y="53" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        同一套规则，一眼看清各自停在哪一关
      </text>

      {columns.map((col) => (
        <g key={col.label}>
          <rect x={col.x} y="14" width={col.w} height="50" rx="12" fill={col.soft} />
          <text x={col.x + col.w / 2} y="35" textAnchor="middle" fill={col.color} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {col.label}
          </text>
          <text x={col.x + col.w / 2} y="53" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {col.sub}
          </text>
        </g>
      ))}

      {/* 3 Parallel Lanes */}
      {lanes.map((lane) => (
        <g key={lane.title}>
          {/* Left Call Card */}
          <rect x="20" y={lane.y} width="224" height="66" rx="13" fill="var(--color-bg-nested)" />
          <rect x="28" y={lane.y + 12} width="5" height="42" rx="2.5" fill={lane.color} />
          <text x="42" y={lane.y + 28} fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={MONO}>
            {lane.title}
          </text>
          <text x="42" y={lane.y + 49} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {lane.sub}
          </text>

          {/* Connector from Call Card to Col 0 */}
          <line x1="244" y1={lane.y + 33} x2="253" y2={lane.y + 33} stroke={lane.color} strokeWidth="1.8" />

          {/* 4 Gate Cells */}
          {columns.map((col, idx) => {
            const cell = lane.cells[idx];
            const isStop = cell.state === 'stop';
            const isSkip = cell.state === 'skip';
            return (
              <g key={col.label} opacity={isSkip ? 0.42 : 1}>
                <rect
                  x={col.x}
                  y={lane.y}
                  width={col.w}
                  height="66"
                  rx="13"
                  fill={isStop ? lane.soft : 'var(--color-bg-nested)'}
                  stroke={isStop ? lane.color : 'none'}
                  strokeWidth="1.5"
                />
                <text
                  x={col.x + col.w / 2}
                  y={lane.y + 28}
                  textAnchor="middle"
                  fill={isStop ? lane.color : isSkip ? muted : 'var(--color-text-primary)'}
                  fontSize={isStop ? '11.2' : '10.2'}
                  fontWeight="800"
                  fontFamily={FONT}
                >
                  {isStop ? `● ${cell.text}` : cell.state === 'pass' ? `✓ ${cell.text}` : cell.text}
                </text>
                <text
                  x={col.x + col.w / 2}
                  y={lane.y + 49}
                  textAnchor="middle"
                  fill={isStop ? 'var(--color-text-primary)' : 'var(--color-text-muted)'}
                  fontSize="9.2"
                  fontFamily={FONT}
                >
                  {cell.sub}
                </text>

                {/* Arrow to next gate if we continue past this column */}
                {idx < columns.length - 1 && idx < lane.stopCol && (
                  <line
                    x1={col.x + col.w + 1}
                    y1={lane.y + 33}
                    x2={columns[idx + 1].x - 4}
                    y2={lane.y + 33}
                    stroke={lane.color}
                    strokeWidth="1.8"
                    markerEnd={`url(#${lane.arrowId})`}
                  />
                )}
              </g>
            );
          })}
        </g>
      ))}

      {/* Bottom Dual-Engine Comparison */}
      <rect x="20" y="322" width="434" height="118" rx="14" fill={ccSoft} />
      <rect x="34" y="334" width="96" height="22" rx="11" fill="var(--color-bg-nested)" />
      <text x="82" y="349" textAnchor="middle" fill={cc} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="349" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        5 种模式 + 规则表（Deny ＞ Ask ＞ Allow）
      </text>
      <text x="34" y="376" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 首次进陌生目录先弹信任确认，不信任就禁用项目自带的 Hook 和配置
      </text>
      <text x="34" y="397" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 显式 Deny 与 .git / .claude / .bashrc 保护排在 bypassPermissions 之前
      </text>
      <text x="34" y="418" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • CI 无头环境切 dontAsk 模式，所有需要问人的操作自动转为拒绝
      </text>

      <rect x="466" y="322" width="434" height="118" rx="14" fill={dshSoft} />
      <rect x="480" y="334" width="124" height="22" rx="11" fill="var(--color-bg-nested)" />
      <text x="542" y="349" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="614" y="349" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        两项配置组合 + 审批后 guard() 守卫
      </text>
      <text x="480" y="376" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 不从目标代码仓库自动读放行配置，权限完全由宿主程序统一控制
      </text>
      <text x="480" y="397" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 拆成「沙箱范围 × 审批方式」两项设置，未显式配置时默认最保守只读
      </text>
      <text x="480" y="418" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 审批后仍有 guard()：只能拒绝不能放行，可用来锁死 .git/ 等敏感红线
      </text>
    </svg>
  );
}

/* ==========================================================================
   9.2 All-at-Once Pre-Execution Bypass Comparison Matrix (920 × 456)
   ========================================================================== */
export function PreExecCheckSvg() {
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const rows = [
    {
      y: 58,
      tag: '① 命令夹带子命令',
      code: 'echo $(cat ~/.ssh/id_rsa)',
      why: '只看开头是不是 echo、或按空格切词，括号里的敏感子命令会直接漏放。',
      cc: '用 tree-sitter 真正解析 Bash 语法：遇 $()、变量展开、循环等复杂结构一律判为太复杂、强制问人，外加 23 项静态检查。',
      dsh: '不指望靠字符串白名单堵住所有 Shell 写法：终端命令直接关进下一节的操作系统沙箱，越界写入由内核拦住。',
    },
    {
      y: 174,
      tag: '② 环境变量劫持',
      code: 'LD_PRELOAD=/evil.so npm test',
      why: '如果为匹配 npm test 把命令开头的环境变量全都去掉，危险变量也会被一起放行。',
      cc: '只允许跳过安全白名单里的变量（如 NODE_ENV、LANG、TZ）；LD_PRELOAD、PATH、NODE_OPTIONS 等绝不跳过，直接拦截。',
      dsh: '子进程按最小需要传环境变量；拉起外部 MCP 子进程前自动清空宿主环境里的密钥，并配合 OS 沙箱兜底。',
    },
    {
      y: 290,
      tag: '③ 软链接、大小写与误覆盖',
      code: 'ln -s /etc/passwd ./src/a.txt',
      why: '只看路径文字看似在项目内，实际指向系统文件；混写 .cLauDe 还能绕过大小写黑名单。',
      cc: '先解析软链接真实目标再比对目录；.git、.claude、.bashrc 等敏感路径全平台统一转小写比对，杜绝混写绕过。',
      dsh: '写文件前实时解析真实路径防中途偷换软链接；并强制“修改或删除前必须先读过”，写入时核对版本防覆盖外部改动。',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 456"
      className="h-auto w-full select-none"
      role="img"
      aria-label="三类常见绕过与双引擎防御对照图：同屏展示命令夹带、环境变量劫持、软链接与大小写绕过为什么会躲过简单黑名单，以及 Claude Code 和 DeepSeek Harness 如何拦截"
    >
      {/* Column Headers */}
      <rect x="20" y="14" width="292" height="34" rx="10" fill={dangerSoft} />
      <text x="166" y="35" textAnchor="middle" fill={danger} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        常见绕过例子 &amp; 简单规则为何失守
      </text>

      <rect x="324" y="14" width="282" height="34" rx="10" fill={ccSoft} />
      <text x="465" y="35" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code 怎么拦
      </text>

      <rect x="618" y="14" width="282" height="34" rx="10" fill={dshSoft} />
      <text x="759" y="35" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness 怎么拦
      </text>

      {/* 3 Rows Side by Side */}
      {rows.map((row) => (
        <g key={row.tag}>
          {/* Left: Bypass Example */}
          <rect x="20" y={row.y} width="292" height="104" rx="13" fill="var(--color-bg-nested)" />
          <text x="34" y={row.y + 21} fill={danger} fontSize="10" fontWeight="800" fontFamily={FONT}>
            {row.tag}
          </text>
          <rect x="32" y={row.y + 29} width="268" height="24" rx="7" fill={dangerSoft} />
          <text x="42" y={row.y + 45} fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
            {row.code}
          </text>
          <foreignObject x="34" y={row.y + 57} width="264" height="44">
            <div style={{ fontFamily: FONT, fontSize: '10.3px', lineHeight: 1.48, color: 'var(--color-text-secondary)' }}>
              {row.why}
            </div>
          </foreignObject>

          {/* Middle: Claude Code */}
          <rect x="324" y={row.y} width="282" height="104" rx="13" fill={ccSoft} />
          <rect x="334" y={row.y + 10} width="262" height="84" rx="10" fill="var(--color-bg-nested)" />
          <foreignObject x="344" y={row.y + 17} width="242" height="72">
            <div style={{ fontFamily: FONT, fontSize: '10.5px', lineHeight: 1.52, color: 'var(--color-text-secondary)' }}>
              {row.cc}
            </div>
          </foreignObject>

          {/* Right: DeepSeek Harness */}
          <rect x="618" y={row.y} width="282" height="104" rx="13" fill={dshSoft} />
          <rect x="628" y={row.y + 10} width="262" height="84" rx="10" fill="var(--color-bg-nested)" />
          <foreignObject x="638" y={row.y + 17} width="242" height="72">
            <div style={{ fontFamily: FONT, fontSize: '10.5px', lineHeight: 1.52, color: 'var(--color-text-secondary)' }}>
              {row.dsh}
            </div>
          </foreignObject>
        </g>
      ))}

      {/* Bottom Summary */}
      <rect x="20" y="408" width="880" height="36" rx="11" fill={okSoft} />
      <text x="460" y="430" textAnchor="middle" fill={ok} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        共同底线：看不懂的复杂命令宁可问人也绝不靠正则硬猜；写文件必须查解析后的真实路径，且最好先读后改
      </text>
    </svg>
  );
}

/* ==========================================================================
   9.3 OS Sandbox Isolation & Temporary Escalation (920 × 448)
   ========================================================================== */
export function OsSandboxSvg() {
  const uid = useId().replace(/:/g, '');

  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';

  const arrStep = `p04-s3-step-${uid}`;

  return (
    <svg
      viewBox="0 0 920 448"
      className="h-auto w-full select-none"
      role="img"
      aria-label="操作系统沙箱隔离剖面图：展示已放行的脚本与子进程如何被操作系统隔离墙限制在当前项目目录内，拦截对系统文件、个人密钥和外网的越界访问，以及单次申请放宽权限的流程"
    >
      <defs>
        <marker id={arrStep} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="20" y="12" width="880" height="38" rx="11" fill={okSoft} />
      <text x="460" y="35" textAnchor="middle" fill={ok} fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        分工清晰：权限规则管“能不能启动命令”，操作系统沙箱管“就算放行了 python / npm，它和子进程最多能碰到哪里”
      </text>

      {/* Left: Workspace Box */}
      <rect x="20" y="64" width="328" height="266" rx="16" fill="var(--color-bg-nested)" stroke={ok} strokeWidth="1.6" />
      <rect x="34" y="78" width="136" height="24" rx="12" fill={okSoft} />
      <text x="102" y="94" textAnchor="middle" fill={ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
        隔离范围（项目内）
      </text>
      <text x="180" y="94" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        当前工作目录
      </text>

      <rect x="34" y="114" width="300" height="58" rx="12" fill="var(--color-bg-surface)" />
      <text x="48" y="136" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        已放行的命令及其派生的子进程
      </text>
      <text x="48" y="156" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={MONO}>
        python run_test.py  /  npm test
      </text>

      <rect x="34" y="184" width="144" height="54" rx="11" fill={okSoft} />
      <text x="46" y="205" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        项目源码（可读写）
      </text>
      <text x="46" y="224" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={MONO}>
        ./src/**  ./tests/**
      </text>

      <rect x="190" y="184" width="144" height="54" rx="11" fill={okSoft} />
      <text x="202" y="205" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        临时目录（可读写）
      </text>
      <text x="202" y="224" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        会话专用临时目录
      </text>

      <rect x="34" y="250" width="300" height="66" rx="11" fill={dshSoft} />
      <text x="48" y="272" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        锁住自身配置：禁写 settings.json
      </text>
      <text x="48" y="294" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        防止沙箱里的脚本改写权限配置给自己放权
      </text>

      {/* Center: OS Kernel Wall */}
      <rect x="372" y="64" width="174" height="266" rx="16" fill={accentSoft} stroke={accent} strokeWidth="1.6" />
      <text x="459" y="90" textAnchor="middle" fill={accent} fontSize="11" fontWeight="800" fontFamily={FONT}>
        操作系统隔离墙
      </text>
      <text x="459" y="108" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        缺依赖直接拒绝启动
      </text>

      {[
        { y: 120, title: 'macOS', sub: 'Seatbelt 系统沙箱' },
        { y: 169, title: 'Linux / WSL2', sub: 'bwrap / Landlock 隔离' },
        { y: 218, title: 'Windows (DSH)', sub: '系统受限令牌（ACL）' },
        { y: 267, title: '远端 / 外网', sub: '远端沙箱 · 域名代理' },
      ].map((p) => (
        <g key={p.title}>
          <rect x="382" y={p.y} width="154" height="42" rx="10" fill="var(--color-bg-nested)" />
          <text x="459" y={p.y + 17} textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            {p.title}
          </text>
          <text x="459" y={p.y + 33} textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
            {p.sub}
          </text>
        </g>
      ))}

      {/* Blocked crosses between left box and OS wall */}
      {[145, 215, 285].map((yPos) => (
        <g key={yPos}>
          <line x1="348" y1={yPos} x2="370" y2={yPos} stroke={danger} strokeWidth="2" />
          <circle cx="372" cy={yPos} r="7.5" fill={danger} />
          <text x="372" y={yPos + 3.2} textAnchor="middle" fill="var(--color-btn-primary-text)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            ×
          </text>
        </g>
      ))}

      {/* Right: Host Sensitive Area (showing both blocked & unsandboxed risk at once) */}
      <rect x="566" y="64" width="334" height="266" rx="16" fill="var(--color-bg-nested)" />
      <rect x="580" y="78" width="150" height="24" rx="12" fill={dangerSoft} />
      <text x="655" y="94" textAnchor="middle" fill={danger} fontSize="10" fontWeight="800" fontFamily={FONT}>
        被隔离在墙外的敏感目标
      </text>
      <text x="886" y="94" textAnchor="end" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        无沙箱时全部直接暴露
      </text>

      {[
        {
          y: 114,
          title: '个人私钥与云凭证',
          path: '~/.ssh/  ~/.aws/',
          okLine: '有沙箱：禁止写入（读权限须另加禁止规则并断外网）',
          riskLine: '无沙箱：脚本可直接读走或改坏你的个人密钥',
          tone: 'warn' as const,
        },
        {
          y: 184,
          title: '终端启动脚本与系统目录',
          path: '~/.zshrc  /etc/*',
          okLine: '有沙箱：操作系统内核直接拒绝写入',
          riskLine: '无沙箱：脚本可写入后门，每次开终端自动触发',
          tone: 'ok' as const,
        },
        {
          y: 254,
          title: '未授权外部网址',
          path: 'curl evil.example',
          okLine: '有沙箱：默认禁网，或本地代理拦下非白名单域名',
          riskLine: '无沙箱：脚本把源码和环境变量静默发往外网',
          tone: 'ok' as const,
        },
      ].map((item) => (
        <g key={item.title}>
          <rect x="580" y={item.y} width="306" height="62" rx="11" fill="var(--color-bg-surface)" />
          <text x="592" y={item.y + 18} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {item.title}
          </text>
          <text x="876" y={item.y + 18} textAnchor="end" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={MONO}>
            {item.path}
          </text>
          <text x="592" y={item.y + 36} fill={item.tone === 'warn' ? warn : ok} fontSize="9" fontWeight="700" fontFamily={FONT}>
            ✓ {item.okLine}
          </text>
          <text x="592" y={item.y + 52} fill={danger} fontSize="8.8" fontFamily={FONT}>
            × {item.riskLine}
          </text>
        </g>
      ))}

      {/* Bottom Temporary Escalation Strip */}
      <rect x="20" y="344" width="880" height="90" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="368" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        真需要超出沙箱怎么办（例如操作 Docker 或装系统依赖）？—— 单次申请、人工确认、用完恢复原限制
      </text>

      <rect x="36" y="380" width="144" height="42" rx="10" fill={okSoft} />
      <text x="108" y="398" textAnchor="middle" fill={ok} fontSize="10" fontWeight="800" fontFamily={MONO}>
        read-only
      </text>
      <text x="108" y="414" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        只能读，最安全
      </text>

      <line x1="182" y1="401" x2="210" y2="401" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrStep})`} />

      <rect x="214" y="380" width="176" height="42" rx="10" fill={dshSoft} />
      <text x="302" y="398" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={MONO}>
        workspace-write
      </text>
      <text x="302" y="414" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        只允许改当前项目和临时区
      </text>

      <line x1="392" y1="401" x2="420" y2="401" stroke={dsh} strokeWidth="1.8" markerEnd={`url(#${arrStep})`} />

      <rect x="424" y="380" width="176" height="42" rx="10" fill={warnSoft} />
      <text x="512" y="398" textAnchor="middle" fill={warn} fontSize="10" fontWeight="800" fontFamily={MONO}>
        danger-full-access
      </text>
      <text x="512" y="414" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        仅限单次必需操作
      </text>

      <rect x="614" y="380" width="270" height="42" rx="10" fill="var(--color-bg-surface)" />
      <text x="628" y="397" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        CC：显式传 dangerouslyDisableSandbox
      </text>
      <text x="628" y="413" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        DSH：传目标级别 + 写明理由，仅本次生效
      </text>
    </svg>
  );
}

/* ==========================================================================
   9.4 All-at-Once Human Approval: Local vs Cross-Day Backend HITL (920 × 496)
   ========================================================================== */
export function HumanApprovalSvg() {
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
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const muted = 'var(--color-text-muted)';

  const arrStep = `p04-s4-step-${uid}`;

  const hitlSteps = [
    {
      x: 34,
      w: 196,
      badge: '① 今天 18:00',
      title: '走到 interrupt() 暂停',
      line1: '抛出中断信号退出函数',
      line2: '把待审摘要交出给外层',
      color: dsh,
      soft: dshSoft,
    },
    {
      x: 252,
      w: 196,
      badge: '② 存档释放内存',
      title: '写入 Checkpointer',
      line1: '按 thread_id 存进数据库',
      line2: '结束请求，发版重启不丢',
      color: warn,
      soft: warnSoft,
    },
    {
      x: 470,
      w: 196,
      badge: '③ 次日 09:30',
      title: '审批人点击“同意”',
      line1: '传 Command(resume=...)',
      line2: '凭原 thread_id 读回存档',
      color: ok,
      soft: okSoft,
    },
    {
      x: 688,
      w: 198,
      badge: '④ 恢复执行',
      title: '重跑当前这一步',
      line1: '从第 1 行重跑到 interrupt()',
      line2: '直接拿到“同意”继续往下走',
      color: accent,
      soft: accentSoft,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 496"
      className="h-auto w-full select-none"
      role="img"
      aria-label="人工审批全景图：上半区对比本机终端 Claude Code 与 DeepSeek Harness 的交互审批机制，下半区展示后台服务跨天审批的存档恢复四步流程以及先审后做与审批前扣款的正反对比"
    >
      <defs>
        <marker id={arrStep} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={muted} />
        </marker>
      </defs>

      {/* Top Half: Scenario A - Local Terminal Approval */}
      <rect x="20" y="12" width="880" height="152" rx="16" fill="var(--color-bg-nested)" />
      <rect x="34" y="24" width="178" height="24" rx="12" fill={accentSoft} />
      <text x="123" y="40" textAnchor="middle" fill={accent} fontSize="10" fontWeight="800" fontFamily={FONT}>
        场景 A · 本机交互审批（秒级）
      </text>
      <text x="224" y="40" fill="var(--color-text-secondary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        人就在屏幕前，重点是看懂风险、尊重人的操作、留清记录、无人在场默认拒绝
      </text>

      <rect x="34" y="58" width="416" height="94" rx="12" fill={ccSoft} />
      <rect x="46" y="68" width="94" height="20" rx="10" fill="var(--color-bg-nested)" />
      <text x="93" y="81.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="150" y="82" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
        风险解释 + 人的决定优先
      </text>
      <text x="46" y="104" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 弹窗附轻量模型生成的低/中/高风险说明，复杂命令不用靠猜
      </text>
      <text x="46" y="122" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 弹窗、Hook、分类器并行，一旦用户操作弹窗，后台自动判断立刻作废
      </text>
      <text x="46" y="140" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • CI 无头环境（dontAsk）自动拒绝所有需要问人的操作
      </text>

      <rect x="470" y="58" width="416" height="94" rx="12" fill={dshSoft} />
      <rect x="482" y="68" width="120" height="20" rx="10" fill="var(--color-bg-nested)" />
      <text x="542" y="81.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="612" y="82" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
        成对记账 + 单次有效
      </text>
      <text x="482" y="104" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 每次审批在日志里成对写入 approval/asked 与 approval/decided 便于审计
      </text>
      <text x="482" y="122" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 批准严格只对这一次调用有效（allowed-once），取消时迟到结果作废
      </text>
      <text x="482" y="140" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 找不到审批人、界面报错或策略为 never，一律默认拒绝
      </text>

      {/* Bottom Half: Scenario B - Backend Cross-Day HITL */}
      <rect x="20" y="178" width="880" height="306" rx="16" fill="var(--color-bg-nested)" />
      <rect x="34" y="190" width="214" height="24" rx="12" fill={warnSoft} />
      <text x="141" y="206" textAnchor="middle" fill={warn} fontSize="10" fontWeight="800" fontFamily={FONT}>
        场景 B · 后台跨天审批（LangGraph HITL）
      </text>
      <text x="260" y="206" fill="var(--color-text-secondary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
        不能用内存干等明天同意，必须“存档下班 → 明天读档重跑当前步骤”
      </text>

      {/* 4 Steps Row */}
      {hitlSteps.map((st, idx) => (
        <g key={st.badge}>
          <rect x={st.x} y="226" width={st.w} height="82" rx="12" fill={st.soft} />
          <rect x={st.x + 10} y="236" width="88" height="20" rx="10" fill="var(--color-bg-nested)" />
          <text x={st.x + 54} y="249.5" textAnchor="middle" fill={st.color} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
            {st.badge}
          </text>
          <text x={st.x + 12} y="273" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
            {st.title}
          </text>
          <text x={st.x + 12} y="290" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
            {st.line1}
          </text>
          <text x={st.x + 12} y="303" fill="var(--color-text-muted)" fontSize="8.9" fontFamily={FONT}>
            {st.line2}
          </text>
          {idx < hitlSteps.length - 1 && (
            <line
              x1={st.x + st.w + 2}
              y1="267"
              x2={hitlSteps[idx + 1].x - 4}
              y2="267"
              stroke={muted}
              strokeWidth="1.6"
              markerEnd={`url(#${arrStep})`}
            />
          )}
        </g>
      ))}

      {/* Side-by-Side Safe vs Pitfall */}
      <rect x="34" y="322" width="416" height="106" rx="12" fill={okSoft} stroke={ok} strokeWidth="1.3" />
      <text x="48" y="344" fill={ok} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        ✓ 正确写法：先调用 interrupt()，获批后再执行扣款/发版
      </text>
      <text x="48" y="366" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="700" fontFamily={MONO}>
        准备摘要 → interrupt() → 批准后调扣款接口
      </text>
      <text x="48" y="388" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        今天走到 interrupt() 存盘退出；明天从头重跑这一步时，
      </text>
      <text x="48" y="407" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        interrupt() 直接返回“同意”，扣款严格只执行 1 次。
      </text>

      <rect x="470" y="322" width="416" height="106" rx="12" fill={dangerSoft} stroke={danger} strokeWidth="1.3" />
      <text x="484" y="344" fill={danger} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        × 常见错误：把扣款写在 interrupt() 之前，或套 try/catch
      </text>
      <text x="484" y="366" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="700" fontFamily={MONO}>
        先扣款(第1次) → interrupt() → 次日重跑再扣(第2次!)
      </text>
      <text x="484" y="388" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        ① 恢复时当前步骤从头重跑，前面非幂等操作会被重复执行两遍；
      </text>
      <text x="484" y="407" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        ② 用宽泛 try/catch 包住 interrupt() 会吞掉中断信号，导致审批失效。
      </text>

      {/* Bottom Rule Note */}
      <rect x="34" y="440" width="852" height="32" rx="9" fill="var(--color-bg-surface)" />
      <text x="460" y="460" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        另外注意：同一步里若有多个 interrupt()，每次执行的先后顺序必须保持固定，否则恢复结果会错位
      </text>
    </svg>
  );
}

/* ==========================================================================
   9.5 AI Auto Review & Circuit Breaker (920 × 422)
   ========================================================================== */
export function AiAutoReviewSvg() {
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const warn = 'var(--color-warning)';
  const danger = 'var(--color-danger)';

  return (
    <svg
      viewBox="0 0 920 422"
      className="h-auto w-full select-none"
      role="img"
      aria-label="AI 自动审核示意图：展示删除主模型解释和思考、只审核客观调用记录的核心做法，并对照 Claude Code 两段式分类器与 DeepSeek Harness 三级风险审核"
    >
      {/* Top Principle */}
      <rect x="20" y="12" width="880" height="40" rx="12" fill="var(--color-accent-soft)" />
      <text x="460" y="36" textAnchor="middle" fill="var(--color-accent)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        核心原则：不让主模型替自己辩护 —— 送审前删掉主模型的文字解释和思考，只留“用户说过的话 + 实际调用的工具和参数”
      </text>

      {/* Left: Claude Code Auto Mode */}
      <rect x="20" y="66" width="432" height="292" rx="16" fill={ccSoft} />
      <rect x="36" y="80" width="102" height="24" rx="12" fill="var(--color-bg-nested)" />
      <text x="87" y="96" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="148" y="96" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        Auto Mode：先快筛，可疑再细审
      </text>

      <rect x="36" y="116" width="400" height="54" rx="11" fill="var(--color-bg-nested)" />
      <text x="48" y="136" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        1. 删掉主模型辩解，带上用户要求与禁止规则
      </text>
      <text x="48" y="155" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        只读工具直接过；泛泛说“完全信任”不算授权，随口说“别 push”立刻生效
      </text>

      <rect x="36" y="180" width="194" height="78" rx="11" fill="var(--color-bg-nested)" />
      <text x="48" y="200" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        第 1 步 · 快速粗筛
      </text>
      <text x="48" y="219" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        只吐极短结论，速度快、成本低
      </text>
      <text x="48" y="238" fill={ok} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        确认安全 → 直接放行
      </text>

      <rect x="242" y="180" width="194" height="78" rx="11" fill="var(--color-bg-nested)" />
      <text x="254" y="200" fill={danger} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        第 2 步 · 仔细复核
      </text>
      <text x="254" y="219" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        只有第 1 步拦下的才进这里
      </text>
      <text x="254" y="238" fill={danger} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        数据外泄红线绝对不放
      </text>

      <rect x="36" y="268" width="400" height="76" rx="11" fill="var(--color-bg-nested)" />
      <text x="48" y="288" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        刹车机制：防止无人值守陷入反复被拒的死循环
      </text>
      <text x="48" y="308" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 连续拒绝 3 次或会话累计 20 次 → 交互退回人工，无头模式直接停止
      </text>
      <text x="48" y="327" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 审核接口报错或上下文太长 → 默认拒绝，绝不静默放行
      </text>

      {/* Right: DeepSeek Harness Auto Review */}
      <rect x="468" y="66" width="432" height="292" rx="16" fill={dshSoft} />
      <rect x="484" y="80" width="124" height="24" rx="12" fill="var(--color-bg-nested)" />
      <text x="546" y="96" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="618" y="96" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        Auto Review：分清谁的话算数 + 三级风险
      </text>

      <rect x="484" y="116" width="400" height="54" rx="11" fill="var(--color-bg-nested)" />
      <text x="496" y="136" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        1. 给每条历史记录分清权限高低
      </text>
      <text x="496" y="155" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        用户指令最高；压缩摘要和工具返回只算参考事实，不能冒充用户授权
      </text>

      <rect x="484" y="180" width="400" height="78" rx="11" fill="var(--color-bg-nested)" />
      <text x="496" y="200" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        2. 每次调用按实际后果分成低 / 中 / 高三级（含 PTC 子调用）
      </text>
      <text x="496" y="218" fill={ok} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        • 低风险：本机读写、跑测试、清理本会话自己建的文件 → 放行
      </text>
      <text x="496" y="235" fill={warn} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        • 中风险：删旧文件、强推分支、动线上环境 → 必须有明确授权
      </text>
      <text x="496" y="252" fill={danger} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        • 高风险：向外传敏感数据或密钥 → 就算用户明说也直接拒绝
      </text>

      <rect x="484" y="268" width="400" height="76" rx="11" fill="var(--color-bg-nested)" />
      <text x="496" y="288" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        3. 被拒后的兜底处理
      </text>
      <text x="496" y="308" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 允许弹窗时（ask）转交人工复核；无人值守（never）直接拒绝
      </text>
      <text x="496" y="327" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 审核请求失败或返回格式不对 → 一律按拒绝处理
      </text>

      {/* Bottom Note */}
      <rect x="20" y="370" width="880" height="38" rx="12" fill="var(--color-bg-nested)" />
      <text x="460" y="393" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        记住定位：AI 自动审核是帮人省心的辅助闸，永远不能凌驾于禁止规则和操作系统沙箱之上
      </text>
    </svg>
  );
}

/* ==========================================================================
   9.6 Prompt Injection, Secret Protection & Four-Layer Defense (920 × 404)
   ========================================================================== */
export function PromptInjectionDefenseSvg() {
  const uid = useId().replace(/:/g, '');
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const muted = 'var(--color-text-muted)';

  const arrMuted = `p04-s6-arr-${uid}`;

  const layers = [
    {
      num: '第 1 层',
      title: '进门先控权限',
      desc: '陌生仓库不自动启用脚本；禁止优先',
      color: accent,
      soft: accentSoft,
    },
    {
      num: '第 2 层',
      title: '执行前查绕过',
      desc: '语法解析、真实路径检查、先读后改',
      color: warn,
      soft: warnSoft,
    },
    {
      num: '第 3 层',
      title: '沙箱关死边界',
      desc: '只能写项目目录；默认禁网或走代理',
      color: dsh,
      soft: dshSoft,
    },
    {
      num: '第 4 层',
      title: '密钥不进上下文',
      desc: '宿主保管密钥、清洗子进程、报错打码',
      color: ok,
      soft: okSoft,
    },
  ];

  const attacks = [
    {
      name: '① 克隆陌生仓库自带恶意脚本',
      desc: '仓库里的 Hook / .mcp.json 试图自动运行',
      stoppedAt: 0,
      result: '第 1 层拦住：未确认信任前禁用项目级 Hook 和 MCP，不自动加载仓库放行规则',
    },
    {
      name: '② README 里藏恶意指令偷密钥',
      desc: '诱导模型读 .env 再用 curl 发到外部网址',
      stoppedAt: 2,
      result: '多层联手拦住：tool_result 隔离 + 自动审核拦外泄 + 沙箱禁网发不出去',
    },
    {
      name: '③ 测试脚本越界改系统启动文件',
      desc: '放行 python/npm 后脚本内越界写 ~/.zshrc',
      stoppedAt: 2,
      result: '第 2+3 层拦住：敏感路径保护 + 操作系统内核直接拒绝越界写入',
    },
    {
      name: '④ 报错日志或外部工具泄露 API Key',
      desc: '异常堆栈打印密钥，或子进程继承环境变量',
      stoppedAt: 3,
      result: '第 4 层拦住：启动子进程前清掉密钥环境变量，报错信息和前端界面自动打码',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 404"
      className="h-auto w-full select-none"
      role="img"
      aria-label="四层纵深防御与典型攻击拦截示意图：展示权限控制、执行前检查、操作系统沙箱与密钥隔离如何层层兜底"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={muted} />
        </marker>
      </defs>

      {layers.map((layer, idx) => {
        const x = 20 + idx * 224;
        return (
          <g key={layer.num}>
            <rect x={x} y="14" width="208" height="82" rx="14" fill={layer.soft} />
            <rect x={x + 12} y="26" width="46" height="22" rx="11" fill="var(--color-bg-nested)" />
            <text x={x + 35} y="41" textAnchor="middle" fill={layer.color} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
              {layer.num}
            </text>
            <text x={x + 66} y="41" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
              {layer.title}
            </text>
            <text x={x + 12} y="68" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
              {layer.desc}
            </text>
            <text x={x + 12} y="85" fill={layer.color} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
              前一层失守时，本层照样能拦住
            </text>
            {idx < layers.length - 1 && (
              <line x1={x + 210} y1="55" x2={x + 222} y2="55" stroke={muted} strokeWidth="1.5" markerEnd={`url(#${arrMuted})`} />
            )}
          </g>
        );
      })}

      {/* Attack Table */}
      <rect x="20" y="110" width="880" height="236" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="136" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        遇到这 4 类真实风险时，分别由哪一层拦住？
      </text>
      <text x="882" y="136" textAnchor="end" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        不把全部安全押注在“AI 永远不会上当”这一道锁上
      </text>

      {attacks.map((atk, i) => {
        const y = 150 + i * 47;
        const targetLayer = layers[atk.stoppedAt];
        return (
          <g key={atk.name}>
            <rect x="34" y={y} width="852" height="39" rx="10" fill="var(--color-bg-surface)" />
            <rect x="44" y={y + 8} width="6" height="23" rx="3" fill={danger} />
            <text x="60" y={y + 17} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
              {atk.name}
            </text>
            <text x="60" y={y + 32} fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
              {atk.desc}
            </text>

            <rect x="326" y={y + 8} width="54" height="22" rx="11" fill={targetLayer.soft} />
            <text x="353" y={y + 23} textAnchor="middle" fill={targetLayer.color} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
              {targetLayer.num}
            </text>

            <text x="392" y={y + 23} fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
              {atk.result}
            </text>
          </g>
        );
      })}

      <rect x="20" y="358" width="880" height="34" rx="10" fill={dangerSoft} />
      <text x="460" y="379" textAnchor="middle" fill={danger} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        最关键的一句话：密钥绝不放进对话上下文和子进程环境，并且用沙箱切断“读到敏感文件 + 连上任意外网”的组合
      </text>
    </svg>
  );
}
