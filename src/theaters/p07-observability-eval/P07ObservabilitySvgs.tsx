import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   12.1 Observability Layers, Span Breakdown & Channel Isolation (920 × 416)
   ========================================================================== */
export function ObservabilityArchitectureSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrDSH = `p07-obs-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 416"
      className="h-auto w-full select-none"
      role="img"
      aria-label="可观测性图解：左侧展示按用途拆分四层数据，并把等待人工确认从工具耗时里拆出来；右侧展示轻量产品埋点与大体积会话日志分开传输"
    >
      <defs>
        <marker
          id={arrDSH}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="32" rx="10" fill="var(--color-bg-nested)" />
      <text
        x="460"
        y="30"
        textAnchor="middle"
        fill="var(--color-text-primary)"
        fontSize="11.2"
        fontWeight="700"
        fontFamily={FONT}
      >
        先分清要查什么问题，再选对应的数据结构——并且上报绝不能拖慢 Agent 干活
      </text>

      {/* ==================== LEFT: Claude Code ==================== */}
      <rect x="16" y="52" width="436" height="354" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="64" width="96" height="22" rx="11" fill={ccSoft} />
      <text x="78" y="78.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="136" y="79" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        按用途拆成 4 层 + 摘出「等人确认」耗时
      </text>

      {/* 2x2 Layer Grid: Question -> Data Type */}
      <rect x="30" y="96" width="198" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="114" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        看总账 → 汇总指标
      </text>
      <text x="42" y="131" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        只累加计数，不放提问 ID 防撑爆库
      </text>

      <rect x="240" y="96" width="198" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="252" y="114" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        查单次 → 明细事件
      </text>
      <text x="252" y="131" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        带提问 ID 和递增序号还原顺序
      </text>

      <rect x="30" y="150" width="198" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="168" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        找卡顿 → 耗时追踪 Span
      </text>
      <text x="42" y="185" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        记录每步起止与父子耗时树
      </text>

      <rect x="240" y="150" width="198" height="46" rx="10" fill="var(--color-bg-surface)" />
      <text x="252" y="168" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        留底复盘 → 本地 JSONL
      </text>
      <text x="252" y="185" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        完整存盘，压缩后仍留逻辑父指针
      </text>

      {/* Span Waterfall Visual */}
      <rect x="30" y="208" width="408" height="184" rx="12" fill="var(--color-bg-surface)" />
      <text x="44" y="229" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        一次 14.6 秒的任务：拆开后才发现程序并不慢
      </text>

      {/* Ruler */}
      <line x1="142" y1="244" x2="422" y2="244" stroke="var(--color-border-strong)" strokeWidth="1" />
      {[
        { x: 142, label: '0s' },
        { x: 235, label: '5s' },
        { x: 329, label: '10s' },
        { x: 422, label: '15s' },
      ].map((t) => (
        <g key={t.label}>
          <line
            x1={t.x}
            y1="241"
            x2={t.x}
            y2="352"
            stroke="var(--color-border-subtle)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <text x={t.x} y="240" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={MONO}>
            {t.label}
          </text>
        </g>
      ))}

      {/* Row 1: Interaction */}
      <text x="44" y="266" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        整轮交互
      </text>
      <rect x="142" y="253" width="272" height="17" rx="5" fill="var(--color-signal-soft)" />
      <text x="150" y="265" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        总耗时 14.6 秒
      </text>

      {/* Row 2: LLM */}
      <text x="44" y="291" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        调大模型
      </text>
      <rect x="144" y="278" width="38" height="17" rx="5" fill={ccSoft} />
      <text x="188" y="290" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        1.8 秒
      </text>

      {/* Row 3: Tool total */}
      <text x="44" y="316" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        Bash 工具
      </text>
      <rect x="182" y="303" width="232" height="17" rx="5" fill={ccSoft} />
      <text x="190" y="315" fill={cc} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        表面上看耗了 12.8 秒
      </text>

      {/* Row 4: Split */}
      <text x="44" y="341" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={FONT}>
        ↳ 拆开看
      </text>
      <rect x="184" y="328" width="216" height="17" rx="5" fill={warnSoft} stroke={warn} strokeWidth="1" />
      <text x="292" y="340" textAnchor="middle" fill={warn} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        等用户点「允许」12.4 秒
      </text>
      <rect x="402" y="328" width="12" height="17" rx="4" fill={cc} />

      <text x="44" y="375" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={FONT}>
        命令实际运行仅 0.4 秒；不拆分就会误判工具变慢，白白排查错误方向
      </text>

      {/* ==================== RIGHT: DeepSeek Harness ==================== */}
      <rect x="468" y="52" width="436" height="354" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="64" width="126" height="22" rx="11" fill={dshSoft} />
      <text x="545" y="78.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="618" y="79" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        共享工厂按需建通道，轻重数据分道跑
      </text>

      {/* Shared Factory */}
      <rect x="482" y="96" width="408" height="60" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="117" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        共享 OTel 工厂（ctx.otel）
      </text>
      <text x="496" y="139" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        只建通道不改全局状态 · 不自动连网 · 不隐式读取环境变量中的认证头
      </text>

      {/* Fork Arrows */}
      <line x1="581" y1="156" x2="581" y2="180" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />
      <line x1="791" y1="156" x2="791" y2="180" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Channel 1: Product Events */}
      <rect x="482" y="184" width="198" height="142" rx="11" fill="var(--color-bg-surface)" />
      <text x="496" y="206" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        通道 1 · 轻量产品埋点
      </text>
      <text x="496" y="224" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        单条体积小、不含对话内容
      </text>
      <text x="496" y="246" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 只发业务显式提交的数字统计
      </text>
      <text x="496" y="266" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 不碰会话正文、凭证或文件
      </text>
      <text x="496" y="286" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 按条数批量打包定时发送
      </text>
      <text x="496" y="306" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 退出时有明确等待超时上限
      </text>

      {/* Channel 2: Session Logs */}
      <rect x="692" y="184" width="198" height="142" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="706" y="206" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        通道 2 · 完整会话日志
      </text>
      <text x="706" y="224" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        单条可能很大、须先过授权脱敏
      </text>
      <text x="706" y="246" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 独立队列与独立 HTTP 连接
      </text>
      <text x="706" y="266" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 严格控制单次请求 ≤ 4 MB
      </text>
      <text x="706" y="286" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 单条超限直接拒绝，绝不截断
      </text>
      <text x="706" y="306" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        • 支持逐条或按连续批次发送
      </text>

      {/* Bottom Isolation Summary */}
      <rect x="482" y="338" width="408" height="54" rx="11" fill={okSoft} />
      <text x="496" y="359" fill={ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
        为什么要把两条通道彻底隔开？
      </text>
      <text x="496" y="378" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        防止大体积日志堵死轻量统计队列，也防止普通统计与敏感会话混发
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.2 Privacy Boundary & Fail-Closed Redaction Pipeline (920 × 396)
   Interactive toggle between normal flow and fault / leak injection
   ========================================================================== */
export type PrivacySimMode = 'normal' | 'fault';

export function PrivacyRedactionSvg({ mode = 'normal' }: { mode?: PrivacySimMode }) {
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
      viewBox="0 0 920 396"
      className="h-auto w-full select-none"
      role="img"
      aria-label="隐私防线图解：上方展示 Claude Code 默认不传正文、编译期拦住误传与子进程清密钥；下方展示 DeepSeek Harness 反馈后授权、副本脱敏出错即拦截与接收端自动去重"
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
      <rect x="16" y="10" width="888" height="32" rx="10" fill={isFault ? dangerSoft : 'var(--color-bg-nested)'} />
      <text
        x="460"
        y="30"
        textAnchor="middle"
        fill={isFault ? danger : 'var(--color-text-primary)'}
        fontSize="11.2"
        fontWeight="700"
        fontFamily={FONT}
      >
        {isFault
          ? '故障演练：当开发者误传路径、子进程尝试读密钥或脱敏插件抛错时，防线在原地直接拦下'
          : '不靠口头提醒「记得打码」：把默认不传、编译拦截和报错即扣留写进系统机制'}
      </text>

      {/* ==================== TOP LANE: Claude Code ==================== */}
      <rect x="16" y="52" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="64" width="96" height="22" rx="11" fill={ccSoft} />
      <text x="78" y="78.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="136" y="79" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        默认只传元数据 + 编译器防误传 + 子进程剥离密钥
      </text>

      {/* Node 1 */}
      <rect x="30" y="98" width="164" height="96" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="120" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
        本机敏感信息
      </text>
      <text x="42" y="142" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 用户提示词与代码
      </text>
      <text x="42" y="160" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 工具参数与返回值
      </text>
      <text x="42" y="178" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 环境变量里的密钥
      </text>

      <line x1="194" y1="146" x2="216" y2="146" stroke={cc} strokeWidth="1.5" markerEnd={`url(#${arrCC})`} />

      {/* Gate 1 */}
      <rect x="220" y="98" width="204" height="96" rx="11" fill={ccSoft} />
      <text x="232" y="120" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        防线 1 · 默认不传正文
      </text>
      <text x="232" y="142" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        正文开关全部默认关闭
      </text>
      <text x="232" y="160" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        只上报字数、耗时、成功状态
      </text>
      <text x="232" y="178" fill={cc} fontSize="9" fontWeight="700" fontFamily={FONT}>
        提示词自动替换为 &lt;REDACTED&gt;
      </text>

      <line
        x1="424"
        y1="146"
        x2="446"
        y2="146"
        stroke={isFault ? danger : cc}
        strokeWidth="1.5"
        markerEnd={`url(#${isFault ? arrDanger : arrCC})`}
      />

      {/* Gate 2 */}
      <rect
        x="450"
        y="98"
        width="210"
        height="96"
        rx="11"
        fill={isFault ? dangerSoft : 'var(--color-bg-surface)'}
        stroke={isFault ? danger : 'none'}
        strokeWidth={isFault ? '1.2' : '0'}
      />
      <text x="462" y="120" fill={isFault ? danger : 'var(--color-text-primary)'} fontSize="10" fontWeight="800" fontFamily={FONT}>
        防线 2 · 编译期挡住误传
      </text>
      {isFault ? (
        <>
          <text x="462" y="142" fill={danger} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
            ✕ 模拟：开发者传入裸文件路径
          </text>
          <text x="462" y="161" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            埋点拒绝普通 string，编译直接失败
          </text>
          <text x="462" y="179" fill={danger} fontSize="9" fontWeight="700" fontFamily={FONT}>
            代码还没合入就被工具链拦下
          </text>
        </>
      ) : (
        <>
          <text x="462" y="142" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            埋点拒绝普通 string，须显式核验
          </text>
          <text x="462" y="160" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            必要敏感名分流进受控专用列
          </text>
          <text x="462" y="178" fill="var(--color-text-muted)" fontSize="8.9" fontFamily={FONT}>
            发往其他监控平台前统一剥离
          </text>
        </>
      )}

      <line
        x1="660"
        y1="146"
        x2="682"
        y2="146"
        stroke={isFault ? danger : cc}
        strokeWidth="1.5"
        markerEnd={`url(#${isFault ? arrDanger : arrCC})`}
      />

      {/* Gate 3 */}
      <rect
        x="686"
        y="98"
        width="204"
        height="96"
        rx="11"
        fill={isFault ? dangerSoft : 'var(--color-bg-surface)'}
        stroke={isFault ? danger : 'none'}
        strokeWidth={isFault ? '1.2' : '0'}
      />
      <text x="698" y="120" fill={isFault ? danger : 'var(--color-text-primary)'} fontSize="10" fontWeight="800" fontFamily={FONT}>
        防线 3 · 子进程清密钥
      </text>
      {isFault ? (
        <>
          <text x="698" y="142" fill={danger} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
            ✕ 模拟：命令试图读取 API Key
          </text>
          <text x="698" y="161" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            子进程启动前已剥离 23 个密钥变量
          </text>
          <text x="698" y="179" fill={danger} fontSize="9" fontWeight="700" fontFamily={FONT}>
            读取结果为空，无法外泄凭证
          </text>
        </>
      ) : (
        <>
          <text x="698" y="142" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            不可信 CI 剥离 23 个密钥环境变量
          </text>
          <text x="698" y="160" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            含 API Key、云凭证与 OTLP 认证头
          </text>
          <text x="698" y="178" fill="var(--color-text-muted)" fontSize="8.9" fontFamily={FONT}>
            内部诊断工具在对外构建彻底裁空
          </text>
        </>
      )}

      {/* ==================== BOTTOM LANE: DeepSeek Harness ==================== */}
      <rect x="16" y="222" width="888" height="162" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="234" width="126" height="22" rx="11" fill={dshSoft} />
      <text x="93" y="248.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="166" y="249" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        平时绝不上传 + 主动反馈才授权 + 脱敏出错立刻扣下
      </text>

      {/* Node 1 */}
      <rect x="30" y="268" width="164" height="102" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="290" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={FONT}>
        本地完整日志
      </text>
      <text x="42" y="312" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 权威原文永不改动
      </text>
      <text x="42" y="330" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 平时对话留在本地
      </text>
      <text x="42" y="348" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 恢复或重载不触发上传
      </text>

      <line x1="194" y1="319" x2="216" y2="319" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Gate 1 */}
      <rect x="220" y="268" width="204" height="102" rx="11" fill={dshSoft} />
      <text x="232" y="290" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        防线 1 · 反馈后才授权
      </text>
      <text x="232" y="312" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        默认仅允许「反馈后导出」
      </text>
      <text x="232" y="330" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        配置「全量上传」直接报错拒绝
      </text>
      <text x="232" y="348" fill={dsh} fontSize="9" fontWeight="700" fontFamily={FONT}>
        只有当前会话新反馈才释放前缀
      </text>

      <line
        x1="424"
        y1="319"
        x2="446"
        y2="319"
        stroke={isFault ? danger : dsh}
        strokeWidth="1.5"
        markerEnd={`url(#${isFault ? arrDanger : arrDSH})`}
      />

      {/* Gate 2 */}
      <rect
        x="450"
        y="268"
        width="210"
        height="102"
        rx="11"
        fill={isFault ? dangerSoft : 'var(--color-bg-surface)'}
        stroke={isFault ? danger : 'none'}
        strokeWidth={isFault ? '1.2' : '0'}
      />
      <text x="462" y="290" fill={isFault ? danger : 'var(--color-text-primary)'} fontSize="10" fontWeight="800" fontFamily={FONT}>
        防线 2 · 副本脱敏（错即拦）
      </text>
      {isFault ? (
        <>
          <text x="462" y="312" fill={danger} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
            ✕ 模拟：脱敏插件运行抛错
          </text>
          <text x="462" y="331" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            宁可丢弃该条，绝不把原文放出去
          </text>
          <text x="462" y="349" fill={ok} fontSize="9" fontWeight="700" fontFamily={FONT}>
            ✓ 主循环不停 · 本地日志完好无损
          </text>
        </>
      ) : (
        <>
          <text x="462" y="312" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            只清洗深拷贝副本，不动本地日志
          </text>
          <text x="462" y="330" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            由部署方按需挂载脱敏插件规则
          </text>
          <text x="462" y="348" fill="var(--color-text-muted)" fontSize="8.9" fontFamily={FONT}>
            内存记录已移交序号，热路径零等待
          </text>
        </>
      )}

      <line
        x1="660"
        y1="319"
        x2="682"
        y2="319"
        stroke={isFault ? 'var(--color-text-disabled)' : dsh}
        strokeWidth="1.5"
        strokeDasharray={isFault ? '4 4' : undefined}
        markerEnd={isFault ? undefined : `url(#${arrDSH})`}
      />

      {/* Gate 3 */}
      <rect
        x="686"
        y="268"
        width="204"
        height="102"
        rx="11"
        fill={isFault ? 'var(--color-bg-surface)' : okSoft}
        opacity={isFault ? 0.65 : 1}
      />
      <text x="698" y="290" fill={isFault ? 'var(--color-text-muted)' : ok} fontSize="10" fontWeight="800" fontFamily={FONT}>
        {isFault ? '采集端（未收到未脱敏数据）' : '防线 3 · 接收端自动去重'}
      </text>
      {isFault ? (
        <>
          <text x="698" y="316" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            异常记录已被拦截在本地
          </text>
          <text x="698" y="336" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            确保不会因为插件故障泄露原文
          </text>
        </>
      ) : (
        <>
          <text x="698" y="312" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            重启后再点反馈可能重发历史前缀
          </text>
          <text x="698" y="331" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
            服务端按「会话 + 版本 + 序号」
          </text>
          <text x="698" y="349" fill={ok} fontSize="9" fontWeight="700" fontFamily={FONT}>
            自动幂等去重，不怕重复发送
          </text>
        </>
      )}
    </svg>
  );
}

/* ==========================================================================
   12.3 Deterministic Keyless Replay & Online Verification (920 × 396)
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

  const arrDSH = `p07-rep-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 396"
      className="h-auto w-full select-none"
      role="img"
      aria-label="测试与验证思路图：左侧展示只把大模型换成录制好的响应流、其余全部跑真实打包程序并直接检查硬盘文件；右侧展示线上双轨灰度、权限规则检查与独立只读验证 Agent"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="32" rx="10" fill="var(--color-bg-nested)" />
      <text
        x="460"
        y="30"
        textAnchor="middle"
        fill="var(--color-text-primary)"
        fontSize="11.2"
        fontWeight="700"
        fontFamily={FONT}
      >
        破局思路：只把最不稳定的「大模型」换成录像带，其余全跑真实代码并直接验收硬盘结果
      </text>

      {/* ==================== LEFT: DeepSeek Harness ==================== */}
      <rect x="16" y="52" width="452" height="332" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="64" width="126" height="22" rx="11" fill={dshSoft} />
      <text x="93" y="78.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="166" y="79" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        离线无密钥回放 + 直接验硬盘结果
      </text>

      {/* Row 1: Real Binary + Replay Adapter */}
      <rect x="30" y="96" width="200" height="54" rx="10" fill="var(--color-bg-surface)" />
      <text x="42" y="116" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        1. 启动正式打包程序
      </text>
      <text x="42" y="136" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        覆盖命令行 / SDK / 协议 / 网页四端
      </text>

      <rect x="242" y="96" width="212" height="54" rx="10" fill={dshSoft} stroke={dsh} strokeWidth="1.1" strokeDasharray="4 3" />
      <text x="254" y="116" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        2. 只替换大模型响应流
      </text>
      <text x="254" y="136" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        回放录制响应 + 可注入报错/卡死/取消
      </text>

      <line x1="130" y1="150" x2="180" y2="168" stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />
      <line x1="348" y1="150" x2="298" y2="168" stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />

      {/* Row 2: Real Runtime Execution */}
      <rect x="30" y="170" width="424" height="44" rx="10" fill="var(--color-bg-surface)" />
      <text x="242" y="196" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        3. 跑完真实主循环、工具执行与写盘（CI 零 API Key，每次结果完全一致）
      </text>

      <line x1="132" y1="214" x2="132" y2="234" stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />
      <line x1="350" y1="214" x2="350" y2="234" stroke={dsh} strokeWidth="1.4" markerEnd={`url(#${arrDSH})`} />

      {/* Row 3: Two Verification Targets */}
      <rect x="30" y="238" width="204" height="84" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="259" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        验收 A · 比对会话日志与契约
      </text>
      <text x="42" y="279" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 先把随机 ID 和目录换成占位符
      </text>
      <text x="42" y="297" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 核对系统提示词是否发生意外改动
      </text>
      <text x="42" y="313" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 核对工具定义 Schema 是否一致
      </text>

      <rect x="246" y="238" width="208" height="84" rx="11" fill={okSoft} stroke={ok} strokeWidth="1.1" />
      <text x="258" y="259" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        验收 B · 逐字节检查磁盘文件
      </text>
      <text x="258" y="279" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 直接比对预期工作区目录
      </text>
      <text x="258" y="297" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 验真实结果，不轻信模型说「改好了」
      </text>
      <text x="258" y="313" fill={ok} fontSize="8.9" fontWeight="700" fontFamily={FONT}>
        自动刷新脚本绝不允许改写预期文件
      </text>

      {/* Bottom strip */}
      <rect x="30" y="334" width="424" height="36" rx="9" fill="var(--color-bg-surface)" />
      <text x="242" y="356" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        再叠加：打包产物冒烟测试（抓导出错误）+ 带密钥时的真实 API 端到端测试
      </text>

      {/* ==================== RIGHT: Claude Code ==================== */}
      <rect x="482" y="52" width="422" height="332" rx="16" fill="var(--color-bg-nested)" />
      <rect x="496" y="64" width="96" height="22" rx="11" fill={ccSoft} />
      <text x="544" y="78.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="602" y="79" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        线上灰度对照 + 规则审查 + 独立对抗验证
      </text>

      {/* Card 1: Shadow */}
      <rect x="496" y="96" width="394" height="86" rx="11" fill={ccSoft} />
      <text x="510" y="117" fill={cc} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        1. 底层解析器双轨灰度（Shadow 模式）
      </text>
      <text x="510" y="138" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 升级高危命令解析器时，在线上让新旧两套逻辑一起跑
      </text>
      <text x="510" y="157" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 实际决策先按旧的走，只上报分歧，确认无误再正式切流
      </text>

      {/* Card 2: Auto-mode critique */}
      <rect x="496" y="194" width="394" height="82" rx="11" fill="var(--color-bg-surface)" />
      <text x="510" y="215" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        2. 给用户写的权限规则做自动体检
      </text>
      <text x="510" y="236" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 专门命令调用独立模型，检查自动审批规则是否含糊或互相打架
      </text>
      <text x="510" y="255" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 在规则生效前提前发现过于宽松或自相矛盾的漏洞
      </text>

      {/* Card 3: Independent Verification Agent */}
      <rect x="496" y="288" width="394" height="84" rx="11" fill={warnSoft} />
      <text x="510" y="309" fill={warn} fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        3. 独立只读验证 Agent（实验特性）
      </text>
      <text x="510" y="330" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 禁用写文件工具，不轻信「单测全绿」，主动构造边界输入验证
      </text>
      <text x="510" y="349" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        • 必须附真实命令输出，主 Agent 还会抽查重跑以防报告造假
      </text>
    </svg>
  );
}

/* ==========================================================================
   12.4 Release Gates, Benchmarks & Persistence Schema Evolution (920 × 388)
   ========================================================================== */
export function ReleaseGatesSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  const arrDSH = `p07-gate-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 388"
      className="h-auto w-full select-none"
      role="img"
      aria-label="持续发版门禁图：上方展示防死代码与热卸载残留、纯 Node 性能预算、运行时低开销纪律；下方展示如何像管理数据库表结构一样审查历史会话日志的向后兼容性"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Banner */}
      <rect x="16" y="10" width="888" height="32" rx="10" fill="var(--color-bg-nested)" />
      <text
        x="460"
        y="30"
        textAnchor="middle"
        fill="var(--color-text-primary)"
        fontSize="11.2"
        fontWeight="700"
        fontFamily={FONT}
      >
        防三种慢性病：卸载残留状态、打开历史会话越改越卡、改字段把老会话读崩
      </text>

      {/* Top 3 Gate Cards */}
      <rect x="16" y="54" width="286" height="124" rx="14" fill="var(--color-bg-nested)" />
      <rect x="28" y="65" width="132" height="20" rx="10" fill={dshSoft} />
      <text x="94" y="78.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        门禁 1 · 覆盖与热卸载
      </text>
      <text x="28" y="106" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        防死代码堆积与卸载内存泄漏
      </text>
      <text x="28" y="126" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 校验语句/分支/函数/行四项 100%
      </text>
      <text x="28" y="145" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 未覆盖代码优先删死代码而非凑数
      </text>
      <text x="28" y="164" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 每个注册表必测热卸载彻底清理
      </text>

      <rect x="317" y="54" width="286" height="124" rx="14" fill="var(--color-bg-nested)" />
      <rect x="329" y="65" width="122" height="20" rx="10" fill={dshSoft} />
      <text x="390" y="78.5" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        门禁 2 · 纯 Node 性能
      </text>
      <text x="329" y="106" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        防打开大历史会话越来越卡
      </text>
      <text x="329" y="126" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 先构建正式产物，不用开发转译层测
      </text>
      <text x="329" y="145" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 在纯 Node 下跑大历史会话打开路径
      </text>
      <text x="329" y="164" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 耗时或堆内存超预算直接卡住 PR
      </text>

      <rect x="618" y="54" width="286" height="124" rx="14" fill="var(--color-bg-nested)" />
      <rect x="630" y="65" width="132" height="20" rx="10" fill={ccSoft} />
      <text x="696" y="78.5" textAnchor="middle" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        运行时 · 低开销纪律
      </text>
      <text x="630" y="106" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        防界面掉帧与观测组件拖慢启动
      </text>
      <text x="630" y="126" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 持续统计终端平均帧率与低帧率
      </text>
      <text x="630" y="145" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 1.2MB 遥测导出器按需懒加载
      </text>
      <text x="630" y="164" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 两级缓存减接口请求 + Span 弱引用回收
      </text>

      {/* Bottom Wide Plate: Persistence Schema Compatibility Gate */}
      <rect x="16" y="192" width="888" height="184" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="203" width="184" height="22" rx="11" fill={dshSoft} />
      <text x="122" y="217.5" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        门禁 3 · 历史会话日志兼容
      </text>
      <text x="226" y="218" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        像管理数据库表结构一样，在 CI 自动拦截会读坏老会话的改动
      </text>

      {/* Step 1 */}
      <rect x="30" y="236" width="186" height="104" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="258" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        1. 扫描持久化类型定义
      </text>
      <text x="42" y="280" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 覆盖会话头、文件头行
      </text>
      <text x="42" y="299" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 以及全部会话事件结构
      </text>
      <text x="42" y="318" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 改注释或字段顺序不误报
      </text>

      <line x1="216" y1="288" x2="236" y2="288" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Step 2 */}
      <rect x="240" y="236" width="206" height="104" rx="11" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="252" y="258" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        2. 生成结构指纹对比基线
      </text>
      <text x="252" y="280" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 把每个嵌套类型生成稳定摘要
      </text>
      <text x="252" y="299" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 对照不可变的已发布历史基线
      </text>
      <text x="252" y="318" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        • 精准定位哪条事件结构变了
      </text>

      <line x1="446" y1="288" x2="466" y2="288" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Step 3: Decision Paths */}
      <rect x="470" y="236" width="420" height="48" rx="10" fill={okSoft} />
      <text x="484" y="255" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        安全兼容（沿用当前格式版本）
      </text>
      <text x="484" y="273" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        新增可选字段、必填改可选、新增事件，或增加新载荷版本同时保留旧分支
      </text>

      <rect x="470" y="292" width="420" height="48" rx="10" fill={dangerSoft} />
      <text x="484" y="311" fill={danger} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        可能读坏老日志（CI 拦截：强制评审或升版本号）
      </text>
      <text x="484" y="329" fill="var(--color-text-secondary)" fontSize="9.1" fontFamily={FONT}>
        修改已有类型、删除或重命名字段、改动会话头版本，或触碰保留禁止字段
      </text>

      <text x="30" y="362" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={FONT}>
        每次持久化改动自动校验变更说明与历史基线链，确保升级新版后老用户的历史会话永远打得开
      </text>
    </svg>
  );
}
