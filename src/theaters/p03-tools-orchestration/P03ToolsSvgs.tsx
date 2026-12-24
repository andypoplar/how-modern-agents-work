import { useId } from 'react';

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

/* ==========================================================================
   8.1 Tool Design, Registration Checks, Validation & Stability (920 × 534)
   ========================================================================== */
export function ToolDesignValidationSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrAccent = `p03-dv-a-${uid}`;

  const validationSteps = [
    {
      x: 30,
      badge: '入口 · 模型调用',
      title: '模型输出 tool_use',
      line1: '模型容易拼错字段名或漏填',
      line2: '甚至凭记忆乱填未展开工具',
      line3: '绝不直接拿原入参碰磁盘',
      fill: 'var(--color-bg-surface)',
      color: warn,
    },
    {
      x: 252,
      badge: '第 1 层 · 结构校验',
      title: 'Zod / Schema 严查类型',
      line1: 'CC: Zod safeParse + 类型转换',
      line2: 'DSH: 无损 JSON 冻结 + 禁多余键',
      line3: '失败生成字段级提示给模型',
      fill: ccSoft,
      color: cc,
    },
    {
      x: 474,
      badge: '第 2 层 · 业务语义',
      title: '校验上下文与文件状态',
      line1: 'CC: validateInput 查文件与路径',
      line2: '不明确时可转 ask 弹窗确认',
      line3: 'DSH: 独立插件查“先读后改”',
      fill: dshSoft,
      color: dsh,
    },
    {
      x: 696,
      badge: '闭环 · 纠偏与出参',
      title: '精准纠错 + 校验返回值',
      line1: 'CC 额外提示先展开延迟 Schema',
      line2: 'DSH 出参也过 output.schema',
      line3: '防止坏输出污染下游脚本',
      fill: okSoft,
      color: ok,
    },
  ];

  const stabilityTips = [
    {
      x: 30,
      num: '措施 1',
      title: '服务端严格模式',
      line1: '开启 strict: true 受限解码',
      line2: '源头保证 JSON 字段 100% 合法',
      line3: '与延迟加载兼容无需重编语法',
      color: cc,
      fill: ccSoft,
    },
    {
      x: 204,
      num: '措施 2',
      title: '控制可见数量',
      line1: '按需加载 + 角色裁剪规则',
      line2: 'isEnabled() 隐藏不可用工具',
      line3: '减少相似工具引起的误选',
      color: accent,
      fill: 'var(--color-bg-surface)',
    },
    {
      x: 378,
      num: '措施 3',
      title: '大参数流式传输',
      line1: 'eager_input_streaming',
      line2: '防大文件 JSON 缓冲超时卡死',
      line3: '仅直连官方 API 启用防 400',
      color: cc,
      fill: 'var(--color-bg-surface)',
    },
    {
      x: 552,
      num: '措施 4',
      title: '错误即纠偏信号',
      line1: '校验失败转可读错误回传模型',
      line2: '兼容旧名 aliases 并附迁移提醒',
      line3: '让模型下一轮自动修正重试',
      color: ok,
      fill: okSoft,
    },
    {
      x: 726,
      num: '措施 5',
      title: '定义与执行一致',
      line1: 'ToolStep 快照防热更新错配',
      line2: '缓存键带 Schema 防同名串台',
      line3: '参数只读冻结确保日志可对账',
      color: dsh,
      fill: dshSoft,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 534"
      className="h-auto w-full select-none"
      role="img"
      aria-label="生产级工具设计、注册防错、两层参数校验与稳定调用架构图：上方对比工具编写规范与注册期三道防错，中间展示模型调用期结构校验与业务语义校验，下方列出五项提高线上工具调用稳定性的工程措施"
    >
      <defs>
        <marker id={arrAccent} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={accent} />
        </marker>
      </defs>

      {/* ================================================================
          ROW 1: Tool Authoring Spec (Left) + Registration Error Defense (Right)
         ================================================================ */}
      {/* Left Card: How to Write a Good Tool */}
      <rect x="16" y="10" width="436" height="168" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="22" width="114" height="21" rx="10.5" fill={accentSoft} />
      <text x="87" y="36" textAnchor="middle" fill={accent} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        1. 工具怎么写？
      </text>
      <text x="154" y="36.5" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        内置与 MCP 共用统一工具接口规范
      </text>

      <rect x="30" y="52" width="408" height="26" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="68.5" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        • 参数扁平 + enum 限死取值，对象显式声明 additionalProperties: false
      </text>
      <rect x="30" y="82" width="408" height="26" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="98.5" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        • 描述写清适用边界与格式单位；工具禁用时对应说明同步从提示词移除
      </text>
      <rect x="30" y="112" width="408" height="26" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="128.5" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        • 默认保守（Fail-Closed）：默认不可并发、有写副作用，按入参动态判定
      </text>
      <rect x="30" y="142" width="408" height="26" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="158.5" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        • 报错必须带可执行修改建议（返回 is_error 数据，绝不崩溃主循环）
      </text>

      {/* Right Card: What if Tool Registration / Schema is Wrong? */}
      <rect x="468" y="10" width="436" height="168" rx="16" fill="var(--color-bg-nested)" />
      <rect x="482" y="22" width="140" height="21" rx="10.5" fill={dangerSoft} />
      <text x="552" y="36" textAnchor="middle" fill={danger} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        2. 参数注册错了怎么办？
      </text>
      <text x="632" y="36.5" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
        启动期与加载期三道提前拦死
      </text>

      <rect x="482" y="52" width="408" height="36" rx="8" fill={dshSoft} />
      <text x="494" y="67" fill={dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        DSH · 注册当下立刻编译 Schema（绝不拖到线上 API 报 400）
      </text>
      <text x="494" y="81" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        混用 type/oneOf、漏写 additionalProperties、不支持关键字或空 enum 当场抛错
      </text>

      <rect x="482" y="93" width="408" height="36" rx="8" fill="var(--color-bg-surface)" />
      <text x="494" y="108" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        冲突与畸形 MCP 整批拒收（保护现有工具集）
      </text>
      <text x="494" y="122" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        同作用域重名/循环引入抛 ToolCompositionError；坏 MCP 清单拒收保留上一版
      </text>

      <rect x="482" y="134" width="408" height="34" rx="8" fill={ccSoft} />
      <text x="494" y="148.5" fill={cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        CC · Schema 缓存键必须拼入内容指纹（真实线上事故修复）
      </text>
      <text x="494" y="162" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        按 name 缓存同名不同参工具曾致错误率 5.4% → 51%，改用 name:schemaHash 根治
      </text>

      {/* ================================================================
          ROW 2: Runtime Two-Layer Argument Validation
         ================================================================ */}
      <rect x="16" y="190" width="888" height="164" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="202" width="138" height="21" rx="10.5" fill={warnSoft} />
      <text x="99" y="216" textAnchor="middle" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        3. 运行期怎么校验参数？
      </text>
      <text x="178" y="216.5" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        结构校验管“格式对不对”，业务校验管“现在能不能改”，失败转具体提示让模型自纠
      </text>

      {validationSteps.map((s, i) => (
        <g key={s.badge}>
          <rect x={s.x} y="232" width="194" height="110" rx="12" fill={s.fill} />
          <text x={s.x + 11} y="250" fill={s.color} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.badge}
          </text>
          <text x={s.x + 11} y="269" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 11} y="291" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • {s.line1}
          </text>
          <text x={s.x + 11} y="309" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • {s.line2}
          </text>
          <text x={s.x + 11} y="327" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
            • {s.line3}
          </text>
          {i < validationSteps.length - 1 && (
            <line
              x1={s.x + 194}
              y1="287"
              x2={validationSteps[i + 1].x - 5}
              y2="287"
              stroke={accent}
              strokeWidth="1.5"
              markerEnd={`url(#${arrAccent})`}
            />
          )}
        </g>
      ))}

      {/* ================================================================
          ROW 3: 5 Engineering Measures for Higher Tool-Calling Stability
         ================================================================ */}
      <rect x="16" y="366" width="888" height="158" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="378" width="146" height="21" rx="10.5" fill={okSoft} />
      <text x="103" y="392" textAnchor="middle" fill={ok} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        4. 怎么调用更稳定？
      </text>
      <text x="186" y="392.5" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        生产环境把模型工具调用一次成功率拉高的 5 项核心措施
      </text>

      {stabilityTips.map((t) => (
        <g key={t.num}>
          <rect x={t.x} y="408" width="164" height="104" rx="11" fill={t.fill} />
          <text x={t.x + 10} y="425" fill={t.color} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
            {t.num}
          </text>
          <text x={t.x + 10} y="443" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="800" fontFamily={FONT}>
            {t.title}
          </text>
          <text x={t.x + 10} y="463" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>
            {t.line1}
          </text>
          <text x={t.x + 10} y="480" fill="var(--color-text-secondary)" fontSize="8.2" fontFamily={FONT}>
            {t.line2}
          </text>
          <text x={t.x + 10} y="497" fill="var(--color-text-muted)" fontSize="8.1" fontFamily={FONT}>
            {t.line3}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   8.2 Tool Registration, Cache Stability, On-Demand Discovery & ToolStep (920 × 542)
   ========================================================================== */
export function ToolRegistryDiscoverySvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p03-r-cc-${uid}`;
  const arrDSH = `p03-r-dsh-${uid}`;

  const searchSteps = [
    {
      x: 30,
      badge: '① 本地发请求 · 服务端隐藏',
      title: '低频工具设为延迟加载',
      line1: '本地 tools[] 仍发全部 80 个',
      line2: '75 个设为 defer_loading: true',
      line3: 'API 服务端暂不放进模型上下文',
      fill: 'var(--color-bg-surface)',
      accentColor: cc,
    },
    {
      x: 252,
      badge: '② 模型看目录并搜索',
      title: '按纯名称目录选中并搜索',
      line1: 'ToolSearch("select:github_list")',
      line2: '先看极简纯名称目录，再按名/词搜',
      line3: '同时匹配名称、描述与 searchHint',
      fill: ccSoft,
      accentColor: cc,
    },
    {
      x: 474,
      badge: '③ 本地返回工具引用',
      title: '不改 tools[]，只返工具名',
      line1: '返回 { type: "tool_reference" }',
      line2: '不修改头部 tools[]，不放 Schema',
      line3: '原有前缀顺序保持不变',
      fill: 'var(--color-bg-surface)',
      accentColor: cc,
    },
    {
      x: 696,
      badge: '④ API 服务端展开定义',
      title: '在对话末尾展开完整定义',
      line1: '头部前缀缓存继续命中',
      line2: 'API 服务端按引用展开工具定义',
      line3: '模型立刻调用（需服务端支持）',
      fill: okSoft,
      accentColor: ok,
    },
  ];

  const stepTimeline = [
    {
      x: 386,
      w: 152,
      time: 't = 0s · 发请求前',
      title: '拍照锁定 v1 对象',
      line1: '记下发给模型的工具对象',
      line2: 'v1: read({ path })',
      fill: 'var(--color-bg-nested)',
      color: dsh,
    },
    {
      x: 556,
      w: 152,
      time: 't = 2s · 思考途中',
      title: '插件热更新为 v2',
      line1: '注册表换成新版对象',
      line2: 'v2: read({ file_path })',
      fill: warnSoft,
      color: warn,
    },
    {
      x: 726,
      w: 152,
      time: 't = 4s · 执行前核对',
      title: '对象引用不等 (===)',
      line1: '模型传了旧参 { path }',
      line2: '拦下报 UNKNOWN_TOOL',
      fill: dangerSoft,
      color: danger,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 542"
      className="h-auto w-full select-none"
      role="img"
      aria-label="工具注册、前缀缓存保护、按需展开与热更新快照机制图：对比全局排序击碎前缀缓存与 Claude Code 分区排序、ToolSearch 两轮延迟加载流转，以及 DeepSeek Harness 双层注册表、restrict 交集裁剪与 ToolStep 引用核对防热更新错配"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* ================================================================
          PANEL 1: Prefix Cache — Global Sort vs Partitioned Sort
         ================================================================ */}
      <rect x="16" y="10" width="888" height="142" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="22" width="98" height="21" rx="10.5" fill={ccSoft} />
      <text x="79" y="36" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="36.5" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        机制 1 · 分区排序保前缀缓存：为什么不能把内置工具和 MCP 混在一起按字母排？
      </text>

      {/* Left: Bad Global Sort */}
      <rect x="30" y="52" width="418" height="88" rx="12" fill="var(--color-bg-surface)" />
      <text x="42" y="70" fill={danger} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        反例：全局字母排序（中途接入新 MCP，插入中间击碎后面全部缓存）
      </text>
      <rect x="42" y="79" width="76" height="30" rx="7" fill={okSoft} />
      <text x="80" y="97.5" textAnchor="middle" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        Bash ✓
      </text>
      <rect x="124" y="79" width="76" height="30" rx="7" fill={okSoft} />
      <text x="162" y="97.5" textAnchor="middle" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={MONO}>
        Edit ✓
      </text>
      <rect x="206" y="79" width="110" height="30" rx="7" fill={warnSoft} />
      <text x="261" y="97.5" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="800" fontFamily={MONO}>
        + mcp__gh (新插)
      </text>
      <rect x="322" y="79" width="114" height="30" rx="7" fill={dangerSoft} />
      <text x="379" y="97.5" textAnchor="middle" fill={danger} fontSize="8.8" fontWeight="800" fontFamily={MONO}>
        Read/Grep ✕重算
      </text>
      <text x="42" y="128" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        前缀缓存按第 0 字节逐字比对：新工具插在中间，后面整段工具和系统提示词全失效
      </text>

      {/* Right: Good Partitioned Sort */}
      <rect x="472" y="52" width="418" height="88" rx="12" fill="var(--color-bg-surface)" />
      <text x="484" y="70" fill={ok} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        正解：assembleToolPool() 分区排序（内置在前、MCP 在后、同名内置优先）
      </text>
      <rect x="484" y="79" width="234" height="30" rx="7" fill={okSoft} />
      <text x="601" y="97.5" textAnchor="middle" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        Bash · Edit · Grep · Read (全命中 ✓)
      </text>
      <line x1="726" y1="76" x2="726" y2="112" stroke={cc} strokeWidth="2" strokeDasharray="3 2" />
      <rect x="734" y="79" width="144" height="30" rx="7" fill={ccSoft} />
      <text x="806" y="97.5" textAnchor="middle" fill={cc} fontSize="8.8" fontWeight="800" fontFamily={MONO}>
        mcp__gh · mcp__db
      </text>
      <text x="484" y="128" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        缓存断点设在内置块末尾：增删外部 MCP 只动后缀；uniqBy 保内置优先防覆盖
      </text>

      {/* ================================================================
          PANEL 2: Claude Code ToolSearch + defer_loading 2-Turn Flow
         ================================================================ */}
      <rect x="16" y="164" width="888" height="170" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="176" width="98" height="21" rx="10.5" fill={ccSoft} />
      <text x="79" y="190" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="190.5" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        机制 2 · ToolSearch + defer_loading 两轮按需展开：如何开局省 Token 又保住原有前缀？
      </text>

      {searchSteps.map((s, i) => (
        <g key={s.badge}>
          <rect x={s.x} y="206" width="194" height="114" rx="12" fill={s.fill} />
          <text x={s.x + 11} y="224" fill={s.accentColor} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
            {s.badge}
          </text>
          <text x={s.x + 11} y="243" fill="var(--color-text-primary)" fontSize="10.3" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 11} y="264" fill="var(--color-text-primary)" fontSize="8.7" fontFamily={MONO}>
            {s.line1}
          </text>
          <text x={s.x + 11} y="284" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            {s.line2}
          </text>
          <text x={s.x + 11} y="303" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
            {s.line3}
          </text>
          {i < searchSteps.length - 1 && (
            <line
              x1={s.x + 194}
              y1="263"
              x2={searchSteps[i + 1].x - 5}
              y2="263"
              stroke={cc}
              strokeWidth="1.6"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* ================================================================
          PANEL 3: DeepSeek Harness Two-Tier Registry + restrict + ToolStep
         ================================================================ */}
      <rect x="16" y="346" width="888" height="190" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="358" width="130" height="21" rx="10.5" fill={dshSoft} />
      <text x="95" y="372" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="372.5" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        机制 3 · 工具怎么存放与展示、怎么按 Agent 裁剪权限、怎么防热更新传错参数？
      </text>

      {/* Left: Two-tier Registry & restrict example */}
      <rect x="30" y="388" width="330" height="134" rx="12" fill="var(--color-bg-surface)" />
      <text x="42" y="407" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        ① 两层解耦（存放 vs 展示）+ ② 按 Agent 裁剪权限
      </text>
      <text x="42" y="426" fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={FONT}>
        • 30 个工具统一注册，换展示层即可切 Native(30个) ↔ PTC(1个)
      </text>
      <text x="42" y="444" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 给单个子 Agent 单独设限，不影响主 Agent，禁用即删提示词
      </text>
      <rect x="42" y="454" width="306" height="32" rx="8" fill={dshSoft} />
      <text x="195" y="468" textAnchor="middle" fill={dsh} fontSize="8.4" fontWeight="800" fontFamily={MONO}>
        角色 allow:[read,grep,bash] ∩ 临时 deny:[bash]
      </text>
      <text x="195" y="481" textAnchor="middle" fill={dsh} fontSize="8.4" fontWeight="800" fontFamily={MONO}>
        → 只剩 [read, grep]（多层规则只收紧、不放宽）
      </text>
      <text x="42" y="506" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        allow 拼错工具名立刻报错；deny 允许提前禁用未加载工具
      </text>

      {/* Right: ToolStep Timeline */}
      <rect x="374" y="388" width="516" height="134" rx="12" fill="var(--color-bg-surface)" />
      <text x="386" y="407" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        ③ ToolStep 单步快照：模型思考途中插件升级改了参数名，怎么防传错？
      </text>

      {stepTimeline.map((st, idx) => (
        <g key={st.time}>
          <rect x={st.x} y="418" width={st.w} height="90" rx="10" fill={st.fill} />
          <text x={st.x + 10} y="435" fill={st.color} fontSize="8.4" fontWeight="800" fontFamily={FONT}>
            {st.time}
          </text>
          <text x={st.x + 10} y="454" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={FONT}>
            {st.title}
          </text>
          <text x={st.x + 10} y="474" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
            {st.line1}
          </text>
          <text x={st.x + 10} y="493" fill={st.color} fontSize="8.4" fontWeight="700" fontFamily={MONO}>
            {st.line2}
          </text>
          {idx < stepTimeline.length - 1 && (
            <line
              x1={st.x + st.w}
              y1="463"
              x2={stepTimeline[idx + 1].x - 4}
              y2="463"
              stroke={dsh}
              strokeWidth="1.5"
              markerEnd={`url(#${arrDSH})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   8.3 Concurrency Scheduling, Write Barriers & Ordered Settlement (920 × 522)
   ========================================================================== */
export function ConcurrencyBarrierSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrDSH = `p03-cb-dsh-${uid}`;

  return (
    <svg
      viewBox="0 0 920 522"
      className="h-auto w-full select-none"
      role="img"
      aria-label="并发调度与写操作独占屏障时间轴对照图：用同一组 4 个读写混合调用对比传统串行、Claude Code 流式提前并发与 DeepSeek Harness 落盘后有界并发池、独占屏障及保序提交"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
      </defs>

      {/* Top Concrete Batch Scenario */}
      <rect x="16" y="10" width="888" height="34" rx="11" fill={warnSoft} />
      <text x="460" y="31" textAnchor="middle" fill={warn} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        同一批 4 个调用：[1] Read(old.ts · 3s)  →  [2] Read(pkg.json · 0.5s)  →  [3] Edit(app.ts · 独占 1s)  →  [4] Read(app.ts · 0.5s)
      </text>

      {/* ================================================================
          LANE 1: Naive Serial Baseline
         ================================================================ */}
      <rect x="16" y="54" width="888" height="72" rx="14" fill="var(--color-bg-nested)" />
      <rect x="30" y="64" width="96" height="20" rx="10" fill="var(--color-bg-subtle)" />
      <text x="78" y="77.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        基线 · 全串行
      </text>
      <text x="136" y="78" fill="var(--color-text-secondary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        等模型整条回复彻底说完，再逐个排队执行工具
      </text>

      {/* Timeline bars */}
      <rect x="30" y="92" width="330" height="24" rx="6" fill="var(--color-bg-subtle)" />
      <text x="195" y="107.5" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.9" fontWeight="700" fontFamily={FONT}>
        模型流式输出（6s）
      </text>
      <rect x="364" y="92" width="165" height="24" rx="6" fill={warnSoft} />
      <text x="446.5" y="107.5" textAnchor="middle" fill={warn} fontSize="8.7" fontWeight="700" fontFamily={MONO}>
        [1] 3s
      </text>
      <rect x="533" y="92" width="44" height="24" rx="6" fill={warnSoft} />
      <text x="555" y="107.5" textAnchor="middle" fill={warn} fontSize="8.5" fontWeight="700" fontFamily={MONO}>
        [2]
      </text>
      <rect x="581" y="92" width="66" height="24" rx="6" fill={dangerSoft} />
      <text x="614" y="107.5" textAnchor="middle" fill={danger} fontSize="8.7" fontWeight="700" fontFamily={MONO}>
        [3] 1s
      </text>
      <rect x="651" y="92" width="44" height="24" rx="6" fill={warnSoft} />
      <text x="673" y="107.5" textAnchor="middle" fill={warn} fontSize="8.5" fontWeight="700" fontFamily={MONO}>
        [4]
      </text>
      <rect x="760" y="92" width="130" height="24" rx="12" fill={dangerSoft} />
      <text x="825" y="107.5" textAnchor="middle" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        总耗时 ≈ 11.0s
      </text>

      {/* ================================================================
          LANE 2: Claude Code StreamingToolExecutor
         ================================================================ */}
      <rect x="16" y="138" width="888" height="162" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="149" width="98" height="21" rx="10.5" fill={ccSoft} />
      <text x="79" y="163" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="163.5" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        StreamingToolExecutor 流式抢跑：把只读 I/O 耗时直接藏进模型流式生成窗口里
      </text>

      {/* LLM Streaming bar */}
      <rect x="30" y="179" width="330" height="24" rx="6" fill={ccSoft} />
      <text x="195" y="194.5" textAnchor="middle" fill={cc} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        模型流式输出（6s）—— 刚闭合 tool_use 块立刻派发
      </text>

      {/* Overlapped [1] and [2] */}
      <rect x="140" y="208" width="165" height="22" rx="6" fill={okSoft} />
      <text x="222.5" y="222.5" textAnchor="middle" fill={ok} fontSize="8.6" fontWeight="800" fontFamily={MONO}>
        [1] Read(old.ts · 3s) 边生成边跑
      </text>
      <rect x="195" y="234" width="100" height="20" rx="6" fill={okSoft} />
      <text x="245" y="247" textAnchor="middle" fill={ok} fontSize="8.4" fontWeight="800" fontFamily={MONO}>
        [2] 0.5s 并行完成
      </text>

      {/* Barrier line at end of streaming */}
      <line x1="364" y1="176" x2="364" y2="256" stroke={warn} strokeWidth="2" strokeDasharray="3 2" />

      {/* [3] Exclusive Barrier & [4] After */}
      <rect x="372" y="205" width="118" height="28" rx="7" fill={warnSoft} />
      <text x="431" y="222.5" textAnchor="middle" fill={warn} fontSize="8.8" fontWeight="800" fontFamily={MONO}>
        [3] Edit 独占 1s
      </text>
      <rect x="496" y="205" width="96" height="28" rx="7" fill={ccSoft} />
      <text x="544" y="222.5" textAnchor="middle" fill={cc} fontSize="8.7" fontWeight="800" fontFamily={MONO}>
        [4] Read 0.5s
      </text>
      <rect x="602" y="205" width="144" height="28" rx="7" fill="var(--color-bg-surface)" />
      <text x="674" y="222.5" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={FONT}>
        FIFO 按 1→2→3→4 交付
      </text>

      <rect x="760" y="205" width="130" height="28" rx="14" fill={okSoft} />
      <text x="825" y="222.5" textAnchor="middle" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        总耗时 ≈ 7.5s
      </text>

      {/* CC Rules Footer Strip */}
      <rect x="30" y="264" width="860" height="26" rx="8" fill="var(--color-bg-surface)" />
      <text x="44" y="280.5" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        关键约束：默认 fail-closed 串行 · 流式不设固定并发上限（静态路径上限 10）· 仅 Bash 失败级联中止兄弟工具 · 流式重试须 discard() 中止在途子进程
      </text>

      {/* ================================================================
          LANE 3: DeepSeek Harness batch.ts Bounded Pool + Barrier
         ================================================================ */}
      <rect x="16" y="312" width="888" height="200" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="324" width="130" height="21" rx="10.5" fill={dshSoft} />
      <text x="95" y="338" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="338.5" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        batch.ts 确定性调度：整条回复落盘后再进入有界并发池，保证事件日志与离线回放一致
      </text>

      {/* Stage 1: Commit First */}
      <rect x="30" y="356" width="174" height="106" rx="11" fill="var(--color-bg-surface)" />
      <text x="42" y="374" fill={dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        1. 先整步落盘（不抢跑）
      </text>
      <text x="42" y="393" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        先拿确定 tool/call 序号
      </text>
      <text x="42" y="412" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        流式半路断线直接丢弃
      </text>
      <text x="42" y="429" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        绝不产生半截副作用
      </text>
      <text x="42" y="447" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        保证日志与回放严格对齐
      </text>

      <line x1="204" y1="409" x2="220" y2="409" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Stage 2: Rolling Pool + Head-of-line Commit */}
      <rect x="226" y="356" width="242" height="106" rx="11" fill={dshSoft} />
      <text x="238" y="374" fill={dsh} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        2. 写前有界并发池（上限 10）
      </text>
      <text x="238" y="393" fill="var(--color-text-primary)" fontSize="9.1" fontWeight="800" fontFamily={MONO}>
        [1] 3s  ||  [2] 0.5s → slots[1]
      </text>
      <text x="238" y="412" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        [2] 先跑完暂存 slots[1] 等待队头
      </text>
      <text x="238" y="429" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        等 [1] 到齐，committed 按 1→2 提交
      </text>
      <text x="238" y="447" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        Promise.race 腾出 1 空位即补第 11 个
      </text>

      <line x1="468" y1="409" x2="484" y2="409" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Stage 3: Exclusive Barrier */}
      <rect x="490" y="356" width="194" height="106" rx="11" fill={warnSoft} />
      <text x="502" y="374" fill={warn} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        3. 写操作独占屏障
      </text>
      <text x="502" y="393" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={MONO}>
        [3] Edit(app.ts) 独占
      </text>
      <text x="502" y="412" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        遇到独占调用立刻停止补池
      </text>
      <text x="502" y="429" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        绝不跳过 [3] 提前执行 [4]
      </text>
      <text x="502" y="447" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        避免 [4] 读到未修改的旧文件
      </text>

      <line x1="684" y1="409" x2="700" y2="409" stroke={dsh} strokeWidth="1.5" markerEnd={`url(#${arrDSH})`} />

      {/* Stage 4: New World + Cancellation Pairing */}
      <rect x="706" y="356" width="184" height="106" rx="11" fill={okSoft} />
      <text x="718" y="374" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        4. 写后并发 + 取消配对
      </text>
      <text x="718" y="393" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="800" fontFamily={MONO}>
        [4] Read(app.ts)
      </text>
      <text x="718" y="412" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        屏障落盘后再读最新磁盘状态
      </text>
      <text x="718" y="429" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        中途取消等在途工具全部停稳
      </text>
      <text x="718" y="447" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        未启动项补写合成结果保配对
      </text>

      {/* DSH Tradeoff Strip */}
      <rect x="30" y="474" width="860" height="26" rx="8" fill="var(--color-bg-surface)" />
      <text x="44" y="490.5" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        核心权衡：Claude Code 用“流式抢跑 + 可中止重试”压低单轮延迟；DeepSeek Harness 用“先落盘 + 有界并发保序”保证事件日志一致
      </text>
    </svg>
  );
}

/* ==========================================================================
   8.4 Programmatic Tool Calling (PTC) & Sandbox Guardrails (920 × 546)
   ========================================================================== */
export function PtcSandboxSvg() {
  const uid = useId().replace(/:/g, '');
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrDSH = `p03-ptc-dsh-${uid}`;
  const arrOk = `p03-ptc-ok-${uid}`;

  const gates = [
    {
      x: 30,
      badge: '约束 1 · 权限不降级',
      title: '子调用照走完整审批',
      line1: '每条 tools.* 分配子 ID 回宿主',
      line2: '照过 pre-execute 审批与 guard()',
      line3: '并发上限 10 与写操作屏障照旧',
      fill: 'var(--color-bg-surface)',
      color: dsh,
    },
    {
      x: 248,
      badge: '约束 2 · 防死循环终止',
      title: '超限直接终止子进程',
      line1: '默认 1024/分 × 2分 = 2,048 次',
      line2: '超限走取消通道终止，不抛异常',
      line3: '脚本写 try/catch 也无法绕过',
      fill: dangerSoft,
      color: danger,
    },
    {
      x: 466,
      badge: '约束 3 · 跨轮留变量',
      title: 'Scoped REPL 免重读磁盘',
      line1: '常驻子进程保留顶层变量与模块',
      line2: '下轮可直接复用上轮 logs 数组',
      line3: '支持重复 const 声明，堆上限 512M',
      fill: dshSoft,
      color: dsh,
    },
    {
      x: 684,
      badge: '约束 4 · 区别于 Shell',
      title: '为何不用 Bash 脚本代替',
      line1: 'Shell 放行后失去细粒度工具审批',
      line2: 'Shell 无法直接编排远程 MCP 服务',
      line3: 'PTC 保留结构化 JSON 与 Image 句柄',
      fill: warnSoft,
      color: warn,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 546"
      className="h-auto w-full select-none"
      role="img"
      aria-label="编程式工具调用 PTC 对照与沙箱约束图：上半部分对比 15 份日志场景下原生多轮调用与 PTC 单段脚本的往返次数和上下文开销，下半部分展示独立 OS 沙箱、IPC 回宿主审批、inspect 双通道过滤以及 4 项安全约束"
    >
      <defs>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrOk} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={ok} />
        </marker>
      </defs>

      {/* ================================================================
          TOP COMPARISON: 15 Log Files Ledger (Native vs PTC)
         ================================================================ */}
      {/* Left: Native Multi-Turn */}
      <rect x="16" y="10" width="432" height="196" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="22" width="136" height="21" rx="10.5" fill={warnSoft} />
      <text x="98" y="36" textAnchor="middle" fill={warn} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        原生 Tool Calling
      </text>
      <text x="176" y="36.5" fill="var(--color-text-primary)" fontSize="10.3" fontWeight="800" fontFamily={FONT}>
        场景：扫 15 份日志找报错最多的 3 行
      </text>

      <rect x="30" y="52" width="404" height="25" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="68" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        第 1 轮：调用 glob("logs/*.log") → 返回 15 个文件路径
      </text>
      <rect x="30" y="81" width="404" height="25" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="97" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        第 2 轮：并发读前 10 份日志 → 数万行原始日志全灌入对话窗口
      </text>
      <rect x="30" y="110" width="404" height="25" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="126" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        第 3 轮：并发读后 5 份日志 → 又有数万行原文永久堆在历史里
      </text>
      <rect x="30" y="139" width="404" height="25" rx="7" fill="var(--color-bg-surface)" />
      <text x="42" y="155" fill="var(--color-text-primary)" fontSize="8.8" fontFamily={FONT}>
        第 4 轮：模型读完几万字全文，靠概率统计输出 3 行结论
      </text>

      <rect x="30" y="170" width="404" height="26" rx="8" fill={dangerSoft} />
      <text x="232" y="186.5" textAnchor="middle" fill={danger} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        总账：4 次模型往返 + 数万 Token 一次性原始日志滞留上下文
      </text>

      {/* Right: DeepSeek Harness PTC */}
      <rect x="472" y="10" width="432" height="196" rx="16" fill="var(--color-bg-nested)" />
      <rect x="486" y="22" width="154" height="21" rx="10.5" fill={dshSoft} />
      <text x="563" y="36" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness · PTC
      </text>
      <text x="650" y="36.5" fill="var(--color-text-primary)" fontSize="10.3" fontWeight="800" fontFamily={FONT}>
        换根注册表，工具零改动生成 SDK
      </text>

      <rect x="486" y="52" width="404" height="26" rx="7" fill={dshSoft} />
      <text x="498" y="68.5" fill={dsh} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        工具表收口为唯一入口 run_code，内置与 MCP 自动生成 tools.* 类型声明
      </text>

      <rect x="486" y="83" width="404" height="54" rx="8" fill="var(--color-bg-surface)" />
      <text x="498" y="99" fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={MONO}>
        const files = await tools.glob(&#123; pattern: "logs/*.log" &#125;)
      </text>
      <text x="498" y="114" fill="var(--color-text-primary)" fontSize="8.7" fontWeight="700" fontFamily={MONO}>
        const logs = await Promise.all(files.map(f =&gt; tools.read(f)))
      </text>
      <text x="498" y="129" fill={ok} fontSize="8.7" fontWeight="800" fontFamily={MONO}>
        inspect(topErrors(logs, 3))  // 仅送回 3 行结论
      </text>

      <rect x="486" y="142" width="404" height="22" rx="6" fill="var(--color-bg-surface)" />
      <text x="498" y="156.5" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        第 2 次推理直接看见 inspect() 的 3 行结论即可给出最终答复
      </text>

      <rect x="486" y="170" width="404" height="26" rx="8" fill={okSoft} />
      <text x="688" y="186.5" textAnchor="middle" fill={ok} fontSize="9.1" fontWeight="800" fontFamily={FONT}>
        总账：压缩至 2 次推理 + 15 份原文留在沙箱内存，仅 3 行入窗
      </text>

      {/* ================================================================
          BOTTOM ARCHITECTURE: Sandbox Execution Loop + 4 Iron Gates
         ================================================================ */}
      <rect x="16" y="218" width="888" height="318" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="230" width="166" height="21" rx="10.5" fill={accentSoft} />
      <text x="113" y="244" textAnchor="middle" fill={accent} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        PTC 运行流程与四项约束
      </text>
      <text x="208" y="244.5" fill="var(--color-text-primary)" fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        模型写代码不是放任自流：代码在独立 OS 沙箱跑，每次调工具都回到宿主受控执行
      </text>

      {/* Loop Box 1: Isolated Node Child Process */}
      <rect x="30" y="262" width="256" height="114" rx="12" fill={dshSoft} />
      <text x="42" y="281" fill={dsh} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        1. 独立 Node 子进程 + OS 文件沙箱
      </text>
      <text x="42" y="301" fill="var(--color-text-primary)" fontSize="9" fontWeight="700" fontFamily={FONT}>
        绝不在主进程 eval()，防 OOM 或卡死宿主
      </text>
      <text x="42" y="320" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 强制套用 Session 级 OS 文件沙箱边界
      </text>
      <text x="42" y="338" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 禁用 eval / new Function / WebAssembly
      </text>
      <text x="42" y="356" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        • 进程异常退出发 state-lost 提醒重建变量
      </text>

      {/* IPC Bidirectional Arrow */}
      <line x1="288" y1="319" x2="332" y2="319" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} markerStart={`url(#${arrDSH})`} />
      <text x="310" y="308" textAnchor="middle" fill={dsh} fontSize="8.2" fontWeight="800" fontFamily={MONO}>
        IPC
      </text>

      {/* Loop Box 2: Host Pipeline Control */}
      <rect x="338" y="262" width="252" height="114" rx="12" fill="var(--color-bg-surface)" />
      <text x="350" y="281" fill={dsh} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        2. 宿主受控执行（不绕开任何规则）
      </text>
      <text x="350" y="301" fill="var(--color-text-primary)" fontSize="9" fontWeight="700" fontFamily={FONT}>
        tools.* 调用经控制通道回传宿主处理
      </text>
      <text x="350" y="320" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 分配子 ID &lt;parent&gt;:ptc:&lt;n&gt; 完整审计
      </text>
      <text x="350" y="338" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 统一串联本地 FS/Bash 与远程 MCP 工具
      </text>
      <text x="350" y="356" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        • 切换工作区根目录立即中止后续排队调用
      </text>

      {/* Arrow to Box 3 */}
      <line x1="590" y1="319" x2="628" y2="319" stroke={ok} strokeWidth="1.6" markerEnd={`url(#${arrOk})`} />

      {/* Loop Box 3: Dual Channel & inspect() */}
      <rect x="634" y="262" width="256" height="114" rx="12" fill={okSoft} />
      <text x="646" y="281" fill={ok} fontSize="9.3" fontWeight="800" fontFamily={FONT}>
        3. 双通道结果 + inspect() 过滤
      </text>
      <text x="646" y="301" fill="var(--color-text-primary)" fontSize="9" fontWeight="700" fontFamily={FONT}>
        脚本拿原始 JSON value，return 默认丢弃
      </text>
      <text x="646" y="320" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 推荐 inspect(...) 输出（原生 stdout 也捕获）
      </text>
      <text x="646" y="338" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        • 原结果直传 inspect() 自动保留原版格式
      </text>
      <text x="646" y="356" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        • 图片返回 Image 句柄，不 inspect 不烧 Token
      </text>

      {/* 4 Iron Gate Cards */}
      {gates.map((g) => (
        <g key={g.badge}>
          <rect x={g.x} y="390" width="206" height="132" rx="12" fill={g.fill} />
          <text x={g.x + 11} y="410" fill={g.color} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
            {g.badge}
          </text>
          <text x={g.x + 11} y="431" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {g.title}
          </text>
          <text x={g.x + 11} y="455" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • {g.line1}
          </text>
          <text x={g.x + 11} y="478" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • {g.line2}
          </text>
          <text x={g.x + 11} y="501" fill="var(--color-text-muted)" fontSize="8.5" fontFamily={FONT}>
            • {g.line3}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   8.5 Single Tool Execution Pipeline, Parameter Rules & Cancellation (920 × 456)
   ========================================================================== */
export function ToolExecutionPipelineSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p03-p-cc-${uid}`;
  const arrDSH = `p03-p-dsh-${uid}`;

  const ccStages = [
    {
      x: 30,
      w: 156,
      tag: '步骤 1 · 两阶段校验',
      title: '格式 + 业务语义',
      sub1: 'Zod 校验与类型强制',
      sub2: 'validateInput 查路径等',
      hi: false,
    },
    {
      x: 202,
      w: 184,
      tag: '步骤 2 · 并行预检与改参',
      title: '允许钩子改写入参',
      sub1: 'PreToolUse 可返 updatedInput',
      sub2: 'Bash 分类器同时并行预检',
      hi: true,
    },
    {
      x: 402,
      w: 152,
      tag: '步骤 3 · 权限裁决',
      title: '8 来源拒绝优先',
      sub1: 'deny > ask > allow',
      sub2: '连拒多次自动注入引导',
      hi: false,
    },
    {
      x: 570,
      w: 164,
      tag: '步骤 4 · 三级限流',
      title: '执行与防输出爆窗',
      sub1: '单条 >5万字落盘换预览',
      sub2: '单条≤10万Tok · 聚合≤20万字',
      hi: false,
    },
    {
      x: 750,
      w: 140,
      tag: '步骤 5 · 后置收尾',
      title: '成功 / 失败双钩子',
      sub1: 'PostToolUse / Failure',
      sub2: '异常转可读 is_error',
      hi: false,
      done: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 456"
      className="h-auto w-full select-none"
      role="img"
      aria-label="单次工具调用执行流水线与参数约束对照图：对比 Claude Code 允许前置钩子改写参数与三级输出限制，以及 DeepSeek Harness 准备执行收尾三阶段、五道关卡、参数只读冻结、不可绕过守卫和协作式取消"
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
      <text x="460" y="32" textAnchor="middle" fill={warn} fontSize="10.6" fontWeight="800" fontFamily={FONT}>
        核心分歧 · 模型发出 &#123; path: "auth.ts" &#125;：前置钩子能不能暗中改写成绝对路径？灵活纠偏 vs 日志审计严格对账
      </text>

      {/* Track A: Claude Code Sequential Pipeline */}
      <rect x="16" y="58" width="888" height="162" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="70" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="84.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="85" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        顺序执行流水线：PreToolUse 与 Bash 分类器并行，允许钩子返回 updatedInput 修正参数
      </text>

      {ccStages.map((s, i) => (
        <g key={s.tag}>
          <rect
            x={s.x}
            y="104"
            width={s.w}
            height="100"
            rx="12"
            fill={s.done ? okSoft : s.hi ? ccSoft : 'var(--color-bg-surface)'}
          />
          <text x={s.x + 10} y="123" fill={s.done ? ok : cc} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
            {s.tag}
          </text>
          <text x={s.x + 10} y="144" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 10} y="167" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
            {s.sub1}
          </text>
          <text x={s.x + 10} y="186" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
            {s.sub2}
          </text>
          {i < ccStages.length - 1 && (
            <line
              x1={s.x + s.w}
              y1="154"
              x2={ccStages[i + 1].x - 4}
              y2="154"
              stroke={cc}
              strokeWidth="1.5"
              markerEnd={`url(#${arrCC})`}
            />
          )}
        </g>
      ))}

      {/* Track B: DeepSeek Harness 3-Phase / 5-Gate Pipeline */}
      <rect x="16" y="232" width="888" height="214" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="244" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="258.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="259" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="800" fontFamily={FONT}>
        准备 → 执行 → 收尾三阶段（5 道关卡）：仅执行段并发，参数进门即深层只读冻结
      </text>

      {/* Phase 1: Prepare (Gates 1 & 2) */}
      <rect x="30" y="278" width="296" height="114" rx="12" fill={dshSoft} />
      <text x="44" y="297" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        阶段 1 · prepare（按原序串行）
      </text>
      <text x="44" y="317" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        关卡 1 · deepFreeze 冻参 + pre-execute 审批
      </text>
      <text x="44" y="334" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        禁止改写参数，确保日志、界面与执行一致
      </text>
      <text x="44" y="356" fill={danger} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        关卡 2 · ctx.tools.guard() 单向同步守卫
      </text>
      <text x="44" y="373" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        只能否决或弃权（无 allow），免审模式也绕不过
      </text>

      <line x1="326" y1="335" x2="346" y2="335" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Phase 2: Dispatch (Gate 3) */}
      <rect x="352" y="278" width="256" height="114" rx="12" fill="var(--color-bg-surface)" />
      <text x="366" y="297" fill={dsh} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        阶段 2 · dispatch（允许并发重叠）
      </text>
      <text x="366" y="317" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        关卡 3 · tools/execute 包装与双通道产出
      </text>
      <text x="366" y="336" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 中间件包装挂载独立超时与重试插件
      </text>
      <text x="366" y="354" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 产出 value（原始 JSON）供 PTC 使用
      </text>
      <text x="366" y="372" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        • 产出 content（渲染图文）供大模型阅读
      </text>

      <line x1="608" y1="335" x2="628" y2="335" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />

      {/* Phase 3: Complete (Gates 4 & 5) */}
      <rect x="634" y="278" width="256" height="114" rx="12" fill={okSoft} />
      <text x="648" y="297" fill={ok} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        阶段 3 · complete（按原序提交）
      </text>
      <text x="648" y="317" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="800" fontFamily={FONT}>
        关卡 4 · post-execute 后置处理
      </text>
      <text x="648" y="334" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        大结果存盘溢写、重复提醒、可 block 改错
      </text>
      <text x="648" y="356" fill={ok} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        关卡 5 · tools/result 只读事件通知
      </text>
      <text x="648" y="373" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        结果冻结后通知日志与监控，报错不伤主流程
      </text>

      {/* Cooperative Cancellation Strip */}
      <rect x="30" y="402" width="860" height="32" rx="9" fill={dangerSoft} />
      <text x="44" y="422" fill={danger} fontSize="8.9" fontWeight="800" fontFamily={FONT}>
        协作式取消：未进入 execute 被取消 → 返回 ABORTED_BEFORE_DISPATCH（无副作用）；已进入中途取消 → 等工具彻底停稳再强翻为 ABORTED
      </text>
    </svg>
  );
}

/* ==========================================================================
   8.6 Cross-Environment Execution & Remote Verification (920 × 524)
   ========================================================================== */
export function CrossEnvExecutionSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const warn = 'var(--color-warning)';
  const warnSoft = 'var(--color-warning-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrCC = `p03-env-cc-${uid}`;
  const arrDSH = `p03-env-dsh-${uid}`;
  const arrMuted = `p03-env-m-${uid}`;

  const tiers = [
    {
      x: 16,
      badge: '层级 1 · 本机进程沙箱',
      where: '仍在开发者本机',
      title: '限制目录写入与联网，防误伤宿主',
      line1: 'macOS Seatbelt / Linux bwrap·Landlock / Win ACL',
      line2: '工具直接跑在本机目录，只收紧文件系统与网络边界',
      highlight: false,
    },
    {
      x: 319,
      badge: '层级 2 · 本地 Git Worktree',
      where: '仍在开发者本机',
      title: '开独立分支目录并行改代码与验证',
      line1: '建 .claude/worktrees/<slug>，可配软链大目录',
      line2: '解决本机多分支并行改动冲突，并非切换到远端机器',
      highlight: false,
    },
    {
      x: 622,
      badge: '层级 3 · 跨主机远端验证',
      where: '切到远端主机 / 容器',
      title: '在远端测试机或云端容器跑真实环境',
      line1: '需要真实 Linux 依赖、测试库或隔离容器时启用',
      line2: '两套系统在这里分叉为“迁移整套会话”与“替换底层后端”',
      highlight: true,
    },
  ];

  return (
    <svg
      viewBox="0 0 920 524"
      className="h-auto w-full select-none"
      role="img"
      aria-label="跨环境执行与验证架构图：先区分本机进程沙箱、本地 Git Worktree 与跨主机远端验证三个层级，再对比 Claude Code 将整套会话部署至远端与 DeepSeek Harness 通过三层能力接口替换远端后端的实现路径"
    >
      <defs>
        <marker id={arrCC} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={cc} />
        </marker>
        <marker id={arrDSH} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill={dsh} />
        </marker>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top 3-Tier Scope Clarification */}
      {tiers.map((t) => (
        <g key={t.badge}>
          <rect
            x={t.x}
            y="10"
            width="282"
            height="98"
            rx="14"
            fill={t.highlight ? accentSoft : 'var(--color-bg-nested)'}
          />
          <rect
            x={t.x + 12}
            y="20"
            width="132"
            height="20"
            rx="10"
            fill={t.highlight ? 'var(--color-bg-nested)' : 'var(--color-bg-subtle)'}
          />
          <text
            x={t.x + 78}
            y="33.5"
            textAnchor="middle"
            fill={t.highlight ? accent : 'var(--color-text-primary)'}
            fontSize="9.2"
            fontWeight="800"
            fontFamily={FONT}
          >
            {t.badge}
          </text>
          <text
            x={t.x + 270}
            y="33.5"
            textAnchor="end"
            fill={t.highlight ? accent : 'var(--color-text-muted)'}
            fontSize="8.8"
            fontWeight="700"
            fontFamily={FONT}
          >
            {t.where}
          </text>
          <text
            x={t.x + 12}
            y="57"
            fill="var(--color-text-primary)"
            fontSize="10.4"
            fontWeight="800"
            fontFamily={FONT}
          >
            {t.title}
          </text>
          <text
            x={t.x + 12}
            y="76"
            fill="var(--color-text-secondary)"
            fontSize="8.9"
            fontFamily={FONT}
          >
            {t.line1}
          </text>
          <text
            x={t.x + 12}
            y="94"
            fill="var(--color-text-muted)"
            fontSize="8.8"
            fontFamily={FONT}
          >
            {t.line2}
          </text>
        </g>
      ))}

      {/* ================================================================
          TRACK A: Claude Code — Relocate Entire Session to Remote
         ================================================================ */}
      <rect x="16" y="122" width="888" height="178" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="134" width="98" height="22" rx="11" fill={ccSoft} />
      <text x="79" y="148.5" textAnchor="middle" fill={cc} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="140" y="149" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        路线 1 · 整套会话迁至远端执行：本地只保留控制前端与鉴权代理，远端原生直连磁盘和终端
      </text>

      {/* Local Machine Box */}
      <rect x="30" y="168" width="218" height="118" rx="12" fill="var(--color-bg-surface)" />
      <text x="44" y="187" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        本地终端（控制端）
      </text>
      <rect x="42" y="196" width="194" height="36" rx="8" fill="var(--color-bg-nested)" />
      <text x="52" y="211" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="700" fontFamily={FONT}>
        流式 UI 展示 + 本地权限确认弹窗
      </text>
      <text x="52" y="225" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        不执行远端文件或命令，只负责收发与审批
      </text>
      <rect x="42" y="240" width="194" height="36" rx="8" fill={ccSoft} />
      <text x="52" y="255" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={MONO}>
        SSHAuthProxy
      </text>
      <text x="52" y="269" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        模型 API 凭据留在本地，绝不落到远端磁盘
      </text>

      {/* Bidirectional Tunnel Arrows */}
      <line x1="252" y1="208" x2="452" y2="208" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} markerStart={`url(#${arrCC})`} />
      <rect x="262" y="186" width="180" height="18" rx="6" fill={ccSoft} />
      <text x="352" y="198.5" textAnchor="middle" fill={cc} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
        SSH stream-json / CCR WebSocket
      </text>
      <text x="352" y="222" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        传输消息流与 control_request 审批
      </text>

      <line x1="252" y1="258" x2="452" y2="258" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeDasharray="4 3" markerStart={`url(#${arrMuted})`} />
      <rect x="278" y="240" width="148" height="16" rx="6" fill="var(--color-bg-subtle)" />
      <text x="352" y="251.5" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.4" fontWeight="700" fontFamily={MONO}>
        ssh -R 反向转发隧道
      </text>
      <text x="352" y="274" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.3" fontFamily={FONT}>
        远端通过反向 Socket/TCP 借道本地鉴权
      </text>

      {/* Remote Host / CCR Box */}
      <rect x="458" y="168" width="432" height="118" rx="12" fill={ccSoft} />
      <text x="472" y="187" fill={cc} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        远端 SSH 主机 / 云端容器（CCR）
      </text>

      <rect x="472" y="196" width="184" height="78" rx="10" fill="var(--color-bg-nested)" />
      <text x="484" y="214" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        1. 探测并部署远端进程
      </text>
      <text x="484" y="232" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={MONO}>
        probeRemote → deployBinary
      </text>
      <text x="484" y="248" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        检测架构，缺失或版本不符则自动下发
      </text>
      <text x="484" y="264" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        CCR 模式则直接托管在云端容器内
      </text>

      <line x1="656" y1="235" x2="676" y2="235" stroke={cc} strokeWidth="1.6" markerEnd={`url(#${arrCC})`} />

      <rect x="682" y="196" width="194" height="78" rx="10" fill="var(--color-bg-nested)" />
      <text x="694" y="214" fill="var(--color-text-primary)" fontSize="9.5" fontWeight="800" fontFamily={FONT}>
        2. 远端运行完整 Agent 主循环
      </text>
      <text x="694" y="232" fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
        Read / Edit / Bash 直连远端磁盘
      </text>
      <text x="694" y="248" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
        工具代码零抽象层，保持本机原生延迟
      </text>
      <text x="694" y="264" fill="var(--color-text-muted)" fontSize="8.4" fontFamily={FONT}>
        需权限确认时沿通道回传给本地弹窗
      </text>

      {/* ================================================================
          TRACK B: DeepSeek Harness — Keep Harness Local, Swap Seam Providers
         ================================================================ */}
      <rect x="16" y="314" width="888" height="200" rx="16" fill="var(--color-bg-nested)" />
      <rect x="30" y="326" width="130" height="22" rx="11" fill={dshSoft} />
      <text x="95" y="340.5" textAnchor="middle" fill={dsh} fontSize="10.4" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="172" y="341" fill="var(--color-text-primary)" fontSize="11" fontWeight="800" fontFamily={FONT}>
        路线 2 · 主循环留在本机，靠三层能力接口（Seam）切换远端后端：上层工具零改动迁移
      </text>

      {/* Local Harness + Seam Box */}
      <rect x="30" y="360" width="424" height="140" rx="12" fill="var(--color-bg-surface)" />
      <text x="44" y="379" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        本地主机（保留 Harness 主循环、模型请求与 Session 事件日志）
      </text>

      {/* Layer 3: Consumer */}
      <rect x="42" y="388" width="194" height="50" rx="8" fill="var(--color-bg-nested)" />
      <text x="52" y="404" fill={dsh} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
        消费层（面向模型工具）
      </text>
      <text x="52" y="419" fill="var(--color-text-primary)" fontSize="9.2" fontWeight="700" fontFamily={MONO}>
        read / edit / bash / LSP / PTC
      </text>
      <text x="52" y="432" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        只调用 ctx.fs / ctx.subprocess 抽象接口
      </text>

      {/* Layer 1 & 2: Seam swap */}
      <rect x="42" y="444" width="194" height="46" rx="8" fill={dshSoft} />
      <text x="52" y="459" fill={dsh} fontSize="8.6" fontWeight="800" fontFamily={FONT}>
        后端实现插槽（*-local → *-ssh）
      </text>
      <text x="52" y="473" fill="var(--color-text-primary)" fontSize="8.5" fontWeight="700" fontFamily={MONO}>
        fs / subprocess / sandbox (-ssh)
      </text>
      <text x="52" y="485" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>
        替换底层配置即可迁移，上层工具零改动
      </text>

      {/* Multi-host Guard Box */}
      <rect x="246" y="388" width="196" height="102" rx="8" fill={dangerSoft} />
      <text x="256" y="405" fill={danger} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        多主机防静默回退闸口（实验插件）
      </text>
      <text x="256" y="422" fill="var(--color-text-primary)" fontSize="8.8" fontWeight="700" fontFamily={FONT}>
        prepare 阶段先解析目标主机
      </text>
      <text x="256" y="438" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        • 支持 switch / parameter / prefix 切换
      </text>
      <text x="256" y="454" fill="var(--color-text-secondary)" fontSize="8.1" fontFamily={FONT}>
        • 不兼容报 ENVIRONMENT_UNSUPPORTED
      </text>
      <text x="256" y="470" fill="var(--color-text-secondary)" fontSize="8.4" fontFamily={FONT}>
        • 绝不静默退回本机误改宿主文件
      </text>
      <text x="256" y="484" fill="var(--color-text-muted)" fontSize="8.1" fontFamily={FONT}>
        • 用过 worktree 后禁止再切换远端主机
      </text>

      {/* Middle Verified SSH Transport */}
      <line x1="456" y1="414" x2="644" y2="414" stroke={dsh} strokeWidth="1.6" markerEnd={`url(#${arrDSH})`} />
      <rect x="461" y="384" width="178" height="24" rx="7" fill={warnSoft} />
      <text x="550" y="399.5" textAnchor="middle" fill={warn} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
        建连强制校验 helperHash (SHA-256)
      </text>
      <text x="550" y="429" textAnchor="middle" fill="var(--color-text-primary)" fontSize="8.5" fontWeight="700" fontFamily={FONT}>
        OpenSSH 管理 RPC + 独立流转发
      </text>

      <line x1="456" y1="452" x2="644" y2="452" stroke={dsh} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${arrDSH})`} markerStart={`url(#${arrDSH})`} />
      <text x="550" y="468" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        每条 stdin/stdout 独立 Unix Socket
      </text>
      <text x="550" y="483" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        随机 256-bit TLS 认证，禁 Agent 转发
      </text>

      {/* Remote POSIX Host Box */}
      <rect x="650" y="360" width="240" height="140" rx="12" fill={dshSoft} />
      <text x="664" y="379" fill={dsh} fontSize="9.4" fontWeight="800" fontFamily={FONT}>
        远端 POSIX 主机（仅装轻量执行器）
      </text>
      <rect x="662" y="388" width="216" height="50" rx="8" fill="var(--color-bg-nested)" />
      <text x="672" y="405" fill="var(--color-text-primary)" fontSize="9.4" fontWeight="800" fontFamily={MONO}>
        ssh-helper-runtime
      </text>
      <text x="672" y="420" fill="var(--color-text-secondary)" fontSize="8.5" fontFamily={FONT}>
        无 Node 依赖单文件二进制，执行远端 FS/进程
      </text>
      <text x="672" y="433" fill="var(--color-text-muted)" fontSize="8.2" fontFamily={FONT}>
        命令受远端沙箱（如 bwrap）约束，缺则拒执行
      </text>

      <rect x="662" y="444" width="216" height="46" rx="8" fill={okSoft} />
      <text x="672" y="460" fill={ok} fontSize="8.8" fontWeight="800" fontFamily={FONT}>
        租期清理 + 断连绝不重放
      </text>
      <text x="672" y="474" fill="var(--color-text-secondary)" fontSize="8.3" fontFamily={FONT}>
        30s 心跳租期到期自动回收远端托管进程
      </text>
      <text x="672" y="486" fill="var(--color-text-muted)" fontSize="8.1" fontFamily={FONT}>
        断连如实报错，不自动重连以免重复写入
      </text>
    </svg>
  );
}

/* ==========================================================================
   8.7 MCP Ecosystem Integration & 5 Production Guardrails (920 × 558)
   ========================================================================== */
export function McpGovernanceSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const arrMuted = `p03-mcp-m-${uid}`;

  const transports = [
    {
      x: 16,
      badge: '方案 1 · 本地进程',
      proto: 'stdio 子进程通信',
      desc1: 'CC 与 DSH 均支持，零网络延迟直连本地工具',
      desc2: 'DSH 启动子进程前先剥离宿主敏感环境变量',
    },
    {
      x: 319,
      badge: '方案 2 · 远端网络',
      proto: 'Streamable HTTP / SSE / WS',
      desc1: 'DSH 收口为标准 streamable-http 远端接入',
      desc2: 'CC 同时覆盖 http、旧版 sse 与双向 WebSocket',
    },
    {
      x: 622,
      badge: '方案 3 · 生态与管理',
      proto: 'SDK · IDE · Proxy / Manager',
      desc1: 'CC 另含 sdk、sse-ide、ws-ide、claudeai-proxy',
      desc2: 'DSH 提供 mcp-manager 运行期动态增删启停服务',
    },
  ];

  const guardrails = [
    {
      y: 200,
      num: '防护 01',
      title: '准入与越权拦截',
      risk: '防恶意仓库配置投毒',
      cc1: '7 层配置作用域；项目 .mcp.json 必须经用户显式审批',
      cc2: '企业 managed-mcp.json 可按名 / 命令 / URL 强设白黑名单',
      dsh1: 'MCP 工具统一走 ctx.tools 审批与不可绕过的 guard() 守卫',
      dsh2: '服务器指令受 maxInstructionBytes (32KB) 上限限制，超限拒连',
    },
    {
      y: 270,
      num: '防护 02',
      title: '命名隔离防冲突',
      risk: '防重名顶替内置工具',
      cc1: '统一拼接 mcp__<server>__<tool> 规范化工具名',
      cc2: '工具池分区排序内置排前 + uniqBy 去重，MCP 绝不能覆盖内置',
      dsh1: '前缀强制取本地配置名，绝不信任远端 serverInfo.name',
      dsh2: '有损字符规范化追加 12 位 SHA-256 哈希；重复或冲突整批拒收',
    },
    {
      y: 340,
      num: '防护 03',
      title: '按需加载与截断',
      risk: '防多工具/大返回爆窗',
      cc1: '大量 MCP 标 defer_loading，由 ToolSearch 检出再展开',
      cc2: '单条输出默认上限 25,000 Token 就地截断，图片先压缩进预算',
      dsh1: 'toolLoading: on-demand 仅放精简目录 (≤160字) + load_tools',
      dsh2: '已加载工具仅对当前 Agent 生效，绝不污染子 Agent 或 Fork',
    },
    {
      y: 410,
      num: '防护 04',
      title: '鉴权与凭据脱敏',
      risk: '防密钥顺日志/报错外泄',
      cc1: '远程内置 OAuth 2.0 + PKCE，Token 存 Keychain 自动轮换',
      cc2: '支持企业 XAA (OIDC) 跨应用一次登录接入多个 MCP 服务',
      dsh1: 'stdio 剥离 KEY/PASSWORD/SECRET/TOKEN 与 DSH_* 环境变量',
      dsh2: '凭据与 OAuth 令牌在错误诊断与 isError 中自动打码 [redacted]',
    },
    {
      y: 480,
      num: '防护 05',
      title: '退避重连与原子替换',
      risk: '防断线卡死与残缺清单',
      cc1: '远程传输断线指数退避重连 (1s → 30s，最多 5 次)',
      cc2: 'HTTP 404 / JSON-RPC -32001 识别过期；stdio/sdk 不自动重连',
      dsh1: 'stdio 与 HTTP 均指数退避重连 (500ms → 30s，最多 10 次)',
      dsh2: '刷新清单整批原子替换；会话过期仅重发未执行请求，不重放未知调用',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 558"
      className="h-auto w-full select-none"
      role="img"
      aria-label="MCP 生态接入方案与五道生产防护图：上半部分展示本地 stdio、远端网络与生态编排三类接入方案，下半部分按准入拦截、命名隔离、按需加载、凭据脱敏、退避重连五道防护逐项对照 Claude Code 与 DeepSeek Harness 的真实实现"
    >
      <defs>
        <marker id={arrMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Transport Schemes Banner */}
      <rect x="16" y="10" width="888" height="24" rx="8" fill={accentSoft} />
      <text x="460" y="25.5" textAnchor="middle" fill={accent} fontSize="10" fontWeight="800" fontFamily={FONT}>
        第一层 · 三类 MCP 接入传输与编排方案（按外部服务部署位置选择）
      </text>

      {transports.map((tr) => (
        <g key={tr.badge}>
          <rect x={tr.x} y="42" width="282" height="96" rx="12" fill="var(--color-bg-nested)" />
          <rect x={tr.x + 12} y="51" width="106" height="19" rx="9.5" fill="var(--color-bg-subtle)" />
          <text
            x={tr.x + 65}
            y="64"
            textAnchor="middle"
            fill="var(--color-text-primary)"
            fontSize="8.8"
            fontWeight="800"
            fontFamily={FONT}
          >
            {tr.badge}
          </text>
          <text
            x={tr.x + 12}
            y="88"
            fill={accent}
            fontSize="9.8"
            fontWeight="800"
            fontFamily={MONO}
          >
            {tr.proto}
          </text>
          <text x={tr.x + 12} y="107" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {tr.desc1}
          </text>
          <text x={tr.x + 12} y="124" fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            {tr.desc2}
          </text>
        </g>
      ))}

      {/* Flow Divider into 5 Guardrails */}
      <line x1="157" y1="138" x2="157" y2="158" stroke="var(--color-text-muted)" strokeWidth="1.4" markerEnd={`url(#${arrMuted})`} />
      <line x1="460" y1="138" x2="460" y2="158" stroke="var(--color-text-muted)" strokeWidth="1.4" markerEnd={`url(#${arrMuted})`} />
      <line x1="763" y1="138" x2="763" y2="158" stroke="var(--color-text-muted)" strokeWidth="1.4" markerEnd={`url(#${arrMuted})`} />

      {/* Column Headers for 5 Guardrails */}
      <rect x="16" y="164" width="204" height="28" rx="9" fill={accentSoft} />
      <text x="118" y="182" textAnchor="middle" fill={accent} fontSize="10" fontWeight="800" fontFamily={FONT}>
        第二层 · 5 道生产防护关口
      </text>

      <rect x="234" y="164" width="326" height="28" rx="9" fill={ccSoft} />
      <text x="397" y="182" textAnchor="middle" fill={cc} fontSize="10" fontWeight="800" fontFamily={FONT}>
        Claude Code 具体防护
      </text>

      <rect x="574" y="164" width="330" height="28" rx="9" fill={dshSoft} />
      <text x="739" y="182" textAnchor="middle" fill={dsh} fontSize="10" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness 具体防护
      </text>

      {/* 5 Guardrail Rows */}
      {guardrails.map((g) => (
        <g key={g.num}>
          {/* Left Guardrail Label */}
          <rect x="16" y={g.y} width="204" height="62" rx="12" fill="var(--color-bg-nested)" />
          <rect x="26" y={g.y + 10} width="52" height="17" rx="8.5" fill={accentSoft} />
          <text x="52" y={g.y + 21.5} textAnchor="middle" fill={accent} fontSize="8.4" fontWeight="800" fontFamily={FONT}>
            {g.num}
          </text>
          <text x="86" y={g.y + 22} fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {g.title}
          </text>
          <text x="26" y={g.y + 46} fill="var(--color-text-muted)" fontSize="8.8" fontFamily={FONT}>
            {g.risk}
          </text>

          {/* CC Implementation */}
          <rect x="234" y={g.y} width="326" height="62" rx="12" fill="var(--color-bg-nested)" />
          <rect x="234" y={g.y} width="4" height="62" rx="2" fill={cc} />
          <text x="248" y={g.y + 25} fill="var(--color-text-primary)" fontSize="9.1" fontWeight="600" fontFamily={FONT}>
            • {g.cc1}
          </text>
          <text x="248" y={g.y + 46} fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • {g.cc2}
          </text>

          {/* DSH Implementation */}
          <rect x="574" y={g.y} width="330" height="62" rx="12" fill="var(--color-bg-nested)" />
          <rect x="574" y={g.y} width="4" height="62" rx="2" fill={dsh} />
          <text x="588" y={g.y + 25} fill="var(--color-text-primary)" fontSize="9.1" fontWeight="600" fontFamily={FONT}>
            • {g.dsh1}
          </text>
          <text x="588" y={g.y + 46} fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            • {g.dsh2}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==========================================================================
   8.6 Tool Result Handling, Large File Storage, Text/Image Limit & Cache Stability (920 × 556)
   ========================================================================== */
export function ToolResultStorageSvg() {
  const uid = useId().replace(/:/g, '');
  const cc = 'var(--color-brand-claude)';
  const ccSoft = 'var(--color-brand-claude-soft)';
  const dsh = 'var(--color-brand-deepseek)';
  const dshSoft = 'var(--color-brand-deepseek-soft)';
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const warn = 'var(--color-warning)';
  const ok = 'var(--color-success)';
  const okSoft = 'var(--color-success-soft)';

  const arrMuted = `p03-res-m-${uid}`;

  const flowSteps = [
    {
      x: 28,
      badge: '入口 · 工具返回值',
      title: '格式整理与空输出处理',
      line1: 'DSH 同时保留原始值与渲染文本',
      line2: '报错一律转 is_error 文本返回',
      line3: '空输出补默认提示防模型误停',
      fill: 'var(--color-bg-nested)',
      badgeBg: accentSoft,
      color: accent,
    },
    {
      x: 250,
      badge: '第 1 层 · 工具内截断',
      title: '工具自己先控制长度',
      line1: '列表：ItemRetainer 记省略条数',
      line2: '命令输出：留头尾且不切坏字符',
      line3: 'read 单独走 offset/limit 分页',
      fill: 'var(--color-bg-nested)',
      badgeBg: dshSoft,
      color: dsh,
    },
    {
      x: 472,
      badge: '第 2 层 · 存成文件',
      title: '结果太大就存文件留预览',
      line1: '完整原文存进会话私有文件',
      line2: '对话里只放预览和文件路径',
      line3: '写盘失败时保留原结果不丢数据',
      fill: 'var(--color-bg-nested)',
      badgeBg: ccSoft,
      color: cc,
    },
    {
      x: 694,
      badge: '闭环 · 按需读取与缓存',
      title: '模型按需再读 + 固定占位',
      line1: '需要细节时调 read / grep 查看',
      line2: '图片留路径供 read_image 查看',
      line3: '固定历史占位文本不破坏缓存',
      fill: 'var(--color-bg-nested)',
      badgeBg: okSoft,
      color: ok,
    },
  ];

  const ccCards = [
    {
      y: 222,
      h: 88,
      tag: '三个大小上限（防单条或并发结果撑爆窗口）',
      line1: '单条默认超过 50,000 字符存文件（工具可调小或设 Infinity 关闭）',
      line2: '单条最大上限 100,000 Token（约 400KB）',
      line3: '同轮并发结果总计上限 200,000 字符（超限时优先把最大几条存文件）',
    },
    {
      y: 322,
      h: 88,
      tag: '存文件格式、空输出与图片处理',
      line1: '路径：<sessionId>/tool-results/<tool_use_id>.txt 或 .json',
      line2: 'wx 模式写入；对话里换成 <persisted-output> 与前 2KB 预览',
      line3: '空输出补 (<toolName> completed with no output)；含图片时跳过存文件',
    },
    {
      y: 422,
      h: 100,
      tag: '保住前缀缓存：ContentReplacementState',
      line1: '用 seenIds 和 replacements 表记下当年发给模型的完整占位文本',
      line2: '写入会话记录持久化，重启恢复或 Fork 子 Agent 时直接查表重放',
      line3: '避免升级改模板或重新判断大小，导致历史消息变化、缓存全部失效',
    },
  ];

  const dshCards = [
    {
      y: 222,
      h: 88,
      tag: '拆成 3 个独立包 + 文字图片共用上限',
      line1: '存储接口（dsh-spill）+ 本地存储（dsh-spill-local）+ 裁剪策略',
      line2: '按 maxInlineTokens 合并计算文字估算 Token 与模型图片占用',
      line3: '只处理刚产生的新结果，不改动旧历史消息（不影响已有前缀缓存）',
    },
    {
      y: 322,
      h: 88,
      tag: '首尾各留一半 + 图片单独存附件 + 防死循环',
      line1: '扣掉提示语后首尾各留一半、中间插 [...]（方便直接看末尾报错）',
      line2: '图片单独存附件、结果文件只记路径（先 read 再调 read_image）',
      line3: '跳过 read 本身防死循环；PTC 脚本拿完整值，只裁剪日志与模型文本',
    },
    {
      y: 422,
      h: 100,
      tag: '安全保存与过期清理（dsh-spill-local）',
      line1: '存放在 <root>/session-<hash>/<random>-<safeName>（0700 目录）',
      line2: '转义文件名防路径穿越；open(..., "wx", 0o600) 防符号链接误写',
      line3: '启动时按 cleanupPeriodDays（默认 30 天）自动删除过期文件',
    },
  ];

  return (
    <svg
      viewBox="0 0 920 556"
      className="h-auto w-full select-none"
      role="img"
      aria-label="工具结果处理、大结果存文件、图文上限与缓存稳定架构对比图"
    >
      <defs>
        <marker
          id={arrMuted}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0,1 L7,4 L0,7 Z" fill="var(--color-text-muted)" />
        </marker>
      </defs>

      {/* Top Panel: Unified Result Pipeline */}
      <rect x="16" y="14" width="888" height="148" rx="16" fill="var(--color-bg-surface)" />
      <rect x="28" y="24" width="128" height="20" rx="10" fill={accentSoft} />
      <text x="92" y="37.5" textAnchor="middle" fill={accent} fontSize="9.2" fontWeight="800" fontFamily={FONT}>
        工具执行后的 4 步流程
      </text>
      <text x="168" y="37.5" fill="var(--color-text-secondary)" fontSize="9.5" fontWeight="600" fontFamily={FONT}>
        从工具返回结果到放进对话历史：空输出处理 → 工具内截断 → 大结果存文件 → 按需再读与缓存稳定
      </text>

      {flowSteps.map((s, idx) => (
        <g key={s.badge}>
          <rect x={s.x} y="54" width="198" height="96" rx="12" fill={s.fill} />
          <rect x={s.x + 10} y="63" width="118" height="17" rx="8.5" fill={s.badgeBg} />
          <text x={s.x + 69} y="74.5" textAnchor="middle" fill={s.color} fontSize="8.5" fontWeight="800" fontFamily={FONT}>
            {s.badge}
          </text>
          <text x={s.x + 12} y="96" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="800" fontFamily={FONT}>
            {s.title}
          </text>
          <text x={s.x + 12} y="113" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • {s.line1}
          </text>
          <text x={s.x + 12} y="128" fill="var(--color-text-secondary)" fontSize="8.6" fontFamily={FONT}>
            • {s.line2}
          </text>
          <text x={s.x + 12} y="143" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
            • {s.line3}
          </text>
          {idx < flowSteps.length - 1 && (
            <line
              x1={s.x + 200}
              y1="102"
              x2={s.x + 220}
              y2="102"
              stroke="var(--color-text-muted)"
              strokeWidth="1.4"
              markerEnd={`url(#${arrMuted})`}
            />
          )}
        </g>
      ))}

      {/* Bottom Left: Claude Code */}
      <rect x="16" y="176" width="436" height="364" rx="16" fill="var(--color-bg-surface)" />
      <rect x="30" y="188" width="90" height="22" rx="11" fill={ccSoft} />
      <text x="75" y="202.5" textAnchor="middle" fill={cc} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        Claude Code
      </text>
      <text x="130" y="202.5" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="800" fontFamily={FONT}>
        toolResultStorage.ts · 三个上限 + 固定占位
      </text>

      {ccCards.map((c) => (
        <g key={c.tag}>
          <rect x="30" y={c.y} width="408" height={c.h} rx="12" fill="var(--color-bg-nested)" />
          <rect x="30" y={c.y} width="4" height={c.h} rx="2" fill={cc} />
          <text x="44" y={c.y + 20} fill={cc} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            {c.tag}
          </text>
          <text x="44" y={c.y + 40} fill="var(--color-text-primary)" fontSize="8.8" fontWeight="600" fontFamily={FONT}>
            • {c.line1}
          </text>
          <text x="44" y={c.y + 59} fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • {c.line2}
          </text>
          <text x="44" y={c.y + 78} fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            • {c.line3}
          </text>
        </g>
      ))}

      {/* Bottom Right: DeepSeek Harness */}
      <rect x="468" y="176" width="436" height="364" rx="16" fill="var(--color-bg-surface)" />
      <rect x="482" y="188" width="116" height="22" rx="11" fill={dshSoft} />
      <text x="540" y="202.5" textAnchor="middle" fill={dsh} fontSize="9.8" fontWeight="800" fontFamily={FONT}>
        DeepSeek Harness
      </text>
      <text x="608" y="202.5" fill="var(--color-text-primary)" fontSize="10.5" fontWeight="800" fontFamily={FONT}>
        dsh-spill · 图文共用上限 + 首尾保留
      </text>

      {dshCards.map((c) => (
        <g key={c.tag}>
          <rect x="482" y={c.y} width="408" height={c.h} rx="12" fill="var(--color-bg-nested)" />
          <rect x="482" y={c.y} width="4" height={c.h} rx="2" fill={dsh} />
          <text x="496" y={c.y + 20} fill={dsh} fontSize="9.6" fontWeight="800" fontFamily={FONT}>
            {c.tag}
          </text>
          <text x="496" y={c.y + 40} fill="var(--color-text-primary)" fontSize="8.8" fontWeight="600" fontFamily={FONT}>
            • {c.line1}
          </text>
          <text x="496" y={c.y + 59} fill="var(--color-text-secondary)" fontSize="8.7" fontFamily={FONT}>
            • {c.line2}
          </text>
          <text x="496" y={c.y + 78} fill="var(--color-text-muted)" fontSize="8.7" fontFamily={FONT}>
            • {c.line3}
          </text>
        </g>
      ))}

      {/* Subtle Bottom Cross-Chapter Divider Note */}
      <text x="460" y="551" textAnchor="middle" fill={warn} fontSize="8.6" fontWeight="600" fontFamily={FONT}>
        分工说明：本节讲工具刚执行完时的结果处理与存文件；多轮之后历史旧结果的压缩与清理见第 07 章 7.2 节
      </text>
    </svg>
  );
}
