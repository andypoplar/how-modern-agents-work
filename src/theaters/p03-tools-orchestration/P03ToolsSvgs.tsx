import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   8.1 Tool Registration, Lazy Loading & Hot-Reload Consistency (920 × 384)
   ========================================================================== */
export function ToolRegistryDiscoverySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p03-r-cc-${uid}`;
  const arrDSH = `p03-r-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 194,
      tag: '步骤 1 · 静态裁剪',
      title: '编译裁剪 + 运行过滤',
      sub1: '编译期剔除内部工具代码',
      sub2: '运行期按模式与禁令过滤',
      hi: false,
    },
    {
      x: 248,
      w: 210,
      tag: '步骤 2 · 分区排序护缓存',
      title: '内置排前 · MCP 排后',
      sub1: '增删外部工具不改内置前缀',
      sub2: '同名去重，内置永远优先',
      hi: true,
    },
    {
      x: 482,
      w: 196,
      tag: '步骤 3 · 常驻与隐藏',
      title: 'CORE_TOOLS 才进请求',
      sub1: '其余工具默认不进 tools 数组',
      sub2: 'standard 模式才全部内联',
      hi: false,
    },
    {
      x: 702,
      w: 186,
      tag: '步骤 4 · 本机搜索',
      title: 'SearchExtraTools',
      sub1: 'select: / 关键词 / +前缀',
      sub2: '再经 ExecuteExtraTool 调用',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 194,
      tag: '步骤 1 · 动态注册表',
      title: '工具与说明绑定注册',
      sub1: '支持运行中插件热增删',
      sub2: '工具禁用时说明同步消失',
      hi: false,
    },
    {
      x: 248,
      w: 210,
      tag: '步骤 2 · 作用域裁剪',
      title: '交集收紧 + 状态动态开关',
      sub1: 'restrict 只收不放，拼错即报错',
      sub2: '状态绑定工具按 Agent 启停',
      hi: false,
    },
    {
      x: 482,
      w: 196,
      tag: '步骤 3 · 单步快照锁定',
      title: '发前拍 ToolStep 快照',
      sub1: '锁定本步全部工具对象引用',
      sub2: '热更新变更留到下一步生效',
      hi: true,
    },
    {
      x: 702,
      w: 186,
      tag: '步骤 4 · 防热更错配',
      title: '执行前严格引用校验',
      sub1: '比对快照与当前注册引用',
      sub2: '中途被替换则报 UNKNOWN_TOOL',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 384"
      className="h-auto w-full select-none"
      role="img"
      aria-label="工具注册、按需加载与热更新一致对照图：Claude Code 静态裁剪分区排序与延迟加载 vs DeepSeek Harness 动态注册表交集裁剪与单步快照"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Core Goal Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill={okSoft} />
      <text x="460" y="31" textAnchor="middle" fill={ok} fontSize="11" fontWeight="800" fontFamily={FONT}>
        三大核心目标：开局别让几十上百个工具定义塞爆上下文 · 工具变动不打碎前缀缓存 · 绝不拿旧参数调热更新后的新工具
      </text>

      {/* Track A: Claude Code */}
      <rect x="16" y="54" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="80" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        编译期静态清单 + 内置/MCP 分区排序保前缀缓存 + SearchExtraTools 本机按需发现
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
        动态工具注册表 + 多 Agent 交集权限收紧 + 单步引用快照防热更新参数错配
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
   8.2 Concurrency Scheduling vs Programmatic Tool Calling (PTC) (920 × 416)
   ========================================================================== */
export function ConcurrencyAndPtcSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p03-c-cc-${uid}`;
  const arrDSH = `p03-c-dsh-${uid}`;
  const arrOk = `p03-c-ok-${uid}`;

  return (
    <svg
      viewBox="0 0 920 416"
      className="h-auto w-full select-none"
      role="img"
      aria-label="工具并发调度与代码编排对照图：Claude Code 流式提前并发与写独占屏障 vs DeepSeek Harness 滑动并发池与 PTC 沙箱代码编排"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* ================================================================
          TRACK A: Claude Code Streaming Concurrency & Write Barrier
         ================================================================ */}
      <rect x="16" y="10" width="888" height="190" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="22" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="36.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="37" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        流式提前并发（StreamingToolExecutor）：只读工具藏进模型吐字时间，遇写操作独占排队
      </text>

      {/* Streaming window backdrop */}
      <rect x="30" y="56" width="388" height="128" rx="12" fill={ccSoft} stroke={cc} strokeWidth="1" strokeDasharray="5 3" />
      <text x="44" y="75" fill={cc} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        模型流式输出期间（未等整条回复结束，闭合只读块立刻并发启动）
      </text>

      {/* Parallel Read 1 & Grep 2 */}
      <rect x="44" y="86" width="168" height="40" rx="9" fill="var(--color-bg-nested)" />
      <text x="128" y="103" textAnchor="middle" fill={cc} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        1. Read(a.ts) · 只读
      </text>
      <text x="128" y="118" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        闭合即并发执行
      </text>

      <rect x="44" y="134" width="168" height="40" rx="9" fill="var(--color-bg-nested)" />
      <text x="128" y="151" textAnchor="middle" fill={cc} fontSize="9.6" fontWeight="800" fontFamily={MONO}>
        2. Grep("auth") · 只读
      </text>
      <text x="128" y="166" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        与步骤 1 同时并发
      </text>

      <rect x="234" y="102" width="170" height="58" rx="10" fill="var(--color-bg-nested)" />
      <text x="319" y="122" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        按并发安全方法动态判别
      </text>
      <text x="319" y="138" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        默认串行 · ls 可并发 / rm 独占
      </text>
      <text x="319" y="152" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        Bash 报错联动取消同批兄弟
      </text>

      {/* Arrow -> Write Barrier -> Edit */}
      <line x1="418" y1="126" x2="442" y2="126" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      <rect x="448" y="76" width="144" height="100" rx="12" fill={warnSoft} stroke={warn} strokeWidth="1.2" />
      <text x="520" y="98" textAnchor="middle" fill={warn} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        写操作独占屏障
      </text>
      <text x="520" y="118" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={MONO}>
        3. Edit(a.ts)
      </text>
      <text x="520" y="138" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        等 1、2 全部完成再独占
      </text>
      <text x="520" y="156" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        防止并发读写改坏文件
      </text>

      <line x1="592" y1="126" x2="616" y2="126" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* Step 4 Read */}
      <rect x="622" y="92" width="118" height="68" rx="11" fill="var(--color-bg-surface)" />
      <text x="681" y="116" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={MONO}>
        4. Read(b.ts)
      </text>
      <text x="681" y="135" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        等 Edit 写完再读
      </text>
      <text x="681" y="150" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        避免读到旧内容
      </text>

      <line x1="740" y1="126" x2="762" y2="126" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      {/* FIFO delivery */}
      <rect x="768" y="84" width="120" height="84" rx="12" fill={okSoft} />
      <text x="828" y="108" textAnchor="middle" fill={ok} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        严格按原序交付
      </text>
      <text x="828" y="129" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={MONO}>
        1 → 2 → 3 → 4
      </text>
      <text x="828" y="149" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        不管谁先跑完均按 FIFO
      </text>

      {/* ================================================================
          TRACK B: DeepSeek Harness Sliding Pool + PTC Code Sandbox
         ================================================================ */}
      <rect x="16" y="214" width="888" height="192" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="226" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="240.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="241" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        原生上限 10 滑动并发池 + 切到 PTC 后多轮往返收成一次 run_code
      </text>

      {/* Left: Switch Root Registry */}
      <rect x="30" y="262" width="166" height="128" rx="12" fill="var(--color-bg-surface)" />
      <text x="113" y="284" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        双根注册表切换
      </text>
      <rect x="42" y="294" width="142" height="36" rx="8" fill="var(--color-bg-nested)" />
      <text x="113" y="311" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        原生：整步落盘后调度
      </text>
      <text x="113" y="324" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        上限 10 滑动池 + 写屏障
      </text>
      <rect x="42" y="338" width="142" height="40" rx="8" fill={dshSoft} stroke={dsh} strokeWidth="1.1" />
      <text x="113" y="355" textAnchor="middle" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        PTC 代码编排模式
      </text>
      <text x="113" y="370" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        工具零改动转成沙箱 SDK
      </text>

      <line x1="196" y1="358" x2="220" y2="358" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Middle: Isolated OS Sandbox + Scoped REPL */}
      <rect x="226" y="262" width="240" height="128" rx="12" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="346" y="283" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        独立 OS 沙箱子进程（run_code）
      </text>
      <rect x="238" y="293" width="216" height="44" rx="8" fill="var(--color-bg-nested)" />
      <text x="346" y="312" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
        Promise.all(files.map(tools.read))
      </text>
      <text x="346" y="328" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        中间结果留在沙箱，默认只送 inspect()
      </text>
      <text x="346" y="357" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        跨轮保留变量（Scoped REPL）
      </text>
      <text x="346" y="375" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        堆默认 512 MiB · 2 分钟约 2048 次调用
      </text>

      {/* IPC Roundtrip to Host */}
      <line x1="466" y1="326" x2="492" y2="326" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      <rect x="498" y="262" width="200" height="128" rx="12" fill="var(--color-bg-surface)" />
      <text x="598" y="284" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        每次子调用经 birpc 回宿主
      </text>
      <text x="598" y="307" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        完整走完权限审批与限额
      </text>
      <text x="598" y="328" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        不绕过安全底线与独占屏障
      </text>
      <text x="598" y="348" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        可直接编排所有内置与 MCP 工具
      </text>
      <text x="598" y="370" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        同一沙箱也支撑多子代理工作流
      </text>

      <line x1="698" y1="326" x2="722" y2="326" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      {/* Final inspect() output */}
      <rect x="728" y="274" width="160" height="104" rx="12" fill={okSoft} />
      <text x="808" y="298" textAnchor="middle" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        默认全静默输出
      </text>
      <text x="808" y="320" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={MONO}>
        仅 inspect(res)
      </text>
      <text x="808" y="340" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        只把提纯后的结果送进上下文
      </text>
      <text x="808" y="358" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        图片只传句柄，按需入窗
      </text>
    </svg>
  );
}

/* ==========================================================================
   8.3 Single Tool Execution Pipeline & Parameter Constraints (920 × 382)
   ========================================================================== */
export function ToolExecutionPipelineSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p03-p-cc-${uid}`;
  const arrDSH = `p03-p-dsh-${uid}`;

  const ccStages = [
    {
      x: 30,
      w: 152,
      tag: '步骤 1–2',
      title: '查找与两阶段校验',
      sub1: 'Zod 结构验参',
      sub2: '自定义规则校验',
      hi: false,
    },
    {
      x: 202,
      w: 170,
      tag: '步骤 3 · 允许改参',
      title: 'PreToolUse 可改入参',
      sub1: '钩子返回 updatedInput',
      sub2: '仅 Bash 重叠启动分类器',
      hi: true,
    },
    {
      x: 392,
      w: 154,
      tag: '步骤 4 · 权限裁决',
      title: '8 来源拒绝优先',
      sub1: 'deny > ask > allow',
      sub2: '连拒提醒模型换路',
      hi: false,
    },
    {
      x: 566,
      w: 158,
      tag: '步骤 5–6 · 执行限流',
      title: '执行 + 三级体积上限',
      sub1: '50K字存盘 / 100K Token',
      sub2: '200K字聚合 · 错转数据',
      hi: false,
    },
    {
      x: 744,
      w: 144,
      tag: '步骤 7–8',
      title: '后置钩子与渲染',
      sub1: '触发后置成功/失败钩子',
      sub2: '工具自带 UI 自渲染',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 382"
      className="h-auto w-full select-none"
      role="img"
      aria-label="单次工具执行流水线与参数约束对照图：Claude Code 8 步流水线允许前置钩子改写参数 vs DeepSeek Harness 三阶段 5 关参数只读冻结与底线守卫"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Core Diff Banner */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill={warnSoft} />
      <text x="460" y="31" textAnchor="middle" fill={warn} fontSize="11" fontWeight="800" fontFamily={FONT}>
        核心设计分歧：前置钩子能不能改写参数？Claude Code 允许显式改参换灵活；DeepSeek Harness 只读冻结保审计回放完全一致
      </text>

      {/* Track A: Claude Code 8-Step Pipeline */}
      <rect x="16" y="54" width="888" height="152" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="65" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="79.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="80" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        单次调用 8 步流水线：前置钩子与 Bash 安全分类器并行，允许钩子修正参数，异常全转为模型可读结果
      </text>

      {ccStages.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="98"
            width={s.w}
            height="92"
            rx="11"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
            stroke={s.hi ? cc : 'none'}
            strokeWidth="1.2"
          />
          <text x={s.x + 10} y="117" fill={s.done ? ok : cc} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 10} y="137" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 10} y="157" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 10} y="174" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccStages.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="144"
              x2={ccStages[i + 1].x - 5}
              y2="144"
              stroke={cc}
              strokeWidth="1.5"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness 3-Phase 5-Gate Pipeline */}
      <rect x="16" y="218" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="229" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="243.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="244" fill="var(--color-text-secondary)" fontSize="10.8" fontWeight="600" fontFamily={FONT}>
        三阶段 5 关流水线（仅中间 dispatch 允许并发重叠，前后两段严格守住模型原始顺序）
      </text>

      {/* Phase 1: prepare */}
      <rect x="30" y="262" width="292" height="94" rx="12" fill={dshSoft} stroke={dsh} strokeWidth="1.2" />
      <text x="44" y="282" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        阶段 1 · prepare（按原序串行准备）
      </text>
      <text x="44" y="302" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        参数只读冻结 → 权限审批 → guard() 守卫
      </text>
      <text x="44" y="322" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        禁前置钩子改参，确保日志/界面/执行完全一致
      </text>
      <text x="44" y="340" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        guard() 仅能否决或弃权，免审模式也无法绕过
      </text>

      <line x1="322" y1="309" x2="346" y2="309" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Phase 2: dispatch */}
      <rect x="352" y="262" width="254" height="94" rx="12" fill="var(--color-bg-surface)" />
      <text x="366" y="282" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        阶段 2 · dispatch（允许并发重叠）
      </text>
      <text x="366" y="302" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        超时中间件 + 双通道输出
      </text>
      <text x="366" y="322" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        同时产出：冻结原始值（给 PTC）+ 渲染文本（给模型）
      </text>
      <text x="366" y="340" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        协作式取消，明确区分未启动与中途取消
      </text>

      <line x1="606" y1="309" x2="630" y2="309" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Phase 3: complete */}
      <rect x="636" y="262" width="252" height="94" rx="12" fill={okSoft} />
      <text x="650" y="282" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        阶段 3 · complete（按原序收尾）
      </text>
      <text x="650" y="302" fill="var(--color-text-primary)" fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        后置质检拦截 + 只读监控广播
      </text>
      <text x="650" y="322" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        挂大输出存盘与重复调用提醒，可对结果拦截
      </text>
      <text x="650" y="340" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        结果冻结后广播给遥测与审计插件
      </text>
    </svg>
  );
}

/* ==========================================================================
   8.4 Cross-Environment Decoupling & Production MCP Governance (920 × 346)
   ========================================================================== */
export function CrossEnvAndMcpSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const arrMuted = `p03-m-m-${uid}`;

  const rows = [
    {
      y: 60,
      h: 128,
      badge: '维度 01',
      title: '跨环境执行与隔离',
      sub1: '本机 / 容器沙箱 / 远端 SSH',
      sub2: '如何迁移工具并防误操作？',
      ccTitle: '本机进程 + 可选沙箱与远端',
      ccLine1: '• 文件与 Bash 直接调用本机进程',
      ccLine2: '• OS 沙箱走 sandbox-runtime，Linux 为 bwrap',
      ccLine3: '• Worktree 另开目录；CCR 迁整段会话',
      dshTitle: '接口 / 后端 / 工具三层解耦',
      dshLine1: '• 上层工具只调抽象接口（ctx.fs / ctx.shell）',
      dshLine2: '• 换后端配置即可零改动切容器或远端 SSH 主机',
      dshLine3: '• “先读再改”做成旁路插件，不兼容环境直接报错拦住',
    },
    {
      y: 204,
      h: 130,
      badge: '维度 02',
      title: '大规模 MCP 接入',
      sub1: '连接几十上百外部服务',
      sub2: '传输、按需、重连与脱敏',
      ccTitle: '传输枚举 7 种 / 配置 8 种',
      ccLine1: '• stdio / sse / http / ws / sdk / proxy',
      ccLine2: '• 配置多出 ws-ide；作用域共 7 个',
      ccLine3: '• OAuth + PKCE；输出默认 25,000 Token',
      dshTitle: 'mcp-client：命名、按需与重连',
      dshLine1: '• 用本地配置名拼工具名，超长才附哈希',
      dshLine2: '• 默认 eager；on-demand 才 load_tools',
      dshLine3: '• 重连 500ms～30s，最多 10 次；凭据打码',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 346"
      className="h-auto w-full select-none"
      role="img"
      aria-label="跨环境执行解耦与大规模 MCP 接入对照图：对比 Claude Code 与 DeepSeek Harness 在环境隔离和 MCP 生产治理上的架构选择"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Column Headers */}
      <rect x="16" y="14" width="212" height="30" rx="10" fill={accentSoft} />
      <text x="122" y="33" textAnchor="middle" fill={accent} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        扩展与部署维度
      </text>

      <rect x="252" y="14" width="312" height="30" rx="10" fill={ccSoft} />
      <text x="408" y="33" textAnchor="middle" fill={cc} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        Claude Code（垂直终端深度优化）
      </text>

      <rect x="592" y="14" width="312" height="30" rx="10" fill={dshSoft} />
      <text x="748" y="33" textAnchor="middle" fill={dsh} fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness（跨环境解耦与加固）
      </text>

      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left Dimension Box */}
          <rect x="16" y={r.y} width="212" height={r.h} rx="14" fill="var(--color-bg-nested)" />
          <rect x="28" y={r.y + 16} width="52" height="19" rx="9.5" fill={accentSoft} />
          <text x="54" y={r.y + 29} textAnchor="middle" fill={accent} fontSize="9" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="28" y={r.y + 58} fill="var(--color-text-primary)" fontSize="12" fontWeight="800" fontFamily={FONT}>
            {r.title}
          </text>
          <text x="28" y={r.y + 82} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {r.sub1}
          </text>
          <text x="28" y={r.y + 102} fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {r.sub2}
          </text>

          {/* Arrow -> Comparison */}
          <line
            x1="228"
            y1={r.y + r.h / 2}
            x2="246"
            y2={r.y + r.h / 2}
            stroke="var(--color-text-muted)"
            strokeWidth="1.5"
            markerEnd={`url(#${arrMuted})`}
          />

          {/* Claude Code Card */}
          <rect x="252" y={r.y} width="312" height={r.h} rx="14" fill="var(--color-bg-nested)" />
          <rect x="252" y={r.y} width="4" height={r.h} rx="2" fill={cc} />
          <text x="268" y={r.y + 28} fill={cc} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {r.ccTitle}
          </text>
          <text x="268" y={r.y + 54} fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
            {r.ccLine1}
          </text>
          <text x="268" y={r.y + 78} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {r.ccLine2}
          </text>
          <text x="268" y={r.y + 102} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {r.ccLine3}
          </text>

          {/* VS */}
          <text x="578" y={r.y + r.h / 2 + 4} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
            vs
          </text>

          {/* DeepSeek Harness Card */}
          <rect x="592" y={r.y} width="312" height={r.h} rx="14" fill="var(--color-bg-nested)" />
          <rect x="592" y={r.y} width="4" height={r.h} rx="2" fill={dsh} />
          <text x="608" y={r.y + 28} fill={dsh} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {r.dshTitle}
          </text>
          <text x="608" y={r.y + 54} fill="var(--color-text-primary)" fontSize="9.4" fontFamily={FONT}>
            {r.dshLine1}
          </text>
          <text x="608" y={r.y + 78} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {r.dshLine2}
          </text>
          <text x="608" y={r.y + 102} fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {r.dshLine3}
          </text>
        </g>
      ))}
    </svg>
  );
}
