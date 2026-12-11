export type ClaudeCodeFoundationAspectId =
  | 'agent-first-loop'
  | 'agentic-search'
  | 'unified-tool-extension'
  | 'thin-harness-codesign';

interface SvgProps {
  aspectId: ClaudeCodeFoundationAspectId;
}

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="p00-cc-arr"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-brand-claude)" />
      </marker>
      <marker
        id="p00-muted-arr"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
      </marker>
    </defs>
  );
}

/** 01 Agent-first 极简主循环：编排式流程（Workflow / Plan-and-Execute）vs ReAct 单一闭环 */
function AgentFirstLoopSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="编排式架构（Workflow / Plan-and-Execute）与 ReAct 极简主循环对比图"
    >
      <ArrowDefs />

      {/* Top: Orchestrated Workflow / Plan-and-Execute (symmetric User Goal entry on left) */}
      <rect x="20" y="20" width="600" height="148" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="46" fill="var(--color-text-secondary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        编排式架构（Workflow / Plan-and-Execute）：代码预设执行路径
      </text>

      {/* Symmetric User Input box on top-left */}
      <rect x="38" y="66" width="96" height="50" rx="10" fill="var(--color-bg-surface)" />
      <text x="86" y="88" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        用户提需求
      </text>
      <text x="86" y="105" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
        输入任务
      </text>
      <line
        x1="134"
        y1="91"
        x2="152"
        y2="91"
        stroke="var(--color-text-muted)"
        strokeWidth="1.8"
        markerEnd="url(#p00-muted-arr)"
      />

      {[
        { x: 156, t: '意图路由' },
        { x: 270, t: '制定计划' },
        { x: 384, t: '逐步执行' },
        { x: 498, t: '反思校验' },
      ].map((node, i) => (
        <g key={node.t}>
          <rect x={node.x} y="66" width="96" height="50" rx="10" fill="var(--color-bg-surface)" />
          <text
            x={node.x + 48}
            y="95"
            textAnchor="middle"
            fill="var(--color-text-secondary)"
            fontSize="11"
            fontWeight="600"
            fontFamily={FONT}
          >
            {node.t}
          </text>
          {i < 3 && (
            <line
              x1={node.x + 96}
              y1="91"
              x2={node.x + 110}
              y2="91"
              stroke="var(--color-text-muted)"
              strokeWidth="1.8"
              markerEnd="url(#p00-muted-arr)"
            />
          )}
        </g>
      ))}

      <text x="38" y="146" fill="var(--color-text-muted)" fontSize="10.2" fontFamily={FONT}>
        步骤与分支由代码提前编排，适合流程固定的任务；遇开放式突发报错时较难自由变通
      </text>

      {/* Bottom: Claude Code Agent-first Simple Loop */}
      <rect x="20" y="190" width="600" height="310" rx="16" fill="var(--color-brand-claude-soft)" />
      <text x="38" y="218" fill="var(--color-brand-claude)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
        ReAct 单循环方案（思考 → 行动 → 观察）
      </text>
      <text x="602" y="218" textAnchor="end" fill="var(--color-brand-claude)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        while (true)
      </text>

      {/* User Input -> Loop */}
      <rect x="38" y="294" width="96" height="58" rx="12" fill="var(--color-bg-nested)" />
      <text x="86" y="319" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        用户提需求
      </text>
      <text x="86" y="337" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        输入任务
      </text>

      <line
        x1="134"
        y1="323"
        x2="164"
        y2="323"
        stroke="var(--color-brand-claude)"
        strokeWidth="2.2"
        markerEnd="url(#p00-cc-arr)"
      />

      {/* Loop container */}
      <rect x="168" y="242" width="302" height="176" rx="16" fill="var(--color-bg-nested)" />

      {/* Model node */}
      <rect x="190" y="262" width="116" height="68" rx="12" fill="var(--color-brand-claude)" />
      <text x="248" y="291" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily={FONT}>
        模型决策
      </text>
      <text x="248" y="310" textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="9.8" fontFamily={FONT}>
        思考下一步动作
      </text>

      {/* Tool node */}
      <rect x="334" y="262" width="116" height="68" rx="12" fill="var(--color-bg-surface)" />
      <text x="392" y="291" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        执行工具
      </text>
      <text x="392" y="310" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.8" fontFamily={FONT}>
        读 / 改 / 跑测试
      </text>

      {/* Forward arrow: Model -> Tool */}
      <line
        x1="306"
        y1="296"
        x2="330"
        y2="296"
        stroke="var(--color-brand-claude)"
        strokeWidth="2.2"
        markerEnd="url(#p00-cc-arr)"
      />

      {/* Return arrow: Tool -> Model (loop back) */}
      <path
        d="M 392 330 L 392 368 L 248 368 L 248 334"
        fill="none"
        stroke="var(--color-brand-claude)"
        strokeWidth="2.2"
        markerEnd="url(#p00-cc-arr)"
      />
      <rect x="262" y="354" width="116" height="26" rx="13" fill="var(--color-bg-nested)" />
      <rect x="266" y="356" width="108" height="22" rx="11" fill="var(--color-brand-claude-soft)" />
      <text x="320" y="370.5" textAnchor="middle" fill="var(--color-brand-claude)" fontSize="10" fontWeight="700" fontFamily={FONT}>
        带回结果 · 继续循环
      </text>

      {/* Guard badge inside loop */}
      <text x="320" y="404" textAnchor="middle" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        高危操作触发人工审批，其余全程由模型自主推进
      </text>

      {/* Exit: No tool call -> Done */}
      <line
        x1="470"
        y1="323"
        x2="500"
        y2="323"
        stroke="var(--color-brand-claude)"
        strokeWidth="2.2"
        markerEnd="url(#p00-cc-arr)"
      />

      <rect x="504" y="294" width="98" height="58" rx="12" fill="var(--color-bg-nested)" />
      <text x="553" y="319" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        循环结束
      </text>
      <text x="553" y="337" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        无工具调用即停
      </text>

      {/* Bottom punchline */}
      <rect x="38" y="438" width="564" height="42" rx="10" fill="var(--color-bg-nested)" />
      <text x="320" y="463" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="600" fontFamily={FONT}>
        核心原则：模型是大脑，代码不替它规划步骤，只提供执行环境与安全边界
      </text>
    </svg>
  );
}

/** 02 Agentic Search 替代 RAG：预建向量索引 vs 实时多轮自主搜索 */
function AgenticSearchSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="向量检索 RAG 与 Agentic Search 对比图"
    >
      <ArrowDefs />

      {/* Top: Vector RAG */}
      <rect x="20" y="20" width="600" height="156" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="46" fill="var(--color-text-secondary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        向量检索 RAG：提前切块建索引，按相似度召回片段
      </text>

      {[
        { x: 38, t: '切块分片' },
        { x: 182, t: '向量化' },
        { x: 326, t: '向量数据库' },
        { x: 470, t: 'Top-K 召回' },
      ].map((step, i) => (
        <g key={step.t}>
          <rect x={step.x} y="66" width="122" height="48" rx="10" fill="var(--color-bg-surface)" />
          <text
            x={step.x + 61}
            y="95"
            textAnchor="middle"
            fill="var(--color-text-secondary)"
            fontSize="11.5"
            fontWeight="600"
            fontFamily={FONT}
          >
            {step.t}
          </text>
          {i < 3 && (
            <line
              x1={step.x + 122}
              y1="90"
              x2={step.x + 140}
              y2="90"
              stroke="var(--color-text-muted)"
              strokeWidth="1.8"
              markerEnd="url(#p00-muted-arr)"
            />
          )}
        </g>
      ))}

      {[
        { x: 38, w: 176, t: '代码一改索引易过期' },
        { x: 228, w: 184, t: '切块容易打断跨文件语义' },
        { x: 426, w: 176, t: '需维护索引且有隐私顾虑' },
      ].map((pill) => (
        <g key={pill.t}>
          <rect x={pill.x} y="128" width={pill.w} height="30" rx="8" fill="var(--color-danger-soft)" />
          <text
            x={pill.x + pill.w / 2}
            y="147"
            textAnchor="middle"
            fill="var(--color-danger)"
            fontSize="10.2"
            fontWeight="600"
            fontFamily={FONT}
          >
            {pill.t}
          </text>
        </g>
      ))}

      {/* Bottom: Agentic Search */}
      <rect x="20" y="196" width="600" height="304" rx="16" fill="var(--color-brand-claude-soft)" />
      <text x="38" y="224" fill="var(--color-brand-claude)" fontSize="12.5" fontWeight="700" fontFamily={FONT}>
        实时搜索方案：模型直接调工具查代码
      </text>
      <text x="602" y="224" textAnchor="end" fill="var(--color-brand-claude)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        零向量库 · 直读磁盘
      </text>

      {/* Search Loop */}
      {[
        { x: 38, n: '01', tool: 'Glob', d: '定位目标文件' },
        { x: 184, n: '02', tool: 'Grep', d: '搜符号与引用' },
        { x: 330, n: '03', tool: 'Read', d: '按需读关键行' },
        { x: 476, n: '04', tool: 'Bash / 再搜', d: '跑测试或继续查' },
      ].map((s, i) => (
        <g key={s.n}>
          <rect x={s.x} y="250" width="126" height="84" rx="12" fill="var(--color-bg-nested)" />
          <text x={s.x + 14} y="274" fill="var(--color-brand-claude)" fontSize="10" fontWeight="700" fontFamily={MONO}>
            {s.n}
          </text>
          <text x={s.x + 14} y="296" fill="var(--color-text-primary)" fontSize="12.5" fontWeight="700" fontFamily={MONO}>
            {s.tool}
          </text>
          <text x={s.x + 14} y="317" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
            {s.d}
          </text>
          {i < 3 && (
            <line
              x1={s.x + 126}
              y1="292"
              x2={s.x + 142}
              y2="292"
              stroke="var(--color-brand-claude)"
              strokeWidth="2"
              markerEnd="url(#p00-cc-arr)"
            />
          )}
        </g>
      ))}

      {/* Iteration loopback arrow */}
      <path
        d="M 539 334 L 539 374 L 101 374 L 101 338"
        fill="none"
        stroke="var(--color-brand-claude)"
        strokeWidth="2"
        markerEnd="url(#p00-cc-arr)"
      />
      <rect x="228" y="361" width="184" height="26" rx="13" fill="var(--color-bg-nested)" />
      <text x="320" y="378" textAnchor="middle" fill="var(--color-brand-claude)" fontSize="10.2" fontWeight="700" fontFamily={FONT}>
        结果不够清晰 → 换关键词再查
      </text>

      {/* Bottom 3 clean benefits */}
      {[
        { x: 38, w: 176, t: '永远读最新代码', d: '无索引同步延迟' },
        { x: 228, w: 184, t: '上下文按需加载', d: '不把无关全文塞进窗口' },
        { x: 426, w: 176, t: '无整仓上传风险', d: '搜索全在本地完成' },
      ].map((b) => (
        <g key={b.t}>
          <rect x={b.x} y="410" width={b.w} height="68" rx="12" fill="var(--color-bg-nested)" />
          <text x={b.x + 14} y="436" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {b.t}
          </text>
          <text x={b.x + 14} y="458" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            {b.d}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** 03 统一工具接口扩展：所有来源收敛至同一 Tool 契约 + 清晰的外围扩展边界 */
function UnifiedToolExtensionSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="Claude Code 统一工具接口与外围扩展边界图"
    >
      <ArrowDefs />

      {/* Top: 3 tool sources */}
      <rect x="20" y="20" width="600" height="106" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="45" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        所有能力来源，统一实现同一套 Tool 契约
      </text>
      {[
        { x: 38, t: '内置工具', d: 'Bash · Edit · Grep' },
        { x: 230, t: '外部 MCP 服务', d: 'GitHub · DB · API' },
        { x: 422, t: '第三方插件工具', d: '自定义业务能力' },
      ].map((src) => (
        <g key={src.t}>
          <rect x={src.x} y="60" width="180" height="50" rx="10" fill="var(--color-bg-surface)" />
          <text x={src.x + 14} y="81" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {src.t}
          </text>
          <text x={src.x + 14} y="99" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
            {src.d}
          </text>
        </g>
      ))}

      {/* Converging arrows */}
      <line x1="128" y1="126" x2="260" y2="154" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p00-cc-arr)" />
      <line x1="320" y1="126" x2="320" y2="154" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p00-cc-arr)" />
      <line x1="512" y1="126" x2="380" y2="154" stroke="var(--color-brand-claude)" strokeWidth="2" markerEnd="url(#p00-cc-arr)" />

      {/* Middle: Unified Pipeline */}
      <rect x="20" y="158" width="600" height="132" rx="16" fill="var(--color-brand-claude-soft)" />
      <text x="38" y="185" fill="var(--color-brand-claude)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        统一 Tool 接口（src/Tool.ts）→ 不问来源，共走一条安全执行管线
      </text>

      {[
        { x: 38, t: '参数校验', d: 'Zod Schema' },
        { x: 184, t: '权限裁决', d: '只读 / 需确认' },
        { x: 330, t: '并发调度', d: '安全并发 / 独占' },
        { x: 476, t: '执行与渲染', d: '统一输出格式' },
      ].map((stage, i) => (
        <g key={stage.t}>
          <rect x={stage.x} y="204" width="126" height="66" rx="10" fill="var(--color-bg-nested)" />
          <text x={stage.x + 63} y="232" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
            {stage.t}
          </text>
          <text x={stage.x + 63} y="252" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
            {stage.d}
          </text>
          {i < 3 && (
            <line
              x1={stage.x + 126}
              y1="237"
              x2={stage.x + 142}
              y2="237"
              stroke="var(--color-brand-claude)"
              strokeWidth="2"
              markerEnd="url(#p00-cc-arr)"
            />
          )}
        </g>
      ))}

      {/* Bottom: Clear Boundary */}
      <rect x="20" y="312" width="600" height="188" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="338" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        清晰的扩展边界：外围可挂载，核心不开放替换
      </text>

      {/* Left: Open external slots */}
      <rect x="38" y="356" width="274" height="126" rx="12" fill="var(--color-success-soft)" />
      <text x="54" y="380" fill="var(--color-success)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        开放给用户的 4 类外围扩展
      </text>
      <text x="54" y="405" fill="var(--color-text-primary)" fontSize="10.4" fontFamily={FONT}>
        • Hooks — 代码级确定性拦截
      </text>
      <text x="54" y="427" fill="var(--color-text-primary)" fontSize="10.4" fontFamily={FONT}>
        • MCP — 接入外部系统与工具
      </text>
      <text x="54" y="449" fill="var(--color-text-primary)" fontSize="10.4" fontFamily={FONT}>
        • Skills / CLAUDE.md — 团队规范
      </text>
      <text x="54" y="471" fill="var(--color-text-primary)" fontSize="10.4" fontFamily={FONT}>
        • Subagent — 自定义子任务流程
      </text>

      {/* Right: Fixed core */}
      <rect x="328" y="356" width="274" height="126" rx="12" fill="var(--color-bg-surface)" />
      <text x="344" y="380" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
        固定不开放替换的核心层
      </text>
      <text x="344" y="405" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        • 主循环 query.ts 与会话引擎
      </text>
      <text x="344" y="427" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        • 上下文压缩策略与持久化格式
      </text>
      <text x="344" y="449" fill="var(--color-text-secondary)" fontSize="10.4" fontFamily={FONT}>
        • 底层模型通信协议
      </text>
      <text x="344" y="471" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
        换取：架构极简单、排查直线可达
      </text>
    </svg>
  );
}

/** 04 轻框架，紧贴模型优化：拒绝重脚手架 + 与原厂模型深度协同 */
function ThinHarnessCodesignSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="Claude Code 轻框架与紧贴模型优化对比图"
    >
      <ArrowDefs />

      {/* Top: Heavy scaffolding vs Thin harness */}
      <rect x="20" y="20" width="290" height="148" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="48" fill="var(--color-text-secondary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        重编排框架路线
      </text>
      <rect x="38" y="64" width="254" height="38" rx="10" fill="var(--color-bg-surface)" />
      <text x="165" y="87" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontFamily={FONT}>
        层层抽象 + 硬编码规则补模型短板
      </text>
      <text x="38" y="126" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        模型一升级，旧脚手架反而拖慢和限制能力
      </text>
      <text x="38" y="146" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
        为了兼容多模型，只能做最低公分母抽象
      </text>

      <rect x="330" y="20" width="290" height="148" rx="16" fill="var(--color-brand-claude-soft)" />
      <text x="348" y="48" fill="var(--color-brand-claude)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        轻框架路线（紧贴模型演进）
      </text>
      <rect x="348" y="64" width="254" height="38" rx="10" fill="var(--color-bg-nested)" />
      <text x="475" y="87" textAnchor="middle" fill="var(--color-brand-claude)" fontSize="10.5" fontWeight="700" fontFamily={FONT}>
        按“6 个月后的模型”设计，持续做减法
      </text>
      <text x="348" y="126" fill="var(--color-text-primary)" fontSize="10" fontFamily={FONT}>
        不写死工作流，随模型变强删掉旧约束工具
      </text>
      <text x="348" y="146" fill="var(--color-text-primary)" fontSize="10" fontFamily={FONT}>
        直接吃透原厂模型协议与缓存特性
      </text>

      {/* Middle: 4 Concrete Model x Runtime Co-design levers */}
      <rect x="20" y="190" width="600" height="218" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="218" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        紧贴 Claude 模型原生能力，换来的 4 项核心红利
      </text>

      {[
        {
          x: 38,
          y: 236,
          t: 'Prompt Cache 协议级协同',
          d: '静态前缀分段 + 服务端热缓存定向删旧结果',
        },
        {
          x: 330,
          y: 236,
          t: '流式工具预执行',
          d: '模型还在生成文本时，只读工具已并发执行',
        },
        {
          x: 38,
          y: 320,
          t: 'API 侧延迟加载工具',
          d: 'defer_loading 按需展开 Schema，省开局窗口',
        },
        {
          x: 330,
          y: 320,
          t: '提示词与工具描述联合调优',
          d: '由训练模型的同一团队打磨行为与安全分类器',
        },
      ].map((item) => (
        <g key={item.t}>
          <rect x={item.x} y={item.y} width="272" height="70" rx="12" fill="var(--color-bg-surface)" />
          <text x={item.x + 16} y={item.y + 27} fill="var(--color-brand-claude)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {item.t}
          </text>
          <text x={item.x + 16} y={item.y + 50} fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
            {item.d}
          </text>
        </g>
      ))}

      {/* Bottom: Clear Tradeoff */}
      <rect x="20" y="428" width="600" height="72" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="454" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        清晰权衡：极致单品体验 vs 多模型通用性
      </text>
      <text x="38" y="478" fill="var(--color-text-secondary)" fontSize="10.2" fontFamily={FONT}>
        强绑定 Claude 生态与单体结构，换来极低延迟与快速迭代；代价是难直接复用为多模型开放平台
      </text>
    </svg>
  );
}

export function ClaudeCodeFoundationSvg({ aspectId }: SvgProps) {
  switch (aspectId) {
    case 'agent-first-loop':
      return <AgentFirstLoopSvg />;
    case 'agentic-search':
      return <AgenticSearchSvg />;
    case 'unified-tool-extension':
      return <UnifiedToolExtensionSvg />;
    case 'thin-harness-codesign':
      return <ThinHarnessCodesignSvg />;
  }
}
