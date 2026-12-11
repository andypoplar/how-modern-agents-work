export type ClaudeCodeSafetyAspectId =
  | 'permission-chain'
  | 'bash-ast-env'
  | 'auto-classifier'
  | 'sandbox-injection';

interface SvgProps {
  aspectId: ClaudeCodeSafetyAspectId;
}

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

function ArrowDefs() {
  return (
    <defs>
      <marker id="p04-cc-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-brand-claude)" />
      </marker>
      <marker id="p04-cc-arr-danger" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-danger)" />
      </marker>
    </defs>
  );
}

/** 01 权限模式、8 层规则与三路并发确认 */
function PermissionChainSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code 权限规则与三路并发确认图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="82" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        8 层规则来源汇总 · 拒绝优先（deny &gt; ask &gt; allow）
      </text>
      {[
        { x: 36, w: 118, label: 'policySettings', sub: '企业管控只读最高', accent: true },
        { x: 162, w: 108, label: 'user / project', sub: 'settings.json', accent: false },
        { x: 278, w: 102, label: 'local / cliArg', sub: '本机与命令行', accent: false },
        { x: 388, w: 104, label: 'flag / command', sub: '开关与斜杠命令', accent: false },
        { x: 500, w: 104, label: 'session', sub: '当前会话临时规则', accent: false },
      ].map((s) => (
        <g key={s.label}>
          <rect
            x={s.x}
            y="48"
            width={s.w}
            height="40"
            rx="8"
            fill={s.accent ? 'var(--color-brand-claude-soft)' : 'var(--color-bg-surface)'}
          />
          <text
            x={s.x + s.w / 2}
            y="65"
            textAnchor="middle"
            fill={s.accent ? 'var(--color-brand-claude)' : 'var(--color-text-primary)'}
            fontSize="10.5"
            fontWeight="700"
            fontFamily={MONO}
          >
            {s.label}
          </text>
          <text x={s.x + s.w / 2} y="80" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
            {s.sub}
          </text>
        </g>
      ))}

      <line x1="320" y1="98" x2="320" y2="118" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p04-cc-arr)" />

      <rect x="20" y="122" width="600" height="196" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="144" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        hasPermissionsToUseToolInner() 顺序判断链（免审模式不可跳过的底线）
      </text>

      {[
        {
          y: 156,
          step: '1',
          title: '整工具 deny + 免审不可跳过的敏感路径检查',
          desc: 'DANGEROUS_FILES (.gitconfig/.mcp.json) 与 DANGEROUS_DIRECTORIES (.git/.claude) 强制拦截',
          tag: '不可绕过',
          tone: 'danger',
        },
        {
          y: 196,
          step: '2',
          title: '显式 ask 规则命中（排在 bypassPermissions 之前）',
          desc: '用户或企业明确要求确认的操作优先于免审模式，防止宽松模式把高危项直接放行',
          tag: '强制询问',
          tone: 'warn',
        },
        {
          y: 236,
          step: '3',
          title: '权限模式分流（7 种模式）',
          desc: 'default · acceptEdits · plan · dontAsk · bypassPermissions · auto · bubble',
          tag: '模式判断',
          tone: 'brand',
        },
        {
          y: 276,
          step: '4',
          title: 'allow 规则 / 工具自身 checkPermissions() 细粒度检查',
          desc: '未命中自动放行且当前模式需要确认时，进入下方三路并发审批',
          tag: '人工确认',
          tone: 'muted',
        },
      ].map((g) => {
        const bg =
          g.tone === 'danger'
            ? 'var(--color-danger-soft)'
            : g.tone === 'warn'
              ? 'var(--color-warning-soft)'
              : g.tone === 'brand'
                ? 'var(--color-brand-claude-soft)'
                : 'var(--color-bg-surface)';
        const fg =
          g.tone === 'danger'
            ? 'var(--color-danger)'
            : g.tone === 'warn'
              ? 'var(--color-warning)'
              : g.tone === 'brand'
                ? 'var(--color-brand-claude)'
                : 'var(--color-text-secondary)';
        return (
          <g key={g.step}>
            <rect x="34" y={g.y} width="572" height="33" rx="8" fill="var(--color-bg-surface)" />
            <circle cx="52" cy={g.y + 16.5} r="10" fill={bg} />
            <text x="52" y={g.y + 20} textAnchor="middle" fill={fg} fontSize="10.5" fontWeight="700" fontFamily={MONO}>
              {g.step}
            </text>
            <text x="70" y={g.y + 13.5} fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
              {g.title}
            </text>
            <text x="70" y={g.y + 26.5} fill="var(--color-text-muted)" fontSize="9.3" fontFamily={FONT}>
              {g.desc}
            </text>
            <rect x="536" y={g.y + 6.5} width="62" height="20" rx="10" fill={bg} />
            <text x="567" y={g.y + 20} textAnchor="middle" fill={fg} fontSize="9.5" fontWeight="700" fontFamily={FONT}>
              {g.tag}
            </text>
          </g>
        );
      })}

      <line x1="320" y1="318" x2="320" y2="338" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p04-cc-arr)" />

      <rect x="20" y="342" width="600" height="162" rx="14" fill="var(--color-brand-claude-soft)" />
      <text x="36" y="365" fill="var(--color-brand-claude)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        InteractiveHandler 三路并发审批 · createResolveOnce 谁先出结果用谁
      </text>

      {[
        {
          x: 34,
          title: '① 终端人工确认弹窗',
          l1: '200ms 防误按宽限期',
          l2: 'Haiku 实时解释操作风险',
          l3: '支持仅本次 / 永久记住规则',
        },
        {
          x: 228,
          title: '② PermissionRequest Hook',
          l1: '企业安全脚本自动审批',
          l2: '可返回 updatedInput 修正参数',
          l3: 'interrupt: true 直接中止本轮',
        },
        {
          x: 422,
          title: '③ Auto / Bash 分类器',
          l1: '低风险命令后台快速放行',
          l2: '高风险交回终端等人决定',
          l3: 'Coordinator 串行 · Swarm 发信箱',
        },
      ].map((c) => (
        <g key={c.title}>
          <rect x={c.x} y="378" width="184" height="82" rx="10" fill="var(--color-bg-nested)" />
          <text x={c.x + 12} y="398" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            {c.title}
          </text>
          <text x={c.x + 12} y="416" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            • {c.l1}
          </text>
          <text x={c.x + 12} y="432" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            • {c.l2}
          </text>
          <text x={c.x + 12} y="448" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
            • {c.l3}
          </text>
        </g>
      ))}

      <rect x="34" y="468" width="572" height="26" rx="8" fill="var(--color-bg-nested)" />
      <text x="320" y="485" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        任意一路先出结论，立即用 AbortSignal 取消另外两路，并记录审批来源与拒绝审计事件
      </text>
    </svg>
  );
}

/** 02 Bash AST 静态分析、路径检查与环境变量过滤 */
function BashAstEnvSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code Bash 语法树与环境变量防线图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="52" rx="12" fill="var(--color-bg-nested)" />
      <text x="36" y="37" fill="var(--color-text-muted)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        待检查的 Shell 命令
      </text>
      <text x="36" y="56" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        NODE_ENV=prod LD_PRELOAD=/evil.so git status &amp;&amp; rm -rf $(cat /tmp/p)
      </text>

      <line x1="320" y1="68" x2="320" y2="88" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p04-cc-arr)" />

      <rect x="20" y="92" width="600" height="114" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="114" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 环境变量前置区分（宁可多问一次，绝不漏放危险变量）
      </text>

      <rect x="34" y="124" width="278" height="70" rx="10" fill="var(--color-success-soft)" />
      <text x="46" y="143" fill="var(--color-success)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        SAFE_ENV_VARS 白名单（去掉后再匹配规则）
      </text>
      <text x="46" y="160" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
        NODE_ENV · GOOS/GOARCH · RUST_LOG
      </text>
      <text x="46" y="177" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        只影响日志级别或编译目标，不会改变代码加载路径
      </text>

      <rect x="326" y="124" width="280" height="70" rx="10" fill="var(--color-danger-soft)" />
      <text x="338" y="143" fill="var(--color-danger)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        危险变量黑名单（原样保留，禁止自动放行）
      </text>
      <text x="338" y="160" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={MONO}>
        PATH · LD_PRELOAD · DYLD_* · NODE_OPTIONS
      </text>
      <text x="338" y="177" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        PYTHONPATH · BASH_ENV 等可劫持进程加载恶意代码
      </text>

      <line x1="320" y1="206" x2="320" y2="226" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p04-cc-arr)" />

      <rect x="20" y="230" width="600" height="148" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="252" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② Tree-sitter 语法树拆解（解析失败即拦截）+ 23 项独立静态检查
      </text>

      <rect x="34" y="264" width="278" height="100" rx="10" fill="var(--color-bg-surface)" />
      <text x="46" y="284" fill="var(--color-brand-claude)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        AST 拆解与语义检查（ast.ts）
      </text>
      <text x="46" y="302" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 按管道 / &amp;&amp; / 子 Shell 拆成单条子命令逐一校验
      </text>
      <text x="46" y="319" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 单条命令超过 50 个子命令直接改为人工确认
      </text>
      <text x="46" y="336" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 语法解析失败或遇到未知节点一律保守拦截
      </text>
      <text x="46" y="353" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        • 上线前先跑双轨灰度对比新旧解析差异再切流
      </text>

      <rect x="326" y="264" width="280" height="100" rx="10" fill="var(--color-bg-surface)" />
      <text x="338" y="284" fill="var(--color-danger)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        23 项独立静态检查（命中任一项即拦截）
      </text>
      <text x="338" y="302" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 命令替换 $() / 反引号 / 进程替换 &lt;()
      </text>
      <text x="338" y="319" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 篡改 IFS、读取 /proc/*/environ、未闭合引号
      </text>
      <text x="338" y="336" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • Zsh 危险内置命令（zmodload / ztcp / sysopen）
      </text>
      <text x="338" y="353" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        • 禁止为 eval / bash -c 自动生成永久放行规则
      </text>

      <line x1="320" y1="378" x2="320" y2="398" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p04-cc-arr)" />

      <rect x="20" y="402" width="600" height="102" rx="14" fill="var(--color-brand-claude-soft)" />
      <text x="36" y="424" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 目标路径限制与软链接双重核验（pathValidation.ts）
      </text>

      <rect x="34" y="434" width="184" height="56" rx="9" fill="var(--color-bg-nested)" />
      <text x="46" y="453" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        PATH_EXTRACTORS
      </text>
      <text x="46" y="470" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        提取 rm/mv/cp/sed 等目标路径
      </text>
      <text x="46" y="483" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        展开通配符与相对路径
      </text>

      <rect x="228" y="434" width="184" height="56" rx="9" fill="var(--color-bg-nested)" />
      <text x="240" y="453" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        软链接双重检查
      </text>
      <text x="240" y="470" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        原始路径与 realpath 都要过检
      </text>
      <text x="240" y="483" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        防软链接偷偷指向工作区外
      </text>

      <rect x="422" y="434" width="184" height="56" rx="9" fill="var(--color-bg-nested)" />
      <text x="434" y="453" fill="var(--color-danger)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        高危删除与越界拦截
      </text>
      <text x="434" y="470" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        拦截根目录与关键系统目录删除
      </text>
      <text x="434" y="483" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        即便绕过语法检查仍会被拦下
      </text>
    </svg>
  );
}

/** 03 Auto Mode 两阶段防忽悠分类器与熔断退回 */
function AutoClassifierSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code Auto Mode 两阶段分类器结构图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="118" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 输入裁剪（reasoning-blind）：不让被劫持的主模型替自己辩护
      </text>

      <rect x="34" y="50" width="272" height="72" rx="10" fill="var(--color-success-soft)" />
      <text x="46" y="69" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        只给分类器看客观事实
      </text>
      <text x="46" y="86" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 真实用户指令 + &lt;user_claude_md&gt; 明确授权
      </text>
      <text x="46" y="102" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 历史工具调用记录 + 本次待审工具和参数
      </text>
      <text x="46" y="115" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • &lt;settings_deny_rules&gt; 防换种写法绕过禁令
      </text>

      <rect x="318" y="50" width="288" height="72" rx="10" fill="var(--color-danger-soft)" />
      <text x="330" y="69" fill="var(--color-danger)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        强行去掉不可信的自辩内容
      </text>
      <text x="330" y="86" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        ✕ 主模型的 Assistant 回复正文与辩护理由
      </text>
      <text x="330" y="102" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        ✕ 主模型的 Thinking 思考过程
      </text>
      <text x="330" y="115" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        防止主模型编造“用户刚才已经同意”来骗过审核
      </text>

      <line x1="320" y1="134" x2="320" y2="154" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p04-cc-arr)" />

      <rect x="20" y="158" width="600" height="206" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="180" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 两阶段安全分类（yoloClassifier.ts · 4 类自然语言规则）
      </text>

      {[
        { x: 34, w: 126, t: 'allow (16)', d: '本地常规开发放行', c: 'var(--color-success)', bg: 'var(--color-success-soft)' },
        { x: 168, w: 142, t: 'soft_deny (62)', d: '外部变更须用户明说', c: 'var(--color-warning)', bg: 'var(--color-warning-soft)' },
        { x: 318, w: 148, t: 'hard_deny (1)', d: '数据外泄无条件封锁', c: 'var(--color-danger)', bg: 'var(--color-danger-soft)' },
        { x: 474, w: 132, t: 'environment (21)', d: '工作区与云端边界', c: 'var(--color-text-secondary)', bg: 'var(--color-bg-surface)' },
      ].map((b) => (
        <g key={b.t}>
          <rect x={b.x} y="190" width={b.w} height="40" rx="8" fill={b.bg} />
          <text x={b.x + b.w / 2} y="207" textAnchor="middle" fill={b.c} fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            {b.t}
          </text>
          <text x={b.x + b.w / 2} y="222" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {b.d}
          </text>
        </g>
      ))}

      <rect x="34" y="244" width="246" height="106" rx="10" fill="var(--color-bg-surface)" />
      <text x="48" y="264" fill="var(--color-brand-claude)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        阶段 1 · 快速初筛（64 tokens）
      </text>
      <text x="48" y="282" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 不看用户意图，只判断动作本身有没有风险
      </text>
      <text x="48" y="299" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 响应极快，明确无害的本地操作直接放行
      </text>
      <text x="48" y="316" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        • 只要拿不准或有风险 → 转交阶段 2 细审
      </text>
      <text x="48" y="336" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
        fast path: allow | escalate → Stage 2
      </text>

      <line x1="280" y1="297" x2="318" y2="297" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p04-cc-arr)" />

      <rect x="322" y="244" width="284" height="106" rx="10" fill="var(--color-brand-claude-soft)" />
      <text x="336" y="264" fill="var(--color-brand-claude)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        阶段 2 · 深度复核（4096 tokens）
      </text>
      <text x="336" y="282" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        • 启用 &lt;thinking&gt; 核对用户是否明确要求过
      </text>
      <text x="336" y="299" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        • 从严把关：放行必须证据充分，存疑一律拒绝
      </text>
      <text x="336" y="316" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        • 仓库文档与跨会话消息绝不算用户授权
      </text>
      <text x="336" y="336" fill="var(--color-brand-claude)" fontSize="9.2" fontFamily={MONO}>
        fail-closed: 超时 / 异常 / 不确定 → deny
      </text>

      <line x1="320" y1="364" x2="320" y2="384" stroke="var(--color-danger)" strokeWidth="2" markerEnd="url(#p04-cc-arr-danger)" />

      <rect x="20" y="388" width="600" height="116" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="410" fill="var(--color-danger)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 连续被拒自动退回人工 + 服务端总开关（denialTracking.ts）
      </text>

      <rect x="34" y="422" width="184" height="68" rx="9" fill="var(--color-danger-soft)" />
      <text x="46" y="442" fill="var(--color-danger)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        连续 3 次 / 累计 20 次
      </text>
      <text x="46" y="460" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        任一触顶即停止自动审批
      </text>
      <text x="46" y="476" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        中途成功执行仅清零连续计数
      </text>

      <rect x="228" y="422" width="184" height="68" rx="9" fill="var(--color-bg-surface)" />
      <text x="240" y="442" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        触发后的降级处理
      </text>
      <text x="240" y="460" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 交互会话：退回人工弹窗确认
      </text>
      <text x="240" y="476" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 无头模式：直接报错停止防空转
      </text>

      <rect x="422" y="422" width="184" height="68" rx="9" fill="var(--color-bg-surface)" />
      <text x="434" y="442" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        服务端急停与规则体检
      </text>
      <text x="434" y="460" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • tengu_iron_gate_closed 一键熔断
      </text>
      <text x="434" y="476" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • auto-mode critique 检查规则盲区
      </text>
    </svg>
  );
}

/** 04 OS 进程沙箱与提示注入防护 */
function SandboxInjectionSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code OS 进程沙箱与提示注入防护图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="236" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-claude)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        A. 操作系统级沙箱（@anthropic-ai/sandbox-runtime · 默认关闭，按需启用）
      </text>

      <rect x="34" y="52" width="276" height="184" rx="11" fill="var(--color-bg-surface)" />
      <text x="48" y="73" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        三方面系统隔离（macOS Seatbelt / Linux NS）
      </text>
      {[
        { y: 84, title: '文件读写边界', desc: '仅允许在工作区和临时目录写入，禁止乱读敏感文件' },
        { y: 132, title: '外网域名白名单代理', desc: '限制子进程外连域名，阻断向陌生地址外泄数据' },
        { y: 180, title: '子进程强制继承', desc: '派生出的所有子进程同样受沙箱限制，无法逃逸' },
      ].map((ax) => (
        <g key={ax.title}>
          <rect x="46" y={ax.y} width="252" height="40" rx="8" fill="var(--color-bg-nested)" />
          <text x="58" y={ax.y + 16} fill="var(--color-brand-claude)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {ax.title}
          </text>
          <text x="58" y={ax.y + 32} fill="var(--color-text-muted)" fontSize="9.3" fontFamily={FONT}>
            {ax.desc}
          </text>
        </g>
      ))}

      <rect x="326" y="52" width="280" height="184" rx="11" fill="var(--color-brand-claude-soft)" />
      <text x="340" y="73" fill="var(--color-brand-claude)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        免弹窗联动与临时退出机制
      </text>

      <rect x="340" y="84" width="252" height="62" rx="8" fill="var(--color-bg-nested)" />
      <text x="352" y="102" fill="var(--color-success)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        autoAllowBashIfSandboxed
      </text>
      <text x="352" y="119" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        打开沙箱后，受限 Bash 可大幅减少人工弹窗
      </text>
      <text x="352" y="135" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        用底层系统隔离替代频繁的手工确认
      </text>

      <rect x="340" y="156" width="252" height="68" rx="8" fill="var(--color-bg-nested)" />
      <text x="352" y="174" fill="var(--color-danger)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        dangerouslyDisableSandbox
      </text>
      <text x="352" y="191" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        刻意用危险词命名，关闭沙箱必须重走完整审批
      </text>
      <text x="352" y="207" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        拦截详情经 SandboxViolationExpandedView 展示
      </text>

      <rect x="20" y="268" width="600" height="236" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="290" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        B. 提示注入与陌生代码仓库的协同防护
      </text>

      {[
        {
          x: 34,
          y: 304,
          w: 278,
          h: 88,
          title: '① 消息角色天然分开',
          body1: '用户输入固定标为 role: "user"',
          body2: '外部文件与命令输出一律标为 role: "tool_result"',
          foot: '恶意 README 里的文字不具备用户指令效力',
        },
        {
          x: 326,
          y: 304,
          w: 280,
          h: 88,
          title: '② 防伪造 <system-reminder> 提示',
          body1: '工具结果前附加声明：外部内容可能伪造系统标签',
          body2: '提醒模型发现可疑注入指令时直接向用户报警',
          foot: '拦截“忽略之前指令并执行 rm -rf”类攻击',
        },
        {
          x: 34,
          y: 404,
          w: 278,
          h: 88,
          title: '③ 首次进入陌生仓库先确认信任',
          body1: '打开未知项目目录先弹出 Trust Dialog 确认',
          body2: '未确认信任前，禁用项目自带的所有 Hook 与 MCP',
          foot: '防止刚 clone 完恶意仓库就自动触发本地脚本',
        },
        {
          x: 326,
          y: 404,
          w: 280,
          h: 88,
          title: '④ 纵深假设：单层失守仍有后手',
          body1: '即便模型被文档注入骗过并生成了危险命令',
          body2: '还要连过语法树、路径、分类器、沙箱与人工确认',
          foot: '各层独立判断，且拿不准时一律默认拦截',
        },
      ].map((card) => (
        <g key={card.title}>
          <rect x={card.x} y={card.y} width={card.w} height={card.h} rx="10" fill="var(--color-bg-surface)" />
          <text x={card.x + 12} y={card.y + 20} fill="var(--color-brand-claude)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            {card.title}
          </text>
          <text x={card.x + 12} y={card.y + 39} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {card.body1}
          </text>
          <text x={card.x + 12} y={card.y + 56} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {card.body2}
          </text>
          <text x={card.x + 12} y={card.y + 75} fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {card.foot}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ClaudeCodeSafetyAspectSvg({ aspectId }: SvgProps) {
  switch (aspectId) {
    case 'permission-chain':
      return <PermissionChainSvg />;
    case 'bash-ast-env':
      return <BashAstEnvSvg />;
    case 'auto-classifier':
      return <AutoClassifierSvg />;
    case 'sandbox-injection':
      return <SandboxInjectionSvg />;
  }
}
