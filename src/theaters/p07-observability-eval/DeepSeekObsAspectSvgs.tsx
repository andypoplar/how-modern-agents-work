export type DeepSeekObsAspectId =
  | 'otel-feedback-export'
  | 'redaction-handoff'
  | 'keyless-snapshot'
  | 'gates-persistence';

interface SvgProps {
  aspectId: DeepSeekObsAspectId;
}

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

function ArrowDefs() {
  return (
    <defs>
      <marker id="p07-dsh-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-brand-deepseek)" />
      </marker>
    </defs>
  );
}

/** 01 OTel 双隔离通道与反馈授权导出 */
function OtelFeedbackExportSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness OTel 双隔离通道与反馈导出图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="84" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① ctx.otel（dsh-otel）：不装全局 Provider、不采集自监控、两条通道彻底隔离
      </text>
      <text x="36" y="57" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        只挂载不主动发数据、不偷读环境变量里的认证头；每条通道独享导出器、队列、标识和 HTTP 连接池
      </text>
      <text x="36" y="76" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={MONO}>
        ctx.otel.createEventReporter()  |  ctx.otel.createSessionLogReporter()
      </text>

      <line x1="175" y1="100" x2="175" y2="122" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p07-dsh-arr)" />
      <line x1="465" y1="100" x2="465" y2="122" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p07-dsh-arr)" />

      <rect x="20" y="126" width="290" height="172" rx="14" fill="var(--color-bg-nested)" />
      <text x="34" y="148" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        通道 A · 产品埋点（EventReporter）
      </text>
      <rect x="34" y="160" width="262" height="124" rx="10" fill="var(--color-bg-surface)" />
      <text x="46" y="180" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 按条数批量打包上报
      </text>
      <text x="46" y="198" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • Got 请求支持用 AbortSignal 立即取消重试
      </text>
      <text x="46" y="216" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 绝不和完整会话日志混在同一请求或队列里
      </text>
      <text x="46" y="234" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        • 插件卸载时自动销毁专属 HTTP 连接池
      </text>
      <text x="46" y="256" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
        packages/host/product-telemetry-otel
      </text>
      <text x="46" y="272" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        shutdown(signal) 受退出超时上限约束
      </text>

      <rect x="330" y="126" width="290" height="172" rx="14" fill="var(--color-brand-deepseek-soft)" />
      <text x="344" y="148" fill="var(--color-brand-deepseek)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        通道 B · 会话日志（SessionLogReporter）
      </text>
      <rect x="344" y="160" width="262" height="124" rx="10" fill="var(--color-bg-nested)" />
      <text x="356" y="180" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={FONT}>
        • 压缩前整包严格 ≤ 4,000,000 字节
      </text>
      <text x="356" y="198" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={FONT}>
        • 单条超限事件直接拒绝并告警，不悄悄截断
      </text>
      <text x="356" y="216" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={FONT}>
        • 支持逐条（per-event）和按批（128 条 / 1MB）
      </text>
      <text x="356" y="234" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={FONT}>
        • 串行发包，等上一批队列清完再发下一批
      </text>
      <text x="356" y="256" fill="var(--color-brand-deepseek)" fontSize="9.2" fontFamily={MONO}>
        delivery.after_seq .. through_seq
      </text>
      <text x="356" y="272" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        默认退出排空上限 shutdownTimeoutMillis = 3s
      </text>

      <rect x="20" y="314" width="600" height="190" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="336" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 显式反馈触发导出（dsh-session-telemetry-otel · 默认 FEEDBACK_ONLY，拒绝 FULL）
      </text>

      <rect x="34" y="348" width="278" height="94" rx="10" fill="var(--color-success-soft)" />
      <text x="46" y="368" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        仅用户主动提交反馈时释放历史前缀
      </text>
      <text x="46" y="386" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 点赞/点踩、文本反馈或备注 → 上报截至该步的日志
      </text>
      <text x="46" y="403" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 之后新产生的对话继续留在本地，等下次反馈
      </text>
      <text x="46" y="420" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • DISABLED 模式下连网络导出器都不初始化
      </text>

      <rect x="326" y="348" width="280" height="94" rx="10" fill="var(--color-danger-soft)" />
      <text x="338" y="368" fill="var(--color-danger)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        严禁静默绕过用户同意的边界
      </text>
      <text x="338" y="386" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        ✕ 发模型请求、恢复历史会话、热重载都不触发上传
      </text>
      <text x="338" y="403" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        ✕ 父会话点过反馈，绝不顺带把子会话一起上传
      </text>
      <text x="338" y="420" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        ✕ 代码里直接调 ctx.sessionTelemetry.emit() 无效
      </text>

      <rect x="34" y="452" width="572" height="38" rx="8" fill="var(--color-bg-surface)" />
      <text x="320" y="475" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        字节上限、批大小和地址校验全部在插件启动时检查，配置写错立刻报错，绝不带着错误配置静默运行
      </text>
    </svg>
  );
}

/** 02 出口脱敏流水线与去重上报 */
function RedactionHandoffSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness 出口脱敏流水线与幂等去重图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="72" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 本地主日志永不改写，外发前只对深拷贝副本做清洗
      </text>
      <text x="36" y="58" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        支持实时监听（live）与按需读取（on-demand：经 captureSession 读取已授权的历史前缀）
      </text>
      <text x="36" y="75" fill="var(--color-text-muted)" fontSize="9.3" fontFamily={MONO}>
        sourceEvent (不含 data 的外层元数据) + body (独立深拷贝内容，唯一脱敏入口)
      </text>

      <line x1="320" y1="88" x2="320" y2="110" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p07-dsh-arr)" />

      <rect x="20" y="114" width="600" height="196" rx="14" fill="var(--color-brand-deepseek-soft)" />
      <text x="36" y="136" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② sessionTelemetry/record 出口脱敏链（任一环节报错即拦截）
      </text>

      {[
        {
          x: 34,
          t: '多条规则依次清洗',
          l1: '部署方按需挂载多个脱敏插件',
          l2: '通过包装 next() 逐层替换敏感词',
          l3: '只改外发 body，绝不碰本地日志',
        },
        {
          x: 228,
          t: '脱敏出错立即拦截',
          l1: '任意一个脱敏规则抛出异常',
          l2: '立刻丢弃该条上报，绝不原文外发',
          l3: '异常内部隔离，不拖垮 Agent 主循环',
        },
        {
          x: 422,
          t: '防绕过结构校验',
          l1: '必须保留 sourceEvent 才能上传',
          l2: '弄丢外层元数据会直接阻断发送',
          l3: '后端仅靠元数据 + 脱敏 body 组装',
        },
      ].map((step, idx) => (
        <g key={step.t}>
          <rect x={step.x} y="150" width="184" height="104" rx="10" fill="var(--color-bg-nested)" />
          <text x={step.x + 12} y="171" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="700" fontFamily={FONT}>
            {step.t}
          </text>
          <text x={step.x + 12} y="192" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            • {step.l1}
          </text>
          <text x={step.x + 12} y="210" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            • {step.l2}
          </text>
          <text x={step.x + 12} y="228" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            • {step.l3}
          </text>
          {idx < 2 && (
            <line
              x1={step.x + 184}
              y1="202"
              x2={step.x + 194}
              y2="202"
              stroke="var(--color-brand-deepseek)"
              strokeWidth="2"
              markerEnd="url(#p07-dsh-arr)"
            />
          )}
        </g>
      ))}

      <rect x="34" y="266" width="572" height="30" rx="8" fill="var(--color-bg-nested)" />
      <text x="320" y="285" textAnchor="middle" fill="var(--color-danger)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        明确分工：框架本身不写死脱敏规则，未挂插件则原样发出——接入共享采集端时由部署方挂好规则集
      </text>

      <line x1="320" y1="310" x2="320" y2="332" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p07-dsh-arr)" />

      <rect x="20" y="336" width="600" height="168" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="358" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 异步非阻塞入队与服务端幂等去重
      </text>

      <rect x="34" y="372" width="278" height="116" rx="10" fill="var(--color-bg-surface)" />
      <text x="46" y="392" fill="var(--color-brand-deepseek)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        WeakMap&lt;Session, seq&gt; 上报进度
      </text>
      <text x="46" y="411" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • emit() 只做内存入队，绝不拖慢对话主循环
      </text>
      <text x="46" y="428" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 记录的是“已提交给队列的序号”，崩溃不重保
      </text>
      <text x="46" y="445" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 自动标好日志级别：工具或系统报错标 error
      </text>
      <text x="46" y="465" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={MONO}>
        dispose() 等待 shutdown() 排空退出
      </text>

      <rect x="326" y="372" width="280" height="116" rx="10" fill="var(--color-bg-surface)" />
      <text x="338" y="392" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        服务端按 3 个字段稳妥去重
      </text>
      <text x="338" y="411" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 进程重启后再点反馈，可能重发以前传过的前缀
      </text>
      <text x="338" y="428" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 批次区间 (after_seq, through_seq) 只做定位参考
      </text>
      <text x="338" y="445" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 真正稳定的唯一去重键：
      </text>
      <rect x="338" y="454" width="256" height="24" rx="6" fill="var(--color-brand-deepseek-soft)" />
      <text x="466" y="470" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.4" fontWeight="700" fontFamily={MONO}>
        (session.id, format_version, event.seq)
      </text>
    </svg>
  );
}

/** 03 无密钥快照回放与验证磁盘结果 */
function KeylessSnapshotSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness 无密钥快照回放与验盘图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="96" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ① 四端全链路无密钥回放（pnpm run test:snapshot · CI 强制只读 DSH_SNAPSHOT=replay）
      </text>
      {[
        { x: 34, w: 136, t: 'Headless CLI', sub: 'snapshots/session/' },
        { x: 179, w: 136, t: 'SDK (TS + Python)', sub: 'snapshots/sdk/' },
        { x: 324, w: 136, t: 'ACP 自动化协议', sub: 'snapshots/acp/' },
        { x: 469, w: 137, t: 'Web (Chromium/WebKit)', sub: 'snapshots/web/ + ARIA' },
      ].map((lane) => (
        <g key={lane.t}>
          <rect x={lane.x} y="50" width={lane.w} height="50" rx="9" fill="var(--color-bg-surface)" />
          <text x={lane.x + lane.w / 2} y="70" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="700" fontFamily={FONT}>
            {lane.t}
          </text>
          <text x={lane.x + lane.w / 2} y="88" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9" fontFamily={MONO}>
            {lane.sub}
          </text>
        </g>
      ))}

      <line x1="320" y1="112" x2="320" y2="132" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p07-dsh-arr)" />

      <rect x="20" y="136" width="600" height="196" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="158" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ② 录制 / 回放 / 刷新三模式与 normalizeSessionSnapshot 归一化
      </text>

      <rect x="34" y="170" width="278" height="148" rx="10" fill="var(--color-brand-deepseek-soft)" />
      <text x="46" y="190" fill="var(--color-brand-deepseek)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        只 Mock 模型响应流，其余全跑真实代码
      </text>
      <text x="46" y="210" fill="var(--color-text-primary)" fontSize="9.5" fontFamily={FONT}>
        • 真实子进程跑构建后的 lib/bin.js（不用 tsx）
      </text>
      <text x="46" y="228" fill="var(--color-text-primary)" fontSize="9.5" fontFamily={FONT}>
        • 挂载真实主循环、工具流水线、沙箱和 JSONL 写盘
      </text>
      <text x="46" y="246" fill="var(--color-text-primary)" fontSize="9.5" fontFamily={FONT}>
        • 仅由 dsh-llm-replay 注入录好的最新版本模型流
      </text>
      <text x="46" y="264" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 录制 (record) 用真模型 · 刷新 (refresh) 零密钥
      </text>
      <text x="46" y="286" fill="var(--color-brand-deepseek)" fontSize="9.2" fontFamily={MONO}>
        session[.vN].jsonl + session.&lt;ord&gt;[.vN].jsonl
      </text>
      <text x="46" y="303" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={FONT}>
        显式指定 sessionFormat 的旧版本只读，专测迁移
      </text>

      <rect x="326" y="170" width="280" height="148" rx="10" fill="var(--color-bg-surface)" />
      <text x="338" y="190" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        日志归一化与配套预期文件防漂移
      </text>
      <text x="338" y="210" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 动态 ID 统一替成按出现顺序编号的稳定占位符
      </text>
      <text x="338" y="228" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 临时目录替成 &#123;&#123;cwd&#125;&#125;，时间归零、去 seq/time
      </text>
      <text x="338" y="246" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 系统提示词/Schema 擦为 &#123;&#123;system&#125;&#125; / &#123;&#123;tools&#125;&#125;
      </text>
      <text x="338" y="264" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 同类请求头只留 1 份独立对比配套预期文件
      </text>
      <text x="338" y="286" fill="var(--color-brand-deepseek)" fontSize="9.2" fontFamily={MONO}>
        system-prompt.expected.md · tool-schemas.json
      </text>
      <text x="338" y="303" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={FONT}>
        格式不对或未擦除的快照会在比对前直接报错
      </text>

      <line x1="320" y1="332" x2="320" y2="352" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p07-dsh-arr)" />

      <rect x="20" y="356" width="600" height="148" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="378" fill="var(--color-success)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        ③ 验收铁律：直接检查真实磁盘结果，不轻信模型的口头汇报
      </text>

      <rect x="34" y="392" width="278" height="96" rx="10" fill="var(--color-success-soft)" />
      <text x="46" y="411" fill="var(--color-success)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        workspace.expected/ 逐字节验盘
      </text>
      <text x="46" y="429" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 直接比对真实文件改动与未改文件的字节一致性
      </text>
      <text x="46" y="446" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 录制与刷新命令绝不自动改写 workspace.expected/
      </text>
      <text x="46" y="463" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • 防止模型在回复里谎称“已经改好”蒙混过关
      </text>

      <rect x="326" y="392" width="280" height="96" rx="10" fill="var(--color-bg-surface)" />
      <text x="338" y="411" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        真实构建产物 + 真 API 冒烟测试
      </text>
      <text x="338" y="429" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • built-bin.e2e.ts 抓“单测全绿、打包后挂掉”
      </text>
      <text x="338" y="446" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        • 如事故 0001：默认导出丢 inject，显式断言防复发
      </text>
      <text x="338" y="463" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • test:e2e 跑真实模型 API，无密钥环境自动跳过
      </text>
    </svg>
  );
}

/** 04 逐文件 100% 覆盖率、性能基准与持久化版本兼容校验 */
function GatesPersistenceSvg() {
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="DeepSeek Harness 覆盖率、性能基准与持久化版本兼容校验图">
      <ArrowDefs />

      <rect x="20" y="16" width="600" height="176" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="38" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        A. CI 三项必过质量检查（覆盖率 + 热卸载清理 + 纯 Node 性能预算）
      </text>

      {[
        {
          x: 34,
          badge: 'test:coverage',
          title: '逐文件 100% 覆盖率',
          l1: '对 packages/*/*/src 拆并发分区跑',
          l2: '没覆盖到的行先当死代码直接删',
          l3: '行覆盖只是底线，配合行为回归测',
        },
        {
          x: 228,
          badge: 'HMR dispose',
          title: '全注册表热卸载自检',
          l1: '每个注册表必配 dispose 清理测试',
          l2: '卸载插件后断言内部状态零残留',
          l3: '并校验并发隔离与测试资源回收',
        },
        {
          x: 422,
          badge: 'test:bench',
          title: '纯 Node 性能预算检查',
          l1: '先构建 lib/worker，严禁走 TSX',
          l2: '按真实用户路径卡耗时、堆和缩放',
          l3: 'Linux PR 必过项（benchmarks 1/2）',
        },
      ].map((g) => (
        <g key={g.badge}>
          <rect x={g.x} y="52" width="184" height="126" rx="10" fill="var(--color-bg-surface)" />
          <rect x={g.x + 12} y="64" width="108" height="20" rx="6" fill="var(--color-brand-deepseek-soft)" />
          <text x={g.x + 66} y="78" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.5" fontWeight="700" fontFamily={MONO}>
            {g.badge}
          </text>
          <text x={g.x + 12} y="102" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
            {g.title}
          </text>
          <text x={g.x + 12} y="122" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
            • {g.l1}
          </text>
          <text x={g.x + 12} y="140" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
            • {g.l2}
          </text>
          <text x={g.x + 12} y="158" fill="var(--color-text-muted)" fontSize="9.1" fontFamily={FONT}>
            • {g.l3}
          </text>
        </g>
      ))}

      <rect x="20" y="206" width="600" height="298" rx="14" fill="var(--color-bg-nested)" />
      <text x="36" y="228" fill="var(--color-brand-deepseek)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        B. 持久化格式兼容校验（docs/persistence-changes/ · 护航历史旧会话永不损坏）
      </text>

      <rect x="34" y="242" width="572" height="58" rx="10" fill="var(--color-brand-deepseek-soft)" />
      <text x="48" y="262" fill="var(--color-brand-deepseek)" fontSize="10.4" fontWeight="700" fontFamily={FONT}>
        提取全部持久化类型 → 16 位十六进制结构摘要（.schema.json）+ 不可改 finalized/vN.json 基线
      </text>
      <text x="48" y="281" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
        覆盖会话头、JSONL 头行、事件结构与全部事件；只有真正改了字段语义才变哈希，注释和调换顺序不误报
      </text>

      <rect x="34" y="314" width="278" height="114" rx="10" fill="var(--color-success-soft)" />
      <text x="46" y="334" fill="var(--color-success)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        允许同版本平滑演进（same-version）
      </text>
      <text x="46" y="353" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 给事件体新增可选字段或嵌套可选对象
      </text>
      <text x="46" y="370" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 把必选字段放宽成可选 / 新增普通事件类型
      </text>
      <text x="46" y="387" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 增加更高版本号的 data.version 并保留旧分支
      </text>
      <text x="46" y="404" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        • 带 @persistenceAttribution 的归属消息源类型
      </text>

      <rect x="326" y="314" width="280" height="114" rx="10" fill="var(--color-danger-soft)" />
      <text x="338" y="334" fill="var(--color-danger)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        必须人工评审或升级版本号（version-bump）
      </text>
      <text x="338" y="353" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 可选改必选、加必选字段、改动已有字段类型
      </text>
      <text x="338" y="370" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 删除或重命名字段 / 碰 @persistenceReserved 禁区
      </text>
      <text x="338" y="387" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        • 改动会话头或外层事件结构（头变必须升版本）
      </text>
      <text x="338" y="404" fill="var(--color-danger)" fontSize="9.2" fontWeight="600" fontFamily={FONT}>
        • 校验器拒绝缺上一版本、成环或改写已锁定基线
      </text>

      <rect x="34" y="440" width="572" height="50" rx="9" fill="var(--color-bg-surface)" />
      <text x="48" y="459" fill="var(--color-text-primary)" fontSize="10.1" fontWeight="700" fontFamily={FONT}>
        每次格式变更落 4 份配套文件（英/中说明 + 双语一致性 + .schema.json）
      </text>
      <text x="48" y="477" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
        必须双向写明“新版怎么读旧日志”和“旧版怎么安全忽略或拒绝新日志”，纯本地校验不依赖远端 Git
      </text>
    </svg>
  );
}

export function DeepSeekObsAspectSvg({ aspectId }: SvgProps) {
  switch (aspectId) {
    case 'otel-feedback-export':
      return <OtelFeedbackExportSvg />;
    case 'redaction-handoff':
      return <RedactionHandoffSvg />;
    case 'keyless-snapshot':
      return <KeylessSnapshotSvg />;
    case 'gates-persistence':
      return <GatesPersistenceSvg />;
  }
}
