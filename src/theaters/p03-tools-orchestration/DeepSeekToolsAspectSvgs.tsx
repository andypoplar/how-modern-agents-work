import { useId } from 'react';

export type DeepSeekToolsAspectId =
  | 'registry-snapshot'
  | 'native-vs-ptc'
  | 'batch-pipeline'
  | 'seam-mcp';

interface AspectSvgProps {
  aspectId: DeepSeekToolsAspectId;
  className?: string;
}

export function DeepSeekToolsAspectSvg({
  aspectId,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: AspectSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `dsh-tl-asp-arrow-${uid}`;
  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';

  return (
    <svg
      viewBox="0 0 640 520"
      className={className}
      role="img"
      aria-label={`DeepSeek Harness 工具系统结构图：${aspectId}`}
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={brand} />
        </marker>
      </defs>

      {aspectId === 'registry-snapshot' && (
        <g>
          {/* Layer 1: Cordis Dynamic Registration */}
          <rect x={20} y={18} width={600} height={116} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            1. Cordis 动态工具总台（ctx.tools · 插件可随时热插拔）
          </text>

          <rect x={36} y={58} width={274} height={60} rx={14} fill="var(--color-bg-surface)" />
          <text x={173} y={82} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            工具与 guidance 绑定生命周期
          </text>
          <text x={173} y={102} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            工具被某 Agent 禁用时，其使用说明同步消失
          </text>

          <rect x={330} y={58} width={274} height={60} rx={14} fill="var(--color-bg-surface)" />
          <text x={467} y={82} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            AgentToolRegistry 实时动态开关
          </text>
          <text x={467} y={102} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            如进入计划模式才对单个 Agent 点亮退出工具
          </text>

          <path d="M 320 134 L 320 158" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Layer 2: Per-Agent Restrict Filter */}
          <rect x={20} y={162} width={600} height={110} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={187} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            2. 按 Agent 挂载 restrict(&#123; allow / deny &#125;) 交集滤网
          </text>

          <rect x={36} y={202} width={178} height={54} rx={14} fill="var(--color-bg-surface)" />
          <text x={125} y={225} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>只收不放取交集</text>
          <text x={125} y={244} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">多层限制只会越来越严格</text>

          <rect x={231} y={202} width={178} height={54} rx={14} fill="var(--color-bg-surface)" />
          <text x={320} y={225} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">防误配即刻报错</text>
          <text x={320} y={244} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">禁全局调用 · allow 拼错当场报错</text>

          <rect x={426} y={202} width={178} height={54} rx={14} fill="var(--color-bg-surface)" />
          <text x={515} y={225} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">可逆撤销滤网</text>
          <text x={515} y={244} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">挂在作用域上，退出自动复原</text>

          <path d="M 320 272 L 320 296" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Layer 3: ToolStep Reference Snapshot */}
          <rect
            x={20}
            y={300}
            width={600}
            height={146}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={326} fontSize="12.5" fontWeight={700} fill={brand}>
            3. ToolStep 单步对象快照（47 行代码防热更新错配）
          </text>

          <rect x={36} y={342} width={264} height={86} rx={16} fill="var(--color-bg-nested)" />
          <text x={168} y={368} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            发请求前 ToolStep.capture()
          </text>
          <text x={168} y={390} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            把本步全部可见工具的对象引用锁入快照
          </text>
          <text x={168} y={409} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            与发给模型的 tool schema 严格绑定
          </text>

          <path d="M 300 385 L 332 385" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={336} y={342} width={268} height={86} rx={16} fill="var(--color-bg-nested)" />
          <text x={470} y={368} textAnchor="middle" fontSize="12" fontWeight={700} fill={brand}>
            执行前严格 === 引用比对
          </text>
          <text x={470} y={390} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            若思考途中插件热替换或卸载了该工具
          </text>
          <text x={470} y={409} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            安全返回 UNKNOWN_TOOL，不让旧参数打新逻辑
          </text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            在热插拔微内核里同时守住“多 Agent 精细权限裁剪”与“单步调用引用一致性”
          </text>
        </g>
      )}

      {aspectId === 'native-vs-ptc' && (
        <g>
          {/* Top Root Switch */}
          <rect x={110} y={18} width={420} height={66} rx={20} fill={brandSoft} stroke={brand} strokeWidth={1.6} />
          <text x={320} y={46} textAnchor="middle" fontSize="14" fontWeight={700} fill="var(--color-text-primary)">
            双根注册表切换 · ctx.tools.setRoot()
          </text>
          <text x={320} y={68} textAnchor="middle" fontSize="10.5" fontWeight={600} fill={brand}>
            底层工具代码一行不改，靠切换根注册表决定暴露给模型的调用范式
          </text>

          {/* Split arrows */}
          <path d="M 240 84 L 240 108 L 154 108 L 154 128" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />
          <path d="M 400 84 L 400 108 L 454 108 L 454 128" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Left: Native Mode */}
          <rect
            x={20}
            y={132}
            width={254}
            height={314}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={38} y={158} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            Native 根注册表（原生调用）
          </text>
          <text x={38} y={176} fontSize="10" fill="var(--color-text-muted)">
            适合步骤少、强交互探索任务
          </text>

          <rect x={36} y={192} width={222} height={66} rx={14} fill="var(--color-bg-surface)" />
          <text x={147} y={217} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">模型直见全部 30+ 工具</text>
          <text x={147} y={237} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">标准 Function Calling 逐轮往返</text>

          <rect x={36} y={270} width={222} height={74} rx={14} fill="var(--color-bg-surface)" />
          <text x={147} y={295} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">批量任务痛点</text>
          <text x={147} y={315} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">扫 20 个文件需多轮往返</text>
          <text x={147} y={332} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">几十万字源码原文全灌进历史</text>

          <rect x={36} y={356} width={222} height={70} rx={14} fill="var(--color-bg-surface)" />
          <text x={147} y={382} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">支持局部混用</text>
          <text x={147} y={403} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">可单独挂载具名 PtcToolRegistry</text>

          {/* Right: PTC Sandbox Mode */}
          <rect
            x={290}
            y={132}
            width={330}
            height={314}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.38}
            strokeWidth={1.1}
          />
          <text x={308} y={158} fontSize="12.5" fontWeight={700} fill={brand}>
            PTC 根注册表（单入口 run_code + 沙箱 SDK）
          </text>
          <text x={308} y={176} fontSize="10" fill="var(--color-text-secondary)">
            20 轮压成 1 轮 · 百万字中间数据不污染上下文
          </text>

          <rect x={306} y={192} width={298} height={70} rx={14} fill="var(--color-bg-nested)" />
          <text x={455} y={215} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            独立 Node 子进程（Scoped REPL）
          </text>
          <text x={455} y={235} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            OS 沙箱 + 禁 eval/WASM + 512 MiB 堆 + 2m 超时
          </text>
          <text x={455} y={252} textAnchor="middle" fontSize="9.5" fill={brand}>
            跨轮保留顶层大数组，且允许重声明 const
          </text>

          <rect x={306} y={272} width={298} height={74} rx={14} fill="var(--color-bg-nested)" />
          <text x={455} y={295} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            4 道宿主管控闸（绝不绕过审批）
          </text>
          <text x={455} y={315} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            每次 tools.*() 经 IPC 回宿主过 5 关安检与屏障
          </text>
          <text x={455} y={333} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            限 2,048 次调用超限强杀 · 默认全静默只传 inspect()
          </text>

          <rect x={306} y={356} width={298} height={70} rx={14} fill="var(--color-bg-nested)" />
          <text x={455} y={380} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>
            同一沙箱顺带撑起 workflow-ptc
          </text>
          <text x={455} y={400} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            parallel(4096) / pipeline / agent(schema) 并发派发子代理
          </text>
          <text x={455} y={416} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            总上限 1,000 子代理 · 图片只传句柄不 inspect 不烧费
          </text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            Bash 替代不了 PTC：沙箱里的每次调用都可调 MCP、弹人类审批并保留结构化通道
          </text>
        </g>
      )}

      {aspectId === 'batch-pipeline' && (
        <g>
          {/* Top: Batch Scheduler */}
          <rect
            x={20}
            y={18}
            width={600}
            height={166}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill={brand}>
            外层批调度（batch.ts）· 滑动并发池 + 独占屏障 + 严格按原序落盘
          </text>

          <rect x={36} y={58} width={176} height={108} rx={16} fill="var(--color-bg-nested)" />
          <text x={124} y={84} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">上限 10 滑动池</text>
          <text x={124} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">fail-closed 仅严格 true 并发</text>
          <text x={124} y={125} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">Promise.race 完一个补一个</text>
          <text x={124} y={145} textAnchor="middle" fontSize="9.5" fill={brand}>先等整步落盘获取永久序号</text>

          <path d="M 212 112 L 229 112" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={233} y={58} width={176} height={108} rx={16} fill="var(--color-bg-nested)" />
          <text x={321} y={84} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">遇写立独占屏障</text>
          <text x={321} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">扫到写文件 / 命令立刻刹车</text>
          <text x={321} y={125} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">等前组全部提交完再独占跑</text>
          <text x={321} y={145} textAnchor="middle" fontSize="9.5" fill={brand}>绝不越过写操作偷跑后面读</text>

          <path d="M 409 112 L 426 112" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={430} y={58} width={174} height={108} rx={16} fill="var(--color-bg-nested)" />
          <text x={517} y={84} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">原序提交与取消补齐</text>
          <text x={517} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">快任务在 slots 里排队等队头</text>
          <text x={517} y={125} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">取消时未发车由 skip() 补失败</text>
          <text x={517} y={145} textAnchor="middle" fontSize="9.5" fill={brand}>死守 tool-call / result 配对</text>

          {/* Bottom: 3-Stage 5-Gate Pipeline */}
          <rect x={20} y={204} width={600} height={242} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={230} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            单次调用三阶段 5 关（仅中间 dispatch 允许并发，前后两段严格串行）
          </text>

          {/* Stage 1: prepare */}
          <rect x={36} y={248} width={176} height={180} rx={16} fill="var(--color-bg-surface)" />
          <text x={124} y={274} textAnchor="middle" fontSize="12" fontWeight={700} fill={brand}>阶段 1 · prepare</text>
          <text x={124} y={293} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">串行准入</text>
          <text x={124} y={316} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">参数 deepFreeze 冻死</text>
          <text x={124} y={334} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">严禁审批链暗改参数</text>
          <text x={124} y={356} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">关 1: pre-execute 审批</text>
          <text x={124} y={376} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>关 2: guard() 一票否决</text>
          <text x={124} y={395} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">免审模式也无法翻盘</text>
          <text x={124} y={415} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">校验环境防误改宿主</text>

          <path d="M 212 338 L 229 338" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Stage 2: dispatch */}
          <rect x={233} y={248} width={176} height={180} rx={16} fill={brandSoft} fillOpacity={0.32} stroke={brand} strokeOpacity={0.4} strokeWidth={1.1} />
          <text x={321} y={274} textAnchor="middle" fontSize="12" fontWeight={700} fill={brand}>阶段 2 · dispatch</text>
          <text x={321} y={293} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>唯一允许并发重叠阶段</text>
          <text x={321} y={316} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">关 3: execute 洋葱包装</text>
          <text x={321} y={334} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">挂载超时与重试策略</text>
          <text x={321} y={356} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">产出双通道结果</text>
          <text x={321} y={374} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">value(PTC) / content(模型)</text>
          <text x={321} y={396} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">协作式取消等停稳</text>
          <text x={321} y={415} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">区分 ABORTED_BEFORE</text>

          <path d="M 409 338 L 426 338" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Stage 3: complete */}
          <rect x={430} y={248} width={174} height={180} rx={16} fill="var(--color-bg-surface)" />
          <text x={517} y={274} textAnchor="middle" fontSize="12" fontWeight={700} fill={brand}>阶段 3 · complete</text>
          <text x={517} y={293} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">按模型原序串行结算</text>
          <text x={517} y={316} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">关 4: post-execute 质检</text>
          <text x={517} y={334} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">spill-policy 落盘溢写</text>
          <text x={517} y={354} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">重复提醒 · 可一票翻盘</text>
          <text x={517} y={376} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">关 5: tools/result 广播</text>
          <text x={517} y={395} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">结果冻结只读通知监控</text>
          <text x={517} y={415} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">旁听异常绝不阻断主链</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            参数冻结保证审计回放 100% 真实一致，guard() 守住连免审模式都绕不过的安全底线
          </text>
        </g>
      )}

      {aspectId === 'seam-mcp' && (
        <g>
          {/* Top Zone: Tri-Part Seam Decoupling */}
          <rect
            x={20}
            y={18}
            width={600}
            height={196}
            rx={24}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill={brand}>
            底层三角 Seam 解耦：换后端 Provider，所有工具零改动切沙箱或远端 SSH
          </text>

          <rect x={36} y={60} width={174} height={82} rx={16} fill="var(--color-bg-nested)" />
          <text x={123} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">Consumer（工具层）</text>
          <text x={123} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">read / edit / grep / bash</text>
          <text x={123} y={125} textAnchor="middle" fontSize="9.5" fill={brand}>严禁直调 node:fs / child_process</text>

          <path d="M 210 101 L 229 101" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={233} y={60} width={174} height={82} rx={16} fill="var(--color-bg-nested)" />
          <text x={320} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill={brand}>Definition（接口层）</text>
          <text x={320} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">ctx.fs · ctx.shell · ctx.subprocess</text>
          <text x={320} y={125} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">统一契约与标准错误码</text>

          <path d="M 430 101 L 411 101" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={430} y={60} width={174} height={82} rx={16} fill="var(--color-bg-nested)" />
          <text x={517} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">Provider（后端层）</text>
          <text x={517} y={106} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">local · sandbox · ssh</text>
          <text x={517} y={125} textAnchor="middle" fontSize="9.5" fill={brand}>配置替换整套切运行环境</text>

          <rect x={36} y={156} width={568} height={42} rx={14} fill="var(--color-bg-nested)" />
          <text x={320} y={181} textAnchor="middle" fontSize="10.5" fontWeight={600} fill="var(--color-text-secondary)">
            旁路事件插件无侵入叠加：如 fs-observation-policy 仅听事件即实现“先读才能改”
          </text>

          {/* Bottom Zone: Hardened MCP Client */}
          <rect x={20} y={234} width={600} height={212} rx={24} fill="var(--color-bg-nested)" />
          <text x={38} y={260} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            生产级加固 MCP 客户端（packages/mcp/mcp-client · 5 项治理）
          </text>

          <rect x={36} y={276} width={274} height={72} rx={14} fill="var(--color-bg-surface)" />
          <text x={173} y={299} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">本地限定命名防劫持</text>
          <text x={173} y={319} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">强制拼 mcp__&lt;local&gt;__&lt;tool&gt;</text>
          <text x={173} y={336} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">非法字符附 12 位 SHA-256 防碰撞</text>

          <rect x={330} y={276} width={274} height={72} rx={14} fill="var(--color-bg-surface)" />
          <text x={467} y={299} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>宿主侧 on-demand 按需加载</text>
          <text x={467} y={319} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">仅放 160 字目录 + load_tools 现拉</text>
          <text x={467} y={336} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">不绑死模型厂商 · 不污染子 Agent</text>

          <rect x={36} y={358} width={274} height={72} rx={14} fill="var(--color-bg-surface)" />
          <text x={173} y={381} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">退避重连 + 原子切换工具表</text>
          <text x={173} y={401} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">500ms→30s 指数退避（最多 10 次）</text>
          <text x={173} y={418} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">刷新整套原子替换，支持运行时热启停</text>

          <rect x={330} y={358} width={274} height={72} rx={14} fill="var(--color-bg-surface)" />
          <text x={467} y={381} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>出口凭据自动脱敏</text>
          <text x={467} y={401} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">报错与结果中的密钥 / OAuth Token</text>
          <text x={467} y={418} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">自动打码替换为 [redacted] 防外泄</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            平台底座路线：把执行载体和外部扩展彻底解耦，一套工具跑通本机、容器与远端 SSH
          </text>
        </g>
      )}
    </svg>
  );
}
