import { useState } from 'react';
import { motion } from 'motion/react';
import { ClaudeCodeToolsSvg } from './ClaudeCodeToolsSvg';
import { DeepSeekToolsSvg } from './DeepSeekToolsSvg';
import { DiagramLegend } from '@/components/theater/DiagramLegend';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface DiffAxis {
  id: string;
  label: string;
  ccHighlightIds: string[];
  dshHighlightIds: string[];
  ccTakeaway: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const DIFF_AXES: DiffAxis[] = [
  {
    id: 'assembly',
    label: '注册组装与防错配',
    ccHighlightIds: ['filter', 'pool-mcp'],
    dshHighlightIds: ['registry-step'],
    ccTakeaway:
      '把 60+ 工具收在集中清单里，先靠 Bun 编译期 feature() 物理剔除内部工具，运行时再做四层过滤；合并 MCP 时故意采用“内置排前、MCP 排后”分区排序，保证增删外部服务不打碎前缀缓存。',
    dshTakeaway:
      '所有工具往 Cordis 总台动态注册，按 Agent 挂 restrict 交集滤网（只收不放）或动态开关；每步发请求前拍一张 ToolStep 快照锁住对象引用，用 === 防插件热更新导致旧参数打到新工具上。',
    whenToChoose:
      '固定形态的 CLI 工具追求启动速度和简单直接，选编译期静态组装；需要支持插件热插拔、多 Agent 差异化裁剪的平台底座，选动态注册表加单步快照。',
  },
  {
    id: 'paradigm',
    label: '调用范式：原生 vs PTC',
    ccHighlightIds: ['pool-mcp', 'tool-search'],
    dshHighlightIds: ['dual-root', 'ptc-sandbox', 'workflow-ptc'],
    ccTakeaway:
      '以标准 Function Calling 为主，配合 ToolSearch 与 defer_loading 按需展开工具定义；批量多 Agent 编排另走独立的 Dynamic Workflows 工具体系。',
    dshTakeaway:
      '通过 setRoot() 在 Native 与 PTC 之间一键切换，工具代码一行不改：PTC 下模型只见 run_code，自动获得沙箱 TypeScript SDK，百万字中间结果在独立进程里就地过滤，只把 inspect() 精炼输出送回上下文；同一沙箱还能跑 workflow-ptc 编排子 Agent。',
    whenToChoose:
      '步骤少、强探索的交互任务用原生调用就够了；涉及扫几十个文件、批量拉取外部 MCP 数据再筛选汇总时，PTC 能把多轮往返和巨量中间噪声一次压干。',
  },
  {
    id: 'concurrency',
    label: '并发调度与保序策略',
    ccHighlightIds: ['streaming-exec'],
    dshHighlightIds: ['batch-scheduler'],
    ccTakeaway:
      'StreamingToolExecutor 把工具执行叠进模型流式输出窗口：每收完一个只读工具块立刻并发启动，把 I/O 等待藏进生成耗时里；Bash 失败时级联取消同批兄弟调用，结果按原序回传。',
    dshTakeaway:
      '先等整步回复落盘获取永久序号，再进 batch.ts 用上限 10 的滑动并发池跑并发安全工具；遇写操作立起独占屏障，快任务在槽位里排队等队头按序提交，中途取消时未上车调用统一补写失败结果保配对。',
    whenToChoose:
      '追求单机终端极致低延迟，选流式提前并发；追求事件日志边界绝对干净与无密钥确定性回放，选先落盘再批处理调度。',
  },
  {
    id: 'guards',
    label: '权限拦截与参数约束',
    ccHighlightIds: ['validate-hook', 'permissions'],
    dshHighlightIds: ['stage-prepare', 'stage-complete'],
    ccTakeaway:
      'PreToolUse Hook 与 Bash 分类器并行执行，允许 Hook 或权限检查返回改写后的参数（updatedInput）；8 类权限规则按 deny > ask > allow 裁决，并追踪连续拒绝引导模型换思路。',
    dshTakeaway:
      '参数一进门就 deepFreeze 冻死，刻意禁止 pre-execute 偷改参数以保证日志、界面与实际执行完全一致；在审批之后单独设不可翻盘的 ctx.tools.guard() 一票否决硬红线，后置质检还可对成功结果一票翻盘。',
    whenToChoose:
      '需要灵活改写路径或注入默认参数时，可允许前置钩子修改输入；强调审计回放 100% 真实一致且防止免审模式越权时，应冻结参数并加一票否决硬守卫。',
  },
  {
    id: 'seam',
    label: '底层解耦与运行环境',
    ccHighlightIds: ['call-result', 'post-ui'],
    dshHighlightIds: ['stage-dispatch', 'seam-mcp'],
    ccTakeaway:
      '工具直接面向本机环境，且每个工具目录自带 React 的 UI.tsx 负责自渲染和同类合并，把单机终端的交互体验打磨到最细。',
    dshTakeaway:
      '底层按三角 Seam 把“接口、后端、工具”彻底三分，配置换掉后端即可把所有文件与终端工具零改动切到沙箱或远端 SSH；还能用旁路事件插件无侵入地加“先读才能改”等规则。',
    whenToChoose:
      '只专注本机终端的垂直产品可以直接直连本机 API 换取低抽象成本；要覆盖本地、容器沙箱与远端 SSH 多种运行环境的平台，必须做三角 Seam 解耦。',
  },
  {
    id: 'mcp-scale',
    label: '大规模 MCP 扩展治理',
    ccHighlightIds: ['pool-mcp', 'tool-search', 'call-result'],
    dshHighlightIds: ['seam-mcp'],
    ccTakeaway:
      '支持 7 种传输（8 种服务端配置）与 7 层配置作用域，内置 OAuth 2.0 自动续期；靠 API 侧 defer_loading + ToolSearch 在对话末尾展开 tool_reference 控上下文体积，单次 MCP 输出超 25K Token 就地截断并压缩图片。',
    dshTakeaway:
      '强制采用本地配置名拼 mcp__<local>__<tool> 防远程服务改名；超大服务开启 on-demand 按需加载（不污染子 Agent）；补齐指数退避重连、原子切换工具列表以及报错与输出里的凭据 [redacted] 自动脱敏。',
    whenToChoose:
      '只要接入的外部 MCP 工具超过几十个，按需加载、命名隔离与凭据脱敏都是上线刚需，区别在于依赖模型 API 原生 defer_loading 还是在宿主侧实现通用的按需加载器。',
  },
];

const ALWAYS_VISIBLE = () => true;

const DEFAULT_OVERVIEW = {
  ccSummary:
    '垂直一体化的极速终端方案：所有内置与 MCP 工具统一走 Tool 契约，靠编译期裁剪、分区排序和 ToolSearch 稳住缓存，再用 StreamingToolExecutor 把只读工具提前叠进模型流式窗口里并发跑完。',
  dshSummary:
    '三层解耦的平台化方案：顶部通过双根注册表在原生调用与 PTC 代码沙箱之间一键切换，中层走三阶段 5 关流水线和保序并发池，底层用三角 Seam 接缝实现本机、沙箱与远端 SSH 零改动切换。',
  summary:
    '点击上方任意对比维度，或直接点击左右图中的节点，即可同步高亮两套架构在对应环节的实现差异。',
};

export function DualComparisonView() {
  const [activeAxisId, setActiveAxisId] = useState<string | null>(null);
  const axis = activeAxisId ? DIFF_AXES.find((a) => a.id === activeAxisId) ?? null : null;

  const handleToggleAxis = (id: string) => {
    setActiveAxisId((prev) => (prev === id ? null : id));
  };

  const handleSelectByNode = (side: 'cc' | 'dsh', id: string) => {
    const matched = DIFF_AXES.find((item) =>
      side === 'cc' ? item.ccHighlightIds.includes(id) : item.dshHighlightIds.includes(id),
    );
    if (matched) setActiveAxisId(matched.id);
  };

  return (
    <div className="w-full space-y-5">
      {/* Dimension Pill Switcher (None selected by default) */}
      <div className="flex flex-wrap items-center gap-2">
        {DIFF_AXES.map((item) => {
          const selected = item.id === activeAxisId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleToggleAxis(item.id)}
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: selected ? 'var(--color-tab-active-bg)' : 'var(--color-bg-surface)',
                color: selected ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Architecture Diagrams */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-claude-soft)',
                color: 'var(--color-brand-claude)',
              }}
            >
              Claude Code
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              静态组装 + 流式并发 8 步流水线
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <ClaudeCodeToolsSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.ccHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('cc', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-claude)"
              dashedLabel="按需展开 / 并发"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>

        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-deepseek-soft)',
                color: 'var(--color-brand-deepseek)',
              }}
            >
              DeepSeek Harness
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              Native ↔ PTC + 三角 Seam
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <DeepSeekToolsSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.dshHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('dsh', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
            <DiagramLegend
              accentColor="var(--color-brand-deepseek)"
              dashedLabel="沙箱回传 / 调底座"
              className="hidden sm:flex sm:absolute sm:bottom-1 sm:right-1"
            />
          </div>
        </div>
      </div>

      {/* Bottom Comparison Strip */}
      <motion.div
        key={axis ? axis.id : 'overview'}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="p-5 md:p-6"
      >
        {axis ? (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.ccTakeaway} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.dshTakeaway} />
                </p>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl px-4 py-3 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-subtle)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                工程选型建议：
              </span>
              <GlossaryText text={axis.whenToChoose} />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · 整体思路
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={DEFAULT_OVERVIEW.ccSummary} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · 整体思路
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={DEFAULT_OVERVIEW.dshSummary} />
                </p>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl px-4 py-3 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-subtle)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {DEFAULT_OVERVIEW.summary}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
