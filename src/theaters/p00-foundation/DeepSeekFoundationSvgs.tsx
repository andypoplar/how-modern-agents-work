export type DeepSeekFoundationAspectId =
  | 'cordis-microkernel'
  | 'profile-bundle-patch'
  | 'capability-seam'
  | 'event-sourced-log';

interface SvgProps {
  aspectId: DeepSeekFoundationAspectId;
}

const FONT = 'var(--font-sans)';
const MONO = 'var(--font-mono)';

function ArrowDefs() {
  return (
    <defs>
      <marker
        id="p00-dsh-arr"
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
        id="p00-dsh-muted-arr"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-text-muted)" />
      </marker>
      <marker
        id="p00-dsh-warn-arr"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--color-warning)" />
      </marker>
    </defs>
  );
}

/** 01 一切皆插件，卸载零残留：主循环与模型/工具/存储并排插在同一底座上，既平等可换又协作运转 */
function CordisMicrokernelSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="一切皆插件架构图：主循环与模型、工具、存储平等插在底座上并协作运转"
    >
      <ArrowDefs />

      {/* Top Zone: Equal Plugin Slots on One Rail */}
      <rect x="20" y="16" width="600" height="338" rx="16" fill="var(--color-brand-deepseek-soft)" />
      <text x="38" y="42" fill="var(--color-brand-deepseek)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        没有固定核心：主循环与模型、工具、存储都是插在同一底座上的平等插件
      </text>

      {/* Dashed swap hint above Agent Loop plugin */}
      <rect
        x="38"
        y="58"
        width="164"
        height="26"
        rx="13"
        fill="var(--color-bg-nested)"
        stroke="var(--color-brand-deepseek)"
        strokeWidth="1.3"
        strokeDasharray="4 3"
      />
      <text x="120" y="75" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        ↑ 可整块拔出换成自定义循环
      </text>
      <line
        x1="120"
        y1="84"
        x2="120"
        y2="104"
        stroke="var(--color-brand-deepseek)"
        strokeWidth="1.5"
        strokeDasharray="3 3"
        markerEnd="url(#p00-dsh-arr)"
      />

      {/* Clean horizontal call bus across top of right 3 peer plugins */}
      <rect x="238" y="58" width="364" height="26" rx="13" fill="var(--color-bg-nested)" />
      <text x="420" y="75" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.6" fontWeight="600" fontFamily={FONT}>
        主循环运行时按需调用底座上已就绪的同级插件
      </text>
      <path
        d="M 184 108 L 184 94 L 544 94"
        fill="none"
        stroke="var(--color-brand-deepseek)"
        strokeWidth="1.8"
      />
      {[296, 420, 544].map((cx) => (
        <line
          key={cx}
          x1={cx}
          y1="94"
          x2={cx}
          y2="106"
          stroke="var(--color-brand-deepseek)"
          strokeWidth="1.8"
          markerEnd="url(#p00-dsh-arr)"
        />
      ))}

      {/* Slot 1: Agent Loop (SAME visual level as other plugins — NOT a privileged core!) */}
      <rect
        x="38"
        y="110"
        width="164"
        height="148"
        rx="12"
        fill="var(--color-bg-nested)"
        stroke="var(--color-brand-deepseek)"
        strokeWidth="1.8"
        strokeDasharray="5 3"
      />
      <rect x="50" y="122" width="66" height="18" rx="9" fill="var(--color-brand-deepseek-soft)" />
      <text x="83" y="134.5" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="8.8" fontWeight="700" fontFamily={MONO}>
        PLUGIN
      </text>
      <text x="120" y="159" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        主循环插件
      </text>
      <text x="120" y="175" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.2" fontFamily={MONO}>
        ReactLoopAgent
      </text>

      {/* Mini loop cycle inside Loop plugin showing it composes Storage -> Model -> Tool */}
      <rect x="50" y="186" width="140" height="60" rx="8" fill="var(--color-bg-surface)" />
      <text x="120" y="203" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        ① 读存储 → ② 调模型
      </text>
      <text x="120" y="220" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.3" fontWeight="700" fontFamily={FONT}>
        ③ 跑工具 → 写回循环
      </text>
      <text x="120" y="237" textAnchor="middle" fill="var(--color-text-muted)" fontSize="8.6" fontFamily={FONT}>
        自身只管流转，能力全靠右侧插件
      </text>

      {/* Slot 2, 3, 4: Peer Foundational Plugins (same height, same PLUGIN badge, same slot pin) */}
      {[
        { x: 238, t: '模型插件', sub: 'llm', l1: '负责流式推理', l2: '可随时换模型厂' },
        { x: 362, t: '工具插件', sub: 'tools', l1: '提供工具注册与执行', l2: '按需增删具体能力' },
        { x: 486, t: '存储插件', sub: 'sessions', l1: '负责读写会话日志', l2: '可换文件或数据库' },
      ].map((p) => (
        <g key={p.sub}>
          <rect x={p.x} y="110" width="116" height="148" rx="12" fill="var(--color-bg-nested)" />
          <rect x={p.x + 12} y="122" width="56" height="18" rx="9" fill="var(--color-brand-deepseek-soft)" />
          <text x={p.x + 40} y="134.5" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="8.8" fontWeight="700" fontFamily={MONO}>
            PLUGIN
          </text>
          <text x={p.x + 58} y="162" textAnchor="middle" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
            {p.t}
          </text>
          <text x={p.x + 58} y="179" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.5" fontFamily={MONO}>
            {p.sub}
          </text>
          <rect x={p.x + 10} y="192" width="96" height="54" rx="8" fill="var(--color-bg-surface)" />
          <text x={p.x + 58} y="213" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.2" fontFamily={FONT}>
            {p.l1}
          </text>
          <text x={p.x + 58} y="232" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="8.9" fontFamily={FONT}>
            {p.l2}
          </text>
        </g>
      ))}

      {/* Uniform Slot Pins plugging all 4 peer cards into the Cordis Rail */}
      {[120, 296, 420, 544].map((cx) => (
        <g key={cx}>
          <rect x={cx - 10} y="258" width="20" height="18" rx="4" fill="var(--color-brand-deepseek)" />
          <circle cx={cx} cy="276" r="4" fill="var(--color-bg-nested)" />
        </g>
      ))}

      {/* Unified Cordis Base Rail */}
      <rect x="38" y="276" width="564" height="60" rx="12" fill="var(--color-brand-deepseek)" />
      <text x="320" y="302" textAnchor="middle" fill="#FFFFFF" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        Cordis 插件底座（统一插槽轨）
      </text>
      <text x="320" y="322" textAnchor="middle" fill="rgba(255,255,255,0.9)" fontSize="9.8" fontFamily={FONT}>
        只负责两件事：按依赖自动排启停（等模型 / 工具 / 存储就绪再启动主循环）· 卸载时清理干净
      </text>

      {/* Bottom Zone: Concrete Hot-swap / Teardown guarantee */}
      <rect x="20" y="372" width="600" height="132" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="398" fill="var(--color-text-primary)" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        热插拔为什么不留脏状态？—— 装上什么，拔掉时自动撤掉什么
      </text>

      <rect x="38" y="414" width="254" height="72" rx="10" fill="var(--color-bg-surface)" />
      <text x="52" y="438" fill="var(--color-brand-deepseek)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        插件插入启动时（底座自动记账）
      </text>
      <text x="52" y="458" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        把该插件注册的工具、事件监听和提示词
      </text>
      <text x="52" y="474" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
        全部登记在当前插件的生命周期名下
      </text>

      <line x1="292" y1="450" x2="344" y2="450" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p00-dsh-arr)" />

      <rect x="348" y="414" width="254" height="72" rx="10" fill="var(--color-brand-deepseek-soft)" />
      <text x="362" y="438" fill="var(--color-brand-deepseek)" fontSize="10.8" fontWeight="700" fontFamily={FONT}>
        拔出或热替换时（底座自动撤回）
      </text>
      <text x="362" y="458" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={FONT}>
        按账本把所有注册项原样删净，不留残留
      </text>
      <text x="362" y="474" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={FONT}>
        无需重启进程，也不影响底座上其他插件
      </text>
    </svg>
  );
}

/** 02 分层配置，一套内核跑多端：用具体叠加覆盖示例讲清上半部分 + 多端交付下半部分 */
function ProfileBundlePatchSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="配置分层覆盖示例与一套内核多端交付架构图"
    >
      <ArrowDefs />

      {/* Top: Concrete Vertical Config Layering Example */}
      <rect x="20" y="16" width="600" height="222" rx="16" fill="var(--color-brand-deepseek-soft)" />
      <text x="38" y="42" fill="var(--color-brand-deepseek)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        示例：如何不改源码，靠 3 层配置把「本机工具」替换成「远端 SSH」
      </text>

      {/* Left Column: Stacked Layers */}
      <rect x="38" y="56" width="286" height="46" rx="10" fill="var(--color-bg-nested)" />
      <text x="50" y="75" fill="var(--color-text-muted)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        第 1 层 · 基础默认包（dsh-base）
      </text>
      <text x="50" y="92" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        模型: DeepSeek · 工具: 本机执行 · 存储: JSONL
      </text>

      <text x="181" y="114" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        +
      </text>

      <rect x="38" y="118" width="286" height="44" rx="10" fill="var(--color-bg-nested)" />
      <text x="50" y="136" fill="var(--color-text-muted)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        第 2 层 · 选客户端包（如 web）
      </text>
      <text x="50" y="153" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        追加：Web 网页界面 + 远程通信网关
      </text>

      <text x="181" y="174" textAnchor="middle" fill="var(--color-warning)" fontSize="11" fontWeight="700" fontFamily={MONO}>
        +
      </text>

      <rect x="38" y="178" width="286" height="46" rx="10" fill="var(--color-warning-soft)" />
      <text x="50" y="196" fill="var(--color-warning)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        第 3 层 · 外部补丁（--patch custom.yml）
      </text>
      <text x="50" y="213" fill="var(--color-text-primary)" fontSize="9.8" fontWeight="600" fontFamily={FONT}>
        覆写：把「本机执行」替换成「远端 SSH」
      </text>

      {/* Merge Arrow -> Result */}
      <line x1="328" y1="140" x2="368" y2="140" stroke="var(--color-brand-deepseek)" strokeWidth="2.2" markerEnd="url(#p00-dsh-arr)" />
      <text x="348" y="131" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        叠加
      </text>

      {/* Right Column: Resolved Final Config */}
      <rect x="372" y="56" width="230" height="168" rx="12" fill="var(--color-bg-nested)" />
      <text x="386" y="78" fill="var(--color-brand-deepseek)" fontSize="11" fontWeight="700" fontFamily={FONT}>
        最终生效的运行清单
      </text>

      <rect x="386" y="90" width="202" height="26" rx="7" fill="var(--color-bg-surface)" />
      <text x="396" y="107" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        ✓ 模型：DeepSeek（沿用基础层）
      </text>

      <rect x="386" y="122" width="202" height="26" rx="7" fill="var(--color-warning-soft)" />
      <text x="396" y="139" fill="var(--color-warning)" fontSize="9.8" fontWeight="700" fontFamily={FONT}>
        ★ 工具：远端 SSH（已被补丁覆盖）
      </text>

      <rect x="386" y="154" width="202" height="26" rx="7" fill="var(--color-bg-surface)" />
      <text x="396" y="171" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        ✓ 存储：JSONL（沿用基础层）
      </text>

      <rect x="386" y="186" width="202" height="26" rx="7" fill="var(--color-bg-surface)" />
      <text x="396" y="203" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
        ✓ 界面：Web 网页（来自客户端层）
      </text>

      {/* Center Unified Launcher */}
      <line x1="320" y1="238" x2="320" y2="262" stroke="var(--color-brand-deepseek)" strokeWidth="2.2" markerEnd="url(#p00-dsh-arr)" />

      <rect x="148" y="266" width="344" height="44" rx="12" fill="var(--color-brand-deepseek)" />
      <text x="320" y="292" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily={FONT}>
        统一启动入口 · dsh --profile &lt;名称&gt; [--patch]
      </text>

      {/* Fan out arrows */}
      {[88, 204, 320, 436, 552].map((cx) => (
        <line
          key={cx}
          x1="320"
          y1="310"
          x2={cx}
          y2="342"
          stroke="var(--color-brand-deepseek)"
          strokeWidth="1.8"
          markerEnd="url(#p00-dsh-arr)"
        />
      ))}

      {/* Bottom: 5 Surfaces sharing one kernel */}
      <rect x="20" y="346" width="600" height="158" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="372" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        同一套内核交付 5 种客户端，行为完全一致
      </text>

      {[
        { x: 38, t: 'Web 网页', d: '浏览器交互' },
        { x: 154, t: '桌面端', d: 'Electron 应用' },
        { x: 270, t: '命令行', d: '无界面直跑' },
        { x: 386, t: 'TS / Py SDK', d: '嵌入自有业务' },
        { x: 502, t: 'ACP 服务', d: '对接编辑器' },
      ].map((s) => (
        <g key={s.t}>
          <rect x={s.x} y="388" width="100" height="64" rx="11" fill="var(--color-bg-surface)" />
          <text x={s.x + 50} y="416" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            {s.t}
          </text>
          <text x={s.x + 50} y="436" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.5" fontFamily={FONT}>
            {s.d}
          </text>
        </g>
      ))}

      <text x="320" y="484" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" fontFamily={FONT}>
        所有端强制共用同一个启动器，杜绝各端各写一套代码导致行为不一致
      </text>
    </svg>
  );
}

/** 03 接口解耦，换后端不改工具 */
function CapabilitySeamSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="上层工具、标准接口与底层运行环境三层解耦图"
    >
      <ArrowDefs />

      {/* Layer 1: Tools */}
      <rect x="20" y="20" width="600" height="122" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="46" fill="var(--color-text-primary)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        ① 上层工具：直接给模型调用，不写死任何本机环境代码
      </text>
      {[
        { x: 38, t: '文件读写', d: '读文件 / 改代码' },
        { x: 184, t: 'Bash 命令', d: '执行脚本与测试' },
        { x: 330, t: '持久终端', d: '交互式命令行' },
        { x: 476, t: '代码跳转', d: 'LSP 类型与定义' },
      ].map((tool) => (
        <g key={tool.t}>
          <rect x={tool.x} y="62" width="126" height="64" rx="10" fill="var(--color-bg-surface)" />
          <text x={tool.x + 63} y="89" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {tool.t}
          </text>
          <text x={tool.x + 63} y="110" textAnchor="middle" fill="var(--color-text-muted)" fontSize="9.5" fontFamily={FONT}>
            {tool.d}
          </text>
        </g>
      ))}

      {/* Arrows to Interface */}
      {[101, 247, 393, 539].map((cx) => (
        <line
          key={cx}
          x1={cx}
          y1="142"
          x2={cx}
          y2="176"
          stroke="var(--color-brand-deepseek)"
          strokeWidth="2"
          markerEnd="url(#p00-dsh-arr)"
        />
      ))}

      {/* Layer 2: Standard Interfaces */}
      <rect x="20" y="180" width="600" height="102" rx="16" fill="var(--color-brand-deepseek)" />
      <text x="38" y="208" fill="#FFFFFF" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ② 中间标准接口层：硬规定 — 工具只准调接口，不管底下跑在哪
      </text>

      {[
        { x: 38, k: '文件系统接口', d: '读 / 写 / 搜索文件' },
        { x: 230, k: '进程执行接口', d: '启动与控制子进程' },
        { x: 422, k: '沙箱隔离接口', d: '限制目录与网络权限' },
      ].map((def) => (
        <g key={def.k}>
          <rect x={def.x} y="222" width="180" height="44" rx="10" fill="rgba(255,255,255,0.16)" />
          <text x={def.x + 90} y="241" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily={FONT}>
            {def.k}
          </text>
          <text x={def.x + 90} y="257" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="9.6" fontFamily={FONT}>
            {def.d}
          </text>
        </g>
      ))}

      {/* Arrows to Backends */}
      {[128, 320, 512].map((cx) => (
        <line
          key={cx}
          x1={cx}
          y1="282"
          x2={cx}
          y2="318"
          stroke="var(--color-brand-deepseek)"
          strokeWidth="2"
          markerEnd="url(#p00-dsh-arr)"
        />
      ))}

      {/* Layer 3: Swappable Execution Backends */}
      <rect x="20" y="322" width="600" height="178" rx="16" fill="var(--color-brand-deepseek-soft)" />
      <text x="38" y="350" fill="var(--color-brand-deepseek)" fontSize="12.2" fontWeight="700" fontFamily={FONT}>
        ③ 底层运行环境：换一个后端配置，整套工具自动迁移
      </text>

      {[
        { x: 38, t: '本机直接运行', d1: '读写本地文件与 Shell', d2: '日常开发延迟最低' },
        { x: 230, t: '系统沙箱运行', d1: '操作系统级目录隔离', d2: '防止误改工作区外文件' },
        { x: 422, t: '远端 SSH 服务器', d1: '文件和命令同切远端机', d2: '上层工具一行代码不改' },
      ].map((prov) => (
        <g key={prov.t}>
          <rect x={prov.x} y="368" width="180" height="76" rx="12" fill="var(--color-bg-nested)" />
          <text x={prov.x + 14} y="392" fill="var(--color-brand-deepseek)" fontSize="11" fontWeight="700" fontFamily={FONT}>
            {prov.t}
          </text>
          <text x={prov.x + 14} y="413" fill="var(--color-text-primary)" fontSize="9.6" fontFamily={FONT}>
            {prov.d1}
          </text>
          <text x={prov.x + 14} y="431" fill="var(--color-text-secondary)" fontSize="9.4" fontFamily={FONT}>
            {prov.d2}
          </text>
        </g>
      ))}

      <rect x="38" y="456" width="564" height="30" rx="8" fill="var(--color-bg-nested)" />
      <text x="320" y="475" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        文件和命令共用同一运行环境，切换远端服务器不需要为 SSH 另写一套工具
      </text>
    </svg>
  );
}

/** 04 事件溯源，模型所见即日志：突出「只增不改的锁定账本」+「按账本各自算出不同视图」 */
function EventSourcedLogSvg() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="h-full w-full"
      role="img"
      aria-label="只增不改的锁定会话日志账本与多视图重建示意图"
    >
      <ArrowDefs />

      {/* Top: Immutable Append-Only Ledger Tape */}
      <rect x="20" y="16" width="600" height="248" rx="16" fill="var(--color-brand-deepseek-soft)" />
      <text x="38" y="42" fill="var(--color-brand-deepseek)" fontSize="12" fontWeight="700" fontFamily={FONT}>
        核心账本：只往末尾追加的会话日志（已写入行永久锁定，绝不删除或覆盖）
      </text>

      {/* Locked immutable region */}
      <rect x="38" y="56" width="464" height="156" rx="12" fill="var(--color-bg-nested)" />
      <text x="52" y="75" fill="var(--color-text-muted)" fontSize="9.5" fontWeight="700" fontFamily={FONT}>
        已落盘区域（永久只读 · 禁止修改或删除）
      </text>

      {/* Individual ledger rows */}
      {[
        { y: 84, seq: '#1', label: '用户提问：修复登录接口超时', badge: '模型可见', tone: 'blue' },
        { y: 114, seq: '#2', label: '模型请求失败：429 限流重试', badge: '仅留排障 · 模型跳过', tone: 'muted' },
        { y: 144, seq: '#3', label: '模型回复 + 调用 read_file 结果', badge: '模型可见', tone: 'blue' },
        { y: 174, seq: '#4', label: '追加压缩摘要（不删 #1~#3 原文）', badge: '靠追加生效，不改旧行', tone: 'warn' },
      ].map((row) => {
        const pillBg =
          row.tone === 'blue'
            ? 'var(--color-brand-deepseek-soft)'
            : row.tone === 'warn'
              ? 'var(--color-warning-soft)'
              : 'var(--color-bg-surface)';
        const pillFg =
          row.tone === 'blue'
            ? 'var(--color-brand-deepseek)'
            : row.tone === 'warn'
              ? 'var(--color-warning)'
              : 'var(--color-text-muted)';
        return (
          <g key={row.seq}>
            <rect x="50" y={row.y} width="440" height="24" rx="6" fill="var(--color-bg-surface)" />
            <text x="60" y={row.y + 15.5} fill="var(--color-brand-deepseek)" fontSize="9.8" fontWeight="700" fontFamily={MONO}>
              {row.seq}
            </text>
            <text x="86" y={row.y + 15.5} fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
              {row.label}
            </text>
            <rect x="352" y={row.y + 3} width="132" height="18" rx="9" fill={pillBg} />
            <text x="418" y={row.y + 15} textAnchor="middle" fill={pillFg} fontSize="8.8" fontWeight="700" fontFamily={FONT}>
              {row.badge}
            </text>
          </g>
        );
      })}

      {/* Right tail: Append-only dashed slot */}
      <line x1="502" y1="134" x2="518" y2="134" stroke="var(--color-brand-deepseek)" strokeWidth="2" markerEnd="url(#p00-dsh-arr)" />
      <rect x="522" y="56" width="80" height="156" rx="12" fill="var(--color-bg-nested)" stroke="var(--color-brand-deepseek)" strokeWidth="1.6" strokeDasharray="5 4" />
      <text x="562" y="114" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="14" fontWeight="700" fontFamily={MONO}>
        + #5
      </text>
      <text x="562" y="136" textAnchor="middle" fill="var(--color-text-primary)" fontSize="9.6" fontWeight="700" fontFamily={FONT}>
        新事件
      </text>
      <text x="562" y="153" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        只能追加
      </text>
      <text x="562" y="168" textAnchor="middle" fill="var(--color-text-secondary)" fontSize="9.2" fontFamily={FONT}>
        到末尾
      </text>

      {/* Contrast caption inside top box */}
      <text x="320" y="244" textAnchor="middle" fill="var(--color-text-primary)" fontSize="10.2" fontWeight="600" fontFamily={FONT}>
        即使压缩或报错也绝不改写历史记录，旧文件版本升级只增新代（v0 → v4），历史零丢失
      </text>

      {/* Fan out arrows to 3 distinct projections */}
      {[124, 320, 516].map((cx) => (
        <line
          key={cx}
          x1={cx}
          y1="264"
          x2={cx}
          y2="300"
          stroke="var(--color-brand-deepseek)"
          strokeWidth="2"
          markerEnd="url(#p00-dsh-arr)"
        />
      ))}

      {/* Bottom: 3 Concrete Views Derived from the Same Ledger */}
      <rect x="20" y="304" width="600" height="200" rx="16" fill="var(--color-bg-nested)" />
      <text x="38" y="330" fill="var(--color-text-primary)" fontSize="11.8" fontWeight="700" fontFamily={FONT}>
        同一份日志，按不同规则现场算出 3 种视图（各取所需、互不破坏）
      </text>

      {[
        {
          x: 38,
          t: '发给模型的历史',
          tag: '取 #4 摘要 + 后续',
          l1: '自动跳过 #2 报错记录',
          l2: '只读压缩后的精简上下文',
        },
        {
          x: 230,
          t: '前端聊天界面',
          tag: '保留 #1 ~ #4 全文',
          l1: '用户依然能向上翻看原文',
          l2: '压缩不会把历史聊天气泡抹掉',
        },
        {
          x: 422,
          t: '恢复 / 分叉 / 回放',
          tag: '从 #1 重放任意时刻',
          l1: '进程崩溃重启 100% 还原',
          l2: '离线重演做零费用回归测试',
        },
      ].map((v) => (
        <g key={v.t}>
          <rect x={v.x} y="346" width="180" height="140" rx="12" fill="var(--color-bg-surface)" />
          <text x={v.x + 14} y="370" fill="var(--color-brand-deepseek)" fontSize="11.2" fontWeight="700" fontFamily={FONT}>
            {v.t}
          </text>
          <rect x={v.x + 14} y="382" width="152" height="22" rx="11" fill="var(--color-brand-deepseek-soft)" />
          <text x={v.x + 90} y="396.5" textAnchor="middle" fill="var(--color-brand-deepseek)" fontSize="9.3" fontWeight="700" fontFamily={FONT}>
            {v.tag}
          </text>
          <text x={v.x + 14} y="428" fill="var(--color-text-primary)" fontSize="9.8" fontFamily={FONT}>
            • {v.l1}
          </text>
          <text x={v.x + 14} y="450" fill="var(--color-text-secondary)" fontSize="9.6" fontFamily={FONT}>
            • {v.l2}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DeepSeekFoundationSvg({ aspectId }: SvgProps) {
  switch (aspectId) {
    case 'cordis-microkernel':
      return <CordisMicrokernelSvg />;
    case 'profile-bundle-patch':
      return <ProfileBundlePatchSvg />;
    case 'capability-seam':
      return <CapabilitySeamSvg />;
    case 'event-sourced-log':
      return <EventSourcedLogSvg />;
  }
}
