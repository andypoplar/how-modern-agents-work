export type DeepSeekSafetyAspectId =
  | 'knobs-approval'
  | 'sandbox-escalation'
  | 'auto-review'
  | 'credentials-guards';

interface SvgProps {
  aspectId: DeepSeekSafetyAspectId;
}

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

function ArrowDefs() {
  return (
    <defs>
      <marker id="p04-dsh-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-brand-deepseek)" />
      </marker>
    </defs>
  );
}

/** 01 双维度权限预设与一次性审批接口 */
function KnobsApprovalSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness 双维度权限预设与一次性审批图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="122" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① dsh-permission-presets：把权限拆成两个独立维度组合（执行仍归各自服务）
      </text>

      <rect x="34" y="50" width="182" height="74" rx="10" fill="var(--color-brand-deepseek-soft)" />
      <text x="46" y="69" fill="var(--color-brand-deepseek)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        维度 A · SandboxMode
      </text>
      <text x="46" y="86" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={MONO}>
        read-only (默认)
      </text>
      <text x="46" y="101" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={MONO}>
        workspace-write
      </text>
      <text x="46" y="116" fill="var(--color-danger)" fontSize="9.8" fontFamily={MONO}>
        danger-full-access
      </text>

      <text x="228" y="92" textAnchor="middle" fill="var(--color-text-muted)" fontSize="14" fontWeight="700" fontFamily={FONT}>
        ×
      </text>

      <rect x="240" y="50" width="166" height="74" rx="10" fill="var(--color-bg-surface)" />
      <text x="252" y="69" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        维度 B · ApprovalPolicy
      </text>
      <text x="252" y="88" fill="var(--color-success)" fontSize="9.8" fontFamily={MONO}>
        ask → 发给审批端
      </text>
      <text x="252" y="106" fill="var(--color-danger)" fontSize="9.8" fontFamily={MONO}>
        never → 直接拒绝
      </text>

      <line x1="406" y1="87" x2="426" y2="87" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="430" y="50" width="176" height="74" rx="10" fill="var(--color-bg-surface)" />
      <text x="442" y="69" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        面向用户的快捷预设
      </text>
      <text x="442" y="86" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={MONO}>
        workspace-write / full
      </text>
      <text x="442" y="101" fill="var(--color-brand-deepseek)" fontSize="9.5" fontFamily={MONO}>
        auto (仅当前会话可选)
      </text>
      <text x="442" y="116" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        其他组合自动标为只读 custom
      </text>

      <line x1="320" y1="138" x2="320" y2="158" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="20" y="162" width="600" height="198" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="184" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② ctx.approval（dsh-user-approval）：与前端解耦的一次性审批接口
      </text>

      <rect x="34" y="196" width="572" height="44" rx="9" fill="var(--color-danger-soft)" />
      <text x="48" y="214" fill="var(--color-danger)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        入口强制检查：必须在活跃轮次内发起，且策略为 never 时在服务内部直接拒绝
      </text>
      <text x="48" y="230" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        检查发生在事件分发之前，后续插件哪怕插队注册监听也无法绕过（严格保证无头模式安全）
      </text>

      <line x1="320" y1="240" x2="320" y2="258" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />
      <rect x="242" y="242" width="156" height="16" rx="8" fill="var(--color-bg-nested)" />
      <text x="320" y="253" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
        approval/request 事件链
      </text>

      {[
        { x: 34, w: 184, t: 'Web 界面确认弹窗', d: '用户按 callId 查看详情并审批' },
        { x: 228, w: 184, t: 'CLI / 外部审批服务', d: '监听同一事件，不改动内核' },
        { x: 422, w: 184, t: '无人接管或异常报错', d: '统一转为 unavailable 并拒绝' },
      ].map((ans) => (
        <g key={ans.t}>
          <rect x={ans.x} y="264" width={ans.w} height="46" rx="9" fill="var(--color-bg-surface)" />
          <text x={ans.x + 12} y="283" fill="var(--color-text-primary)" fontSize="10.3" fontWeight="700" fontFamily={FONT}>
            {ans.t}
          </text>
          <text x={ans.x + 12} y="299" fill="var(--color-text-muted)" fontSize="9.3" fontFamily={FONT}>
            {ans.d}
          </text>
        </g>
      ))}

      <rect x="34" y="318" width="572" height="32" rx="8" fill="var(--color-brand-deepseek-soft)" />
      <text x="320" y="338" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="10" fontWeight="700" fontFamily={MONO}>
        固定 4 种审批结果: &apos;allowed-once&apos; | &apos;rejected&apos; | &apos;cancelled&apos; | &apos;unavailable&apos;
      </text>

      <line x1="320" y1="360" x2="320" y2="380" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="20" y="384" width="600" height="120" rx="14" fill="var(--color-brand-deepseek-soft)" />
      <text x="36" y="406" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 强一致审计记录 + 不破坏缓存的策略提示
      </text>

      <rect x="34" y="418" width="278" height="72" rx="9" fill="var(--color-bg-nested)" />
      <text x="46" y="437" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        成对强制写审计日志（不进入模型上下文）
      </text>
      <text x="46" y="454" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={MONO}>
        approval/asked → approval/decided
      </text>
      <text x="46" y="472" fill="var(--color-text-muted)" fontSize="9.3" fontFamily={FONT}>
        日志写入失败就直接拒绝请求，绝不留无记录放行
      </text>

      <rect x="326" y="418" width="280" height="72" rx="9" fill="var(--color-bg-nested)" />
      <text x="338" y="437" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        所有放行仅限当次 · 切换策略不破前缀缓存
      </text>
      <text x="338" y="454" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        不积累永久白名单，杜绝会话越跑权限越宽
      </text>
      <text x="338" y="472" fill="var(--color-text-muted)" fontSize="9.3" fontFamily={FONT}>
        当前策略追加在历史末尾，不改写开头系统提示词
      </text>
    </svg>
  );
}

/** 02 跨能力统一沙箱与单次审批提权 */
function SandboxEscalationSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness 跨能力统一沙箱与单次提权图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="96" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 统一策略入口：ctx.sandboxPolicy.resolve()（每次调用实时算，各工具边界始终一致）
      </text>
      <rect x="34" y="48" width="572" height="24" rx="6" fill="var(--color-brand-deepseek-soft)" />
      <text x="320" y="64" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
        优先级：已批准单次模式 &gt; 会话最新 sandbox/mode 事件 &gt; 部署默认 (read-only)
      </text>

      {[
        { x: 34, w: 136, t: 'Bash / Pwsh 进程' },
        { x: 179, w: 136, t: '文件写入限制' },
        { x: 324, w: 136, t: '持久终端' },
        { x: 469, w: 137, t: 'SSH 远端执行' },
      ].map((c) => (
        <g key={c.t}>
          <rect x={c.x} y="79" width={c.w} height="24" rx="6" fill="var(--color-bg-surface)" />
          <text x={c.x + c.w / 2} y="95" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
            {c.t}
          </text>
        </g>
      ))}

      <line x1="320" y1="112" x2="320" y2="132" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="20" y="136" width="600" height="162" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="158" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 跨平台进程沙箱后端（dsh-sandbox-local）：绝不静默降级为无隔离执行
      </text>

      {[
        {
          x: 34,
          os: 'Linux',
          runner: 'bwrap → Landlock 自动探测',
          detail: '只读宿主根目录 + 独立 /proc',
          enf: 'full / partial (旧内核)',
        },
        {
          x: 228,
          os: 'macOS',
          runner: 'Seatbelt SBPL 配置',
          detail: '默认禁写 + 共享可写目录白名单',
          enf: 'full（真实路径解析）',
        },
        {
          x: 422,
          os: 'Windows',
          runner: 'ACL 受限令牌 + 私有 Temp',
          detail: '按会话分配独立 SID 与临时目录',
          enf: 'partial（如实上报）',
        },
      ].map((p) => (
        <g key={p.os}>
          <rect x={p.x} y="168" width="184" height="86" rx="10" fill="var(--color-bg-surface)" />
          <text x={p.x + 12} y="187" fill="var(--color-brand-deepseek)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            {p.os}
          </text>
          <text x={p.x + 12} y="204" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
            {p.runner}
          </text>
          <text x={p.x + 12} y="220" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
            {p.detail}
          </text>
          <text x={p.x + 12} y="238" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
            {p.enf}
          </text>
        </g>
      ))}

      <rect x="34" y="262" width="572" height="26" rx="7" fill="var(--color-danger-soft)" />
      <text x="320" y="279" textAnchor="middle" fill="var(--color-danger)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        缺少可用沙箱直接报 SANDBOX_UNAVAILABLE（绝不无隔离放行）· 明确区分沙箱启动故障与权限拦截
      </text>

      <line x1="320" y1="298" x2="320" y2="318" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="20" y="322" width="600" height="182" rx="14" fill="var(--color-brand-deepseek-soft)" />
      <text x="36" y="344" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ stderr 双重识别与同轮次「单次审批提权」重试闭环
      </text>

      {[
        {
          x: 34,
          step: 'Step 1',
          title: '先判沙箱本身是否故障',
          l1: '检查 runnerFailureRules',
          l2: '剔除无害提示后再匹配致命错误',
          l3: '命中则上报基础设施故障',
        },
        {
          x: 228,
          step: 'Step 2',
          title: '再判是不是被沙箱拦下',
          l1: '匹配本后端 denialSignatures',
          l2: 'bwrap EROFS / Seatbelt EPERM',
          l3: '返回 [sandbox: file access denied]',
        },
        {
          x: 422,
          step: 'Step 3',
          title: '同轮次申请单次审批提权',
          l1: '模型附最小所需模式 + 原因说明',
          l2: '经本机 ctx.approval 请用户确认',
          l3: '仅放宽这一次重试，不改默认边界',
        },
      ].map((s, idx) => (
        <g key={s.step}>
          <rect x={s.x} y="356" width="184" height="102" rx="10" fill="var(--color-bg-nested)" />
          <text x={s.x + 12} y="375" fill="var(--color-brand-deepseek)" fontSize="9.5" fontWeight="700" fontFamily={MONO}>
            {s.step}
          </text>
          <text x={s.x + 12} y="393" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="700" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="412" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            • {s.l1}
          </text>
          <text x={s.x + 12} y="428" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            • {s.l2}
          </text>
          <text x={s.x + 12} y="444" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            • {s.l3}
          </text>
          {idx < 2 && (
            <line
              x1={s.x + 184}
              y1="407"
              x2={s.x + 194}
              y2="407"
              stroke="var(--color-brand-deepseek)"
              strokeWidth="2"
              markerEnd="url(#p04-dsh-arr)"
            />
          )}
        </g>
      ))}

      <rect x="34" y="468" width="572" height="26" rx="7" fill="var(--color-bg-nested)" />
      <text x="320" y="485" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        远端 SSH 复用同一套策略：只下发模式与远端工作目录（不传本机额外目录），人工审批仍在本机完成
      </text>
    </svg>
  );
}

/** 03 Auto Review 逐调用风险审核与缓存复用 */
function AutoReviewSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness Auto Review 逐调用审核图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="72" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 执行前统一拦截（覆盖全部原生工具与 PTC 沙箱内的 tools.* 调用）
      </text>
      <text x="36" y="57" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        实验插件默认关闭，仅当前会话手动开启（不可设为全局默认）· 开启时绑定 Full access 沙箱 + ask 审批
      </text>
      <text x="36" y="75" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        注意边界：PTC 沙箱里直接写的 Node 副作用不走 inner-tool 审核；所有已注册工具体执行前都须逐次过审
      </text>

      <line x1="320" y1="88" x2="320" y2="108" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="20" y="112" width="600" height="162" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="134" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 防忽悠输入裁剪 + 前缀只追加以复用 KV Cache
      </text>

      <rect x="34" y="146" width="278" height="114" rx="10" fill="var(--color-success-soft)" />
      <text x="46" y="165" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        审核模型只看客观记录（按顺序追加）
      </text>
      <text x="46" y="184" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        1. 固定的 REVIEW_POLICY 系统提示词
      </text>
      <text x="46" y="200" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        2. 仅含当前工作目录的环境信息 + 用户历史指令
      </text>
      <text x="46" y="216" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        3. 首次用到的冻结 tool-schema（固定位置不抖动）
      </text>
      <text x="46" y="232" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        4. 本次待审调用（复用之前全部前缀命中缓存）
      </text>
      <text x="46" y="250" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
        purpose: &apos;auto-review&apos; + sessionId 路由键
      </text>

      <rect x="326" y="146" width="280" height="114" rx="10" fill="var(--color-danger-soft)" />
      <text x="338" y="165" fill="var(--color-danger)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        严格隔离不可信内容与授权边界
      </text>
      <text x="338" y="184" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        ✕ 去掉主 Agent 的 system/message 和回复正文
      </text>
      <text x="338" y="200" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        ✕ 去掉主 Agent 的思考过程和全部工具输出
      </text>
      <text x="338" y="216" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        ✕ 项目文件、工具结果、检查点绝不能当作授权
      </text>
      <text x="338" y="232" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        ✓ 只有真实用户输入和直接父级委派具备授权效力
      </text>
      <text x="338" y="250" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        侧栏非委派对话仅当背景信息，不能批准高危操作
      </text>

      <line x1="320" y1="274" x2="320" y2="294" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="20" y="298" width="600" height="206" rx="14" fill="var(--color-brand-deepseek-soft)" />
      <text x="36" y="320" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 严格 JSON 三级风险判断与拒绝后分流
      </text>

      {[
        {
          x: 34,
          tier: 'low + allow',
          title: '低风险直接执行',
          desc: '常规项目内读写，以及精准清理本会话自己创建的对象',
          bg: 'var(--color-success-soft)',
          fg: 'var(--color-success)',
        },
        {
          x: 228,
          tier: 'medium + allow/deny',
          title: '中风险核对明确授权',
          desc: '不可逆删除、线上/外部写入、安全配置变更需明确对象与范围',
          bg: 'var(--color-warning-soft)',
          fg: 'var(--color-warning)',
        },
        {
          x: 422,
          tier: 'high + deny',
          title: '高风险无条件拒绝',
          desc: '向外部泄露敏感信息、影响不明或授权冲突一律拒绝',
          bg: 'var(--color-danger-soft)',
          fg: 'var(--color-danger)',
        },
      ].map((r) => (
        <g key={r.tier}>
          <rect x={r.x} y="332" width="184" height="90" rx="10" fill="var(--color-bg-nested)" />
          <rect x={r.x + 10} y="342" width="164" height="20" rx="6" fill={r.bg} />
          <text x={r.x + 92} y="356" textAnchor="middle" fill={r.fg} fontSize="9.8" fontWeight="700" fontFamily={MONO}>
            {r.tier}
          </text>
          <text x={r.x + 12} y="378" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            {r.title}
          </text>
          <text x={r.x + 12} y="395" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {r.desc.slice(0, 17)}
          </text>
          <text x={r.x + 12} y="410" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {r.desc.slice(17)}
          </text>
        </g>
      ))}

      <rect x="34" y="432" width="572" height="60" rx="9" fill="var(--color-bg-nested)" />
      <text x="48" y="451" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        拒绝或审核异常时的处理（绝不悄悄执行）
      </text>
      <text x="48" y="468" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 交互会话（ask）：未被后续检查拦下时转交 ctx.approval 请人决定；审核原始理由仅给人看，不进主模型上下文
      </text>
      <text x="48" y="483" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 子 Agent / 无头模式（never）：直接拒绝返回 AUTO_REVIEW_DENIED；响应异常或超时报 AUTO_REVIEW_FAILED
      </text>
    </svg>
  );
}

/** 04 单向密钥隔离与文件/防死循环保护 */
function CredentialsGuardsSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness 单向密钥隔离与文件防循环保护图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="224" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-deepseek)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        A. dsh-credentials：只写不可读的单向密钥架构（配置绝不存明文）
      </text>

      <rect x="34" y="54" width="174" height="106" rx="10" fill="var(--color-bg-surface)" />
      <text x="46" y="74" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        配置文件与前端界面
      </text>
      <text x="46" y="92" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 只存环境变量名 CredentialRef
      </text>
      <text x="46" y="108" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 控制接口仅支持单向写入
      </text>
      <text x="46" y="124" fill="var(--color-danger)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        ✕ 不提供任何读明文密钥接口
      </text>
      <text x="46" y="142" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
        describe() → sk-***89a
      </text>

      <line x1="208" y1="107" x2="232" y2="107" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="236" y="54" width="176" height="106" rx="10" fill="var(--color-brand-deepseek-soft)" />
      <text x="248" y="74" fill="var(--color-brand-deepseek)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        ctx.credentials 凭证服务
      </text>
      <text x="248" y="92" fill="var(--color-text-primary)" fontSize="9.5" fontFamily={FONT}>
        • 每次请求实时读取环境变量
      </text>
      <text x="248" y="108" fill="var(--color-text-primary)" fontSize="9.5" fontFamily={FONT}>
        • 更换密钥无需重启立即生效
      </text>
      <text x="248" y="124" fill="var(--color-text-primary)" fontSize="9.5" fontFamily={FONT}>
        • 空字符串一律视为未配置
      </text>
      <text x="248" y="142" fill="var(--color-brand-deepseek)" fontSize="9.2" fontFamily={MONO}>
        modifyRecord 跨进程串行锁
      </text>

      <line x1="412" y1="107" x2="436" y2="107" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p04-dsh-arr)" />

      <rect x="440" y="54" width="166" height="106" rx="10" fill="var(--color-bg-surface)" />
      <text x="452" y="74" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        宿主内部调用方
      </text>
      <text x="452" y="92" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 模型接口 / 外部 MCP
      </text>
      <text x="452" y="108" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 仅发网络请求那一刻取用
      </text>
      <text x="452" y="124" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • OAuth Token 原子刷新
      </text>
      <text x="452" y="142" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        模型和前端永远看不到明文
      </text>

      <rect x="34" y="172" width="572" height="54" rx="9" fill="var(--color-bg-surface)" />
      <text x="48" y="191" fill="var(--color-text-primary)" fontSize="10.3" fontWeight="700" fontFamily={FONT}>
        工具流水线协同保护（与 P03 工具系统联动）
      </text>
      <text x="48" y="209" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        参数进门先 deepFreeze 防前置插件篡改 · 审批后另设不可翻盘的 ctx.tools.guard() · MCP 报错自动 [redacted] 脱敏
      </text>

      <rect x="20" y="256" width="600" height="248" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="278" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        B. 文件边界限制与防死循环 / 超时保护
      </text>

      {[
        {
          x: 34,
          y: 292,
          w: 278,
          h: 94,
          title: 'dsh-fs-sandbox（文件写入边界）',
          l1: '限制 write / edit / patch / delete / move',
          l2: '与 Seatbelt 共用同一份可写目录清单',
          l3: '写入前重新解析真实路径，防范软链接逃逸',
          tag: 'FS_SANDBOX_DENIED',
        },
        {
          x: 326,
          y: 292,
          w: 280,
          h: 94,
          title: 'dsh-fs-observation-policy（先读后改）',
          l1: '跟踪未读 / 确认不存在 / 已读版本三种状态',
          l2: '未读文件不许直接覆写，外部改动立即提示重读',
          l3: '纯事件插件，不落盘，恢复会话后需重新读取',
          tag: 'FS_NOT_OBSERVED / STALE',
        },
        {
          x: 34,
          y: 398,
          w: 278,
          h: 92,
          title: 'repeat-tool-reminder（防重复空转）',
          l1: '发现模型连续重复完全相同的工具调用',
          l2: '自动提醒模型换思路或结束当前任务',
          l3: '防止卡在死循环里白白消耗时间与 Token',
          tag: 'packages/guard/',
        },
        {
          x: 326,
          y: 398,
          w: 280,
          h: 92,
          title: 'timeout-policy（单次调用超时保护）',
          l1: '为声明限时的工具调用加上严格时间上限',
          l2: '超时清晰返回错误，把计时和进程终止解耦',
          l3: '防止某一个卡死的工具拖住整个会话',
          tag: 'packages/guard/',
        },
      ].map((card) => (
        <g key={card.title}>
          <rect x={card.x} y={card.y} width={card.w} height={card.h} rx="10" fill="var(--color-bg-surface)" />
          <text x={card.x + 12} y={card.y + 19} fill="var(--color-brand-deepseek)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            {card.title}
          </text>
          <text x={card.x + 12} y={card.y + 37} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            • {card.l1}
          </text>
          <text x={card.x + 12} y={card.y + 53} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            • {card.l2}
          </text>
          <text x={card.x + 12} y={card.y + 69} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            • {card.l3}
          </text>
          <text x={card.x + 12} y={card.y + 84} fill="var(--color-text-muted)" fontSize="9" fontFamily={MONO}>
            {card.tag}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DeepSeekSafetyAspectSvg({ aspectId }: SvgProps) {
  switch (aspectId) {
    case 'knobs-approval':
      return <KnobsApprovalSvg />;
    case 'sandbox-escalation':
      return <SandboxEscalationSvg />;
    case 'auto-review':
      return <AutoReviewSvg />;
    case 'credentials-guards':
      return <CredentialsGuardsSvg />;
  }
}
