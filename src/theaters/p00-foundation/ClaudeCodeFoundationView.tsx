import {
  ClaudeCodeFoundationSvg,
  type ClaudeCodeFoundationAspectId,
} from './ClaudeCodeFoundationSvgs';
import { AspectBookFlow } from '@/components/book/AspectBookFlow';
import type { SourceDetailItem } from '@/components/theater/SourceDetailsFold';

interface InsightCard {
  tag: string;
  heading: string;
  body: string;
}

export interface ClaudeCodeFoundationAspectSpec {
  id: ClaudeCodeFoundationAspectId;
  code: string;
  shortLabel: string;
  title: string;
  lead: string;
  insights: InsightCard[];
  sourceDetails: SourceDetailItem[];
  file: string;
  codeSnippet: string;
}

export const CLAUDE_CODE_FOUNDATION_ASPECTS: ClaudeCodeFoundationAspectSpec[] = [
  {
    id: 'agent-first-loop',
    code: '01',
    shortLabel: 'Agent-first 极简主循环',
    title: '把控制权交给模型，而不是预设流程图',
    lead: '采用极简的 ReAct 主循环（思考 → 调工具 → 观察），而非提前写死步骤的 Workflow / Plan-and-Execute 编排：只要模型还要调工具就继续跑，不再调工具才结束。',
    insights: [
      {
        tag: '为什么这么设计',
        heading: '固定流程图难以应对真实编码中的突发情况',
        body: '改代码常遇到测试报错、依赖缺失等意外状况。如果提前用代码固定“先规划再执行再反思”的节点流，反而会限制模型根据现场报错自由调整路线。',
      },
      {
        tag: '怎么防止失控',
        heading: '代码不管“怎么想”，只管“能不能做”',
        body: '探索、排查和修改由模型自主推进；高危命令审批、轮次上限、费用预算和上下文压缩则由外层代码强制把关。',
      },
      {
        tag: '适用边界',
        heading: '适合开放探索，不适合固定合规流水线',
        body: '软件工程、排障重构等开放任务收益极大；若业务要求每一步必须严格按固定审批顺序执行，确定性工作流依然更合适。',
      },
    ],
    sourceDetails: [
      {
        heading: '核心主循环与单向 UI 解耦',
        detail:
          '主循环位于 src/query.ts（while (true)）。交互终端 screens/REPL.tsx 直接消费 query()，无头 / -p / SDK 入口先经 QueryEngine.ts 处理持久化与预算后再汇入同一个 query()；核心循环绝不依赖 UI 层。',
      },
      {
        heading: '底层为什么用 async function* 异步生成器',
        detail:
          'yield 天然零缓冲、自带按需背压（外层不取则内层暂停）；用户按 Ctrl+C 时调用 generator.return() 即可沿嵌套调用链级联清理并中止底层 API 请求；return 通道单独交付最终 Terminal 状态。',
      },
    ],
    file: 'src/query.ts · src/QueryEngine.ts · src/screens/REPL.tsx',
    codeSnippet:
      'export async function* query(params): AsyncGenerator<StreamEvent | Message, Terminal> // while (true)',
  },
  {
    id: 'agentic-search',
    code: '02',
    shortLabel: 'Agentic Search 替代 RAG',
    title: '不建向量索引，让模型直接实时搜代码',
    lead: '与其维护一套容易过期的向量检索流水线，不如直接给模型 Glob、Grep、Read 这些工程师日常工具。',
    insights: [
      {
        tag: '为什么放弃 RAG',
        heading: '代码库变化太快，且语义依赖精确调用链',
        body: '代码按字数切块容易把函数定义和调用拆散，刚改完文件向量索引就过期了；直接搜磁盘永远读到最新版本，也不必把整个私有仓库提前拿去做向量索引。',
      },
      {
        tag: '怎么避免爆窗',
        heading: '先搜目录与符号，只读真正需要的行',
        body: '模型先用 Glob/Grep 缩小范围再局部读取文件，配合按需加载技能与延迟工具 Schema，避免一开局就把上下文窗口塞满。',
      },
      {
        tag: '代价与边界',
        heading: '用少量多轮耗时换更高的准确率',
        body: '多轮自主搜索会比单次向量召回多走 1~3 轮工具调用、多消耗一些 Token，但在代码准确度与工程复杂度上综合收益高得多。',
      },
    ],
    sourceDetails: [
      {
        heading: '内置基础检索工具组合',
        detail:
          '主要依托 GlobTool（按路径模式筛选）、GrepTool（底层调用 ripgrep 高速搜符号）、FileReadTool（按行号区间读取）与 BashTool（查 git log、跑测试验证假设）。',
      },
      {
        heading: 'Seeing Like an Agent：随模型升级持续做减法',
        detail:
          'Anthropic 团队通过持续观察模型真实轨迹调整工具设计：按需渐进加载 Skills 与 shouldDefer 工具，并在模型变强后淘汰死板约束（如早期 TodoWrite 演化为更灵活的 Task 工具）。',
      },
    ],
    file: 'src/tools/GrepTool/ · src/tools/GlobTool/ · src/tools/FileReadTool/',
    codeSnippet:
      'Agentic Search = Glob(locate) → Grep(ripgrep) → FileRead(lines) → iterate until clear',
  },
  {
    id: 'unified-tool-extension',
    code: '03',
    shortLabel: '统一工具接口扩展',
    title: '内核固定不动，外部能力全走统一工具接口',
    lead: 'Claude Code 不开放替换主循环，而是把内置工具、MCP 和外部插件全部收进同一套 Tool 契约。',
    insights: [
      {
        tag: '为什么统一接口',
        heading: '新增任何外部能力，自动获得全套安全与并发能力',
        body: '只要符合 Tool 契约，外部接入的 MCP 工具立刻与内置 Bash 走完全相同的参数校验、权限审批和只读并发调度，无需为每种扩展单独写保护逻辑。',
      },
      {
        tag: '日常怎么定制',
        heading: '四类外围扩展口覆盖绝大多数业务需求',
        body: '想改代码级拦截挂 Hooks，想接内部系统接 MCP，想加团队规范写 CLAUDE.md / Skills，想封装流程配自定义 Subagent，都不必动核心循环。',
      },
      {
        tag: '边界与代价',
        heading: '心智简单，但无法整块替换核心模块',
        body: '固定主循环和存储格式让排查链路极其直接；代价是企业或第三方无法像微内核平台那样，用一份配置把主循环、模型协议或存储引擎整个换掉。',
      },
    ],
    sourceDetails: [
      {
        heading: 'src/Tool.ts 约 20 个核心契约字段',
        detail:
          '每个工具声明 Zod inputSchema、isReadOnly()、isConcurrencySafe()、shouldDefer、interruptBehavior() 与终端渲染方法。findToolByName() 不区分内置或 MCP 来源，统一进入 toolExecution.ts 执行管线。',
      },
      {
        heading: '外围 4 类扩展机制的源码落点',
        detail:
          '声明式 Hooks（23+ 事件，支持 PreToolUse / Stop 等确定性阻断）、MCP（7 种传输协议）、Skills（按需注入）与 AgentTool 自定义 Subagent。',
      },
    ],
    file: 'src/Tool.ts · src/tools.ts · src/services/tools/toolExecution.ts',
    codeSnippet:
      'Tool = { inputSchema: Zod, isReadOnly(), isConcurrencySafe(), shouldDefer, interruptBehavior(), call() }',
  },
  {
    id: 'thin-harness-codesign',
    code: '04',
    shortLabel: '轻框架，紧贴模型优化',
    title: '少写重型脚手架，把力气花在紧贴模型提效',
    lead: '顺应「苦涩的教训」押注下一代模型能力，不为了兼容所有模型做折中，而是深度吃透原厂模型红利。',
    insights: [
      {
        tag: '为什么不做重框架',
        heading: '给今天模型打的补丁，半年后往往变成束缚',
        body: '模型能力每几个月就跃升一次。把系统做成薄壳，只保留必要的安全、压缩和工具基础设施，才能让模型升级的红利直接释放出来。',
      },
      {
        tag: '紧贴模型省出什么',
        heading: '缓存命中率、体感延迟与行为准度同步拉满',
        body: '系统提示词、工具描述、Prompt Cache 断点、热缓存编辑和流式工具预执行全部围绕 Claude 联合调优，不用向多模型最低公分母妥协。',
      },
      {
        tag: '边界与代价',
        heading: '垂直爆发力极强，但不适合做多模型通用平台',
        body: '这套路线最适合聚焦单一主力模型、追求极致体验的产品团队；如果业务硬性要求多模型切换、多端宿主和开放插件生态，就会触及它的边界。',
      },
    ],
    sourceDetails: [
      {
        heading: '单体仓库的轻量工程手段（性能与发版）',
        detail:
          '在约 1,900 文件、51 万行 TS 单仓中：用 Bun feature() 宏在构建期物理删除未启用实验代码（DCE）；用 bootstrap/state.ts（150+ getter/setter）打破循环依赖并配 Zustand 驱动 UI；用 9 阶段并行启动把关键路径压到 ~235ms（重依赖 OTel 懒加载）；维护自研 ~1MB React/Ink 终端引擎承载复杂交互。',
      },
      {
        heading: '原厂协议级协同机制',
        detail:
          '包括 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 前缀切分、热缓存下的 cache_edits 定向删旧工具结果、API 侧 defer_loading 延迟展开工具、StreamingToolExecutor 流式并发只读工具，以及旁路安全分类器。',
      },
    ],
    file: 'src/services/api/claude.ts · src/bootstrap/state.ts · src/entrypoints/init.ts',
    codeSnippet:
      'Model × Runtime Co-Design = Thin Harness + Prompt Cache + Streaming Tools + Bun feature() DCE',
  },
];

export function ClaudeCodeFoundationView() {
  return (
    <AspectBookFlow
      items={CLAUDE_CODE_FOUNDATION_ASPECTS.map((item) => ({
        id: item.id,
        code: item.code,
        shortLabel: item.shortLabel,
        title: item.title,
        lead: item.lead,
        figure: <ClaudeCodeFoundationSvg aspectId={item.id} />,
        insights: item.insights,
        sourceDetails: item.sourceDetails,
        file: item.file,
        codeSnippet: item.codeSnippet,
      }))}
      accentColor="var(--color-brand-claude)"
      accentSoft="var(--color-brand-claude-soft)"
    />
  );
}
