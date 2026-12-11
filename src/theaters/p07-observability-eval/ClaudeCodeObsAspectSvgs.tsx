export type ClaudeCodeObsAspectId =
  | 'four-layer-anchor'
  | 'trace-transcript'
  | 'privacy-redaction'
  | 'cost-permission-shadow';

interface SvgProps {
  aspectId: ClaudeCodeObsAspectId;
}

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

function ArrowDefs() {
  return (
    <defs>
      <marker id="p07-cc-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-brand-claude)" />
      </marker>
    </defs>
  );
}

/** 01 四层数据分工与 prompt.id 关联规则 */
function FourLayerAnchorSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code 四层可观测数据与 prompt.id 关联图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="70" rx="14" fill="var(--color-brand-claude-soft)" />
      <text x="36" y="38" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        入口统一打标（processTextPrompt.ts）：每次用户输入先生成 prompt.id = randomUUID()
      </text>
      <text x="36" y="57" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={MONO}>
        setPromptId(id) · startInteractionSpan(text) · logOTelEvent(&apos;user_prompt&apos;, &#123; &apos;prompt.id&apos;: id &#125;)
      </text>
      <text x="36" y="74" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        核心原则：明细事件靠 ID 归拢 · 耗时追踪靠父子关系串联 · 汇总指标绝不带细粒度 ID
      </text>

      <line x1="320" y1="86" x2="320" y2="106" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p07-cc-arr)" />

      {[
        {
          y: 112,
          badge: 'Layer 1 · Metrics',
          title: '汇总指标（8 个只增不减的计数器 · 默认增量上报）',
          rule: '拒绝带 prompt.id · 默认关闭 app.version',
          detail: '避免维度值爆炸拖垮时序库；分用户 OTLP 与组织 BigQuery 两条线（1h 内存 + 24h 磁盘缓存）',
          tone: 'danger',
        },
        {
          y: 204,
          badge: 'Layer 2 · Events',
          title: '明细事件双流（内部 tengu_ + 客户 logOTelEvent）',
          rule: '每条自动带 prompt.id + 递增序号',
          detail: '用递增的 event.sequence 恢复网络乱序；同一处代码同步发给官方分析后台和客户监控系统',
          tone: 'brand',
        },
        {
          y: 296,
          badge: 'Layer 3 · Trace',
          title: 'OTel 调用耗时树（6 类 Span · 默认关闭 Beta）',
          rule: '不带 prompt.id · 靠父子 Span 串联',
          detail: '靠 AsyncLocalStorage 自动挂接父子关系，精确记录模型、工具和等人审批耗时（按需开启）',
          tone: 'brand',
        },
        {
          y: 388,
          badge: 'Layer 4 · Transcript',
          title: '本地 JSONL 会话记录（~/.claude/projects/）',
          rule: 'promptId 仅标 user 行 · 顺 parentUuid 查',
          detail: '开箱默认就有且人人本地可查；支撑 /resume、/cost 与社区统计工具，子 Agent 单独存文件',
          tone: 'ok',
        },
      ].map((layer) => {
        const pillBg =
          layer.tone === 'danger'
            ? 'var(--color-danger-soft)'
            : layer.tone === 'ok'
              ? 'var(--color-success-soft)'
              : 'var(--color-brand-claude-soft)';
        const pillFg =
          layer.tone === 'danger'
            ? 'var(--color-danger)'
            : layer.tone === 'ok'
              ? 'var(--color-success)'
              : 'var(--color-brand-claude)';
        return (
          <g key={layer.badge}>
            <rect x="20" y={layer.y} width="600" height="80" rx="13" fill="var(--color-bg-nested)" />
            <rect x="34" y={layer.y + 12} width="122" height="22" rx="11" fill={pillBg} />
            <text x="95" y={layer.y + 27} textAnchor="middle" fill={pillFg} fontSize="10" fontWeight="700" fontFamily={MONO}>
              {layer.badge}
            </text>
            <text x="166" y={layer.y + 27} fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
              {layer.title}
            </text>
            <rect x="34" y={layer.y + 42} width="222" height="26" rx="7" fill="var(--color-bg-surface)" />
            <text x="44" y={layer.y + 59} fill={pillFg} fontSize="9.6" fontWeight="700" fontFamily={FONT}>
              {layer.rule}
            </text>
            <text x="266" y={layer.y + 53} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
              {layer.detail.slice(0, 32)}
            </text>
            <text x="266" y={layer.y + 67} fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
              {layer.detail.slice(32)}
            </text>
          </g>
        );
      })}

      <rect x="20" y="478" width="600" height="28" rx="8" fill="var(--color-bg-nested)" />
      <text x="320" y="496" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        启动优化：约 1.2MB 的三协议 OTLP 导出库按需动态 await import()，不开遥测就不加载，不拖慢启动
      </text>
    </svg>
  );
}

/** 02 调用耗时树与 JSONL 因果链表 */
function TraceTranscriptSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code 调用耗时树与 JSONL 因果链表图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="248" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        A. OTel 调用耗时树（sessionTracing.ts · AsyncLocalStorage 自动维护父子层级）
      </text>

      <rect x="34" y="50" width="572" height="32" rx="8" fill="var(--color-brand-claude-soft)" />
      <text x="48" y="70" fill="var(--color-brand-claude)" fontSize="10.8" fontWeight="700" fontFamily={MONO}>
        claude_code.interaction
      </text>
      <text x="234" y="70" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        根节点：一次用户输入到最终回复的完整总耗时
      </text>

      <line x1="60" y1="82" x2="60" y2="232" stroke="var(--color-brand-claude)" strokeWidth="1.8" />

      <line x1="60" y1="104" x2="84" y2="104" stroke="var(--color-brand-claude)" strokeWidth="1.8" />
      <rect x="86" y="90" width="520" height="28" rx="7" fill="var(--color-bg-surface)" />
      <text x="98" y="108" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        claude_code.llm_request
      </text>
      <text x="278" y="108" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        并发请求必须显式传句柄，防止主线程和分类器响应串台
      </text>

      <line x1="60" y1="142" x2="84" y2="142" stroke="var(--color-brand-claude)" strokeWidth="1.8" />
      <rect x="86" y="126" width="520" height="28" rx="7" fill="var(--color-bg-surface)" />
      <text x="98" y="144" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        claude_code.tool
      </text>
      <text x="228" y="144" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        单次工具调用，把“等人批权限”和“工具真正运行”拆开计时
      </text>

      <line x1="112" y1="154" x2="112" y2="202" stroke="var(--color-text-muted)" strokeWidth="1.5" />
      <line x1="112" y1="170" x2="132" y2="170" stroke="var(--color-text-muted)" strokeWidth="1.5" />
      <rect x="134" y="159" width="472" height="22" rx="6" fill="var(--color-warning-soft)" />
      <text x="146" y="174" fill="var(--color-warning)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
        tool.blocked_on_user
      </text>
      <text x="292" y="174" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        单独统计等用户点确认的时间 + 记录是谁批准或拒绝
      </text>

      <line x1="112" y1="198" x2="132" y2="198" stroke="var(--color-text-muted)" strokeWidth="1.5" />
      <rect x="134" y="187" width="472" height="22" rx="6" fill="var(--color-success-soft)" />
      <text x="146" y="202" fill="var(--color-success)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
        tool.execution
      </text>
      <text x="252" y="202" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        工具实际的磁盘与命令执行耗时（剔除人类停顿时间）
      </text>

      <line x1="60" y1="232" x2="84" y2="232" stroke="var(--color-brand-claude)" strokeWidth="1.8" />
      <rect x="86" y="218" width="520" height="28" rx="7" fill="var(--color-bg-surface)" />
      <text x="98" y="236" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        claude_code.hook
      </text>
      <text x="228" y="236" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        弱引用 + 30 分钟后台清理，流中断异常也不会内存泄漏
      </text>

      <rect x="20" y="280" width="600" height="224" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="302" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        B. 本地 JSONL 因果链表（sessionStorage.ts · 压缩历史不断链）
      </text>

      {[
        { x: 34, w: 124, tag: 'user (promptId)', title: '用户输入起点', sub: '带 promptId 定位' },
        { x: 178, w: 132, tag: 'assistant', title: '模型发起 tool_use', sub: 'parentUuid → user' },
        { x: 330, w: 136, tag: 'tool_result', title: '工具返回结果', sub: '直指发起的 assistant' },
        { x: 486, w: 120, tag: 'compact 摘要', title: '压缩边界节点', sub: 'parentUuid = null' },
      ].map((n, i) => (
        <g key={n.tag}>
          <rect
            x={n.x}
            y="316"
            width={n.w}
            height="76"
            rx="10"
            fill={i === 3 ? 'var(--color-brand-claude-soft)' : 'var(--color-bg-surface)'}
          />
          <text
            x={n.x + 10}
            y="335"
            fill={i === 3 ? 'var(--color-brand-claude)' : 'var(--color-text-muted)'}
            fontSize="9.3"
            fontWeight="700"
            fontFamily={MONO}
          >
            {n.tag}
          </text>
          <text x={n.x + 10} y="355" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
            {n.title}
          </text>
          <text x={n.x + 10} y="374" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {n.sub}
          </text>
          {i < 3 && (
            <line
              x1={n.x + n.w}
              y1="354"
              x2={n.x + n.w + 18}
              y2="354"
              stroke={i === 2 ? 'var(--color-text-muted)' : 'var(--color-brand-claude)'}
              strokeWidth="1.8"
              strokeDasharray={i === 2 ? '4 3' : undefined}
              markerEnd="url(#p07-cc-arr)"
            />
          )}
        </g>
      ))}

      <path
        d="M 546 392 L 546 416 L 398 416 L 398 394"
        fill="none"
        stroke="var(--color-brand-claude)"
        strokeWidth="1.8"
        strokeDasharray="4 3"
        markerEnd="url(#p07-cc-arr)"
      />
      <rect x="412" y="405" width="122" height="20" rx="10" fill="var(--color-bg-nested)" />
      <rect x="412" y="405" width="122" height="20" rx="10" fill="var(--color-brand-claude-soft)" />
      <text x="473" y="419" textAnchor="middle" fill="var(--color-brand-claude)" fontSize="9.3" fontWeight="700" fontFamily={MONO}>
        logicalParentUuid
      </text>

      <rect x="34" y="438" width="572" height="52" rx="9" fill="var(--color-bg-surface)" />
      <text x="48" y="458" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        压缩时“物理断开 + 逻辑续接”的双指针设计
      </text>
      <text x="48" y="476" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        parentUuid 置空让摘要后的前缀缓存保持稳定，logicalParentUuid 保留压缩前父节点，方便完整回查全链路
      </text>
    </svg>
  );
}

/** 03 默认只导元数据的隐私控制与编译期约束 */
function PrivacyRedactionSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code 隐私控制与编译期防泄密图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="106" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-danger)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 编译期类型约束（services/analytics/index.ts）：代码与文件路径绝不进统计事件
      </text>
      <rect x="34" y="50" width="572" height="30" rx="8" fill="var(--color-danger-soft)" />
      <text x="46" y="69" fill="var(--color-danger)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
        type AnalyticsMetadata_I_VERIFIED_THIS_IS_NOT_CODE_OR_FILEPATHS
      </text>
      <text x="36" y="102" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        logEvent 拒绝普通 string，未显式断言就过不了编译检查；敏感字段须加 _PROTO_ 前缀，发往 Datadog 前自动剔除
      </text>

      <rect x="20" y="136" width="600" height="234" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="158" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 客户 OTLP 导出原则：默认只导元数据（长度/Token/耗时），正文内容逐项开启
      </text>

      {[
        { y: 170, content: '用户 Prompt 原文', env: 'OTEL_LOG_USER_PROMPTS', def: '默认打码，只留长度', lock: false },
        { y: 202, content: '助手回复原文（官方文档）', env: 'OTEL_LOG_ASSISTANT_RESPONSES', def: '默认脱敏，只留长度', lock: false },
        { y: 234, content: '工具参数与输入输出', env: 'OTEL_LOG_TOOL_DETAILS / CONTENT', def: '默认省略或脱敏', lock: false },
        { y: 266, content: '原始 API 请求 / 响应体', env: 'OTEL_LOG_RAW_API_BODIES', def: '默认完全不导出', lock: false },
        { y: 298, content: 'System Prompt 全文', env: '仅 Beta 详细追踪（按 Hash 去重）', def: '不进普通导出', lock: false },
        { y: 330, content: '模型 Thinking 思考原文', env: '仅限内部版本可见', def: '外部永不导出', lock: true },
      ].map((r) => (
        <g key={r.content}>
          <rect
            x="34"
            y={r.y}
            width="572"
            height="26"
            rx="6"
            fill={r.lock ? 'var(--color-danger-soft)' : 'var(--color-bg-surface)'}
          />
          <text
            x="44"
            y={r.y + 17}
            fill={r.lock ? 'var(--color-danger)' : 'var(--color-text-primary)'}
            fontSize="9.8"
            fontWeight="700"
            fontFamily={FONT}
          >
            {r.content}
          </text>
          <text x="206" y={r.y + 17} fill="var(--color-brand-claude)" fontSize="9.3" fontFamily={MONO}>
            {r.env}
          </text>
          <text
            x="594"
            y={r.y + 17}
            textAnchor="end"
            fill={r.lock ? 'var(--color-danger)' : 'var(--color-text-muted)'}
            fontSize="9.3"
            fontWeight="600"
            fontFamily={FONT}
          >
            {r.def}
          </text>
        </g>
      ))}

      <rect x="20" y="384" width="600" height="120" rx="14" fill="var(--color-brand-claude-soft)" />
      <text x="36" y="406" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 子进程环境变量隔离：去掉导出凭证，保留链路追踪 ID
      </text>

      <rect x="34" y="418" width="278" height="72" rx="9" fill="var(--color-bg-nested)" />
      <text x="46" y="437" fill="var(--color-danger)" fontSize="10.3" fontWeight="700" fontFamily={FONT}>
        不可信 CI 清理凭证（SUBPROCESS_ENV_SCRUB）
      </text>
      <text x="46" y="454" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        剥掉 4 个带 Authorization 的 OTLP Header 变量
      </text>
      <text x="46" y="471" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        防止恶意 Shell 命令打印环境变量泄露 Token
      </text>

      <rect x="326" y="418" width="280" height="72" rx="9" fill="var(--color-bg-nested)" />
      <text x="338" y="437" fill="var(--color-success)" fontSize="10.3" fontWeight="700" fontFamily={FONT}>
        保留端点地址并传入 W3C TRACEPARENT
      </text>
      <text x="338" y="454" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        只告诉子进程“属于哪条调用链”，不给认证密钥
      </text>
      <text x="338" y="471" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        既能把子进程耗时挂回同一棵树，又不怕凭证外泄
      </text>
    </svg>
  );
}

/** 04 实时成本统计、权限分发与灰度边界 */
function CostPermissionShadowSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="Claude Code 实时成本统计、权限记录与灰度边界图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="146" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-claude)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 按模型与 4 类 Token 实时算费（cost-tracker.ts · 跨 /resume 接续累计）
      </text>

      {[
        { x: 34, w: 135, t: 'Input Tokens', d: '常规输入单价' },
        { x: 179, w: 135, t: 'Output Tokens', d: '输出生成单价' },
        { x: 324, w: 135, t: 'Cache Read', d: '缓存命中低单价' },
        { x: 469, w: 137, t: 'Cache Write', d: '缓存写入单价' },
      ].map((tok) => (
        <g key={tok.t}>
          <rect x={tok.x} y="50" width={tok.w} height="48" rx="9" fill="var(--color-bg-surface)" />
          <text x={tok.x + tok.w / 2} y="70" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="700" fontFamily={MONO}>
            {tok.t}
          </text>
          <text x={tok.x + tok.w / 2} y="87" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {tok.d}
          </text>
        </g>
      ))}

      <rect x="34" y="108" width="572" height="40" rx="8" fill="var(--color-brand-claude-soft)" />
      <text x="48" y="125" fill="var(--color-brand-claude)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        每次 API 成功即时按模型累计 · 内部 Advisor 派生调用单独算费不漏记
      </text>
      <text x="48" y="140" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        费用状态存进项目配置，/resume 恢复同一会话自动接着算；/cost 实时看总费用、耗时和代码改动行数
      </text>

      <rect x="20" y="176" width="600" height="156" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="198" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 权限决策统一出口同步分发到 4 处（permissionLogging.ts · logPermissionDecision）
      </text>

      <rect x="34" y="210" width="572" height="28" rx="7" fill="var(--color-bg-surface)" />
      <text x="320" y="228" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        结构化记清来源（白名单 / Hook / 人工本次或永久 / 分类器 / 拒绝）+ 实际弹窗等待毫秒数
      </text>

      {[
        { x: 34, w: 136, t: '内部分析漏斗', d: '按来源统计通过率' },
        { x: 179, w: 136, t: '编辑工具计数器', d: '累计同意/拒绝次数' },
        { x: 324, w: 136, t: '回写工具上下文', d: '补全 blocked_on_user' },
        { x: 469, w: 137, t: '客户 OTel 事件', d: '发 tool_decision 记录' },
      ].map((out) => (
        <g key={out.t}>
          <rect x={out.x} y="250" width={out.w} height="66" rx="9" fill="var(--color-bg-surface)" />
          <text x={out.x + out.w / 2} y="274" textAnchor="middle" fill="var(--color-brand-claude)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
            {out.t}
          </text>
          <text x={out.x + out.w / 2} y="295" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            {out.d}
          </text>
        </g>
      ))}

      <rect x="20" y="346" width="600" height="158" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="368" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 双轨灰度验证与内部工具的编译期裁剪边界
      </text>

      <rect x="34" y="382" width="278" height="106" rx="10" fill="var(--color-bg-surface)" />
      <text x="46" y="401" fill="var(--color-brand-claude)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        数据驱动灰度与离线评测
      </text>
      <text x="46" y="420" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • Tree-sitter 双轨灰度：并行对比新旧解析结果
      </text>
      <text x="46" y="437" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 先看线上差异数据，确认无回退再切正式流量
      </text>
      <text x="46" y="454" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • auto-mode critique：离线体检分类规则盲区
      </text>
      <text x="46" y="471" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • fpsMetrics.tsx：连终端渲染帧率也做了监控
      </text>

      <rect x="326" y="382" width="280" height="106" rx="10" fill="var(--color-bg-surface)" />
      <text x="338" y="401" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        内部专用工具（对外打包直接裁剪）
      </text>
      <text x="338" y="420" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • ant-trace：公开版本里是空壳，永远返回未启用
      </text>
      <text x="338" y="437" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • Perfetto 火焰图：包在编译期宏里，对外不保留
      </text>
      <text x="338" y="454" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • /goal 记 goal_status · /loop 记调度事件流
      </text>
      <text x="338" y="471" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • 后台长任务每轮进度都落盘留痕，不做黑盒
      </text>
    </svg>
  );
}

export function ClaudeCodeObsAspectSvg({ aspectId }: SvgProps) {
  switch (aspectId) {
    case 'four-layer-anchor':
      return <FourLayerAnchorSvg />;
    case 'trace-transcript':
      return <TraceTranscriptSvg />;
    case 'privacy-redaction':
      return <PrivacyRedactionSvg />;
    case 'cost-permission-shadow':
      return <CostPermissionShadowSvg />;
  }
}
