import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   12.1 Observability Layers, Causal Tracing & OTel Channel Isolation (920 × 434)
   ========================================================================== */
export function ObservabilityArchitectureSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p07-obs-cc-${uid}`;
  const arrDSH = `p07-obs-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 434"
      className="h-auto w-full select-none"
      role="img"
      aria-label="可观测性架构对照图：Claude Code 四层数据分工、tool.blocked_on_user 拆分与双管线优化 vs DeepSeek Harness 无全局 Provider 的产品与会话日志双通道隔离"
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
        核心前提：总账汇总、明细检索、耗时因果与本地回放结构各异，观测本身绝不能拖垮主流程
      </text>

      {/* LEFT: Claude Code */}
      <rect x="16" y="54" width="436" height="368" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        四层数据分工与 prompt.id 差异化关联
      </text>

      {/* 2x2 Layer Grid */}
      <rect x="30" y="98" width="198" height="50" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="117" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        汇总指标 Metrics
      </text>
      <text x="42" y="135" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        8 个 delta 计数器 · 拒 prompt.id
      </text>

      <rect x="240" y="98" width="198" height="50" rx="10" fill="var(--color-bg-surface)" />
      <text x="252" y="117" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        明细事件 Events
      </text>
      <text x="252" y="135" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        prompt.id + event.sequence 排序
      </text>

      <rect x="30" y="156" width="198" height="50" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="175" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        耗时树 Trace Span
      </text>
      <text x="42" y="193" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        6 类 Span · AsyncLocalStorage
      </text>

      <rect x="240" y="156" width="198" height="50" rx="10" fill="var(--color-bg-surface)" />
      <text x="252" y="175" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        本地 JSONL（默认开）
      </text>
      <text x="252" y="193" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        parentUuid + logicalParentUuid
      </text>

      <line x1="234" y1="206" x2="234" y2="222" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Span & Cost Details */}
      <rect x="30" y="226" width="408" height="90" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <text x="44" y="246" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        耗时拆分、实时算费与权限决策四路分发
      </text>
      <text x="44" y="266" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • tool 下拆出 tool.blocked_on_user（等人审批）与 tool.execution（真执行）
      </text>
      <text x="44" y="285" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 并发请求显式传 Span 句柄防错配；弱引用 + 30 分钟回收防内存泄漏
      </text>
      <text x="44" y="304" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 4 类 Token 实时算费跨 /resume 续接；logPermissionDecision 分发 4 处
      </text>

      <line x1="234" y1="316" x2="234" y2="330" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Dual Pipeline & Startup Guard */}
      <rect x="30" y="334" width="408" height="74" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="354" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        双上报管线与冷启动性能护栏
      </text>
      <text x="44" y="374" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 用户自建 OTLP 与官方分析并行；1.2MB 导出器按需动态导入不拖冷启动
      </text>
      <text x="44" y="393" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • BigQuery opt-out 用 1 小时内存 + 24 小时磁盘缓存（日约 1 次查询）
      </text>

      {/* RIGHT: DeepSeek Harness */}
      <rect x="468" y="54" width="436" height="368" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        ctx.otel 无全局 Provider 双通道隔离
      </text>

      {/* ctx.otel Core */}
      <rect x="482" y="98" width="408" height="74" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="118" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        共享 OTel 服务（显式配置、零隐式副作用）
      </text>
      <text x="496" y="138" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 不安装全局 Provider，不继承环境变量中的认证头或 TLS 身份
      </text>
      <text x="496" y="157" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 关闭 exporter 与 processor 自观测指标，防止监控流量回灌噪声
      </text>

      {/* Split arrows */}
      <line x1="581" y1="172" x2="581" y2="192" stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />
      <line x1="791" y1="172" x2="791" y2="192" stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />

      {/* Two isolated channels */}
      <rect x="482" y="196" width="198" height="118" rx="11" fill="var(--color-bg-surface)" />
      <text x="494" y="216" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        产品埋点通道
      </text>
      <text x="494" y="233" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={MONO}>
        createEventReporter
      </text>
      <text x="494" y="252" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 仅发显式提交的标量事件
      </text>
      <text x="494" y="270" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 不读会话、凭证或文件内容
      </text>
      <text x="494" y="288" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 按条数批量（512 / 队列 2048）
      </text>
      <text x="494" y="305" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 30 秒间隔 · 21 秒排空期限
      </text>

      <rect x="692" y="196" width="198" height="118" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="704" y="216" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        会话日志通道
      </text>
      <text x="704" y="233" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={MONO}>
        createSessionLogReporter
      </text>
      <text x="704" y="252" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 与产品通道完全分队列/连接
      </text>
      <text x="704" y="270" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 压缩前严控 ≤ 4,000,000 字节
      </text>
      <text x="704" y="288" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 单条超限直接拒绝，绝不截断
      </text>
      <text x="704" y="305" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 串行发送队列 · 3 秒退出排空
      </text>

      <line x1="686" y1="314" x2="686" y2="330" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Batch Formats */}
      <rect x="482" y="334" width="408" height="74" rx="11" fill={okSoft} />
      <text x="496" y="354" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        会话日志两种导出粒度（携带版本与连续 seq 区间）
      </text>
      <text x="496" y="374" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • per-event（默认）：每条完整事件对应一条 session-log 记录
      </text>
      <text x="496" y="393" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • per-batch（灰度可选）：单会话连续批次打包（128 条 / 1MB / 1 秒）
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.2 Privacy Boundary, Redaction Pipeline & Deduplication (920 × 426)
   ========================================================================== */
export function PrivacyRedactionSvg() {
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

  const arrCC = `p07-priv-cc-${uid}`;
  const arrDSH = `p07-priv-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 426"
      className="h-auto w-full select-none"
      role="img"
      aria-label="隐私边界与出口脱敏对比图：Claude Code 默认只导形状、编译期防泄密类型与 CI 认证头剥离 vs DeepSeek Harness 严格 FEEDBACK_ONLY、本地原文零改写、fail-closed 脱敏链与三字段幂等去重"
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
        化解排障与隐私的天然冲突：默认只导形状或严限反馈后导出，脱敏异常一律 fail-closed 拦下
      </text>

      {/* LEFT: Claude Code */}
      <rect x="16" y="54" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="138" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        默认只导“形状” + 编译期防泄密护栏
      </text>

      <rect x="30" y="98" width="408" height="88" rx="11" fill={ccSoft} stroke={cc} strokeWidth="1.1" />
      <text x="44" y="118" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        5 项正文内容开关默认全关（仅留长度、耗时与状态）
      </text>
      <text x="44" y="138" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 用户 Prompt / 助手回复 / 工具参数 / 工具内容 / 原始 API 体默认省略
      </text>
      <text x="44" y="157" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • System Prompt 仅 Beta 详细追踪按哈希去重发一次；代码不进指标或事件
      </text>
      <text x="44" y="175" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        模型思考原文（Thinking）仅限内部，外部构建永不导出
      </text>

      <line x1="234" y1="186" x2="234" y2="202" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="30" y="206" width="408" height="86" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="226" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        TypeScript 编译期防泄密类型 + PII 专列路由
      </text>
      <text x="44" y="246" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • logEvent 拒绝裸 string，须显式断言为非代码/非路径的专用验证类型
      </text>
      <text x="44" y="265" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 确需传递 PII 时标 _PROTO_ 前缀进受控列，扇出 Datadog 前统一剥离
      </text>
      <text x="44" y="282" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={MONO}>
        AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS
      </text>

      <line x1="234" y1="292" x2="234" y2="308" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="30" y="312" width="408" height="88" rx="11" fill={warnSoft} />
      <text x="44" y="332" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        不可信 CI 剥离认证头 + 内部观测工具编译期裁剪
      </text>
      <text x="44" y="352" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 开启 SUBPROCESS_ENV_SCRUB 剥离 4 个 OTLP 认证头，保留 W3C TRACEPARENT
      </text>
      <text x="44" y="371" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • ant-trace 与 Perfetto 火焰图在对外构建经编译期死代码消除物理裁空
      </text>
      <text x="44" y="389" fill={warn} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        既防止子进程泄露导出凭证，又保住跨进程调用链关联
      </text>

      {/* RIGHT: DeepSeek Harness */}
      <rect x="468" y="54" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="546" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="620" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        严格反馈授权 + Fail-Closed 出口脱敏链
      </text>

      <rect x="482" y="98" width="408" height="88" rx="11" fill={dangerSoft} stroke={danger} strokeWidth="1.2" />
      <text x="496" y="118" fill={danger} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        严格 FEEDBACK_ONLY（配置直接拒绝 FULL 模式）
      </text>
      <text x="496" y="138" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 仅活跃会话收到新反馈（文本/评分/备注/撤回）才释放截至该点的前缀
      </text>
      <text x="496" y="157" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 模型请求、会话恢复、热重载与父会话反馈均不授权；直接调 emit() 无效
      </text>
      <text x="496" y="175" fill={danger} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        杜绝静默全量上传：未触发显式反馈的后续记录始终留在本地
      </text>

      <line x1="686" y1="186" x2="686" y2="202" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      <rect x="482" y="206" width="408" height="96" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="496" y="226" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        本地主日志永不改写 · 仅清洗深拷贝外发副本
      </text>
      <text x="496" y="246" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 复制不含 data 的 sourceEvent 与独立 body 副本送入 sessionTelemetry/record
      </text>
      <text x="496" y="265" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 脱敏插件抛错或丢失 sourceEvent 立刻拦截丢弃（fail-closed），不干扰主循环
      </text>
      <text x="496" y="285" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        明示框架不内置默认脱敏词库，向共享采集端导出由部署方配置规则
      </text>

      <line x1="686" y1="302" x2="686" y2="318" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      <rect x="482" y="322" width="408" height="78" rx="11" fill={okSoft} />
      <text x="496" y="342" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        非阻塞内存交接 + 服务端三字段幂等去重
      </text>
      <text x="496" y="362" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • WeakMap&lt;Session, seq&gt; 记已移交序号，事件主路径零网络等待
      </text>
      <text x="496" y="381" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 重启后再点反馈可能重发前缀，采集端按 (session.id, format_version, seq) 去重
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.3 Keyless Replay, Disk Verification & Online Evaluation (920 × 426)
   ========================================================================== */
export function ReplayVerificationSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';

  const arrCC = `p07-rep-cc-${uid}`;
  const arrDSH = `p07-rep-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 426"
      className="h-auto w-full select-none"
      role="img"
      aria-label="测试与验证闭环对比图：DeepSeek Harness 四端无密钥回放、归一化与 workspace.expected 逐字节验盘 vs Claude Code Shadow 双轨观察、auto-mode critique 规则元评估与独立 Verification 对抗验证"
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
        应对大模型非确定性：离线只替模型流、全跑真实产物并验外部世界；在线叠加双轨观察与对抗复核
      </text>

      {/* LEFT: DeepSeek Harness Keyless Snapshot & Disk Verification */}
      <rect x="16" y="54" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="128" height="22" rx="11" fill={dshSoft} />
      <text x="94" y="79.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="168" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        四端无密钥回放与真实磁盘验收
      </text>

      <rect x="30" y="98" width="408" height="82" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="44" y="118" fill={dsh} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        1. 仅替换模型响应流：dsh-llm-replay + override 注入
      </text>
      <text x="44" y="138" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 按首次调用顺序绑定最高代际父/子会话 JSONL 录制流（无需 API 密钥）
      </text>
      <text x="44" y="157" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • replay.override.json 补充纯抛错、挂起与取消；其余全跑真实 lib/bin.js
      </text>

      <line x1="234" y1="180" x2="234" y2="196" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      <rect x="30" y="200" width="408" height="86" rx="11" fill="var(--color-bg-surface)" />
      <text x="44" y="220" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        2. 四端覆盖 + normalizeSessionSnapshot 结构归一化
      </text>
      <text x="44" y="240" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 覆盖 Headless、TS/Python SDK、ACP 与 Chromium/WebKit Web（CI 只读 replay）
      </text>
      <text x="44" y="259" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        {'• 动态 ID 按出现序占位、路径转 {{cwd}}，并独立比对提示词与工具 Schema'}
      </text>

      <line x1="234" y1="286" x2="234" y2="302" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      <rect x="30" y="306" width="408" height="94" rx="11" fill={okSoft} stroke={ok} strokeWidth="1.1" />
      <text x="44" y="326" fill={ok} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        3. 验收外部世界而非模型自述 + 双层真实冒烟
      </text>
      <text x="44" y="346" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 改文件场景逐字节比对 workspace.expected/，record/refresh 绝不自动改写
      </text>
      <text x="44" y="365" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • built-bin.e2e.ts 抓打包导出回归，避免 tsx 掩盖模块解析与结算竞态
      </text>
      <text x="44" y="384" fill={ok} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        保留真实 API test:e2e 冒烟（无密钥自动跳过，有密钥端到端实测）
      </text>

      {/* RIGHT: Claude Code Shadow & Adversarial Verification */}
      <rect x="468" y="54" width="436" height="360" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="531" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="590" y="80" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        双轨灰度观察、规则元评估与对抗验证
      </text>

      <rect x="482" y="98" width="408" height="86" rx="11" fill={ccSoft} />
      <text x="496" y="118" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        1. Shadow 双轨观察（tengu_tree_sitter_shadow）
      </text>
      <text x="496" y="138" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 底层命令解析升级先并行跑新旧两套逻辑，仅把分歧上报遥测事件
      </text>
      <text x="496" y="157" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 最终权限决策仍走旧路径，确认真实流量收敛无异常后再切主路径
      </text>

      <line x1="686" y1="184" x2="686" y2="200" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="482" y="204" width="408" height="86" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="224" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        2. 规则可写性元评估器（claude auto-mode critique）
      </text>
      <text x="496" y="244" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • Auto Mode 分类器直接读用户规则，措辞含糊或互相矛盾会引发误判
      </text>
      <text x="496" y="263" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 用独立模型反向审查规则的清晰度、完备性与边界漏洞，提前纠偏
      </text>

      <line x1="686" y1="290" x2="686" y2="306" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      <rect x="482" y="310" width="408" height="90" rx="11" fill={warnSoft} />
      <text x="496" y="330" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        3. 独立只读 Verification 对抗验证代理
      </text>
      <text x="496" y="350" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 原则：单测全绿只是上下文而非证据（实现者也是模型，可能偏乐观）
      </text>
      <text x="496" y="369" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        • 必须执行至少一项对抗性边界探测（并发、幂等、异常输入）并判 PASS/FAIL
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.4 CI Quality Gates, Pure-Node Benchmarks & Schema Hash Evolution (920 × 404)
   ========================================================================== */
export function ReleaseGatesSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrDSH = `p07-gate-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 404"
      className="h-auto w-full select-none"
      role="img"
      aria-label="工程质量门禁与持久化格式演进图：展示逐文件 100% 覆盖与热卸载、纯 Node 性能基准、运行时自省纪律，以及 16 位结构哈希日志版本兼容校验流程"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill="var(--color-bg-nested)" />
      <text x="460" y="31" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        高频发版底盘：逐文件覆盖率、热卸载清理、纯 Node 性能预算，以及数据库级的日志格式兼容校验
      </text>

      {/* Top 3 Gate Cards */}
      <rect x="16" y="56" width="286" height="142" rx="14" fill="var(--color-bg-nested)" />
      <rect x="28" y="67" width="110" height="20" rx="10" fill={dshSoft} />
      <text x="83" y="80.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        门禁 1 · 覆盖与清理
      </text>
      <text x="28" y="106" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
        逐文件 100% 覆盖 + 热卸载零残留
      </text>
      <text x="28" y="126" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • packages/*/*/src 并发分区跑 100% 覆盖
      </text>
      <text x="28" y="144" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 未覆盖行优先删死代码，而非凑单测
      </text>
      <text x="28" y="162" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 每个注册表必测 HMR dispose 清理
      </text>
      <text x="28" y="180" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 异常退出打印 PID、文件与终止信号
      </text>

      <rect x="317" y="56" width="286" height="142" rx="14" fill="var(--color-bg-nested)" />
      <rect x="329" y="67" width="110" height="20" rx="10" fill={dshSoft} />
      <text x="384" y="80.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        门禁 2 · 性能预算
      </text>
      <text x="329" y="106" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
        纯 Node 性能基准（严禁 TSX 计时）
      </text>
      <text x="329" y="126" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • test:bench 先构建 library 与 worker
      </text>
      <text x="329" y="144" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 计时代码在纯 Node 运行防 TSX 失真
      </text>
      <text x="329" y="162" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 按大历史会话打开卡耗时与堆预算
      </text>
      <text x="329" y="180" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 作为 Linux PR 必过门禁防性能退化
      </text>

      <rect x="618" y="56" width="286" height="142" rx="14" fill="var(--color-bg-nested)" />
      <rect x="630" y="67" width="118" height="20" rx="10" fill="var(--color-brand-claude-soft)" />
      <text x="689" y="80.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        运行时自省 · 低开销
      </text>
      <text x="630" y="106" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
        观测设施本身绝不成为性能负担
      </text>
      <text x="630" y="126" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • Claude Code 用 fpsMetrics 控终端帧率
      </text>
      <text x="630" y="144" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • 1.2MB OTLP 导出器懒加载不进启动路径
      </text>
      <text x="630" y="162" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • opt-out 两级缓存 + Span 弱引用防泄漏
      </text>
      <text x="630" y="180" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        • DeepSeek Harness 内存非阻塞队列零等待
      </text>

      {/* Bottom Wide Plate: 16-Hex Persistence Schema Hash */}
      <rect x="16" y="212" width="888" height="178" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="223" width="176" height="22" rx="11" fill={dshSoft} />
      <text x="118" y="237.5" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        门禁 3 · 会话持久化格式演进
      </text>
      <text x="218" y="238" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        16 位十六进制结构哈希（DeepSeek Harness · 像管数据库迁移一样管日志）
      </text>

      {/* Step 1 */}
      <rect x="30" y="256" width="196" height="92" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="276" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        1. 提取全部持久化根类型
      </text>
      <text x="42" y="296" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 逻辑会话头与物理 JSONL 头行
      </text>
      <text x="42" y="314" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 事件封装与全部声明事件载荷
      </text>
      <text x="42" y="332" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 忽略注释与位置，只认结构
      </text>

      <line x1="226" y1="302" x2="250" y2="302" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Step 2 */}
      <rect x="254" y="256" width="206" height="92" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="266" y="276" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        2. 生成 16 位子图结构摘要
      </text>
      <text x="266" y="296" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 输出 .schema.json 哈希节点表
      </text>
      <text x="266" y="314" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 对照不可变 finalized/vN.json 基线
      </text>
      <text x="266" y="332" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 任何引用变更自动传递到根节点
      </text>

      <line x1="460" y1="302" x2="484" y2="302" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Step 3: Two Decision Paths */}
      <rect x="488" y="254" width="402" height="44" rx="10" fill={okSoft} />
      <text x="500" y="272" fill={ok} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        安全演进（same-version）
      </text>
      <text x="500" y="288" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        加可选字段、必选改可选、新增事件，或升 data.version 且保留全部旧分支
      </text>

      <rect x="488" y="306" width="402" height="44" rx="10" fill={dangerSoft} />
      <text x="500" y="324" fill={danger} fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        破坏变更（强制兼容性评审或 version-bump）
      </text>
      <text x="500" y="340" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        改已有类型、删重命名字段、动会话头版本，或触及 @persistenceReserved
      </text>

      <text x="30" y="376" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        CI 自动核验双语确认文档、机器声明与历史基线链，确保新版本永远兼容读取历史会话日志
      </text>
    </svg>
  );
}
