import type { AgentParadigmId } from './AgentParadigmsSvg';

export interface ParadigmDetailSvgProps {
  paradigmId: AgentParadigmId;
}

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="p00-para-accent"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-accent)" />
      </marker>
      <marker
        id="p00-para-claude"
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
        id="p00-para-ds"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-brand-deepseek)" />
      </marker>
      <marker
        id="p00-para-success"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-success)" />
      </marker>
      <marker
        id="p00-para-danger"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-danger)" />
      </marker>
      <marker
        id="p00-para-muted"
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

export function ParadigmDetailSvg({ paradigmId }: ParadigmDetailSvgProps) {
  const accent = 'var(--color-accent)';
  const accentSoft = 'var(--color-accent-soft)';
  const claude = 'var(--color-brand-claude)';
  const claudeSoft = 'var(--color-brand-claude-soft)';
  const deepseek = 'var(--color-brand-deepseek)';
  const deepseekSoft = 'var(--color-brand-deepseek-soft)';
  const success = 'var(--color-success)';
  const successSoft = 'var(--color-success-soft)';
  const danger = 'var(--color-danger)';
  const dangerSoft = 'var(--color-danger-soft)';

  /* 01 ReAct Loop */
  if (paradigmId === 'react-loop') {
    return (
      <svg
        viewBox="0 0 640 540"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="单主循环 ReAct Loop 连线架构图"
      >
        <ArrowDefs />

        {/* Main Loop Container */}
        <rect x="20" y="18" width="600" height="318" rx="18" fill={claudeSoft} />
        <text x="38" y="46" fill={claude} fontSize="12.5" fontWeight="700" fontFamily={FONT}>
          单主循环架构（ReAct Loop · Claude Code / Codex CLI）
        </text>
        <text x="602" y="46" textAnchor="end" fill={claude} fontSize="11" fontWeight="700" fontFamily={MONO}>
          while (hasToolCall)
        </text>

        {/* User Input */}
        <rect x="38" y="128" width="94" height="58" rx="12" fill="var(--color-bg-nested)" />
        <text x="85" y="153" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          用户提需求
        </text>
        <text x="85" y="171" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
          给定最终目标
        </text>

        <line x1="132" y1="157" x2="162" y2="157" stroke={claude} strokeWidth="2.2" markerEnd="url(#p00-para-claude)" />

        {/* Inner Loop Frame */}
        <rect x="166" y="72" width="306" height="198" rx="16" fill="var(--color-bg-nested)" />

        {/* Model Node */}
        <rect x="188" y="96" width="118" height="68" rx="12" fill={claude} />
        <text x="247" y="125" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily={FONT}>
          模型决策
        </text>
        <text x="247" y="144" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="9.6" fontFamily={FONT}>
          规划下一步动作
        </text>

        {/* Forward Arrow: Model -> Tool */}
        <line x1="306" y1="130" x2="332" y2="130" stroke={claude} strokeWidth="2.2" markerEnd="url(#p00-para-claude)" />

        {/* Tool Node */}
        <rect x="336" y="96" width="118" height="68" rx="12" fill="var(--color-bg-surface)" />
        <text x="395" y="125" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
          执行工具
        </text>
        <text x="395" y="144" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
          Grep / Read / Bash
        </text>

        {/* Return Loop Path: Tool -> Model */}
        <path
          d="M 395 164 L 395 212 L 247 212 L 247 168"
          fill="none"
          stroke={claude}
          strokeWidth="2.2"
          markerEnd="url(#p00-para-claude)"
        />
        <rect x="258" y="198" width="126" height="28" rx="14" fill="var(--color-bg-nested)" />
        <rect x="262" y="200" width="118" height="24" rx="12" fill={claudeSoft} />
        <text x="321" y="215.5" textAnchor="middle" fill={claude} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
          回写结果 · 继续循环
        </text>

        <text x="319" y="252" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.8" fontFamily={FONT}>
          无预定义流程图 · 遇报错看堆栈自主修正
        </text>

        {/* Exit Arrow -> Done */}
        <line x1="472" y1="157" x2="500" y2="157" stroke={claude} strokeWidth="2.2" markerEnd="url(#p00-para-claude)" />

        <rect x="504" y="128" width="98" height="58" rx="12" fill="var(--color-bg-nested)" />
        <text x="553" y="153" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          输出答复
        </text>
        <text x="553" y="171" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
          无工具调用即停
        </text>

        {/* Footer note inside top container */}
        <text x="320" y="312" textAnchor="middle" fill={claude} fontSize="10.2" fontWeight="600" fontFamily={FONT}>
          核心壁垒不在 while 循环本身，而在下方支撑循环长期稳定跑通的三道外围工程
        </text>

        {/* Vertical dashed connectors from 3 support pillars into the loop */}
        <line x1="120" y1="382" x2="120" y2="340" stroke="var(--color-text-muted)" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#p00-para-muted)" />
        <line x1="320" y1="382" x2="320" y2="340" stroke="var(--color-text-muted)" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#p00-para-muted)" />
        <line x1="520" y1="382" x2="520" y2="340" stroke="var(--color-text-muted)" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#p00-para-muted)" />

        {/* Bottom: 3 Engineering Pillars */}
        <rect x="20" y="384" width="600" height="136" rx="18" fill="var(--color-bg-nested)" />
        {[
          { x: 36, t: '上下文与缓存', l1: '5 级渐进压缩', l2: '锁死前缀缓存省费' },
          { x: 236, t: '强原子工具箱', l1: 'Glob / Grep / Read', l2: '直读最新代码零过时' },
          { x: 436, t: '权限与沙箱', l1: '高危命令触发审批', l2: '高自主同时守红线' },
        ].map((b) => (
          <g key={b.t}>
            <rect x={b.x} y="404" width="168" height="96" rx="12" fill="var(--color-bg-surface)" />
            <text x={b.x + 84} y="432" textAnchor="middle" fill={claude} fontSize="11.5" fontWeight="700" fontFamily={FONT}>
              {b.t}
            </text>
            <text x={b.x + 84} y="458" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10" fontWeight="600" fontFamily={FONT}>
              {b.l1}
            </text>
            <text x={b.x + 84} y="478" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
              {b.l2}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  /* 02 Microkernel + Event Sourcing */
  if (paradigmId === 'microkernel') {
    return (
      <svg
        viewBox="0 0 640 540"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="插件微内核与事件溯源连线架构图"
      >
        <ArrowDefs />

        {/* Top: Multi-client Surfaces */}
        <rect x="20" y="16" width="600" height="98" rx="16" fill="var(--color-bg-nested)" />
        <text x="38" y="40" fill="var(--color-text-secondary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          上层多端交互壳（共享同一内核 · 只消费事件流）
        </text>
        {[
          { x: 38, t: 'CLI 终端' },
          { x: 232, t: 'Web / 桌面端' },
          { x: 426, t: 'IDE 插件 / API' },
        ].map((c) => (
          <g key={c.t}>
            <rect x={c.x} y="54" width="176" height="44" rx="10" fill="var(--color-bg-surface)" />
            <text x={c.x + 88} y="80" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
              {c.t}
            </text>
          </g>
        ))}

        {/* Bidirectional arrows: Clients <-> Microkernel */}
        {[126, 320, 514].map((cx) => (
          <line
            key={cx}
            x1={cx}
            y1="114"
            x2={cx}
            y2="146"
            stroke={deepseek}
            strokeWidth="2"
            markerStart="url(#p00-para-ds)"
            markerEnd="url(#p00-para-ds)"
          />
        ))}

        {/* Middle: Microkernel Plugin Bus */}
        <rect x="20" y="150" width="600" height="200" rx="18" fill={deepseekSoft} />
        <text x="38" y="176" fill={deepseek} fontSize="12" fontWeight="700" fontFamily={FONT}>
          插件微内核（Cordis · 连主循环本身也是可替换插件）
        </text>

        {[
          { x: 38, t: '主循环', sub: 'agentLoop' },
          { x: 152, t: '模型适配', sub: 'llm' },
          { x: 266, t: '工具总台', sub: 'tools' },
          { x: 380, t: '审批安全', sub: 'approval' },
          { x: 494, t: '记忆压缩', sub: 'compact' },
        ].map((p) => (
          <g key={p.t}>
            <rect x={p.x} y="192" width="106" height="58" rx="11" fill="var(--color-bg-nested)" />
            <text x={p.x + 53} y="218" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
              {p.t}
            </text>
            <text x={p.x + 53} y="236" textAnchor="middle" fill={deepseek} fontSize="9.5" fontFamily={MONO}>
              {p.sub}
            </text>
            <line
              x1={p.x + 53}
              y1="250"
              x2={p.x + 53}
              y2="282"
              stroke={deepseek}
              strokeWidth="1.8"
              markerEnd="url(#p00-para-ds)"
            />
          </g>
        ))}

        {/* Core Dependency Bus Bar */}
        <rect x="38" y="286" width="564" height="48" rx="12" fill={deepseek} />
        <text x="320" y="314" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          共享依赖注入总线 + 生命周期钩子（热卸载自动清理，零残留）
        </text>

        {/* Dual arrows: Bus <-> Event Sourcing (labels cleanly beside arrows, zero overlap) */}
        <line x1="150" y1="350" x2="150" y2="386" stroke={deepseek} strokeWidth="2" markerEnd="url(#p00-para-ds)" />
        <rect x="160" y="359" width="126" height="20" rx="10" fill="var(--color-bg-surface)" />
        <text x="223" y="372.5" textAnchor="middle" fill={deepseek} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
          每步只追加写入事件
        </text>

        <line x1="366" y1="386" x2="366" y2="354" stroke={success} strokeWidth="2" markerEnd="url(#p00-para-success)" />
        <rect x="376" y="359" width="128" height="20" rx="10" fill="var(--color-bg-surface)" />
        <rect x="376" y="359" width="128" height="20" rx="10" fill={successSoft} />
        <text x="440" y="372.5" textAnchor="middle" fill={success} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
          派生压缩视图给模型
        </text>

        {/* Bottom: Append-only Log -> Surface */}
        <rect x="20" y="390" width="600" height="134" rx="18" fill="var(--color-bg-nested)" />
        <text x="38" y="416" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          事件溯源双视图：原始日志永不删改，模型上下文按需派生
        </text>

        {/* Append-only sequence with arrows */}
        {[
          { x: 38, t: '#1 用户输入' },
          { x: 158, t: '#2 模型输出' },
          { x: 278, t: '#3 工具结果' },
          { x: 398, t: '#4 +只追加…' },
        ].map((ev, i) => (
          <g key={ev.t}>
            <rect x={ev.x} y="432" width="100" height="36" rx="9" fill="var(--color-bg-surface)" />
            <text x={ev.x + 50} y="454" textAnchor="middle" fill={deepseek} fontSize="9.8" fontWeight="700" fontFamily={FONT}>
              {ev.t}
            </text>
            {i < 3 && (
              <line
                x1={ev.x + 100}
                y1="450"
                x2={ev.x + 116}
                y2="450"
                stroke={deepseek}
                strokeWidth="1.8"
                markerEnd="url(#p00-para-ds)"
              />
            )}
          </g>
        ))}

        {/* Arrow to Surface Box */}
        <line x1="498" y1="450" x2="516" y2="450" stroke={success} strokeWidth="2" markerEnd="url(#p00-para-success)" />
        <rect x="520" y="430" width="84" height="40" rx="10" fill={successSoft} />
        <text x="562" y="447" textAnchor="middle" fill={success} fontSize="10" fontWeight="700" fontFamily={FONT}>
          Surface
        </text>
        <text x="562" y="462" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.8" fontFamily={FONT}>
          派生视图
        </text>

        <text x="38" y="504" fill="var(--color-text-muted)" fontSize="10" fontFamily={FONT}>
          原始日志支持 SQLite FTS5 精确检索与崩溃恢复；Surface 视图负责裁剪压缩后喂给模型
        </text>
      </svg>
    );
  }

  /* 03 LangGraph StateGraph */
  if (paradigmId === 'state-graph') {
    return (
      <svg
        viewBox="0 0 640 540"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="LangGraph 显式有向状态图连线架构图"
      >
        <ArrowDefs />

        {/* Top: Shared State Board */}
        <rect x="20" y="16" width="600" height="68" rx="16" fill={accentSoft} />
        <rect x="36" y="28" width="96" height="22" rx="9" fill={accent} />
        <text x="84" y="42.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily={FONT}>
          全局共享 State
        </text>
        <text x="142" y="43" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          每个节点读取 State 并只返回局部字段更新
        </text>
        <text x="36" y="69" fill={accent} fontSize="10" fontWeight="600" fontFamily={MONO}>
          {'{ order_id, amount, risk_level, approved, messages[] }'}
        </text>

        {/* Dashed Read/Write State arrows */}
        <line x1="204" y1="84" x2="204" y2="128" stroke={accent} strokeWidth="1.5" strokeDasharray="4 3" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />
        <line x1="364" y1="84" x2="364" y2="128" stroke={accent} strokeWidth="1.5" strokeDasharray="4 3" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />

        {/* Main Directed Graph Canvas */}
        <rect x="20" y="104" width="600" height="316" rx="18" fill="var(--color-bg-nested)" />
        <text x="38" y="126" fill="var(--color-text-secondary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
          显式有向状态图（StateGraph · 代码写死必经路径与条件分支）
        </text>

        {/* Row 1: START -> Node 1 -> Node 2 -> Diamond Decision */}
        <rect x="38" y="148" width="68" height="46" rx="23" fill="var(--color-bg-surface)" />
        <text x="72" y="175" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10.5" fontWeight="700" fontFamily={MONO}>
          START
        </text>
        <line x1="106" y1="171" x2="134" y2="171" stroke={accent} strokeWidth="2.2" markerEnd="url(#p00-para-accent)" />

        <rect x="138" y="144" width="132" height="54" rx="12" fill="var(--color-bg-surface)" />
        <text x="204" y="168" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
          查订单 Node
        </text>
        <text x="204" y="185" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.4" fontFamily={FONT}>
          纯代码工具 · 零幻觉
        </text>
        <line x1="270" y1="171" x2="294" y2="171" stroke={accent} strokeWidth="2.2" markerEnd="url(#p00-para-accent)" />

        <rect x="298" y="144" width="132" height="54" rx="12" fill={accent} />
        <text x="364" y="168" textAnchor="middle" fill="#FFFFFF" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
          风险评估 LLM
        </text>
        <text x="364" y="185" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="9.4" fontFamily={FONT}>
          只做局部判断
        </text>
        <line x1="430" y1="171" x2="458" y2="171" stroke={accent} strokeWidth="2.2" markerEnd="url(#p00-para-accent)" />

        {/* Conditional Edge Diamond */}
        <polygon points="520,136 582,171 520,206 458,171" fill={accentSoft} stroke={accent} strokeWidth="1.8" />
        <text x="520" y="168" textAnchor="middle" fill={accent} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
          条件边
        </text>
        <text x="520" y="183" textAnchor="middle" fill={accent} fontSize="9.2" fontFamily={FONT}>
          金额 / 风险
        </text>

        {/* Branch A (Auto path): Clean 90-degree orthogonal rail */}
        <path d="M 520 206 L 520 226 L 148 226 L 148 248" fill="none" stroke={success} strokeWidth="2" markerEnd="url(#p00-para-success)" />
        <rect x="238" y="213" width="104" height="24" rx="12" fill="var(--color-bg-nested)" />
        <rect x="242" y="215" width="96" height="20" rx="10" fill={successSoft} />
        <text x="290" y="228.5" textAnchor="middle" fill={success} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
          ≤ 500 自动放行
        </text>

        <rect x="76" y="252" width="144" height="54" rx="12" fill={successSoft} />
        <text x="148" y="276" textAnchor="middle" fill={success} fontSize="11.2" fontWeight="700" fontFamily={FONT}>
          自动退款 Node
        </text>
        <text x="148" y="293" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
          直接调支付接口
        </text>

        <path d="M 148 306 L 148 400 L 544 400 L 544 388" fill="none" stroke={success} strokeWidth="2" markerEnd="url(#p00-para-success)" />

        {/* Branch B (HITL Interrupt path): Orthogonal right rail into interrupt() */}
        <path d="M 520 206 L 520 279 L 450 279" fill="none" stroke={danger} strokeWidth="2.2" markerEnd="url(#p00-para-danger)" />
        <rect x="458" y="234" width="124" height="24" rx="12" fill="var(--color-bg-nested)" />
        <rect x="462" y="236" width="116" height="20" rx="10" fill={dangerSoft} />
        <text x="520" y="249.5" textAnchor="middle" fill={danger} fontSize="9.3" fontWeight="700" fontFamily={FONT}>
          &gt; 500 高危需审批
        </text>

        <rect x="280" y="252" width="166" height="54" rx="12" fill={dangerSoft} stroke={danger} strokeWidth="1.4" />
        <text x="363" y="275" textAnchor="middle" fill={danger} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
          interrupt() 挂起审批
        </text>
        <text x="363" y="292" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
          释放进程 · 可等数天
        </text>

        {/* Resume arrow from interrupt -> Exec Refund -> END */}
        <line x1="363" y1="306" x2="363" y2="334" stroke={accent} strokeWidth="2" markerEnd="url(#p00-para-accent)" />
        <rect x="278" y="338" width="170" height="48" rx="12" fill="var(--color-bg-surface)" />
        <text x="363" y="359" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
          审批通过 → 执行退款
        </text>
        <text x="363" y="376" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
          resume() 原地续跑不重查
        </text>
        <line x1="448" y1="362" x2="492" y2="362" stroke={success} strokeWidth="2.2" markerEnd="url(#p00-para-success)" />

        {/* END node */}
        <rect x="496" y="340" width="96" height="44" rx="22" fill={success} />
        <text x="544" y="366" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily={MONO}>
          END
        </text>

        {/* Checkpoint Bidirectional Persistence Link */}
        <line x1="210" y1="420" x2="210" y2="452" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />
        <line x1="430" y1="420" x2="430" y2="452" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />

        {/* Bottom: Checkpointer Persistence Layer */}
        <rect x="20" y="456" width="600" height="66" rx="16" fill={accentSoft} />
        <text x="320" y="482" textAnchor="middle" fill={accent} fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          Checkpointer 持久化快照（每步自动落库）
        </text>
        <text x="320" y="504" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
          支持：断点续跑 · 人工审批挂起恢复（HITL） · 任意历史节点时间旅行回放
        </text>
      </svg>
    );
  }

  /* 04 CrewAI & AutoGen */
  if (paradigmId === 'role-multi-agent') {
    return (
      <svg
        viewBox="0 0 640 540"
        className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
        role="img"
        aria-label="CrewAI 与 AutoGen 多角色协作连线架构图"
      >
        <ArrowDefs />

        {/* Top Zone: CrewAI Flows + Crews */}
        <rect x="20" y="16" width="600" height="292" rx="18" fill={accentSoft} />
        <text x="38" y="42" fill={accent} fontSize="12" fontWeight="700" fontFamily={FONT}>
          CrewAI 架构：外层 Flow 控骨架 + 内层 Crew 角色协作
        </text>

        {/* Flow Outer Left -> Crew Container -> Flow Outer Right */}
        <rect x="36" y="132" width="84" height="60" rx="12" fill="var(--color-bg-nested)" />
        <text x="78" y="157" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
          抓数据
        </text>
        <text x="78" y="175" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
          纯代码 Flow
        </text>
        <line x1="120" y1="162" x2="146" y2="162" stroke={accent} strokeWidth="2.2" markerEnd="url(#p00-para-accent)" />

        {/* Inner Crew Container */}
        <rect x="150" y="58" width="340" height="232" rx="16" fill="var(--color-bg-nested)" stroke={accent} strokeWidth="1.4" strokeDasharray="5 3" />
        <text x="166" y="79" fill={accent} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
          ResearchCrew 角色小组（支持两种协作拓扑）
        </text>

        {/* Mode A: Sequential Pipeline */}
        <rect x="164" y="90" width="312" height="74" rx="11" fill="var(--color-bg-surface)" />
        <text x="176" y="108" fill="var(--color-text-secondary)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
          模式 A · Sequential（顺序接力）
        </text>
        {[
          { x: 176, t: '研究员' },
          { x: 282, t: '分析师' },
          { x: 388, t: '审核员' },
        ].map((r, idx) => (
          <g key={r.t}>
            <rect x={r.x} y="118" width="76" height="34" rx="9" fill={accentSoft} />
            <text x={r.x + 38} y="139" textAnchor="middle" fill={accent} fontSize="10.2" fontWeight="700" fontFamily={FONT}>
              {r.t}
            </text>
            {idx < 2 && (
              <line
                x1={r.x + 76}
                y1="135"
                x2={r.x + 102}
                y2="135"
                stroke={accent}
                strokeWidth="2"
                markerEnd="url(#p00-para-accent)"
              />
            )}
          </g>
        ))}

        {/* Mode B: Hierarchical Manager Hub */}
        <rect x="164" y="174" width="312" height="104" rx="11" fill="var(--color-bg-surface)" />
        <text x="176" y="192" fill="var(--color-text-secondary)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
          模式 B · Hierarchical（经理派单验收）
        </text>

        <rect x="252" y="198" width="136" height="28" rx="9" fill={accent} />
        <text x="320" y="216" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily={FONT}>
          经理 Manager Agent
        </text>

        {/* Dispatch / Review arrows from Manager to 3 workers */}
        <line x1="286" y1="226" x2="224" y2="242" stroke={accent} strokeWidth="1.6" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />
        <line x1="320" y1="226" x2="320" y2="242" stroke={accent} strokeWidth="1.6" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />
        <line x1="354" y1="226" x2="416" y2="242" stroke={accent} strokeWidth="1.6" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />

        {[
          { x: 176, t: '研究员' },
          { x: 282, t: '分析师' },
          { x: 388, t: '审核员' },
        ].map((w) => (
          <g key={w.t}>
            <rect x={w.x} y="244" width="76" height="26" rx="8" fill="var(--color-bg-nested)" />
            <text x={w.x + 38} y="261" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
              {w.t}
            </text>
          </g>
        ))}

        {/* Crew -> Schema Check */}
        <line x1="490" y1="162" x2="514" y2="162" stroke={success} strokeWidth="2.2" markerEnd="url(#p00-para-success)" />
        <rect x="518" y="132" width="86" height="60" rx="12" fill={successSoft} />
        <text x="561" y="157" textAnchor="middle" fill={success} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
          校验发布
        </text>
        <text x="561" y="175" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
          Schema 兜底
        </text>

        {/* Bottom Zone: AutoGen GroupChat Hub-and-Spoke */}
        <rect x="20" y="324" width="600" height="198" rx="18" fill="var(--color-bg-nested)" />
        <text x="38" y="350" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
          同派兄弟 · AutoGen（微软）：多 Agent 群聊消息传递（GroupChat）
        </text>

        {/* Left Agent */}
        <rect x="44" y="384" width="128" height="54" rx="12" fill="var(--color-bg-surface)" />
        <text x="108" y="408" textAnchor="middle" fill={accent} fontSize="11" fontWeight="700" fontFamily={FONT}>
          编程 Agent
        </text>
        <text x="108" y="425" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
          写代码提方案
        </text>

        <line x1="172" y1="411" x2="226" y2="411" stroke={accent} strokeWidth="2" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />

        {/* Center Hub */}
        <rect x="230" y="378" width="180" height="66" rx="14" fill={accent} />
        <text x="320" y="406" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
          GroupChat 主持人
        </text>
        <text x="320" y="426" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="9.5" fontFamily={FONT}>
          共享群消息 · 选下位发言
        </text>

        <line x1="410" y1="411" x2="464" y2="411" stroke={accent} strokeWidth="2" markerStart="url(#p00-para-accent)" markerEnd="url(#p00-para-accent)" />

        {/* Right Agent */}
        <rect x="468" y="384" width="128" height="54" rx="12" fill="var(--color-bg-surface)" />
        <text x="532" y="408" textAnchor="middle" fill={success} fontSize="11" fontWeight="700" fontFamily={FONT}>
          沙箱执行 / 评审
        </text>
        <text x="532" y="425" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
          跑代码返回报错
        </text>

        {/* Bottom warning note */}
        <rect x="38" y="468" width="564" height="36" rx="10" fill={dangerSoft} />
        <text x="320" y="490" textAnchor="middle" fill={danger} fontSize="10" fontWeight="600" fontFamily={FONT}>
          ⚠ 多角色共同痛点：传话易失真 · 上下文多份重复导致 Token 翻 3~5 倍 · 需外层 Flow 控边界
        </text>
      </svg>
    );
  }

  /* 05 Lightweight SDK (OpenAI Agents SDK / PydanticAI / Google ADK) */
  return (
    <svg
      viewBox="0 0 640 540"
      className="h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full"
      role="img"
      aria-label="轻量原语与 Handoff 交接 SDK 连线架构图"
    >
      <ArrowDefs />

      {/* Main Flow Container */}
      <rect x="20" y="16" width="600" height="388" rx="18" fill="var(--color-bg-nested)" />
      <text x="38" y="42" fill={success} fontSize="12" fontWeight="700" fontFamily={FONT}>
        轻量原语架构（OpenAI Agents SDK / PydanticAI / Google ADK）
      </text>
      <text x="602" y="42" textAnchor="end" fill="var(--color-text-muted)" fontSize="10" fontWeight="600" fontFamily={MONO}>
        if / for / async
      </text>

      {/* User Input */}
      <rect x="36" y="156" width="84" height="58" rx="12" fill="var(--color-bg-surface)" />
      <text x="78" y="181" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        用户提问
      </text>
      <text x="78" y="199" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        多扣 299 元
      </text>

      {/* Parallel Fork 1: Input Guardrail (Top) */}
      <path d="M 78 156 L 78 96 L 154 96" fill="none" stroke={danger} strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#p00-para-danger)" />
      <rect x="158" y="68" width="214" height="54" rx="12" fill={dangerSoft} />
      <text x="265" y="91" textAnchor="middle" fill={danger} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        Input Guardrail（并行输入护栏）
      </text>
      <text x="265" y="109" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        检测注入 / 越权 → 触发 tripwire 熔断
      </text>

      {/* Parallel Fork 2: Triage Agent (Main) */}
      <line x1="120" y1="185" x2="154" y2="185" stroke={accent} strokeWidth="2.2" markerEnd="url(#p00-para-accent)" />

      <rect x="158" y="152" width="126" height="66" rx="12" fill={accent} />
      <text x="221" y="180" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        Triage Agent
      </text>
      <text x="221" y="199" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="9.4" fontFamily={FONT}>
        识别意图 · 触发交接
      </text>

      {/* Handoff Fork Arrows to Specialist Agents */}
      <path d="M 284 176 L 340 176 L 340 166 L 372 166" fill="none" stroke={success} strokeWidth="2.2" markerEnd="url(#p00-para-success)" />
      <path d="M 284 196 L 340 196 L 340 250 L 372 250" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#p00-para-muted)" />

      {/* Handoff Label Badge */}
      <rect x="292" y="138" width="76" height="20" rx="10" fill={successSoft} />
      <text x="330" y="151.5" textAnchor="middle" fill={success} fontSize="9.3" fontWeight="700" fontFamily={MONO}>
        Handoff
      </text>

      {/* Specialist A: Billing (Active) */}
      <rect x="376" y="136" width="126" height="62" rx="12" fill={successSoft} stroke={success} strokeWidth="1.6" />
      <text x="439" y="162" textAnchor="middle" fill={success} fontSize="11" fontWeight="700" fontFamily={FONT}>
        Billing Agent
      </text>
      <text x="439" y="181" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        仅持查单/退款工具
      </text>

      {/* Specialist B: Tech Support */}
      <rect x="376" y="220" width="126" height="60" rx="12" fill="var(--color-bg-surface)" />
      <text x="439" y="246" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        Tech Agent
      </text>
      <text x="439" y="264" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.2" fontFamily={FONT}>
        仅持日志/重启工具
      </text>

      {/* Specialist -> Output Guardrail & Schema Validation (clean outer right rail, zero crossings) */}
      <path d="M 502 174 L 546 174 L 546 307 L 386 307" fill="none" stroke={success} strokeWidth="2.2" markerEnd="url(#p00-para-success)" />
      <path d="M 502 250 L 546 250" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.6" strokeDasharray="4 3" />

      <rect x="158" y="278" width="224" height="58" rx="12" fill="var(--color-bg-surface)" stroke={success} strokeWidth="1.4" />
      <text x="270" y="302" textAnchor="middle" fill={success} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        Output Guardrail + Schema 校验
      </text>
      <text x="270" y="321" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        隐私合规检查 + Pydantic 强类型校验
      </text>

      {/* Validation Retry Loop Back (clean outer rail x=578 -> top-right of Billing Agent) */}
      <path d="M 270 336 L 270 368 L 578 368 L 578 152 L 506 152" fill="none" stroke={danger} strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#p00-para-danger)" />
      <rect x="332" y="355" width="144" height="24" rx="12" fill="var(--color-bg-nested)" />
      <rect x="336" y="357" width="136" height="20" rx="10" fill={dangerSoft} />
      <text x="404" y="370.5" textAnchor="middle" fill={danger} fontSize="9.2" fontWeight="700" fontFamily={FONT}>
        格式不合法 → 局部重试
      </text>

      {/* Output Guardrail -> Final Reply */}
      <line x1="158" y1="307" x2="124" y2="307" stroke={success} strokeWidth="2.2" markerEnd="url(#p00-para-success)" />
      <rect x="36" y="278" width="84" height="58" rx="12" fill={success} />
      <text x="78" y="303" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily={FONT}>
        最终回复
      </text>
      <text x="78" y="321" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="9.2" fontFamily={FONT}>
        写入 Trace
      </text>

      {/* Bottom: 3 Representative SDKs */}
      <rect x="20" y="420" width="600" height="102" rx="18" fill={successSoft} />
      {[
        { x: 36, t: 'OpenAI Agents SDK', sub: 'Handoff 整段交棒 · 并行护栏' },
        { x: 236, t: 'PydanticAI', sub: '强类型依赖注入 · Schema 重试' },
        { x: 436, t: 'Google ADK', sub: '组合 Sub-Agent 树 · 多模态流' },
      ].map((s) => (
        <g key={s.t}>
          <rect x={s.x} y="438" width="168" height="66" rx="12" fill="var(--color-bg-nested)" />
          <text x={s.x + 84} y="464" textAnchor="middle" fill={success} fontSize="10.8" fontWeight="700" fontFamily={FONT}>
            {s.t}
          </text>
          <text x={s.x + 84} y="486" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {s.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}
