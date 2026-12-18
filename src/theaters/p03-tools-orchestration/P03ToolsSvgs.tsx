import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   8.1 Tool Registration, On-Demand Discovery & Hot-Reload Consistency (920 × 392)
   ========================================================================== */
export function ToolRegistryDiscoverySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p03-r-cc-${uid}`;
  const arrDSH = `p03-r-dsh-${uid}`;

  const ccSteps = [
    {
      x: 30,
      w: 194,
      tag: '步骤 1 · 静态筛选',
      title: '构建剔除 + 运行过滤',
      sub1: '构建期剔除未启用实验工具',
      sub2: '运行期按模式与禁令筛选',
      hi: false,
    },
    {
      x: 248,
      w: 210,
      tag: '步骤 2 · 分区排序',
      title: '内置排前 · MCP 排后',
      sub1: '增删外部工具不动前面顺序',
      sub2: '同名工具一律以内建优先',
      hi: true,
    },
    {
      x: 482,
      w: 196,
      tag: '步骤 3 · 延迟加载',
      title: '标记低频延迟工具',
      sub1: '请求仍带完整定义稳住前缀',
      sub2: '开局仅高频核心工具可见',
      hi: false,
    },
    {
      x: 702,
      w: 186,
      tag: '步骤 4 · 按需展开',
      title: 'ToolSearch 检索发现',
      sub1: '本地搜出工具并写入引用块',
      sub2: '下轮由服务端就地展开定义',
      hi: false,
      done: true,
    },
  ];

  const dshSteps = [
    {
      x: 30,
      w: 194,
      tag: '步骤 1 · 动态注册表',
      title: '工具与说明绑定管理',
      sub1: '支持运行中热加载与卸载',
      sub2: '工具禁用时说明同步消失',
      hi: false,
    },
    {
      x: 248,
      w: 210,
      tag: '步骤 2 · 作用域裁剪',
      title: '多层规则只能收紧',
      sub1: '跨层限制取交集，禁止放宽',
      sub2: '白名单拼写错误直接报错',
      hi: false,
    },
    {
      x: 482,
      w: 196,
      tag: '步骤 3 · 单步快照',
      title: '发请求前记下 ToolStep',
      sub1: '锁定本步全部工具实例引用',
      sub2: '热更新改动留到下一步生效',
      hi: true,
    },
    {
      x: 702,
      w: 186,
      tag: '步骤 4 · 派发核对',
      title: '执行前比对实例对象',
      sub1: '确认仍是拍照时的同一对象',
      sub2: '中途被替换则安全返回未找到',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="工具注册、按需加载与热更新一致对照图：为什么不能直接塞入 80 个工具，以及 Claude Code 分区排序加 ToolSearch 与 DeepSeek Harness 动态注册表加 ToolStep 单步快照的解法"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Problem Cause Banner */}
      <rect x="16" y="10" width="888" height="36" rx="12" fill={warnSoft} />
      <text x="460" y="32" textAnchor="middle" fill={warn} fontSize="11" fontWeight="700" fontFamily={FONT}>
        为什么不能把 80 个工具一股脑塞进请求？开局占掉数万 Token · 外部工具插队打碎前缀缓存 · 插件热更新可能传错旧参数
      </text>

      {/* Track A: Claude Code */}
      <rect x="16" y="58" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="70" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="84.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="85" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        把变动往后放：内置排前保前缀缓存，低频工具用 ToolSearch 由服务端按需展开
      </text>

      {ccSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="104"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
          />
          <text x={s.x + 12} y="124" fill={s.done ? ok : cc} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="145" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="166" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="183" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="151"
              x2={ccSteps[i + 1].x - 5}
              y2="151"
              stroke={cc}
              strokeWidth="1.6"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness */}
      <rect x="16" y="226" width="888" height="156" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="238" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="252.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="253" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        支持运行期热插拔：说明随工具绑定，每步拍下实例快照杜绝中途参数错配
      </text>

      {dshSteps.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="272"
            width={s.w}
            height="94"
            rx="12"
            fill={s.done ? okSoft : s.hi ? dshSoft : 'var(--color-bg-surface)'}
          />
          <text x={s.x + 12} y="292" fill={s.done ? ok : dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 12} y="313" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="334" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 12} y="351" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < dshSteps.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="319"
              x2={dshSteps[i + 1].x - 5}
              y2="319"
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
   8.2 Concurrency Scheduling vs Programmatic Tool Calling (PTC) (920 × 472)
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
      viewBox="0 0 920 472"
      className="h-auto w-full select-none"
      role="img"
      aria-label="排查 15 份日志的并发调度与编程式工具调用对照图：对比朴素串行调用、Claude Code 流式提前并发加写操作独占屏障，以及 DeepSeek Harness 并发池加 PTC 沙箱脚本编排"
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

      {/* Top Concrete Scenario Banner */}
      <rect x="16" y="10" width="888" height="36" rx="12" fill={warnSoft} />
      <text x="460" y="32" textAnchor="middle" fill={warn} fontSize="11" fontWeight="700" fontFamily={FONT}>
        场景（翻 15 份日志定位登录报错）：逐个串行调用要往返大模型 15 趟，还把几万行原文全灌进对话；全并发又会打乱读写顺序
      </text>

      {/* ================================================================
          TRACK A: Claude Code Streaming Concurrency & Write Barrier
         ================================================================ */}
      <rect x="16" y="58" width="888" height="194" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="70" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="84.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="85" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        路线 1 · 流式提前并发：边生成边并行跑并发安全工具，遇写操作立起独占屏障
      </text>

      {/* Streaming window backdrop */}
      <rect x="30" y="104" width="388" height="132" rx="12" fill={ccSoft} />
      <text x="44" y="124" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        模型流式输出期间（刚闭合一个并发安全调用就提前启动）
      </text>

      {/* Parallel Read 1 & Grep 2 */}
      <rect x="44" y="136" width="168" height="42" rx="10" fill="var(--color-bg-nested)" />
      <text x="128" y="154" textAnchor="middle" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        1. Read(a.ts)
      </text>
      <text x="128" y="169" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        并发安全 · 立即执行
      </text>

      <rect x="44" y="184" width="168" height="42" rx="10" fill="var(--color-bg-nested)" />
      <text x="128" y="202" textAnchor="middle" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={MONO}>
        2. Grep("auth")
      </text>
      <text x="128" y="217" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        与步骤 1 同时并行
      </text>

      <rect x="228" y="150" width="176" height="64" rx="10" fill="var(--color-bg-nested)" />
      <text x="316" y="170" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        按具体参数判断能否并发
      </text>
      <text x="316" y="188" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        默认保守串行，显式声明才并行
      </text>
      <text x="316" y="204" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        仅 Shell 报错会中止同批其他工具
      </text>

      {/* Arrow -> Write Barrier -> Edit */}
      <line x1="418" y1="176" x2="442" y2="176" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      <rect x="448" y="126" width="144" height="100" rx="12" fill={warnSoft} />
      <text x="520" y="148" textAnchor="middle" fill={warn} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        写操作独占屏障
      </text>
      <text x="520" y="169" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={MONO}>
        3. Edit(a.ts)
      </text>
      <text x="520" y="190" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        等 1、2 全部完成再运行
      </text>
      <text x="520" y="208" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        避免并发写坏文件
      </text>

      <line x1="592" y1="176" x2="616" y2="176" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      {/* Step 4 Read */}
      <rect x="622" y="140" width="118" height="72" rx="12" fill="var(--color-bg-surface)" />
      <text x="681" y="165" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="800" fontFamily={MONO}>
        4. Read(b.ts)
      </text>
      <text x="681" y="185" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        等写入完成后再读
      </text>
      <text x="681" y="201" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        确保读到最新内容
      </text>

      <line x1="740" y1="176" x2="762" y2="176" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      {/* FIFO delivery */}
      <rect x="768" y="132" width="120" height="88" rx="12" fill={okSoft} />
      <text x="828" y="156" textAnchor="middle" fill={ok} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        按发出顺序交付
      </text>
      <text x="828" y="179" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={MONO}>
        1 → 2 → 3 → 4
      </text>
      <text x="828" y="201" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        无论谁先跑完均保序
      </text>

      {/* ================================================================
          TRACK B: DeepSeek Harness Bounded Pool + PTC Code Sandbox
         ================================================================ */}
      <rect x="16" y="266" width="888" height="196" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="278" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="292.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="293" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="800" fontFamily={FONT}>
        路线 2 · 原生上限 10 并发池，或切到 PTC 写一段沙箱脚本一次筛完 15 份日志
      </text>

      {/* Left: Switch Root Registry */}
      <rect x="30" y="314" width="166" height="132" rx="12" fill="var(--color-bg-surface)" />
      <text x="113" y="336" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        两种模式自由切换
      </text>
      <rect x="42" y="346" width="142" height="40" rx="8" fill="var(--color-bg-nested)" />
      <text x="113" y="363" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        原生：回复落盘后调度
      </text>
      <text x="113" y="378" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        并发上限 10 + 独占屏障
      </text>
      <rect x="42" y="394" width="142" height="42" rx="8" fill={dshSoft} />
      <text x="113" y="412" textAnchor="middle" fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        PTC 沙箱脚本模式
      </text>
      <text x="113" y="427" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
        零改工具自动生成 SDK
      </text>

      <line x1="196" y1="414" x2="220" y2="414" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Middle: Isolated OS Sandbox */}
      <rect x="226" y="314" width="240" height="132" rx="12" fill={dshSoft} />
      <text x="346" y="336" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        独立沙箱子进程（run_code）
      </text>
      <rect x="238" y="346" width="216" height="46" rx="8" fill="var(--color-bg-nested)" />
      <text x="346" y="365" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={MONO}>
        Promise.all(logs.map(tools.read))
      </text>
      <text x="346" y="382" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9" fontFamily={FONT}>
        循环读取、过滤报错全在沙箱里跑完
      </text>
      <text x="346" y="411" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        跨轮保留顶层变量 · 堆上限 512 MiB
      </text>
      <text x="346" y="429" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        默认 2 分钟超时 · 最多 2,048 次子调用
      </text>

      {/* IPC Roundtrip to Host */}
      <line x1="466" y1="380" x2="492" y2="380" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      <rect x="498" y="314" width="200" height="132" rx="12" fill="var(--color-bg-surface)" />
      <text x="598" y="336" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        每次子调用通信回到宿主
      </text>
      <text x="598" y="360" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        照常过审批、10 并发与屏障
      </text>
      <text x="598" y="381" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        超额立即中止，无法捕获绕过
      </text>
      <text x="598" y="402" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        统一编排内置与外部 MCP 工具
      </text>
      <text x="598" y="424" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        区别于普通 Shell 脚本的安全边界
      </text>

      <line x1="698" y1="380" x2="722" y2="380" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      {/* Final inspect() output */}
      <rect x="728" y="326" width="160" height="108" rx="12" fill={okSoft} />
      <text x="808" y="350" textAnchor="middle" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        只把关键结论送回对话
      </text>
      <text x="808" y="373" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={MONO}>
        inspect(3行报错)
      </text>
      <text x="808" y="394" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        默认丢弃脚本返回值
      </text>
      <text x="808" y="413" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
        15 份原始日志留在沙箱内
      </text>
    </svg>
  );
}

/* ==========================================================================
   8.3 Single Tool Execution Pipeline & Parameter Constraints (920 × 392)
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
      tag: '步骤 1 · 校验',
      title: '两阶段参数校验',
      sub1: '检查参数格式与类型',
      sub2: '执行工具自定义校验',
      hi: false,
    },
    {
      x: 202,
      w: 170,
      tag: '步骤 2 · 前置钩子',
      title: '允许修改调用参数',
      sub1: 'PreToolUse 可替换入参',
      sub2: 'Shell 并行启动安全预检',
      hi: true,
    },
    {
      x: 392,
      w: 154,
      tag: '步骤 3 · 权限裁决',
      title: '多来源拒绝优先',
      sub1: '汇总 8 类配置规则',
      sub2: '拒绝 > 询问 > 允许',
      hi: false,
    },
    {
      x: 566,
      w: 158,
      tag: '步骤 4 · 执行限制',
      title: '执行与输出上限',
      sub1: '超 5 万字符写入本地文件',
      sub2: '异常转为模型可读错误',
      hi: false,
    },
    {
      x: 744,
      w: 144,
      tag: '步骤 5 · 收尾',
      title: '后置钩子与呈现',
      sub1: '触发后置成功/失败通知',
      sub2: '返回结果并渲染界面',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 392"
      className="h-auto w-full select-none"
      role="img"
      aria-label="单次工具调用安检流水线对照图：修改代码或执行命令时，Claude Code 允许 PreToolUse 前置钩子修改参数对比 DeepSeek Harness 准备执行收尾三阶段与入参只读冻结"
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
      <rect x="16" y="10" width="888" height="36" rx="12" fill={warnSoft} />
      <text x="460" y="32" textAnchor="middle" fill={warn} fontSize="11" fontWeight="700" fontFamily={FONT}>
        场景（改文件、跑命令）：前置钩子到底能不能改参数？允许改参更方便定制，只读冻结则保证日志、界面与执行完全对账
      </text>

      {/* Track A: Claude Code Sequential Pipeline */}
      <rect x="16" y="58" width="888" height="154" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="70" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="84.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="85" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        顺序安检流水线：前置钩子可修正入参，Shell 并行安全分类，报错转为可读结果让模型调整
      </text>

      {ccStages.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="104"
            width={s.w}
            height="92"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
          />
          <text x={s.x + 10} y="123" fill={s.done ? ok : cc} fontSize="9" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 10} y="144" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 10} y="164" fill="var(--color-text-secondary)" fontSize="9.3" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 10} y="181" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccStages.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="150"
              x2={ccStages[i + 1].x - 5}
              y2="150"
              stroke={cc}
              strokeWidth="1.5"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness 3-Phase Pipeline */}
      <rect x="16" y="224" width="888" height="158" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="236" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="250.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="251" fill="var(--color-text-secondary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        准备 → 执行 → 收尾三阶段（仅中间执行段允许并发，前后两段按发出顺序严格串行）
      </text>

      {/* Phase 1: Prepare */}
      <rect x="30" y="270" width="292" height="96" rx="12" fill={dshSoft} />
      <text x="44" y="290" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        阶段 1 · 准备（按原序串行）
      </text>
      <text x="44" y="311" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        入参只读冻结 → 常规审批 → 同步守卫
      </text>
      <text x="44" y="332" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        禁止前置扩展改参，日志与实际执行严格一致
      </text>
      <text x="44" y="350" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        守卫只能否决或弃权，免审模式也无法绕过
      </text>

      <line x1="322" y1="318" x2="346" y2="318" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Phase 2: Dispatch */}
      <rect x="352" y="270" width="254" height="96" rx="12" fill="var(--color-bg-surface)" />
      <text x="366" y="290" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        阶段 2 · 执行（允许并发重叠）
      </text>
      <text x="366" y="311" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        超时控制 + 同时产出两份结果
      </text>
      <text x="366" y="332" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        结构化原始值给脚本用 · 文本给大模型读
      </text>
      <text x="366" y="350" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        支持协作式取消，区分未启动与中途取消
      </text>

      <line x1="606" y1="318" x2="630" y2="318" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Phase 3: Complete */}
      <rect x="636" y="270" width="252" height="96" rx="12" fill={okSoft} />
      <text x="650" y="290" fill={ok} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        阶段 3 · 收尾（按原序提交）
      </text>
      <text x="650" y="311" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        后置策略处理 + 只读监控广播
      </text>
      <text x="650" y="332" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
        超大输出存盘与重复调用提醒
      </text>
      <text x="650" y="350" fill="var(--color-text-muted)" fontSize="9" fontFamily={FONT}>
        结果冻结后通知遥测与审计插件
      </text>
    </svg>
  );
}

/* ==========================================================================
   8.4 Cross-Environment Decoupling & Production MCP Governance (920 × 356)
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
      y: 62,
      h: 132,
      badge: '难题 01',
      title: '怎么换环境运行？',
      sub1: '本机 / 容器沙箱 / 远端 SSH',
      sub2: '不重写工具如何安全迁移？',
      ccTitle: '本机直连 + 按需叠加隔离',
      ccLine1: '• 文件与命令默认直连本机，降低开销',
      ccLine2: '• 可选叠加操作系统沙箱与 Git Worktree',
      ccLine3: '• 整段会话可托管到云端远端环境（CCR）',
      dshTitle: '接口、后端与工具三层解耦',
      dshLine1: '• 工具只调抽象接口，不绑定本机 API',
      dshLine2: '• 换配置后端即可零改动迁至沙箱或 SSH',
      dshLine3: '• 不兼容远端直接拦截，策略按需插件挂载',
    },
    {
      y: 210,
      h: 132,
      badge: '难题 02',
      title: '怎么接大量 MCP？',
      sub1: 'GitHub / 监控 / 文档等外部服务',
      sub2: '防重名、防爆窗、防断线泄密',
      ccTitle: '多协议覆盖 + 输出截断保护',
      ccLine1: '• 6 种传输协议、8 种配置与 7 层作用域',
      ccLine2: '• 远程鉴权内置 OAuth 授权码加 PKCE',
      ccLine3: '• 单条默认上限 25,000 Token，图片先压缩',
      dshTitle: '命名隔离 + 按需加载与脱敏',
      dshLine1: '• 按本地配置名拼接命名空间，避免重名',
      dshLine2: '• 支持按需加载目录，且不污染子 Agent',
      dshLine3: '• 指数退避最多重连 10 次，凭据自动脱敏',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 356"
      className="h-auto w-full select-none"
      role="img"
      aria-label="跨环境执行解耦与大规模 MCP 接入对照图：对比 Claude Code 与 DeepSeek Harness 如何换环境运行工具以及如何治理大规模外部 MCP 服务"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Column Headers */}
      <rect x="16" y="14" width="212" height="32" rx="10" fill={accentSoft} />
      <text x="122" y="34" textAnchor="middle" fill={accent} fontSize="11" fontWeight="800" fontFamily={FONT}>
        走出本机的两道难题
      </text>

      <rect x="252" y="14" width="312" height="32" rx="10" fill={ccSoft} />
      <text x="408" y="34" textAnchor="middle" fill={cc} fontSize="11" fontWeight="800" fontFamily={FONT}>
        Claude Code（面向单机终端深度优化）
      </text>

      <rect x="592" y="14" width="312" height="32" rx="10" fill={dshSoft} />
      <text x="748" y="34" textAnchor="middle" fill={dsh} fontSize="11" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness（跨环境解耦与治理）
      </text>

      {rows.map((r) => (
        <g key={r.badge}>
          {/* Left Dimension Box */}
          <rect x="16" y={r.y} width="212" height={r.h} rx="14" fill="var(--color-bg-nested)" />
          <rect x="28" y={r.y + 16} width="54" height="20" rx="10" fill={accentSoft} />
          <text x="55" y={r.y + 29.5} textAnchor="middle" fill={accent} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
            {r.badge}
          </text>
          <text x="28" y={r.y + 60} fill="var(--color-text-primary)" fontSize="12.2" fontWeight="800" fontFamily={FONT}>
            {r.title}
          </text>
          <text x="28" y={r.y + 84} fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            {r.sub1}
          </text>
          <text x="28" y={r.y + 104} fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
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
          <text x="268" y={r.y + 29} fill={cc} fontSize="11" fontWeight="800" fontFamily={FONT}>
            {r.ccTitle}
          </text>
          <text x="268" y={r.y + 56} fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
            {r.ccLine1}
          </text>
          <text x="268" y={r.y + 81} fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            {r.ccLine2}
          </text>
          <text x="268" y={r.y + 106} fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            {r.ccLine3}
          </text>

          {/* VS */}
          <text x="578" y={r.y + r.h / 2 + 4} textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.4" fontWeight="700" fontFamily={MONO}>
            vs
          </text>

          {/* DeepSeek Harness Card */}
          <rect x="592" y={r.y} width="312" height={r.h} rx="14" fill="var(--color-bg-nested)" />
          <rect x="592" y={r.y} width="4" height={r.h} rx="2" fill={dsh} />
          <text x="608" y={r.y + 29} fill={dsh} fontSize="11" fontWeight="800" fontFamily={FONT}>
            {r.dshTitle}
          </text>
          <text x="608" y={r.y + 56} fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
            {r.dshLine1}
          </text>
          <text x="608" y={r.y + 81} fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            {r.dshLine2}
          </text>
          <text x="608" y={r.y + 106} fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
            {r.dshLine3}
          </text>
        </g>
      ))}
    </svg>
  );
}
