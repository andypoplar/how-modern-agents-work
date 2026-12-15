import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ClaudeCodeToolsAspectSvg,
  type ClaudeCodeToolsAspectId,
} from './ClaudeCodeToolsAspectSvgs';
import { GlossaryText } from '@/components/glossary/GlossaryText';
import { SourceDetailsFold } from '@/components/theater/SourceDetailsFold';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

interface AspectExample {
  title: string;
  payload: string;
}

export interface ClaudeCodeToolsAspectSpec {
  id: ClaudeCodeToolsAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  example: AspectExample;
  file: string;
  codeSnippet: string;
}

export const CLAUDE_CODE_TOOLS_ASPECTS: ClaudeCodeToolsAspectSpec[] = [
  {
    id: 'pool-discovery',
    code: '01',
    shortLabel: '工具池与按需展开',
    title: '编译期裁剪 + 分区排序 + API 侧 ToolSearch，全流程护住前缀缓存',
    overview:
      'Claude Code 不做运行时插件注册中心，而是把 60+ 内置与 MCP 工具收进静态集中清单，用编译裁剪保启动速度，用分区排序和延迟加载守住前缀缓存。',
    metaCells: [
      { label: '注册形态', value: '编译期静态集中清单' },
      { label: '排序保缓存', value: '内置排前 · MCP 排后' },
      { label: '控开局体积', value: 'defer_loading + ToolSearch' },
    ],
    keyPoints: [
      {
        heading: 'Bun 编译期宏物理消除 + 运行时四层筛查',
        body: 'getAllBaseTools() 静态导入约 31 个核心工具，约 20 个内部工具包在 feature() 宏里，对外打包直接消除代码（嵌入 bfs/ugrep 时还会剔除 Glob/Grep 改由 Shell 承接）。getTools() 再按 --bare、REPL、全局 deny 规则与工具自身 isEnabled() 过滤。',
      },
      {
        heading: '分区排序防打碎缓存，同名内置永远优先',
        body: 'assembleToolPool() 先独立排序内置工具，再单独排序 MCP 工具拼在末尾，避免增删外部服务插进内置中间击穿前缀缓存；经 uniqBy("name") 去重确保外部服务无法覆盖同名内置工具。',
      },
      {
        heading: 'API 侧 defer_loading + ToolSearch 尾部展开',
        body: '标了 shouldDefer 的工具开局不进系统前缀，只常驻 3~5 个高频工具；模型用 ToolSearch（select: 精确点名、关键词、+前缀）命中后，由服务端在对话末尾追加 tool_reference 就地展开，原有前缀和严格模式语法缓存无需重建。',
      },
    ],
    example: {
      title: '新增一个 Slack MCP 工具时，前缀缓存为什么不会碎？',
      payload:
        '反例（混合按字母排序）：[Bash, Edit, mcp__slack_send, Read]\n  → 增删 Slack 会改变 Read 之前所有字节，前缀缓存整段作废\n正例（分区排序 + 延迟展开）：\n  前段：[Bash, Edit, Read, ...]（跨会话锁定，命中前缀缓存）\n  尾段：模型调 ToolSearch("+slack") → 对话末尾追加 tool_reference',
    },
    file: 'src/tools.ts:218-396 · src/Tool.ts · src/utils/searchExtraTools.ts',
    codeSnippet:
      'uniqBy([...builtIn].sort(byName).concat(mcp.sort(byName)), "name") // defer_loading → tool_reference',
  },
  {
    id: 'streaming-concurrency',
    code: '02',
    shortLabel: '流式并发与独占屏障',
    title: '模型还没说完就把只读工具并发跑完，遇写操作立屏障，结果严格按原序回传',
    overview:
      '把工具执行叠进大模型 5~30 秒的流式生成窗口里，是 Claude Code 单机终端响应极快的秘密；同时靠默认串行兜底、独占屏障与级联取消守住文件安全。',
    metaCells: [
      { label: '启动时机', value: '流式闭合块即刻开跑' },
      { label: '默认安全', value: '未显式声明一律串行' },
      { label: '交付顺序', value: 'FIFO 严格按原序回传' },
    ],
    keyPoints: [
      {
        heading: '流式提前并发 + 写操作独占屏障',
        body: 'StreamingToolExecutor 每收完一个闭合 tool_use 块立刻判断 canExecuteTool()：只有自身和所有在途工具均声明 isConcurrencySafe === true 才并发启动；遇写操作立刻暂停派发，等在途全部跑完再独占执行。静态路径（runTools）则用 partitionToolCalls 按默认上限 10 分批。',
      },
      {
        heading: '安全语义写成方法，按具体命令精细判断',
        body: 'TOOL_DEFAULTS 默认 isConcurrencySafe 与 isReadOnly 均为 false，防止新工具漏配引发并发写坏文件。且安全标记是接收当前输入的方法——同一个 BashTool 对 ls 返回只读、对 rm 返回非只读。',
      },
      {
        heading: 'Bash 失败级联取消，未知工具不堵队，结果按原序交付',
        body: '同批 Bash 报错时 siblingAbortController 立刻取消兄弟调用，而独立只读工具失败互不牵连；未知工具直接生成 is_error 不堵队。无论谁先跑完，结果严格按模型输出顺序（FIFO）交给下一轮。',
      },
    ],
    example: {
      title: '模型依次流式吐出 4 个调用的真实排程',
      payload:
        '输入序列：1. Read(a.ts) → 2. Grep("auth") → 3. Edit(a.ts) → 4. Read(b.ts)\n实际执行：\n  • 第 1、2 步只读并发：模型还在吐第 3 步时，Read 与 Grep 已同时跑完\n  • 遇第 3 步 Edit（写操作）：立独占屏障，等 1/2 结束再单独执行 Edit\n  • Edit 完成后再执行第 4 步 Read(b.ts)，避免读到改前旧文件\n回传顺序：无论谁先结束，严格按 1 → 2 → 3 → 4（FIFO）交付给模型',
    },
    file: 'src/services/tools/StreamingToolExecutor.ts:42-480 · toolOrchestration.ts:106-194',
    codeSnippet:
      'canExecuteTool = executing.length === 0 || (safe && executing.every(t => t.isConcurrencySafe))',
  },
  {
    id: 'execution-pipeline',
    code: '03',
    shortLabel: '单次调用 8 步流水线',
    title: '从两阶段校验、并行前置检查到 8 来源权限裁决与三级输出上限',
    overview:
      '所有内置与 MCP 工具共享同一条单次调用流水线：允许前置 Hook 灵活改写参数，权限按拒绝优先裁决，结果按三级上限控制体积，异常全部消化成模型可读数据。',
    metaCells: [
      { label: '前置检查', value: 'Hook 与 Bash 分类器并行' },
      { label: '权限裁决', value: '8 来源 deny > ask > allow' },
      { label: '结果体积', value: '50K / 100K / 200K 三级上限' },
    ],
    keyPoints: [
      {
        heading: '两阶段校验 + 投机分类器与前置 Hook 并行',
        body: '先按名称/别名查找，经 Zod safeParse 与工具自定义 validateInput() 校验并剥离内部保留字段。对 Bash 后台投机启动分类器同时流式跑 PreToolUse Hook；Hook 和权限检查在浅拷贝上补全相对路径，不改动原始入参（除非显式返回 updatedInput）。',
      },
      {
        heading: '8 来源拒绝优先裁决 + 连续拒绝提醒',
        body: '汇总用户、项目、本地、CLI、企业托管、斜杠命令与当前会话等 8 个规则来源，严格按 deny > ask > allow 裁决（临时授权盖不掉企业禁止）；连续被拒时 DenialTrackingState 提示模型换思路。',
      },
      {
        heading: '实时进度、三级体积防线与组件自渲染',
        body: 'tool.call() 边跑边推进度（助手模式超 15 秒转后台），支持返回 contextModifier，内置 grep/diff 退出码 1 语义识别。大结果按 50K 存盘 / 100K 单条绝对上限 / 200K 聚合上限三道防线控体积，错误全转 is_error；最后分走 PostToolUse / PostToolUseFailure 并由工具自带 UI.tsx 自渲染及同类折叠。',
      },
    ],
    example: {
      title: '一次 Bash 执行超大测试日志时的流水线处理',
      payload:
        '1. 校验与安检：Zod 验参 + PreToolUse Hook 与 Bash 安全分类器并行跑完\n2. 权限裁决：企业托管策略若含 deny 规则，直接拒绝（会话 allow 无效）\n3. 大结果防线：命令吐出 180KB 日志 → 触发 50K 存盘，上下文只留路径+2KB 预览\n4. 界面收尾：PostToolUse 通知钩子，前端由工具自带 UI.tsx 渲染折叠块',
    },
    file: 'src/services/tools/toolExecution.ts:539-880 · src/constants/toolLimits.ts',
    codeSnippet:
      'safeParse → validateInput → Hook||分类器 → 8源权限 → call(50K/100K/200K) → PostHook & UI.tsx',
  },
  {
    id: 'mcp-isolation',
    code: '04',
    shortLabel: 'MCP 传输与本机隔离',
    title: '7 种 MCP 传输与 OAuth 续期，工具直连本机并叠加 OS 沙箱、Worktree 与 CCR',
    overview:
      '作为垂直本机终端产品，Claude Code 选择不抽跨机执行抽象层，而是把 MCP 传输覆盖与本机交互细节打磨到最细，需要隔离时靠 OS 沙箱、Worktree 或整会话迁云解决。',
    metaCells: [
      { label: 'MCP 覆盖', value: '7 种传输 / 7 层作用域' },
      { label: 'MCP 限流', value: '单次 >25K Token 截断压图' },
      { label: '环境隔离', value: 'OS 沙箱 / Worktree / CCR' },
    ],
    keyPoints: [
      {
        heading: '7 种传输协议 + 7 层配置 + OAuth 2.0 自动续期',
        body: 'TransportSchema 覆盖 stdio、sse、sse-ide、http、ws、sdk、claudeai-proxy 共 7 种传输（服务端配置 8 种另含 ws-ide），支持 OAuth 2.0 + PKCE 自动刷新凭据与从本地到企业托管的 7 层作用域；单次 MCP 输出超 25K Token 就地截断并压缩图片。',
      },
      {
        heading: '本机深度体验 + 三档隔离方案',
        body: '工具直接面向本机 API 并自带 React UI.tsx 与 23 项 Bash 安全检查；需要安全或并行隔离时，按场景选择 macOS sandbox-exec / Linux bwrap 本地沙箱、Git Worktree 物理隔离目录，或将整条会话迁往远程云端环境（CCR）。',
      },
    ],
    example: {
      title: '不同隔离需求分别走哪一档？',
      payload:
        '• 防命令误删工作区外文件 → OS 沙箱（sandbox-exec / bwrap）限制读写路径\n• 多个任务并行改同一仓库 → Git Worktree 各自独占工作目录，结束自动清理\n• 彻底隔离到云端容器执行 → CCR（Claude Code Remote）整会话迁往远程',
    },
    file: 'src/services/mcp/types.ts · src/utils/mcpValidation.ts · src/utils/worktree.ts',
    codeSnippet:
      'MCP(7 传输 / OAuth PKCE / 25K 截断) · 隔离(sandbox-exec / bwrap | Worktree | CCR)',
  },
];

export function ClaudeCodeToolsView() {
  const [activeId, setActiveId] = useState<ClaudeCodeToolsAspectId>('pool-discovery');
  const currentIdx = CLAUDE_CODE_TOOLS_ASPECTS.findIndex((a) => a.id === activeId);
  const aspect = CLAUDE_CODE_TOOLS_ASPECTS[currentIdx] ?? CLAUDE_CODE_TOOLS_ASPECTS[0];

  const handleStep = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(CLAUDE_CODE_TOOLS_ASPECTS.length - 1, currentIdx + delta));
    setActiveId(CLAUDE_CODE_TOOLS_ASPECTS[nextIdx].id);
  };

  return (
    <div className="w-full space-y-5">
      {/* 4 Aspect Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CLAUDE_CODE_TOOLS_ASPECTS.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--color-brand-claude)' : 'var(--color-bg-surface)',
                color: active ? '#FFFFFF' : 'var(--color-text-secondary)',
              }}
            >
              <span className="font-mono-num opacity-80">{item.code}</span>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-6 lg:h-[700px] lg:grid-cols-12">
        {/* LEFT: Dedicated Aspect Structure SVG */}
        <div className="surface-outer flex flex-col p-5 md:p-7 lg:col-span-7 lg:h-full lg:min-h-0">
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--color-brand-claude-soft)',
                  color: 'var(--color-brand-claude)',
                }}
              >
                Claude Code · 维度 {aspect.code}
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {aspect.shortLabel}
              </span>
            </div>

            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {currentIdx + 1} / {CLAUDE_CODE_TOOLS_ASPECTS.length} 个核心维度
            </span>
          </div>

          <motion.div
            key={aspect.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="flex flex-1 min-h-0 items-center justify-center"
          >
            <ClaudeCodeToolsAspectSvg aspectId={aspect.id} />
          </motion.div>

          <div className="mt-3 flex shrink-0 items-center justify-between pt-2">
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              按组装发现、并发调度、单次流水线与外部隔离 4 个独立维度拆解工具系统
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentIdx <= 0}
                onClick={() => handleStep(-1)}
                aria-label="上一个维度"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={currentIdx >= CLAUDE_CODE_TOOLS_ASPECTS.length - 1}
                onClick={() => handleStep(1)}
                aria-label="下一个维度"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Transparent Panel */}
        <div className="flex min-w-0 flex-col p-5 lg:col-span-5 lg:h-full lg:min-h-0">
          <motion.div
            key={aspect.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex min-w-0 flex-1 min-h-0 flex-col"
          >
            <div className="min-w-0 flex-1 min-h-0 space-y-3 overflow-y-auto pb-1 pr-1">
              <div>
                <h3
                  className="text-lg font-semibold leading-snug tracking-tight"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  <GlossaryText text={aspect.title} />
                </h3>
                <p
                  className="mt-1.5 text-[13px] leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <GlossaryText text={aspect.overview} />
                </p>
              </div>

              {/* 3 Meta Cells */}
              <div className="grid grid-cols-3 gap-2">
                {aspect.metaCells.map((cell) => (
                  <div
                    key={cell.label}
                    className="rounded-xl px-3 py-2"
                    style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                  >
                    <div className="text-[10px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                      {cell.label}
                    </div>
                    <div
                      className="mt-0.5 text-[11.5px] font-semibold leading-snug"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {cell.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Mechanisms */}
              <div className="space-y-2">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  关键机制
                </div>
                <ul className="space-y-2">
                  {aspect.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed"
                      style={{
                        backgroundColor: 'var(--color-bg-subtle)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        <span
                          className="font-mono-num text-[11px] font-bold"
                          style={{ color: 'var(--color-brand-claude)' }}
                        >
                          0{i + 1}
                        </span>
                        <span>
                          <GlossaryText text={pt.heading} />
                        </span>
                      </div>
                      <p
                        className="mt-1 text-[12px] leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        <GlossaryText text={pt.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Concrete Example */}
              <div
                className="rounded-xl p-3"
                style={{ backgroundColor: 'var(--color-bg-nested)' }}
              >
                <div className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold">
                  <span
                    className="rounded-md px-1.5 py-0.5 text-[10.5px]"
                    style={{
                      backgroundColor: 'var(--color-brand-claude-soft)',
                      color: 'var(--color-brand-claude)',
                    }}
                  >
                    具体例子
                  </span>
                  <span style={{ color: 'var(--color-text-primary)' }}>{aspect.example.title}</span>
                </div>
                <pre
                  className="font-mono-num overflow-x-auto whitespace-pre-wrap break-words rounded-lg px-2.5 py-2 text-[11px] leading-[1.55]"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {aspect.example.payload}
                </pre>
              </div>

              {/* Collapsible Source & Implementation Details */}
              <SourceDetailsFold
                title="展开源码实现与出处"
                accentColor="var(--color-brand-claude)"
                file={aspect.file}
                codeSnippet={aspect.codeSnippet}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
