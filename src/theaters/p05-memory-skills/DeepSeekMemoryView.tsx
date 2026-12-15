import { AspectBookFlow } from '@/components/book/AspectBookFlow';
import {
  DeepSeekMemoryAspectSvg,
  type DeepSeekMemoryAspectId,
} from './DeepSeekMemoryAspectSvgs';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

export interface DeepSeekMemoryAspectSpec {
  id: DeepSeekMemoryAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  file: string;
  codeSnippet: string;
}

export const DEEPSEEK_MEMORY_ASPECTS: DeepSeekMemoryAspectSpec[] = [
  {
    id: 'memory-boundary',
    code: '01',
    shortLabel: '记忆存什么（外置边界）',
    title: '内核刻意不内置长期记忆库：守住原始日志与接口，长期记忆划在内核之外',
    overview:
      '翻遍 DeepSeek Harness 全部能力包都找不到 packages/memory/——这不是缺了功能，而是避免把向量库、Embedding 模型和业务表结构死死耦合进通用底座的清醒边界。',
    metaCells: [
      { label: '内核存什么', value: '原始 Session Log' },
      { label: '长期记忆怎么接', value: 'MCP --patch / 上层插件' },
      { label: '设计收益', value: '零向量库与业务绑定' },
    ],
    keyPoints: [
      {
        heading: '轻量跨会话偏好：通过 --patch 按需挂载 MCP 记忆服务',
        body: '默认发行版不含长期记忆库；需要跨会话记住用户偏好或知识图谱时，挂载外部 MCP 服务即可。官方提供 3 套开箱参考：Memorix（沿用 Git 项目隔离的本地启发式记忆）、MCP Reference Memory（本地 JSONL 知识图谱）和 Engram（Go 轻量本地库），接入后自动成为 mcp__<server>__save / search 工具。',
      },
      {
        heading: '重业务深度记忆：完整留给上层插件自由建模',
        body: '编程助手 95% 的事实直接读代码更准；客服 CRM 的记忆必须打通工单、客户分级与企业权限；C 端陪伴或日记产品依赖人物关系表、时间线、情绪轨迹与冲突消解。内核不替业务拍板底层存储和遗忘算法，只提供干净的原始日志与扩展接口。',
      },
    ],
    file: 'docs/user/guide/mcp-memory.zh.md · packages/mcp/mcp-client/',
    codeSnippet:
      '--patch memorix.cordis.yml → mcp__<server>__save / search // 补一句与底层服务无关的提示即可生效',
  },
  {
    id: 'session-query',
    code: '02',
    shortLabel: '何时写与何时取（FTS5）',
    title: '写靠原始日志自动追加永不删改，取靠可选 5 工具 + 4 道安全检查防越权爆窗',
    overview:
      '对历史客观事实的回溯，DeepSeek Harness 不依赖容易失真的二次摘要，而是基于不可变原始日志建本地 SQLite FTS5 全文索引，并用 4 条硬约束守住面向模型的检索边界。',
    metaCells: [
      { label: '什么时候写', value: '每步自动追加原始日志' },
      { label: '什么时候取', value: '按需调 5 个只读工具' },
      { label: '安全保护', value: 'cwd 严等 + 限 100 + 溢写' },
    ],
    keyPoints: [
      {
        heading: '写时：Append-only 原始日志 + 本地 SQLite FTS5，不受压缩影响',
        body: 'session-query 定义 ctx.sessionQuery 接口，session-query-sqlite 直接为永不删改的原始 Session Log 建单文件 FTS5 倒排索引。哪怕老会话做过多次 /compact 摘要，当初的报错堆栈、命令输出和原始讨论仍可逐字查回，部署零外部数据库依赖。',
      },
      {
        heading: '取时：按需挂载（opt-in）的 5 个无游标只读工具',
        body: '实验插件 tool-session-query 默认关闭，启用后提供 2 个独占全文搜索工具（session_search、session_event_search，带 30 秒协作式超时，查当前会话自动截停在当前步前防自引用）和 3 个并发追踪读取工具（session_trace 查血缘树、session_event_trace 查压缩链、session_event_read 读完整事件 JSON）。',
      },
      {
        heading: '4 道工具安全检查：运行时鉴权、隐藏游标、复用溢写与错误净化',
        body: '① 身份取自 exec.agent 而非模型入参，跨会话要求 cwd 纯字符串严格相等（连符号链接不共享；无 cwd 仅限查自己），盲猜其他项目返回与“不存在”完全一致防探针；② 彻底隐藏 cursor/offset/limit，配置写死上限 100 条；③ 超大事件不另写截断，直接交 spill-policy 落盘预览；④ 底层 SQLite 诊断写内部日志，对外统一安全错误码。',
      },
    ],
    file: 'packages/session-query/session-query-sqlite/ · packages/experimental/tool-session-query/src/',
    codeSnippet:
      'cwd 严格相等 · 隐藏 cursor/limit(上限 100, 30s 超时) · 复用 spill-policy · SESSION_QUERY_TOOL_UNAUTHORIZED',
  },
  {
    id: 'skill-catalog',
    code: '03',
    shortLabel: '技能目录与缓存保护',
    title: '开局只发 500 字摘要目录，靠 digest 指纹保前缀缓存，高危技能限仅人触发',
    overview:
      '面对几十份专业指南，packages/skill/ 采用两段式按需加载：既不让开局窗口爆炸，又通过 digest 指纹检查确保目录不变时不打碎 KV Cache，且来源解耦支持远端 SSH 自动发现。',
    metaCells: [
      { label: '怎么发现', value: '500 字 <available_skills>' },
      { label: '保缓存策略', value: 'pre-step digest 无变不重发' },
      { label: '安全与来源', value: '仅人触发 + 远端 SSH 发现' },
    ],
    keyPoints: [
      {
        heading: 'digest 差异更新保缓存 + 删空追加空目录废止旧名',
        body: '目录作为持久 user 消息下发，单条描述默认上限 500 字符，明令模型动手前先领完整正文不得凭标题臆断。每次 agent/pre-step 比对当前技能列表的 digest 指纹：无变化绝不重发以稳守 KV Cache；仅变动时末尾追加新目录。若技能全部移除，专门追加空目录明文废止旧名称，防止模型靠历史惯性继续幻觉调用。',
      },
      {
        heading: '双入口同渲染 + 防重复加载 + disable-model-invocation',
        body: '模型调用 skill({ name }) 与用户输入 /name 注入完全相同的 <skill_content> 正文，并在目录末尾提醒已被内联注入时勿再重复调工具。标记了 disable-model-invocation 的高危技能不进模型目录，只能由人手动敲 /name 触发。',
      },
      {
        heading: '三角来源解耦，切到远端主机自动发现项目技能',
        body: 'skill/ 定义 ctx.skills 注册表，skill-filesystem 扫项目/自定义/用户目录并热监听，skill-office 提供内置 Word / PPT / Excel 指南。会话切到远端 SSH 主机（change_host）后，项目级技能自动从远端目录发现。',
      },
    ],
    file: 'packages/skill/tool-skill/src/index.ts:30-198 · skill-filesystem/ · skill-office/',
    codeSnippet:
      'DEFAULT_CATALOG_DESCRIPTION_MAX_LENGTH = 500 // pre-step 比对 digest · disable-model-invocation 仅限 /name',
  },
  {
    id: 'preset-generation',
    code: '04',
    shortLabel: '角色预设与配置版本隔离',
    title: '人设、工具与技能整体打包，后台热升级新一代时老会话稳守旧版本不漂移',
    overview:
      '除了单个技能，packages/preset/ 提供更高一层的角色能力封装，并用“配置版本隔离（Generation）”解决线上配置热更新惊动运行中长会话的经典痛点。',
    metaCells: [
      { label: '打包内容', value: '人设 + 工具集 + 技能集' },
      { label: '热更新隔离', value: '老会话守 Gen 1 / 新会话用 Gen 2' },
      { label: '持久化还原', value: 'Session 事件投影记录配置版本' },
    ],
    keyPoints: [
      {
        heading: '配置版本隔离（Generation）：配置随时热更，不惊动运行中的老会话',
        body: '将 persona、工具集与技能集打包为声明式 agentPreset（如 standard / ptc / minimal），派子代理也可按名选用。后台修改配置发布第 2 代时，运行中的老会话继续沿用第 1 代工具与系统提示，既避免中途行为割裂，也保住既有前缀 KV Cache；仅新会话或未发首条消息的空白会话切入第 2 代。',
      },
      {
        heading: '实际版本写入 Session 投影，断点续跑 100% 一致',
        body: '会话生效哪一代预设不靠脆弱的初始头死记，而是从 agentPreset 事件投影折叠还原，确保跨端恢复与重启续跑时工具清单与提示词严格一致。',
      },
    ],
    file: 'packages/preset/agent-preset-registry/src/index.ts:32 · session.ts',
    codeSnippet:
      'agentPreset = { persona, tools, skills } // Session 投影记录 Generation，老会话沿用 Gen 1',
  },
];

export function DeepSeekMemoryView() {
  return (
    <AspectBookFlow
      items={DEEPSEEK_MEMORY_ASPECTS.map((item) => ({
        id: item.id,
        code: item.code,
        shortLabel: item.shortLabel,
        title: item.title,
        lead: item.overview,
        figure: <DeepSeekMemoryAspectSvg aspectId={item.id} />,
        metaCells: item.metaCells,
        keyPoints: item.keyPoints,
        file: item.file,
        codeSnippet: item.codeSnippet,
      }))}
      accentColor="var(--color-brand-deepseek)"
      accentSoft="var(--color-brand-deepseek-soft)"
    />
  );
}
