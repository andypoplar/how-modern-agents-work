import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CodeCompareRow,
  CodeExampleFold,
  MarkdownCodeBlock,
} from '@/components/book/MarkdownCodeBlock';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  KnowledgeBoundarySvg,
  LongTermMemorySvg,
  MemoryRecallExtractSvg,
  RetrievalSessionQuerySvg,
  SkillExecStabilitySvg,
  SkillPipelineDiscoverySvg,
  ThreeMemorySchoolsSvg,
  type MemoryStorageScene,
  type RecallExtractScene,
  type RetrievalScene,
  type SkillDiscoveryScene,
  type StabilityScene,
} from './P05MemorySvgs';

interface SceneTabsProps<T extends string> {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}

function SceneTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: SceneTabsProps<T>) {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2.5">
      <span
        className="text-xs font-semibold tracking-wide"
        style={{ color: 'var(--color-text-muted)' }}
      >
        {label}
      </span>
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex flex-wrap items-center gap-1 rounded-full p-1"
        style={{ backgroundColor: 'var(--color-tab-track)' }}
      >
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--color-tab-active-bg)' : 'transparent',
                color: active ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const CHAPTER_ROADMAP = [
  {
    code: '10.1',
    sectionId: 'sec-knowledge-boundaries',
    name: '记忆、检索与技能的边界',
    desc: '承接第 7–9 章，划清 6 类机制的职责边界与三种常见记忆方案',
  },
  {
    code: '10.2',
    sectionId: 'sec-long-term-memory',
    name: '长期记忆的写入与存储',
    desc: '只记代码查不到的事实、双层截断、防路径篡改与多级隔离',
  },
  {
    code: '10.3',
    sectionId: 'sec-recall-extract',
    name: '记忆召回与后台提取',
    desc: '异步语义预取、距今天数提醒、防编辑错位与后台 Fork 提取',
  },
  {
    code: '10.4',
    sectionId: 'sec-retrieval-fts5',
    name: '四类资料检索与日志搜索',
    desc: '按变动频率选型检索，深拆 DSH SQLite FTS5 与 4 道护栏',
  },
  {
    code: '10.5',
    sectionId: 'sec-skill-pipeline',
    name: '技能编写与按需加载',
    desc: 'SKILL.md 写法、4 步预处理管道、1% 预算与清单哈希保缓存',
  },
  {
    code: '10.6',
    sectionId: 'sec-skill-stability',
    name: '技能安全与长会话稳定',
    desc: 'Inline vs Fork、白名单安全、压缩后恢复与预设引用计数热更新',
  },
];

/* ==========================================================================
   10.1 Boundaries & Three Schools
   ========================================================================== */
const BOUNDARY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 这一章到底在解决什么统一问题',
    tone: 'accent',
    heading: '单次会话跑稳之后，跨会话协作面临同一个核心问题：上下文之外的信息怎么准确带进来？',
    summary:
      '到第 9 章为止，Agent 已经拥有了完整的上下文预算与压缩（第 7 章）、工具调用与 MCP 生态（第 8 章）以及权限与 OS 沙箱防线（第 9 章）。但只要关掉终端、第二天重新开启会话，它就会退回一张“失忆白纸”。很多人把「记忆、检索、技能」当成三件互不相干的功能，实际上它们共同回答的是同一道工程题：==如何在不撑爆窗口、不打碎前缀缓存、不被过时信息误导的前提下，把上下文之外沉淀下来的“事实、历史资料与标准流程”按需送进当前推理？==',
    points: [
      {
        label: '先划出去：3 样最容易与“长期记忆”混为一谈的机制',
        text: '生产代码里经常把名称带 memory 或持久化文件混在一起，必须先分清职责：CLAUDE.md 存团队手写并签入 Git 的静态项目规范；Session Memory 路径带 sessionId，只记录当前这一场会话的工作摘要（用于第 7 章压缩时免调一次摘要 LLM），并不是跨会话长期记忆；Plan 与 Task 分别负责当前任务的方案对齐与步骤进度追踪，任务结束即退场。',
        example: (
          <CodeExampleFold
            badge="概念对照"
            badgeTone="neutral"
            label="四种持久化文件的真实路径与职责分工（Claude Code 源码边界）"
          >
            <MarkdownCodeBlock
              title="同样落盘成 Markdown，职责与生命周期完全不同"
              language="text"
              showLineNumbers={false}
              code={`1. 项目静态规范（人维护、签入 Git、每次会话必载）
   ./CLAUDE.md
   → 记“项目是什么”：架构约定、测试命令、代码规范

2. 同会话工作笔记（Session Memory，仅本会话生效）
   ~/.claude/projects/{slug}/{sessionId}/session-memory/summary.md
   → 记“这一场聊了啥”：供压缩阶段替代老消息摘要，不跨会话共享

3. 当前任务状态（Plan / Task，随任务结束退场）
   → Plan 对齐实现方案；Task 追踪当前会话的步骤清单与完成度

4. 跨会话长期记忆（memdir，跨会话生效、按需召回）
   ~/.claude/projects/{slug}/memory/MEMORY.md + *.md
   → 记“代码与 Git 查不到的跨会话元信息”：偏好、反馈原因、决策、外部指针`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '把本章三块串成一条主线：存与查事实（记忆与检索）→ 复用标准流程（技能与预设）',
        text: '贯穿本章的连续场景是一场「连续三周迭代支付核心模块」的真实协作：前半章（10.2–10.4）解决“知道什么”——记住团队协作偏好与项目决策、异步召回并防止过时误导、按变动频率查当前代码库、历史报错日志与外部文档；后半章（10.5–10.6）解决“怎么按固定流程干活”——把代码审查、发版与排障沉淀为按需加载的技能与角色预设，并在几十轮压缩和后台热更新里保持稳定。',
      },
    ],
  },
  {
    tag: '三种常见记忆方案',
    tone: 'neutral',
    heading: '动手做长期记忆前，先看其他系统是怎么做的：按业务定位分成三类方案',
    points: [
      {
        label: '方案 1 · 轻量文件记忆（Claude Code src/memdir/）',
        tone: 'claude',
        text: '面向编程与个人长期协作助手：绝大部分客观事实都在当前代码和 Git 里，记忆只需用结构化 Markdown 管好少量不可推导的偏好与决策，人可以直接打开审阅和编辑。',
      },
      {
        label: '方案 2 · 内核留白 + 原始日志检索 + MCP 外挂（DeepSeek Harness）',
        tone: 'deepseek',
        text: '面向通用 Agent 运行时与企业底座：内核只把不可变原始会话日志与 SQLite FTS5 全文检索做扎实，长期记忆通过 MCP 按需外挂，避免把通用框架锁死在某一种向量库或遗忘算法上。',
      },
      {
        label: '方案 3 · 业务侧自建记忆系统（垂直客服 / CRM / 长期陪伴）',
        text: '当“记住用户是谁、发生过什么关系变化与工单/情绪时间线”本身就是核心业务数据，且缺乏编译器或单元测试这类确定性校验时，才值得在业务层自建结构化主表（保证事实唯一归属）、冲突消解写入管道与分层混合检索。',
      },
    ],
  },
];

/* ==========================================================================
   10.2 Long-Term Memory Design: Writing, Storage & Scopes
   ========================================================================== */
const MEMORY_STORAGE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 10.1 划清边界后的第一关',
    tone: 'accent',
    heading: '为什么“把聊过的内容全存下来”反而会害了 Agent？先立写入边界，再定写入模板',
    points: [
      {
        label: '写入边界：凡是能从当前代码、Git 或 CLAUDE.md 直接确认的事实，一律禁止写入长期记忆',
        text: '在支付模块连续迭代三周的过程中，如果第一周记忆写死了“退款校验在 src/pay/refund.ts 第 42 行”，第二周代码重构后这条看似笃定的旧记录就会误导模型写出错误补丁。Claude Code 在提示词中专门设置排除清单（WHAT_NOT_TO_SAVE）：代码架构、文件路径、Git 历史、调试修复步骤、CLAUDE.md 已有内容与临时任务进度，==即使用户明确要求保存也应引导转为可持久化的决策或约束==。',
      },
      {
        label: 'Claude Code 固定四类记忆（closed taxonomy）：为什么不用自由标签？',
        tone: 'claude',
        text: '自由标签运行几周就会碎片化、召回匹配含糊。源码把长期记忆收紧为固定的 4 种类型：user（用户画像与偏好）、feedback（协作反馈与规范）、project（非代码可推的项目进展与决策）、reference（外部系统定位指针，如 Linear 看板或监控面板）。',
      },
      {
        label: '关键写入规范 1：feedback 必须正反两面都记，且强制带 Why 与 How to apply',
        tone: 'claude',
        text: '源码中有一处极易被忽略的设计：feedback 不仅记“不要做什么”，也记“用户肯定的好做法”——==只保存纠正会让模型规避错误，却容易偏离用户已认可的高效风格并变得过度保守==。同时正文强制附带 Why（事故或偏好背景）与 How to apply（适用范围），让模型遇到边界情况时能独立判断，而不是机械套用死规则。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="claude"
            label="feedback 记忆写法：带 Why/How 与精确 description vs 笼统禁令"
          >
            <CodeCompareRow
              goodTitle="带背景原因、适用边界与精确 description"
              goodCode={`---
name: 集成测试直连本地数据库
description: 支付模块集成测试禁止 mock 数据库，须连接本地测试库
type: feedback
---

编写支付与对账集成测试时，使用真实本地测试数据库，不要用 mock 替代。

**Why:** 上季度 mock 测试全部通过，但线上迁移脚本因真实索引约束失败。
**How to apply:** 涉及 SQL/事务的集成测试必须连测试库；纯函数单元测试仍可轻量 stub。`}
              badTitle="缺少原因与边界、description 过于宽泛"
              badCode={`---
name: 测试偏好
description: 用户偏好
type: feedback
---

不要 mock 数据库。
（后果 1：description 太泛，Sonnet 召回阶段看不出相关性）
（后果 2：没有 Why，模型连纯函数单元测试都不敢用 stub）`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '关键写入规范 2：project 类型必须把相对日期转为绝对日期',
        tone: 'claude',
        text: '用户说“下周四开始支付发版冻结”，两周后这条记忆再被召回时，“下周四”已经完全失去参照。写入时必须改写为具体绝对日期（如 2026-03-05），避免跨周误判时间线。',
      },
    ],
  },
  {
    tag: 'Claude Code · 索引落盘、防篡改与多级作用域',
    tone: 'claude',
    heading: 'MEMORY.md 只做轻量目录：双层截断防爆窗、跳过仓库配置防恶意路径覆盖',
    points: [
      {
        label: '入口索引的双层截断（200 行 + 25 KB）与带修复指引的警告',
        text: '每条记忆存为独立主题 .md 文件，入口文件 MEMORY.md 只保留一行摘要链接。载入时由 truncateEntrypointContent() 先按 200 行截断，再按 25,000 字节在最近换行符处截断——线上曾出现行数未超 200、却把整篇文档挤成单行高达 197 KB 的极端索引。截断后追加的警告不仅报错，还直接说明如何拆行整理；同时实验性特性开关 skipIndex（tengu_moth_copse）正在验证是否省去索引更新步骤，以消除“写了主题文件却漏改索引”的两步操作出错风险。',
        example: (
          <CodeExampleFold
            badge="CC 源码逻辑"
            badgeTone="claude"
            label="MEMORY.md 入口示例与 truncateEntrypointContent() 双层截断逻辑"
          >
            <MarkdownCodeBlock
              title="src/memdir/memdir.ts · 行数 + 字节数双层截断"
              language="ts"
              code={`export const MAX_ENTRYPOINT_LINES = 200;
export const MAX_ENTRYPOINT_BYTES = 25_000; // 防单行超长撑爆上下文

export function truncateEntrypointContent(raw: string) {
  const lines = raw.trim().split('\\n');
  let truncated = lines.length > MAX_ENTRYPOINT_LINES
    ? lines.slice(0, MAX_ENTRYPOINT_LINES).join('\\n')
    : raw.trim();

  // 第 2 层：超字节上限时回退到上一个换行符，不从行中间切断
  if (truncated.length > MAX_ENTRYPOINT_BYTES) {
    const cutAt = truncated.lastIndexOf('\\n', MAX_ENTRYPOINT_BYTES);
    truncated = truncated.slice(0, cutAt > 0 ? cutAt : MAX_ENTRYPOINT_BYTES);
  }
  // 警告同时携带修复建议：每条索引保持单行 <200 字，正文移入主题文件
  return truncated;
}`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '预创建目录、Worktree 共享与拒绝恶意仓库覆盖路径',
        text: '会话启动时先幂等预创建记忆目录，并在提示词注入 DIR_EXISTS_GUIDANCE 告知“目录已存在，直接 Write，不要跑 ls 或 mkdir”，用系统预设直接消除模型的无效工具调用。路径按 findCanonicalGitRoot() 计算，确保同一仓库的多个 Git Worktree 共享同一份记忆。自定义 autoMemoryDirectory 只读策略/命令行/本地/用户四个可信层，==刻意跳过仓库自带的 projectSettings==，防止克隆陌生恶意仓库后被篡改自动写入目录至 ~/.ssh 等敏感位置。',
        example: (
          <CodeExampleFold
            badge="安全路径链"
            badgeTone="claude"
            label="三级路径解析优先级与安全排除 projectSettings"
          >
            <MarkdownCodeBlock
              title="src/memdir/paths.ts · 记忆目录解析优先级"
              language="text"
              showLineNumbers={false}
              code={`优先级 1：CLAUDE_COWORK_MEMORY_PATH_OVERRIDE（SDK / Cowork 覆盖）
优先级 2：autoMemoryDirectory（仅读 policy → flag → local → user，故意忽略仓库 projectSettings）
优先级 3：~/.claude/projects/{sanitized-git-root}/memory/（同仓 Worktree 共享）

是否启用（五级优先）：
CLAUDE_CODE_DISABLE_AUTO_MEMORY → 禁 | --bare → 禁 | 远程无持久化 → 禁 | settings → 按配置 | 默认启用`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '一套目录不够用时：团队记忆、子 Agent 独立记忆与 KAIROS 按日日志',
        text: '当协作规模扩大，单人私有目录会扩展出三种作用域（可在上方切换「② 个人 / 团队 / 子 Agent / KAIROS 作用域」查看）：① 团队记忆（TEAMMEM）增设 memory/team/ 目录并各自维护 MEMORY.md，按 user 永私有、project/reference 偏团队分流，且明令严禁在团队记忆中写入密钥凭证；② 子 Agent 记忆（agentMemory）按 agentType 分为 user / project / local 三作用域，存放探索器或测试器专属操作技巧，不污染主记忆；③ 长期运行模式 KAIROS 改为按日期追加 logs/YYYY/MM/DD.md，再由 /dream 定期整理成主题记忆，避开高频改索引的写冲突。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 内核留白与 MCP 外挂',
    tone: 'deepseek',
    heading: '为什么 56 个能力分组里刻意没有 packages/memory/？',
    points: [
      {
        label: '通用底座不押注单一记忆数据模型',
        text: 'DeepSeek Harness 官方文档明确指出：编程偏好、客服工单分级与陪伴型人物关系对数据结构、检索与遗忘算法的要求截然不同。在内核硬编码向量库或抽取管线，会把整个框架与特定存储和模型账号强耦合。因此内核只守住“不可变原始日志 + FTS5 检索”和“标准 MCP 工具接口”。',
      },
      {
        label: '三份默认关闭的官方参考配置，显式 --patch 按需启用',
        text: '需要跨会话记忆时，可通过 --patch 挂载外部 MCP 服务（官方提供 Memorix 本地启发式记忆、MCP Reference Memory 本地 JSONL 实体图谱子串匹配、Engram 按项目隔离存储三份参考配置）。挂载后自动变成标准工具 mcp__服务名__工具名，提示词仅需补一句提供方无关的引导；子进程启动前自动剥离环境凭证，断连走指数退避重连（复用第 8.8 节防护）。',
        example: (
          <CodeExampleFold
            badge="DSH 配置示例"
            badgeTone="deepseek"
            label="通过 --patch 按需挂载外部记忆 MCP 与提供方无关提示词引导"
          >
            <MarkdownCodeBlock
              title="DeepSeek Harness · 按需挂载外部记忆 MCP"
              language="text"
              showLineNumbers={false}
              code={`# 默认发行组合不带长期记忆库；需要时显式传入参考 patch
dsh --patch patches/mcp-memory-memorix.yaml   # 或 server-memory / engram

# 接入后暴露为标准工具（子进程已剥离宿主环境凭证）
mcp__memory__save(...)
mcp__memory__search(...)

# 提示词仅需一句提供方无关引导（docs/user/guide/mcp-memory.zh.md）：
"用户要求记住某事时调用记忆写入工具；历史信息可能相关时，检索记忆并使用相关结果。"`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
];

/* ==========================================================================
   10.3 Semantic Recall, Freshness Defense & Background Extraction
   ========================================================================== */
const RECALL_EXTRACT_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 存了上百条之后的新难题',
    tone: 'accent',
    heading: '记忆越攒越多，怎么在不拖慢主对话的前提下挑出最相关的几篇，又怎么防旧记忆误导与漏记？',
    summary:
      '10.2 解决了“记什么和存在哪”，但连续迭代三周、目录里攒了五六十篇主题笔记后，立刻会冒出三个运行期问题：① 全读进上下文太贵，怎么精准按需召回还不增加首字延迟？② 一两个月前的笔记已经变陈旧，怎么防模型当成当下事实瞎改代码？③ 很多有价值的经验聊完就过去了，用户忘了说“记住”，怎么在不打断主对话的情况下后台自动提取？',
  },
  {
    tag: '1. 异步语义召回与真实注入报文',
    tone: 'claude',
    heading: '两种互斥模式 + 单次遍历扫描 + 预过滤槽位，与主模型请求并行执行消除等待延迟',
    points: [
      {
        label: '互斥入口：看目录 vs 每轮异步预取 Top 5',
        text: '系统通过特性开关在两条互斥路径间切换：关闭预取时，启动直接把 MEMORY.md 索引注入用户上下文；开启预取时（本地离线默认开启），则跳过全量索引注入，改为每轮主请求开头并发启动 pendingMemoryPrefetch——在主模型流式生成的同时，后台完成扫描与 Sonnet 语义筛选，==使旁路模型调用（sideQuery）的延迟与主响应并行重叠==；省流模式或单个词输入则直接跳过。',
      },
      {
        label: 'scanMemoryFiles() 单次遍历优化：把 syscall 数量减半',
        text: '传统做法是先 stat 全部文件拿修改时间、排序取前 200、再逐个 read 前 30 行（N + 200 次系统调用）。Claude Code 改为并行直接读所有 .md 文件的前 30 行 frontmatter（readFileInRange 同时带回 mtimeMs），再按新→旧排序截取最新 200 篇，对常见场景（N ≤ 200）系统调用直接减半。',
        example: (
          <CodeExampleFold
            badge="CC 源码优化"
            badgeTone="claude"
            label="scanMemoryFiles() 单次遍历 + alreadySurfaced 预过滤 + recentTools 去噪"
          >
            <MarkdownCodeBlock
              title="src/memdir/memoryScan.ts & findRelevantMemories.ts"
              language="ts"
              code={`// 1. 单次遍历：只读前 30 行 frontmatter（同时取 mtime），按最新截留 200 篇
const headers = (await Promise.allSettled(
  mdFiles.map((rel) => readFrontmatterTop30Lines(rel))
))
  .filter((r) => r.status === 'fulfilled')
  .map((r) => r.value)
  .sort((a, b) => b.mtimeMs - a.mtimeMs)
  .slice(0, 200);

// 2. 关键：在调用 Sonnet 之前先剔除本会话已展示过的记忆（alreadySurfaced）
//    避免已展示记忆占满 5 个召回槽位
const candidates = headers.filter((h) => !alreadySurfaced.has(h.filePath));

// 3. Sonnet sideQuery 语义选 Top 5（max_tokens: 256, JSON Schema 输出）
//    提示词明确区分 recentTools：排除这些工具的用法文档，但保留警告与已知坑`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '双层预算上限与自动复位：单篇 4 KB / 单轮 20 KB / 整场 60 KB',
        text: '选出的最多 5 篇记忆经 <system-reminder> 注入，绕开了普通工具结果预算，因此单独设了硬上限：单篇截断至 4 KB（200 行，保留 frontmatter 与开头上下文），单轮最多 20 KB；整场累计达到 60 KB 后停止预取。计数通过扫描当前消息列表动态算出——==一旦触发第 7 章的全量压缩，旧附件离开上下文后计数器自动归零，后续回合可以重新召回所需记忆==。',
      },
      {
        label: '真实注入形态与 isPartialView 编辑陷阱',
        text: '召回的记忆作为带 isMeta: true 的用户消息注入（对话界面隐藏，模型完整可见）。这里还藏着一个真实源码陷阱：CLAUDE.md 与 MEMORY.md 等自动注入文件在进入上下文前剥离了 HTML 注释/frontmatter 或做了截断，与磁盘原文并不一致，因此 readFileState 必须标记 isPartialView: true——==如果后续模型想用 Edit/Write 修改它们，必须先做一次真正的 Read 拿到磁盘原文==，否则 old_string 极易匹配失败或改错行。',
        example: (
          <CodeExampleFold
            badge="真实注入报文"
            badgeTone="claude"
            label="模型实际看到的召回记忆报文（近期记忆 vs 47 天前过时记忆）"
          >
            <MarkdownCodeBlock
              title="src/utils/attachments.ts · relevant_memories 注入格式（isMeta: true）"
              language="text"
              showLineNumbers={false}
              code={`<system-reminder>
<!-- 近期记忆（今天/昨天）：不附带过期警告 -->
Memory (saved today): ~/.claude/projects/.../feedback_no_mock.md:
---
name: 集成测试直连本地数据库
type: feedback
---
编写支付与对账集成测试时，使用真实本地测试数据库...

<!-- 超过 1 天：直接标注距今天数 + 强制核验警告 -->
This memory is 47 days old. Memories are point-in-time observations, not live
state — claims about code behavior or file:line citations may be outdated.
Verify against current code before asserting as fact.

Memory: ~/.claude/projects/.../project_freeze.md:
2026-03-05 后移动端 v3.2 发布合并冻结...
</system-reminder>`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '2. 时效性检查与防过时误导',
    tone: 'neutral',
    heading: '为什么不写 ISO 时间戳而直写“47 days ago”？三道防过时规则均经过评测验证',
    points: [
      {
        label: '直接标注距今天数：模型不擅长日期心算',
        text: '给模型看 2026-02-12T10:30:00Z 再告知今天是 4 月 1 日，它往往不会主动算差值；但直接写出 “This memory is 47 days old” 能立刻触发警觉。今天与昨天的记忆刻意不附警告，避免频繁提示稀释模型注意力。',
      },
      {
        label: '核验而非盲信（TRUSTING_RECALL）与“忽略记忆”规则',
        text: '提示词明确规定：“记忆说 X 存在”不等于“X 现在存在”，凡引用文件路径先用 Glob/Read 验证，引用函数先用 Grep 确认——该节加入后相关评测通过率从 0/2 提升到 3/3。同时明确访问三规则：任务相关主动查、用户要求必查、==用户说“忽略某记忆”时视为完全不存在==（防止模型反而引用并解释该记忆，违背用户意图）。',
      },
    ],
  },
  {
    tag: '3. 回合后后台记忆提取 Agent（extractMemories）',
    tone: 'claude',
    heading: '不抢主对话、避免并发写冲突、复用父级热缓存的后台自动提取机制',
    points: [
      {
        label: '触发互斥、按回合间隔限频与串行增量合并',
        text: '主 Agent 结束回复（无新工具调用）触发 Stop Hooks 时，先查 hasMemoryWritesSince()：若主对话本轮已经写过记忆则直接跳过并推进游标，防止重复写入；再按回合间隔限频。若上一次后台提取尚未结束而新回合又到达，==绝不并发启动第二个提取 Agent 引发写冲突==，而是将新请求暂存为 pendingContext（后覆盖前），等当前提取结束立刻补跑增量消息。',
      },
      {
        label: '共享父级 Prompt Cache + 分两轮并行读写 + 最小权限白名单',
        text: '提取 Agent 通过 runForkedAgent() 派生，直接复用父对话的热前缀缓存省掉重算历史的高费用；提示词注入已有记忆清单防重复，锁定只读最新增量消息，并明确策略“Turn 1 并行发起所有读、Turn 2 并行发起所有写（硬上限 5 轮）”。权限由 createAutoMemCanUseTool() 锁死：Read/Grep/Glob 放行、Bash 仅限只读查文件命令、Edit/Write 仅限 isAutoMemPath() 记忆目录，其余工具一律拒绝。',
        example: (
          <CodeExampleFold
            badge="CC 权限白名单"
            badgeTone="claude"
            label="后台提取 Agent 的串行增量合并与 createAutoMemCanUseTool() 权限锁"
          >
            <MarkdownCodeBlock
              title="src/services/extractMemories/extractMemories.ts"
              language="ts"
              code={`// 1. 串行互斥 + 增量合并：杜绝两个提取 Agent 同时写记忆目录
if (inProgress) {
  pendingContext = latestContext; // 后到覆盖先到，当前结束后补跑游标后的增量消息
  return;
}

// 2. 最小权限守卫：只能读代码与记忆、仅能写记忆目录
const canUseTool = createAutoMemCanUseTool({
  Read: 'allow', Grep: 'allow', Glob: 'allow',
  Bash: (cmd) => isReadOnlyFsInspectCommand(cmd), // 仅 ls/find/grep/cat/stat/head/tail
  Edit: (input) => isAutoMemPath(input.file_path),
  Write: (input) => isAutoMemPath(input.file_path),
  '*': 'deny',
});`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
];

/* ==========================================================================
   10.4 Retrieval Routing & DeepSeek Harness SQLite FTS5
   ========================================================================== */
const RETRIEVAL_FTS5_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 从少量笔记扩到全项目四类资料',
    tone: 'accent',
    heading: '为什么不能把代码、笔记、历史日志与 PDF 一股脑切片塞进向量数据库？',
    summary:
      '10.2–10.3 管好了“提炼后的长期偏好笔记”。但在三周支付迭代里，真正需要查的资料远不止笔记——还要查实时演进的源码、上周某次完整的报错堆栈，以及公司的支付合规制度 PDF。==选错检索路线的根因，往往是忽略了资料的变动频率==（可在上方「① 四类资料按变动频率选型」查看对照）：',
    points: [
      {
        label: '当前代码库（分钟级变动）→ Glob / Grep / Read 实时查询',
        text: '代码随时在改，离线切块与向量索引还没同步完就已经过时。现代编程 Agent 直接用目录搜索、正则匹配与按行读取实时核对，零索引延迟且 100% 准确。',
      },
      {
        label: '过往聊天日志（只追加不修改）→ 本地 SQLite FTS5 全文检索',
        text: '回查历史会话大多是为了精确定位某段报错堆栈、命令参数或当时拍板的理由，不需要语义泛化，本地倒排索引即可零外部依赖毫秒级找回原文。',
      },
      {
        label: '海量静态文档（PDF / 制度手册 / 财报）→ 业务侧外接 RAG 服务',
        text: '这类文档变动慢、体量大、靠语义找段落，需要版面解析、父子分块、BM25+向量混合检索与精排重排。两个编程运行时均不内置该流水线，需要时经 MCP 对接业务侧检索服务（下一章第 11 章将完整拆解这条流水线）。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 查原始会话日志（session-query）',
    tone: 'deepseek',
    heading: '事件溯源的天然红利：就算会话压缩十次，独立 FTS5 索引库仍能逐字找回压缩前原文',
    points: [
      {
        label: '三层接口解耦 + 默认不挂载 5 只读工具',
        text: 'DSH 将历史检索拆成能力接口（session-query 定义 ctx.sessionQuery）、SQLite FTS5 实现（session-query-sqlite 建在独立索引库，绝不改原始只追加 Session Log）与面向模型的实验工具包（dsh-tool-session-query）。默认发行组合刻意不挂载这 5 个工具，避免给不需要回查历史的任务平白增加每轮的工具定义开销。',
      },
      {
        label: '5 个只读工具的精准分工：2 独占搜索 + 3 并发追踪与读取',
        text: 'session_search 按关键词搜其他历史会话（自动排除当前会话防自引用）；session_event_search 钻进单会话搜命中事件（搜当前会话自动截停在当前步之前，防止读到尚未定型的当前步）；session_trace 查会话父子调用树；session_event_trace 查事件替换与压缩来源链；session_event_read 读完整未删节原始事件 JSON。前两者因共用会话查询游标须独占执行，后三者可并发执行。',
      },
      {
        label: '最值得工程复用的 4 道安全与稳定性护栏',
        text: '向大模型开放历史日志检索极易出越权和爆窗事故，dsh-tool-session-query 设了四条铁律：① 身份只认执行上下文 exec.agent，跨会话要求 cwd 严格相等；==模型乱猜其他项目 sessionId 时，返回表现与“不存在”完全一致以防越权枚举探测，调用树碰到越界节点直接用不含真实 ID 的占位符抹掉==；② 刻意隐藏 cursor / offset / limit（上限配置写死默认 100 条、超时 30 秒），命中过多时引导收窄关键词；③ 读出超大老事件不造私有截断格式，直接交给第 8.6 节通用的 spill-policy 存盘预览；④ SQLite 诊断仅写内部日志，对外收口为固定错误码防泄露路径（若需分页浏览工作区与会话元数据，再按需搭配独立的 list_workspace / list_session 工具包）。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="deepseek"
            label="向模型暴露历史检索工具：隐藏游标与防越权探测 vs 开放分页与明文报错"
          >
            <CodeCompareRow
              goodTitle="隐藏分页参数 + 越界响应同“不存在”"
              goodCode={`// ✅ 入参只给模型查询关键词，绝不暴露 cursor / offset / limit
session_search({ query: 'ECONNRESET payment_webhook' })

// 授权检查只认宿主 exec.agent.cwd，不信模型传入的工作区参数
if (!target || target.cwd !== exec.agent.cwd) {
  // ✅ 越权与不存在返回完全一致的“未找到”，防模型枚举探测其他项目
  return { ok: false, code: 'SESSION_QUERY_NOT_FOUND' };
}
// 超长结果原样交由通用 spill-policy 存盘预览，不另造截断轮子`}
              badTitle="开放 limit/cursor + 暴露路径与越权细节"
              badCode={`// ❌ 模型可能传 limit: 500 瞬间撑爆上下文，或拿过期游标死循环翻页
session_search({ query: 'error', limit: 500, cursor: 'stale_token' })

// ❌ 明文暴露“该 sessionId 属于 /Users/alice/secret-repo，无权访问”
//    等于直接向提示注入攻击泄露了其他项目目录结构`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
];

/* ==========================================================================
   10.5 Skill Authoring, Preprocessing Pipeline & Progressive Discovery
   ========================================================================== */
const SKILL_PIPELINE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 从“查事实”过渡到“复用标准流程”',
    tone: 'accent',
    heading: '事实和历史日志都能查到了，但团队沉淀的 30 套审查/发版流程怎么教给 Agent 又不撑爆开局？',
    summary:
      '到 10.4 为止，跨会话的“事实与历史资料（Knowing What）”已经全部打通。但在支付模块连续迭代里，团队很快发现另一类重复成本：每次代码审查、数据库迁移、上线发版，都要反复交代同一套步骤。把这 30 套流程全贴进 System Prompt，开局立刻吃掉数万 Token 且干扰判断；==解法和第 8.2 节工具延迟加载如出一辙——把“发现目录”和“加载完整正文”彻底拆开==。',
  },
  {
    tag: '1. 单个技能怎么写（对标第 8.1 节工具编写）',
    tone: 'neutral',
    heading: '自包含目录 + Frontmatter 元数据：写好 when_to_use 决定模型会不会自动触发',
    points: [
      {
        label: '为什么每个技能是一个目录而非零散单文件？',
        text: '一个标准技能目录包含 SKILL.md（Frontmatter 元数据 + 提示词正文）以及可选的 templates/、scripts/ 附带资源文件，并通过 ${CLAUDE_SKILL_DIR} 引用内部资源，使技能成为可版本管理、可随项目分发的自包含单元。',
      },
      {
        label: '双重调用汇合同一路径，核心成败看 when_to_use 的正反例写法',
        text: '与传统只能人敲命令的 Slash Command 不同，现代技能支持“用户手动敲 /name”与“模型根据意图自动调用 SkillTool / skill 工具”双入口，且底层汇合到同一份正文渲染与执行逻辑（避免两条路径行为分叉）。模型能否准确自动触发，取决于 when_to_use 是否写清==用户意图（而非字面措辞）+ 正面触发条件 + 反面排除条件==（注意在 Claude Code Frontmatter 里唯独 when_to_use 用下划线，其余多词字段如 allowed-tools / disable-model-invocation 用连字符）。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="SKILL.md 完整写法与 when_to_use 正面触发 + 反面排除对照"
          >
            <CodeCompareRow
              goodTitle="意图清晰 + 正反条件 + 参数与路径范围"
              goodCode={`---
name: payment-review
description: 审查支付与对账改动中的并发、幂等与事务风险
when_to_use: >
  TRIGGER when: 用户准备提交或要求审查涉及支付、退款、账务表迁移的代码改动。
  DO NOT TRIGGER when: 仅修改文档、前端样式或回答一般语法问题。
arguments: [focus]
paths: ["src/pay/**", "migrations/**"]
context: fork
model: claude-sonnet
---

当前分支：!\`git branch --show-current\`
近期提交：!\`git log --oneline -5\`

按 \${CLAUDE_SKILL_DIR}/templates/checklist.md 审查当前改动。
重点关注：$focus`}
              badTitle="写死字面措辞、过于宽泛或循环定义"
              badCode={`---
name: review
description: 代码审查
# ❌ 描述措辞而非意图，或宽泛到每轮都误触发
when_to_use: 当用户说 /review 或任何时候用户需要代码帮助时
---

请帮我看看代码有没有问题。
（后果 1：用户说“帮我查下这笔退款改动稳不稳”，模型不触发）
（后果 2：普通问个报错也频繁误触发审查技能）`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '2. 执行前 4 步预处理管道（原始 Markdown 不直接发送）',
    tone: 'claude',
    heading: '从静态模板生成最终提示词：目录前缀 → 参数 → 环境变量 → 本地内联 Shell',
    points: [
      {
        label: '四步依次展开，注意命名参数与内置变量的语法区分',
        text: '技能被调用时，getPromptForCommand() 依次执行 4 步：① 头部插入 Base directory for this skill 便于引用相对资源；② 替换用户参数（$ARGUMENTS 全量、$file 无花括号命名参数、$0 按位索引；若正文未写任何占位符则自动追加到末尾）；③ 替换内置环境变量（花括号形 ${...} 专用于 ${CLAUDE_SKILL_DIR} 与 ${CLAUDE_SESSION_ID}，Windows 自动转正斜杠）；④ 对本地技能并行执行正文里的 !`command` 内联 Shell 块（逐条过权限检查）并将实时输出嵌回原位。',
      },
      {
        label: '安全关键路径显式拦截：外部 MCP 技能一律跳过内联 Shell 与本地路径',
        text: '来自远程 MCP 服务端的技能按不受信任代码对待，源码在安全路径上显式判断 if (loadedFrom !== "mcp")：直接跳过内联 Shell 执行（远程提示词夹带 !`rm -rf /` 绝不会被执行），也不替换 ${CLAUDE_SKILL_DIR} 防泄露宿主机目录。',
      },
    ],
  },
  {
    tag: '3. 几十套技能如何按需发现且不碎前缀缓存',
    tone: 'neutral',
    heading: '两套系统用不同机制解同一道题：预算封顶 + 按路径激活 vs 清单哈希 + 失效声明',
    points: [
      {
        label: 'Claude Code：五来源优先级 + 按路径按需激活 + 三阶段 1% 预算算法',
        tone: 'claude',
        text: '启动仅加载 Frontmatter，按「bundled 内置 → 文件系统（managed/user/project，经 realpath() 去重）→ 工作流 → 插件 → MCP」合并，==bundled 最高不可被项目覆盖==。声明了 paths 的技能开局先不进入目录，等会话读/改到匹配文件才激活。目录总预算为上下文窗口的 1%（默认 8,000 字符，单条描述上限 1,536 字符）：① 全量放得下直接发；② 超限时优先完整保留内置技能，非内置均分剩余额度；③ 人均不足 20 字符则非内置降级为仅显示名称。并按 agentId 用 sentSkillNames 增量发送 <system-reminder>，绝不重复注入。',
      },
      {
        label: 'DeepSeek Harness：digest 清单哈希保 KV Cache + 高危仅人触发 + 远端发现',
        tone: 'deepseek',
        text: '目录作为持久化用户消息包在 <system-reminder> 与 <available_skills> 中（单条默认截断 500 字符）。每步请求前计算清单的 digest 哈希：==只要没变就绝不重发，保住前面所有轮次的前缀缓存==；真变了只在末尾追加带替换声明的新目录（绝不回改旧历史）；若技能全部删除，则追加空目录明确声明旧技能已失效，防止模型继续幻觉调用。标有 disable-model-invocation 的高危技能（如清库/发版）从模型目录与工具里彻底消失，只能由用户在消息任意位置亲手输入以空白分隔的 /技能名 触发；目录末尾还附带防重复加载指令。切到远端环境时，项目级目录（.dsh/skills 与 .agents/skills）自动从目标机项目根读取，用户全局与内置技能仍留在宿主本机。',
        example: (
          <CodeExampleFold
            badge="双方案对比"
            badgeTone="neutral"
            label="Claude Code 三阶段 1% 预算算法 vs DeepSeek Harness digest 保缓存机制"
          >
            <MarkdownCodeBlock
              title="技能目录预算与前缀缓存保护核心逻辑"
              language="ts"
              code={`// ── Claude Code: formatCommandsWithinBudget() ──
const budget = Math.floor(contextWindowTokens * 0.01 * 4) || 8_000;
// 单条描述上限 MAX_LISTING_DESC_CHARS = 1536（v2.1.117 从 250 提升）
// Phase 1: 全部完整描述 ≤ budget → 直接输出
// Phase 2: bundled 保留完整描述，剩余预算由非 bundled 均分
// Phase 3: 非 bundled 人均 < 20 chars → 极端降级为仅列技能名称

// ── DeepSeek Harness: agent/pre-step digest 检查 ──
const currentDigest = hashSkillsCatalog(visibleSkills);
if (currentDigest !== lastSentDigest) {
  // 绝不回头修改旧消息；只在当前步末尾追加替换声明（空列表时明确声明旧技能失效）
  appendUserMessage(renderAvailableSkillsEnvelope(visibleSkills));
  lastSentDigest = currentDigest;
}`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
];

/* ==========================================================================
   10.6 Execution, Safety Trust Model & Long-Session Stability
   ========================================================================== */
const SKILL_STABILITY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '承上 · 跑起来、跑久了之后的三重实战关口',
    tone: 'accent',
    heading: '技能能按需加载了，但真放进几十轮长任务和多人后台里跑，马上会撞上隔离、安全与稳定三关',
    summary:
      '10.5 解决了技能的编写、预处理与发现。接下来收口全章最容易在线上翻车的运行期问题：① 重型技能翻几十个文件把主对话弄脏怎么隔？② 外部技能和工具放权怎么防越权？③ 聊到第 45 轮触发全量压缩，模型忘了刚加载的技能规程怎么办？④ 后台热更新角色预设怎么不打断正在跑的老会话？',
  },
  {
    tag: '1. 执行模式：Inline 内联执行 vs Fork 隔离与权限误区',
    tone: 'claude',
    heading: '轻量技能走内联执行，重型探索派 Fork 子 Agent——但千万别把 allowed-tools 当成只读沙箱',
    points: [
      {
        label: 'Inline（默认内联）+ contextModifier 动态改变后续行为',
        text: '默认模式把展开后的提示词注入当前对话，适合依赖上下文的短流程。更重要的是，SkillTool 会返回 contextModifier 在后续回合临时修改执行环境：将 allowedTools 追加到自动授权规则、临时切换 model 或调整 effort 思考深度。',
      },
      {
        label: 'Fork（context: fork）：上下文隔离 + 轻量模型 + 失败隔离',
        text: '代码审查、全量测试扫描这类会产生大量中间工具噪声的任务，在元数据声明 context: fork 后会通过 runAgent() 派生独立子 Agent 执行，只把汇总后的最终结论交回主对话，结束时立即 clearInvokedSkillsForAgent() 清理临时状态。',
      },
      {
        label: '生产高频误区：allowed-tools 是预批准，不是排他工具白名单',
        text: '很多工程师以为给 Fork 审查技能写上 allowed-tools: [Bash, Read, Grep, Glob] 就实现了“绝对只读”。实际情况有两处致命漏洞：① ==allowed-tools 只是减少确认弹窗的预批准，并不会移除其他可用工具==；② 只要保留通用 Bash，即使没有 Edit/Write，模型仍可通过 Shell 重定向或脚本改写文件。真正锁死只读，必须结合子 Agent 工具池裁剪、第 9 章的权限规则与 OS 沙箱约束。',
        example: (
          <CodeExampleFold
            badge="安全误区对照"
            badgeTone="danger"
            label="审查技能权限配置：真正只读隔离 vs 误以为 allowed-tools 等于只读"
          >
            <CodeCompareRow
              goodTitle="去掉 Bash + 子 Agent 工具池限制 + 只读权限/沙箱"
              goodCode={`---
name: strict-readonly-audit
context: fork
model: claude-sonnet
effort: quick
# ✅ 仅预批准纯只读工具；同时由子 Agent 工具池与第 9 章沙箱禁止写入
allowed-tools: [Read, Grep, Glob]
---
仅基于只读工具审查指定文件的空指针与越权风险：$ARGUMENTS`}
              badTitle="带通用 Bash 且误以为 allowed-tools 会屏蔽写操作"
              badCode={`---
name: fake-readonly-review
context: fork
# ❌ allowed-tools 不会移除其他工具；且 Bash 可直接执行 echo/sed/rm 写文件
allowed-tools: [Bash, Read, Grep, Glob]
---
审查当前改动，严禁修改任何文件。（仅靠提示词无法构成安全边界）`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '2. 技能安全信任模型（衔接第 9 章纵深防御）',
    tone: 'neutral',
    heading: '五级信任链 + 白名单默认拒绝 + Hook 叠加不可绕过 + 防符号链接资源提取',
    points: [
      {
        label: 'SAFE_SKILL_PROPERTIES 白名单：为什么安全审批绝不能用黑名单？',
        tone: 'claude',
        text: '执行技能前，skillHasOnlySafeProperties() 遍历技能对象的全部属性，只有全部命中 SAFE_SKILL_PROPERTIES 白名单才自动免确认放行。白名单与黑名单的差别在未来新增字段时就会暴露：如果以后新增一个 networkAccess 属性却忘了同步权限表，==白名单漏配的代价只是多问一次用户确认，黑名单漏配的代价则是直接出现默认放行的安全漏洞==。',
      },
      {
        label: '技能级 Hook 懒注册且不可绕过全局 Hook + 内置资源防符号链接提取',
        tone: 'claude',
        text: '技能可在 Frontmatter 中声明自己的 hooks（调用时懒注册并经 Zod 容错校验），但它==只能与全局 settings.json Hook 叠加且全局先执行==，单个技能无法覆写或绕过企业安全 Hook。需要解压附带资源文件的内置技能，则写入隔离临时目录 <temp>/bundled-skills/{version}/{nonce}/{name}/（按版本隔绝旧残留、按进程随机 nonce 防越权），并通过 O_NOFOLLOW | O_EXCL 防符号链接攻击、拒绝 .. 路径遍历、设 0o700/0o600 属主权限与 extractionPromise memoize 防并发竞争写入。',
        example: (
          <CodeExampleFold
            badge="安全实现细节"
            badgeTone="claude"
            label="SAFE_SKILL_PROPERTIES 白名单判断与技能级 Hook 叠加示例"
          >
            <MarkdownCodeBlock
              title="白名单默认拒绝检查 + 技能级 Hook 声明"
              language="yaml"
              code={`# 1. 技能内声明的 Hook 仅在调用时懒注册，且排在全局安全 Hook 之后叠加执行
hooks:
  PreToolUse:
    - matcher: "Bash(*)"
      hooks:
        - type: command
          command: "validate-deploy-command.sh"

# 2. 白名单校验逻辑（SkillTool.ts）：
#    Object.keys(skill).every(k => SAFE_SKILL_PROPERTIES.has(k))
#    → true  : 仅含安全属性，免弹窗自动执行
#    → false : 含扩展/未知属性（如自定义 hook 或未来敏感能力），强制走人工确认`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '3. 长会话防压缩失忆（Claude Code）与角色预设平滑热更新（DeepSeek Harness）',
    tone: 'neutral',
    heading: '聊到第 50 轮不忘记规矩，后台改配置不打断正在跑的老会话',
    points: [
      {
        label: 'Claude Code 压缩后按预算重新注入（衔接第 7.6 节）',
        tone: 'claude',
        text: '长对话一旦触发全量压缩，早期加载的技能细则会被摘要洗掉。Claude Code 在每次调用技能时通过 addInvokedSkill() 按 agentId 隔离记录完整正文与时间戳；全量压缩收尾时，createSkillAttachmentIfNeeded() 按==最近调用时间倒序==自动重新注入：单条上限 5,000 Token（留头部设置指令、截尾部细节），全部技能总预算封顶 25,000 Token，父子 Agent 互不串台，Fork 结束即清理。',
      },
      {
        label: 'DeepSeek Harness 角色预设（agent-preset）与引用计数平滑热更新',
        tone: 'deepseek',
        text: '在多端后台运行环境里，DeepSeek Harness 通过声明式 agent-preset 把系统提示词（persona）、工具集与技能集打包成命名角色（如内置 standard / ptc / minimal / cordis，重复 ID 启动即报错，派生子 Agent 时可直接按 ID 选用）。进程内每次挂载定义都会生成独立版本实例并维护活跃使用者引用计数：后台修改或卸载预设时，旧版本只标为已退役，==只要还有老会话在跑（refCount > 0），其插件作用域就不销毁，确保老会话行为连续且不打碎前缀缓存==；新会话则自动绑定最新版本。会话日志里仅记录 agent-preset/selected（预设 ID），进程重启后按磁盘最新配置重新挂载；若该预设已被删除，则直接拒绝恢复（Fail-Closed）而不是静默切换到其他预设造成权限漂移。',
        example: (
          <CodeExampleFold
            badge="DSH 生命周期"
            badgeTone="deepseek"
            label="agent-preset 版本引用计数热更新与进程重启恢复策略"
          >
            <MarkdownCodeBlock
              title="DeepSeek Harness · packages/preset/ 版本引用计数与重启恢复"
              language="ts"
              code={`// 1. 运行期热更新预设（v1 → v2）
presetRegistry.update('ptc', v2Definition);
// v1.status = 'retired'，但因老会话 A、B 仍持有引用（v1.refCount === 2）：
//   → 老会话 A、B 继续稳守 v1（行为一致 + 前缀缓存不断）
//   → 新会话 C 自动绑定 v2（refCount 归零后自动 dispose v1 作用域）

// 2. 进程重启恢复会话
const selectedId = readLastEvent(sessionLog, 'agent-preset/selected');
const activeDef = presetRegistry.get(selectedId);
if (!activeDef) {
  // ✅ Fail-Closed：预设已被删除时拒绝恢复，绝不静默降级到默认预设
  throw new PresetNotFoundError(selectedId);
}`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '全章收束与下一章衔接',
    tone: 'accent',
    heading: '给 Agent 补充上下文之外的信息，归根结底守住四个字：准、轻、不过期、不越权',
    summary:
      '回看全章六节，其实是一条连续的工程主线：先划清 6 类机制的职责边界与三种常见记忆方案（10.1）→ 用写入边界、双层截断与多级作用域把长期记忆存稳（10.2）→ 靠异步预取、距今天数提醒与后台 Fork 提取把记忆用准且不漂移（10.3）→ 按变动频率为四类资料选型，并用带 4 道护栏的 SQLite FTS5 检索压缩前原始日志（10.4）→ 把可复用流程沉淀成带 4 步预处理和预算/哈希缓存保护的按需技能（10.5）→ 最后靠 Fork 隔离、白名单安全、压缩后重新注入与预设引用计数守住长会话与多会话稳定（10.6）。',
  },
];

export function P05MemoryView() {
  const [storageScene, setStorageScene] = useState<MemoryStorageScene>('storage');
  const [recallScene, setRecallScene] = useState<RecallExtractScene>('recall');
  const [retrievalScene, setRetrievalScene] = useState<RetrievalScene>('routing');
  const [skillDiscoveryScene, setSkillDiscoveryScene] =
    useState<SkillDiscoveryScene>('preprocess');
  const [stabilityScene, setStabilityScene] =
    useState<StabilityScene>('exec-safety');

  const handleJumpSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full space-y-14">
      {/* Chapter-wide 6-stage orientation map */}
      <div className="surface-outer p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <p
            className="text-sm font-bold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            全章总览：围绕“连续三周迭代支付核心模块”，跨会话记忆、知识检索与技能如何环环相扣打通 6 道关？
          </p>
          <span
            className="text-xs font-medium"
            style={{ color: 'var(--color-text-muted)' }}
          >
            点击卡片直达对应小节
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTER_ROADMAP.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => handleJumpSection(item.sectionId)}
              className="group cursor-pointer rounded-xl bg-[var(--color-bg-nested)] p-3 text-left transition-colors hover:bg-[var(--color-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <div className="mb-1 flex items-center gap-2">
                <span
                  className="font-mono-num inline-flex h-5 items-center rounded-full px-2 text-[11px] font-bold"
                  style={{
                    color: 'var(--color-accent)',
                    backgroundColor: 'var(--color-accent-soft)',
                  }}
                >
                  {item.code}
                </span>
                <span
                  className="truncate text-[13px] font-bold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {item.name}
                </span>
              </div>
              <p
                className="text-[12px] leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {item.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* 10.1 Boundaries & Three Approaches */}
      <VolumeTwoSection
        id="sec-knowledge-boundaries"
        numberLabel="10.1"
        shortLabel="记忆、检索与技能的边界"
        title="单次会话能稳健干活后，跨会话协作到底缺什么？CLAUDE.md、Session Memory、长期记忆、检索与技能各自管哪一块？"
        lead="承接第 7–9 章建立的上下文、工具与安全底座。进入跨会话长期协作前，先把最容易混淆的 6 类机制边界一次划清，再直接对比不同系统做长期记忆的三种常见方案。"
        isFirst
        figure={<KnowledgeBoundarySvg />}
        insights={BOUNDARY_INSIGHTS}
        footer={
          <div className="surface-outer flex flex-col gap-3 p-3 sm:p-5">
            <p
              className="px-1 text-xs font-semibold tracking-wide"
              style={{ color: 'var(--color-text-muted)' }}
            >
              图示对照 · 三种常见长期记忆方案的工程边界（Claude Code / DeepSeek Harness / 业务侧自建）
            </p>
            <div className="book-figure-canvas w-full">
              <ThreeMemorySchoolsSvg />
            </div>
          </div>
        }
      />

      {/* 10.2 Long-Term Memory Design */}
      <VolumeTwoSection
        id="sec-long-term-memory"
        numberLabel="10.2"
        shortLabel="长期记忆的写入与存储"
        title="昨天交代过“支付集成测试别用 mock”，今天新开会话又忘了——该记什么、怎么写不跑偏，团队和子 Agent 又如何隔离？"
        lead="边界划清后先攻第一关：把“只记代码查不到的元信息”落成可执行的四类写入规范、双层索引截断与防恶意仓库路径覆盖，再对比 DeepSeek Harness 内核留白、通过 MCP 按需外挂的架构取舍。"
        controls={
          <SceneTabs
            label="切换存储视图"
            value={storageScene}
            onChange={setStorageScene}
            options={[
              { id: 'storage', label: '① 写入边界与双方案存储对比' },
              { id: 'scopes', label: '② 个人 / 团队 / 子 Agent / KAIROS 作用域' },
            ]}
          />
        }
        figure={<LongTermMemorySvg scene={storageScene} />}
        insights={MEMORY_STORAGE_INSIGHTS}
      />

      {/* 10.3 Recall, Freshness & Background Extraction */}
      <VolumeTwoSection
        id="sec-recall-extract"
        numberLabel="10.3"
        shortLabel="记忆召回与后台提取"
        title="记忆攒了几十篇之后：怎么不拖慢主对话挑出最相关的 5 篇？过时记忆怎么防误导？聊完忘了手动记又如何后台自动提取？"
        lead="存得进去只是第一步，用得准、不过时、不用人时时盯着记才算闭环。这一节拆透单次遍历异步预取、真实注入报文与 isPartialView 编辑陷阱、距今天数核验，以及共享热缓存的后台 Fork 提取 Agent。"
        controls={
          <SceneTabs
            label="切换运行视图"
            value={recallScene}
            onChange={setRecallScene}
            options={[
              { id: 'recall', label: '① 异步语义召回与防过时护栏' },
              { id: 'extract', label: '② 回合后后台记忆提取 Agent 全链路' },
            ]}
          />
        }
        figure={<MemoryRecallExtractSvg scene={recallScene} />}
        insights={RECALL_EXTRACT_INSIGHTS}
      />

      {/* 10.4 Retrieval Routing & SQLite FTS5 */}
      <VolumeTwoSection
        id="sec-retrieval-fts5"
        numberLabel="10.4"
        shortLabel="四类资料检索与日志搜索"
        title="除了少量偏好笔记，还要查天天在改的源码、上周的报错堆栈和几百页 PDF——四类资料为什么必须按变动频率选型？"
        lead="把视野从提炼过的记忆笔记扩到整个项目的四类检索资料：先按变动频率划清实时查询、语义预取、本地倒排与外部 RAG 的分工，再深拆 DeepSeek Harness 查不可变原始会话日志的 5 个工具与 4 道安全护栏。"
        controls={
          <SceneTabs
            label="切换检索视图"
            value={retrievalScene}
            onChange={setRetrievalScene}
            options={[
              { id: 'routing', label: '① 四类资料按变动频率选型' },
              { id: 'fts5', label: '② DSH SQLite FTS5 五工具与四道护栏' },
            ]}
          />
        }
        figure={<RetrievalSessionQuerySvg scene={retrievalScene} />}
        insights={RETRIEVAL_FTS5_INSIGHTS}
        footer={
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[13px]"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span>
              第 4 类「海量静态文档（PDF / 制度手册 / 财报合同）」如何做版面解析、父子分块、上下文补全与混合重排？
            </span>
            <Link
              to="/pillar/rag-chunking"
              className="shrink-0 font-semibold underline underline-offset-4 transition-opacity hover:opacity-80"
              style={{ color: 'var(--color-accent)' }}
            >
              前往第 11 章 · 文档分块与 RAG 检索流水线 →
            </Link>
          </div>
        }
      />

      {/* 10.5 Skill Authoring, Preprocessing & Discovery */}
      <VolumeTwoSection
        id="sec-skill-pipeline"
        numberLabel="10.5"
        shortLabel="技能编写与按需加载"
        title="事实和历史资料都能查到了，团队沉淀的 30 套审查与发版流程怎么写、怎么预处理，又如何在不爆窗不碎缓存的前提下按需发现？"
        lead="从“查事实（记忆与检索）”进入“复用标准流程（技能）”。对标第 8.1–8.2 节工具设计，依次拆解 SKILL.md 编写规范、执行前 4 步预处理管道与 MCP 隔离，以及两套系统的目录预算与清单哈希（digest）保缓存方案。"
        controls={
          <SceneTabs
            label="切换技能视图"
            value={skillDiscoveryScene}
            onChange={setSkillDiscoveryScene}
            options={[
              { id: 'preprocess', label: '① 双入口汇合与 4 步预处理管道' },
              { id: 'budget', label: '② 三阶段 1% 预算 vs 清单哈希保缓存' },
            ]}
          />
        }
        figure={<SkillPipelineDiscoverySvg scene={skillDiscoveryScene} />}
        insights={SKILL_PIPELINE_INSIGHTS}
      />

      {/* 10.6 Execution, Safety Trust Model & Long-Session Stability */}
      <VolumeTwoSection
        id="sec-skill-stability"
        numberLabel="10.6"
        shortLabel="技能安全与长会话稳定"
        title="技能真正跑进几十轮长会话和多人后台：如何隔绝探索噪声、守住安全底线、防止压缩洗掉规程，以及后台热更新不打断老会话？"
        lead="最后看技能在运行期与长会话中的安全与稳定问题：厘清 Inline 与 Fork 及 allowed-tools 的真实权限误区、白名单默认拒绝与 Hook 叠加、压缩后 5K/25K 重新注入，以及 DeepSeek Harness 角色预设的引用计数平滑过渡。"
        controls={
          <SceneTabs
            label="切换稳定与安全视图"
            value={stabilityScene}
            onChange={setStabilityScene}
            options={[
              { id: 'exec-safety', label: '① Inline vs Fork 隔离与四重安全防线' },
              { id: 'long-session', label: '② 压缩后重新注入技能 vs 预设引用计数热更新' },
            ]}
          />
        }
        figure={<SkillExecStabilitySvg scene={stabilityScene} />}
        insights={SKILL_STABILITY_INSIGHTS}
        footer={
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[13px]"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span>
              当单个主对话配 Fork 技能和角色预设仍扛不住跨模块大规模并行与跨天无人值守运行时，系统如何演进为多 Agent 协作？
            </span>
            <Link
              to="/pillar/multi-agent-plan"
              className="shrink-0 font-semibold underline underline-offset-4 transition-opacity hover:opacity-80"
              style={{ color: 'var(--color-accent)' }}
            >
              衔接第 12 章 · 多 Agent 协作与长任务编排 →
            </Link>
          </div>
        }
      />
    </div>
  );
}
