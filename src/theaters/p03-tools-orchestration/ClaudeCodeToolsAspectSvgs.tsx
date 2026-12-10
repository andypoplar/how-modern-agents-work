import { useId } from 'react';

export type ClaudeCodeToolsAspectId =
  | 'pool-discovery'
  | 'streaming-concurrency'
  | 'execution-pipeline'
  | 'mcp-isolation';

interface AspectSvgProps {
  aspectId: ClaudeCodeToolsAspectId;
  className?: string;
}

export function ClaudeCodeToolsAspectSvg({
  aspectId,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: AspectSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `cc-tl-asp-arrow-${uid}`;
  const brand = 'var(--color-brand-claude)';
  const brandSoft = 'var(--color-brand-claude-soft)';

  return (
    <svg
      viewBox="0 0 640 520"
      className={className}
      role="img"
      aria-label={`Claude Code 工具系统切面结构图：${aspectId}`}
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

      {aspectId === 'pool-discovery' && (
        <g>
          {/* Layer 1: Compile-time & Runtime Filtering */}
          <rect x={20} y={18} width={600} height={116} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            1. 静态集中清单：Bun 编译期消除 + 运行时四层过滤
          </text>

          <rect x={36} y={58} width={272} height={60} rx={14} fill="var(--color-bg-surface)" />
          <text x={172} y={82} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            getAllBaseTools() 编译期裁剪
          </text>
          <text x={172} y={102} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            ~31 核心 + ~20 经 feature() 物理消除
          </text>

          <path d="M 308 88 L 328 88" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={332} y={58} width={272} height={60} rx={14} fill="var(--color-bg-surface)" />
          <text x={468} y={82} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">
            getTools() 运行时四层筛查
          </text>
          <text x={468} y={102} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            --bare / REPL / 全局 deny / isEnabled()
          </text>

          <path d="M 320 134 L 320 158" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Layer 2: Partitioned Sorting */}
          <rect
            x={20}
            y={162}
            width={600}
            height={118}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={187} fontSize="12.5" fontWeight={700} fill={brand}>
            2. assembleToolPool() 分区排序保前缀缓存（不混排）
          </text>

          <rect x={36} y={202} width={264} height={60} rx={14} fill="var(--color-bg-nested)" />
          <text x={168} y={226} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            内置工具独立排序（稳居前段）
          </text>
          <text x={168} y={246} textAnchor="middle" fontSize="10" fill={brand}>
            uniqBy(&quot;name&quot;) 同名时内置永远优先
          </text>

          <text x={316} y={238} textAnchor="middle" fontSize="16" fontWeight={700} fill={brand}>+</text>

          <rect x={332} y={202} width={272} height={60} rx={14} fill="var(--color-bg-nested)" />
          <text x={468} y={226} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">
            MCP 工具独立排序（拼在末尾）
          </text>
          <text x={468} y={246} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            增删外部服务只动尾部，不打碎内置缓存块
          </text>

          <path d="M 320 280 L 320 304" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Layer 3: API defer_loading + ToolSearch */}
          <rect x={20} y={308} width={600} height={138} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={333} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            3. API 侧 defer_loading + ToolSearch 尾部按需展开
          </text>

          <rect x={36} y={348} width={174} height={80} rx={14} fill="var(--color-bg-surface)" />
          <text x={123} y={373} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">开局常驻 3~5 工具</text>
          <text x={123} y={393} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">其余标 defer_loading: true</text>
          <text x={123} y={411} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">留在服务端目录不占前缀</text>

          <path d="M 210 388 L 229 388" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={233} y={348} width={174} height={80} rx={14} fill="var(--color-bg-surface)" />
          <text x={320} y={373} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">ToolSearch 检索</text>
          <text x={320} y={393} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">select:Name 精确点名</text>
          <text x={320} y={411} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">关键词 / +slack 前缀匹配</text>

          <path d="M 407 388 L 426 388" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={430} y={348} width={174} height={80} rx={14} fill="var(--color-bg-surface)" />
          <text x={517} y={373} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>尾部展开不破缓存</text>
          <text x={517} y={393} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">追加 tool_reference 块</text>
          <text x={517} y={411} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">保留前缀与 strict 语法缓存</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            核心取舍：无动态注册表、靠编译裁剪提速，从排序到延迟展开全程迁就 Prompt Cache
          </text>
        </g>
      )}

      {aspectId === 'streaming-concurrency' && (
        <g>
          {/* Timeline Comparison Box */}
          <rect
            x={20}
            y={18}
            width={600}
            height={232}
            rx={24}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={44} fontSize="12.5" fontWeight={700} fill={brand}>
            StreamingToolExecutor · 把只读工具耗时藏进模型流式生成窗口里
          </text>

          {/* Row 1: Model Streaming */}
          <text x={38} y={82} fontSize="10.5" fontWeight={700} fill="var(--color-text-secondary)">模型流式输出</text>
          <rect x={122} y={64} width={118} height={30} rx={10} fill="var(--color-bg-nested)" />
          <text x={181} y={83} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">tool_use 1 (Read)</text>
          <rect x={246} y={64} width={118} height={30} rx={10} fill="var(--color-bg-nested)" />
          <text x={305} y={83} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-primary)">tool_use 2 (Grep)</text>
          <rect x={370} y={64} width={118} height={30} rx={10} fill="var(--color-bg-nested)" />
          <text x={429} y={83} textAnchor="middle" fontSize="10" fontWeight={700} fill={brand}>tool_use 3 (Edit)</text>
          <rect x={494} y={64} width={108} height={30} rx={10} fill="var(--color-bg-nested)" />
          <text x={548} y={83} textAnchor="middle" fontSize="10" fontWeight={600} fill="var(--color-text-muted)">tool_use 4 (Read)</text>

          {/* Row 2: Early Concurrent Read */}
          <text x={38} y={132} fontSize="10.5" fontWeight={700} fill="var(--color-text-secondary)">提前并发执行</text>
          <path d="M 240 94 L 240 112" fill="none" stroke={brand} strokeWidth={1.5} strokeDasharray="3 2" />
          <rect x={240} y={114} width={120} height={28} rx={10} fill="var(--color-bg-nested)" stroke={brand} strokeWidth={1.3} />
          <text x={300} y={132} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>Read 立即开跑</text>

          <path d="M 364 94 L 364 148" fill="none" stroke={brand} strokeWidth={1.5} strokeDasharray="3 2" />
          <rect x={364} y={150} width={110} height={28} rx={10} fill="var(--color-bg-nested)" stroke={brand} strokeWidth={1.3} />
          <text x={419} y={168} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>Grep 并发叠加</text>

          {/* Barrier & Exclusive Write */}
          <line x1={482} y1={104} x2={482} y2={228} stroke={brand} strokeWidth={1.8} strokeDasharray="4 3" />
          <rect x={440} y={184} width={84} height={20} rx={10} fill="var(--color-bg-nested)" />
          <rect x={440} y={184} width={84} height={20} rx={10} fill={brandSoft} />
          <text x={482} y={198} textAnchor="middle" fontSize="9.5" fontWeight={700} fill={brand}>独占屏障</text>

          <rect x={494} y={114} width={108} height={30} rx={10} fill={brand} />
          <text x={548} y={133} textAnchor="middle" fontSize="10" fontWeight={700} fill="#FFFFFF">Edit 单独跑</text>

          <rect x={494} y={208} width={108} height={28} rx={10} fill="var(--color-bg-nested)" />
          <text x={548} y={226} textAnchor="middle" fontSize="9.5" fontWeight={600} fill="var(--color-text-secondary)">之后再放 Read 4</text>

          <text x={38} y={226} fontSize="10" fontWeight={600} fill="var(--color-text-secondary)">
            canExecuteTool = 无在途，或自身与所有在途均声明 isConcurrencySafe === true
          </text>

          {/* Bottom 3 Safety & Ordering Cards */}
          <rect x={20} y={272} width={190} height={172} rx={20} fill="var(--color-bg-nested)" />
          <text x={115} y={302} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            默认收紧（fail-closed）
          </text>
          <text x={115} y={326} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            TOOL_DEFAULTS 默认
          </text>
          <text x={115} y={345} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            isConcurrencySafe: false
          </text>
          <text x={115} y={368} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            安全标记写成方法而非布尔
          </text>
          <text x={115} y={388} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            Bash 对 ls 只读、对 rm 独占
          </text>
          <text x={115} y={418} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            静态路径 partitionToolCalls 限 10
          </text>

          <rect x={225} y={272} width={190} height={172} rx={20} fill="var(--color-bg-nested)" />
          <text x={320} y={302} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            Bash 失败级联取消
          </text>
          <text x={320} y={326} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            siblingAbortController
          </text>
          <text x={320} y={346} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            同批 Bash 报错立刻取消兄弟
          </text>
          <text x={320} y={370} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            独立只读工具失败不牵连他人
          </text>
          <text x={320} y={392} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            未知工具直接生成 is_error
          </text>
          <text x={320} y={418} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            绝不阻塞其余并发读取
          </text>

          <rect x={430} y={272} width={190} height={172} rx={20} fill="var(--color-bg-nested)" />
          <text x={525} y={302} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            FIFO 严格按原序交付
          </text>
          <text x={525} y={326} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            先跑完的结果暂存队列
          </text>
          <text x={525} y={346} textAnchor="middle" fontSize="10" fontWeight={600} fill={brand}>
            严格按模型输出顺序回传
          </text>
          <text x={525} y={370} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">
            保障 tool_use / tool_result
          </text>
          <text x={525} y={392} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            配对边界完整不错位
          </text>
          <text x={525} y={418} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            兼顾极致低延迟与确定顺序
          </text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            核心优势：不等模型整轮输出完毕再动手，把几秒钟的只读 I/O 隐藏进流式生成耗时里
          </text>
        </g>
      )}

      {aspectId === 'execution-pipeline' && (
        <g>
          {/* Single Call 4-Stage Horizontal-Vertical Clean Pipeline */}
          <rect x={20} y={18} width={600} height={428} rx={24} fill="var(--color-bg-nested)" />
          <text x={38} y={44} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            单次工具调用执行流水线（toolExecution.ts）
          </text>
          <text x={602} y={44} textAnchor="end" fontSize="10" fontWeight={600} fill="var(--color-text-muted)">
            内置工具与 MCP 共用同一条安检与交付链
          </text>

          {/* Step 1 */}
          <rect x={38} y={62} width={262} height={106} rx={18} fill="var(--color-bg-surface)" />
          <text x={56} y={88} fontSize="12.5" fontWeight={700} fill={brand}>01 查找 + 两阶段校验</text>
          <text x={56} y={110} fontSize="10.5" fill="var(--color-text-primary)">名称/别名匹配（旧名附废弃提示）</text>
          <text x={56} y={129} fontSize="10" fill="var(--color-text-secondary)">Zod safeParse 验结构 + validateInput 验业务</text>
          <text x={56} y={148} fontSize="10" fill="var(--color-text-muted)">强制剥离内部保留字段（如 _simulatedSedEdit）</text>

          <path d="M 300 115 L 336 115" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Step 2 */}
          <rect x={340} y={62} width={262} height={106} rx={18} fill="var(--color-bg-surface)" />
          <text x={358} y={88} fontSize="12.5" fontWeight={700} fill={brand}>02 并行前置检查（Hook + 分类器）</text>
          <text x={358} y={110} fontSize="10.5" fill="var(--color-text-primary)">投机后台启动 Bash 分类器不阻塞</text>
          <text x={358} y={129} fontSize="10" fill="var(--color-text-secondary)">并行流式执行 PreToolUse Hook</text>
          <text x={358} y={148} fontSize="10" fill="var(--color-text-muted)">浅拷贝补全路径 · 允许返回 updatedInput 改参</text>

          {/* Corridor 2 -> 3 */}
          <path d="M 471 168 L 471 188 L 169 188 L 169 208" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Step 3 */}
          <rect x={38} y={212} width={262} height={106} rx={18} fill={brandSoft} fillOpacity={0.28} stroke={brand} strokeOpacity={0.38} strokeWidth={1.1} />
          <text x={56} y={238} fontSize="12.5" fontWeight={700} fill={brand}>03 八来源权限裁决</text>
          <text x={56} y={260} fontSize="10.5" fontWeight={600} fill="var(--color-text-primary)">严格优先级：deny &gt; ask &gt; allow</text>
          <text x={56} y={279} fontSize="10" fill="var(--color-text-secondary)">用户/项目/本地/CLI/企业托管/会话等 8 来源</text>
          <text x={56} y={298} fontSize="10" fill="var(--color-text-muted)">连续被拒时 DenialTracking 提醒模型换思路</text>

          <path d="M 300 265 L 336 265" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Step 4 */}
          <rect x={340} y={212} width={262} height={106} rx={18} fill="var(--color-bg-surface)" />
          <text x={358} y={238} fontSize="12.5" fontWeight={700} fill={brand}>04 tool.call() 执行与大输出防线</text>
          <text x={358} y={260} fontSize="10.5" fill="var(--color-text-primary)">onProgress 实时流 · 超 15s 自动后台化</text>
          <text x={358} y={279} fontSize="10" fill="var(--color-text-secondary)">50K 落盘 / 100K 绝对 / 200K 聚合上限</text>
          <text x={358} y={298} fontSize="10" fill="var(--color-text-muted)">支持返回 contextModifier · 报错转 is_error</text>

          <path d="M 471 318 L 471 344" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Step 5: Post Hooks & Self-Rendering UI */}
          <rect x={38} y={348} width={564} height={78} rx={18} fill="var(--color-bg-surface)" />
          <text x={58} y={375} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            05 后置 Hook（PostToolUse / PostToolUseFailure）+ 工具自渲染 UI.tsx
          </text>
          <text x={58} y={397} fontSize="10.5" fill="var(--color-text-secondary)">
            成功与失败分走两条独立 Hook · 每个工具自带 React 组件画 Diff / 终端输出
          </text>
          <text x={58} y={415} fontSize="10" fill={brand}>
            连续同类只读调用自动经 renderGroupedToolUse() 折叠为“Read 5 files”
          </text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            设计取舍：允许前置 Hook 改写参数换取灵活性，全链路以“错误即数据”保障会话不中断
          </text>
        </g>
      )}

      {aspectId === 'mcp-isolation' && (
        <g>
          {/* Top Zone: MCP Multi-Transport & Scopes */}
          <rect
            x={20}
            y={18}
            width={600}
            height={210}
            rx={24}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={44} fontSize="12.5" fontWeight={700} fill={brand}>
            MCP 外部能力统一接入与规模治理（src/services/mcp/）
          </text>

          <rect x={36} y={62} width={274} height={84} rx={16} fill="var(--color-bg-nested)" />
          <text x={173} y={87} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">7 种传输 / 8 种服务端配置</text>
          <text x={173} y={108} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">stdio · sse · sse-ide · http · ws · sdk · proxy</text>
          <text x={173} y={127} textAnchor="middle" fontSize="9.5" fill={brand}>内置 OAuth 2.0 + PKCE 自动续期</text>

          <rect x={330} y={62} width={274} height={84} rx={16} fill="var(--color-bg-nested)" />
          <text x={467} y={87} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">7 层配置作用域与体积护栏</text>
          <text x={467} y={108} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">从本地、项目一直覆盖到企业托管策略</text>
          <text x={467} y={127} textAnchor="middle" fontSize="9.5" fill={brand}>单次 MCP 输出超 25K Token 截断并压图</text>

          <rect x={36} y={158} width={568} height={54} rx={14} fill="var(--color-bg-nested)" />
          <text x={320} y={181} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">
            MCPTool 代理无缝复用主执行流水线，配合分区排序与 ToolSearch 应对百级工具集
          </text>
          <text x={320} y={199} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            同名工具冲突时内置工具永远优先，外部服务无法劫持核心工具名
          </text>

          {/* Bottom Zone: Native Local Execution & Isolation */}
          <rect x={20} y={248} width={600} height={198} rx={24} fill="var(--color-bg-nested)" />
          <text x={38} y={274} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            本机深耕定位与三档环境隔离（不抽象 Seam，直连本机换极致体验）
          </text>

          <rect x={36} y={292} width={178} height={134} rx={16} fill="var(--color-bg-surface)" />
          <text x={125} y={320} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">OS 级本地沙箱</text>
          <text x={125} y={344} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">macOS sandbox-exec</text>
          <text x={125} y={363} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">Linux bwrap 隔离</text>
          <text x={125} y={388} textAnchor="middle" fontSize="9.5" fill={brand}>叠加 BashTool 23 项检查</text>
          <text x={125} y={407} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">与 grep/diff 退出码语义表</text>

          <rect x={231} y={292} width={178} height={134} rx={16} fill="var(--color-bg-surface)" />
          <text x={320} y={320} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">Git Worktree 隔离</text>
          <text x={320} y={344} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">独立副本目录改代码</text>
          <text x={320} y={363} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">大依赖符号链接省空间</text>
          <text x={320} y={388} textAnchor="middle" fontSize="9.5" fill={brand}>物理阻断并行写冲突</text>
          <text x={320} y={407} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">无改动结束自动清理</text>

          <rect x={426} y={292} width={178} height={134} rx={16} fill="var(--color-bg-surface)" />
          <text x={515} y={320} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">整会话迁往远程</text>
          <text x={515} y={344} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">Claude Code Remote</text>
          <text x={515} y={363} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">WebSocket 流式回传</text>
          <text x={515} y={388} textAnchor="middle" fontSize="9.5" fill={brand}>云端独立沙箱运行</text>
          <text x={515} y={407} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">不改单工具底层接口</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            垂直终端路线：不抽象跨机执行后端，把本机 Diff、安全检查和 OS 沙箱体验做到最细
          </text>
        </g>
      )}
    </svg>
  );
}
