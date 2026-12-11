import type { InterviewBrief } from '@/types/theater';

export const P05_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '记忆和技能解决的是同一道核心矛盾：既不能每次开新会话都失忆，又不能开局把全部历史和手册一股脑塞进窗口撑爆成本。两套架构在技能上高度默契——都采用“极简目录常驻、正文按需加载、绝不破坏系统前缀缓存”的渐进式披露；但在长期记忆上走出了截然相反的边界：Claude Code 作为垂直编程终端，把四类封闭 Markdown 记忆、Sonnet 异步语义召回、新鲜度告警和后台共享缓存提取全部内置；DeepSeek Harness 作为平台级底座，刻意不把会锁死业务和向量库的长期记忆塞进内核，而是靠 SQLite FTS5 精确检索不可变原始日志，把长期偏好和知识图谱交由外部 MCP 或上层业务插件按需接入。',
  tradeoffs: [
    {
      question: '1. 为什么 Claude Code 把记忆直接做进内核，DeepSeek Harness 却刻意不内置长期记忆库？做业务级 Agent 时怎么选型？',
      summary:
        '长期记忆没有放之四海而皆准的万能结构，选型本质上是“开箱即用的个人习惯”与“避免绑死上层业务模型”之间的取舍。',
      claudeCode: [
        {
          title: '垂直场景清晰，轻量文件记忆收益最高',
          detail:
            '面向软件工程协作，95% 的代码事实直接读仓库比靠记忆更准。因此内置极轻的本地 Markdown 记忆只记“无法从代码推导的元信息”，零外部数据库依赖，开机即用且人类可直接打开审阅编辑。',
        },
        {
          title: '封闭分类 + 作用域隔离控制复杂度',
          detail:
            '把内容严格收口在 user / feedback / project / reference 四类，同时支持个人私有、团队共享（TEAMMEM）和子代理独立记忆，既能跨会话记住偏好又不会演变成失控的杂物堆。',
        },
      ],
      deepseekHarness: [
        {
          title: '平台底座克制留白，不绑死向量库与抽取管线',
          detail:
            '不同业务对记忆的数据结构天差地别：客服 CRM 强依赖工单和客户分级，陪伴或日记产品依赖人物关系、时间线与冲突消解。如果框架内核强行内置某套向量库和 Embedding 流水线，反而会让上层业务陷入迁移和耦合泥潭。',
        },
        {
          title: '原始日志检索 + MCP 外置按需组合',
          detail:
            '内核只守住“永不删改的 Session Log + SQLite FTS5 精确检索”和扩展接口；需要跨会话偏好或知识图谱时通过 --patch 挂载 Memorix、Engram 或 MCP Reference Memory 等外部服务，重业务记忆则由上层插件独立建模。',
        },
      ],
    },
    {
      question: '2. 长期记忆最怕“时间一长过时误导”和“靠人手动叮嘱太麻烦”，系统如何防盲信、防过时并实现无感沉淀？',
      summary:
        '记忆系统最常见的线上事故不是“没记住”，而是“拿一个月前的旧印象去覆盖今天的真实代码或状态”。',
      claudeCode: [
        {
          title: '源头不存易变事实 + 人类可读新鲜度告警',
          detail:
            '写入规范先一刀切掉代码结构、文件路径和 Git 历史，并强制把“周四”之类相对时间转成绝对日期。召回时由 memoryAge.ts 把修改时间换算成 today / "47 days ago"，超过 1 天自动附加过时警告，TRUSTING_RECALL 铁律要求模型断言前先查实代码。',
        },
        {
          title: 'Stop Hook 共享缓存后台提取 + 并发防冲突',
          detail:
            '回合结束后，若主对话本轮没主动写过记忆（hasMemoryWritesSince 互斥跳过），就用 runForkedAgent() 共享父级前缀缓存派发后台代理静默整理，通常 2 轮完成且写权限死锁在记忆目录内；若前一次未跑完又来新回合，用 pendingContext 暂存等结束后补跑。',
        },
      ],
      deepseekHarness: [
        {
          title: '事实回溯直接查原始日志，杜绝二次摘要漂移',
          detail:
            '不靠容易失真的二次总结来回忆历史技术细节：session-query 直接对永不删改的原始 Session Log 建 SQLite FTS5 索引，就算老会话做过多次 /compact 压缩，依然能一字不差翻出原始报错和命令输出。',
        },
        {
          title: '主观记忆的衰减与冲突消解下放给专用服务',
          detail:
            '偏好、人物或业务事实的更新、过期淘汰和版本消解逻辑，交由外部 MCP 记忆服务或上层业务记忆插件针对具体领域定制，避免通用框架一刀切导致误删或滞后。',
        },
      ],
    },
    {
      question: '3. 把历史记忆库或会话日志开放给模型检索，如何防跨项目越权探测、防分页死循环和防单次结果撑爆窗口？',
      summary:
        '检索工具一旦暴露给大模型，参数不可信、翻页停不下来以及单条记录过大都是高频风险点，必须靠运行时硬约束兜底。',
      claudeCode: [
        {
          title: '仓库根隔离 + 排除 projectSettings 防路径投毒',
          detail:
            '默认按 findCanonicalGitRoot() 归档（同一仓库多个 Git Worktree 自动共享不孤岛化）；自定义目录故意不读取仓库自带的 projectSettings，防止克隆恶意仓库时把记忆路径指向 ~/.ssh 骗取写入权限。',
        },
        {
          title: '硬上限截断 + 预过滤控召回体积',
          detail:
            'MEMORY.md 用“200 行 + 25KB”双截断防单行异常撑爆；scanMemoryFiles() 只读前 30 行元数据并保留最新 200 篇；召回前剔除本会话已展示的 alreadySurfaced，单次最多召回 5 条并用 recentTools 过滤普通工具手册噪声。',
        },
      ],
      deepseekHarness: [
        {
          title: 'cwd 严格相等鉴权 + 匿名化防盲猜探针',
          detail:
            'tool-session-query 绝不信任模型入参里的身份字段，直接从 exec.agent 取工作目录并要求目标会话 cwd 严格相等；模型猜中其他项目的 sessionId 时，报错表现与“不存在”完全一致，血缘树遇到越界节点直接替换为不含真实 ID 的占位符。',
        },
        {
          title: '彻底隐藏游标与 limit + 复用通用溢写防爆窗',
          detail:
            '5 个只读工具一律不暴露 cursor、offset 和 limit，彻底堵死模型传 limit: 500 或拿过期游标死循环翻页，上限由配置写死（默认 100 条），超限时引导缩小关键词；读出超大老事件直接复用 tools/post-execute 上的 spill-policy 落盘预览，底层错误净化为业务错误码。',
        },
      ],
    },
    {
      question: '4. 接入几十份专业技能（Skills）后，怎么做到既不撑爆开局上下文，又不会因为技能目录变化打碎前缀 KV Cache？',
      summary:
        '两套方案的核心共识都是“渐进式披露”：开局只放极简目录、用时再加载正文，且坚决避免直接改动静态系统提示词前缀。',
      claudeCode: [
        {
          title: '只读 Frontmatter + 窗口 1% 三阶段预算',
          detail:
            '启动只解析 YAML 元数据；技能目录总预算卡在上下文窗口的 1%（200K 窗口约 8KB，单条描述上限 250 字符）。超限时先全额保住内置技能完整描述，其余技能均分剩余预算，极端情况退化为仅列名称。',
        },
        {
          title: '<system-reminder> 按代理增量发送，不碰系统前缀',
          detail:
            '目录不写死在静态系统提示词里，而是作为附件消息发给模型，并按 agentId 维护 sentSkillNames 记录已发清单，只补发新增技能，守住前缀缓存；同时支持按 paths 规则只在进入特定目录时按需浮现。',
        },
      ],
      deepseekHarness: [
        {
          title: '<available_skills> 500 字摘要 + 禁凭标题瞎猜',
          detail:
            '技能目录作为持久 user 消息下发，单条描述默认截断在 500 字符以内，并在指令里明令模型动手前必须先用 skill 工具领取完整正文，不能看名字自行发挥。',
        },
        {
          title: 'digest 指纹差异更新 + 删光追加空目录废止',
          detail:
            '每步在 agent/pre-step 计算当前技能列表的 digest 指纹：只要没增删改就绝不重发，保证前缀 KV Cache 稳稳命中；只有发生变化才在对话末尾追加新目录。若技能全部被删除，还会专门追加一份空目录明文废止旧名，防止模型靠历史惯性幻觉继续调用。',
        },
      ],
    },
    {
      question: '5. 技能执行如何兼顾“灵活注入”与“安全隔离”？长会话触发压缩或后台升级配置后，怎么保证技能不丢失、老会话不漂移？',
      summary:
        '生产级技能系统不只是静态模板替换，还要处理权限边界、上下文污染，以及长对话生命周期里的状态连续性。',
      claudeCode: [
        {
          title: '前向白名单 + 远程禁 Shell + Inline/Fork 双档位',
          detail:
            '预处理支持参数与本地 !`shell` 动态输出，但代码显式写死 if (loadedFrom !== "mcp") 禁止远程 MCP 技能执行 Shell，免审自动放行靠 SAFE_SKILL_PROPERTIES 前向白名单；执行支持 Inline（经 contextModifier 顺带调整允许工具、模型和思考深度）与 Fork（runAgent 独立子代理隔离过程噪声）。',
        },
        {
          title: '压缩后按最近使用回注，并按 agentId 严格隔离',
          detail:
            '每次调用都会记录技能原文与时间戳；全量压缩后，按 invokedAt 降序回注最近激活的技能（单技能保留头部上限 5,000 Token、总预算 25,000 Token），并按 agentId 隔离父子代理状态，Fork 结束立即清理。',
        },
      ],
      deepseekHarness: [
        {
          title: '双入口同渲染 + 仅人触发开关 + 远端 SSH 自动发现',
          detail:
            '模型调 skill({ name }) 和人敲 /name 注入完全一致的 <skill_content>，并在目录末尾提示防重复调用；高危技能配 disable-model-invocation 直接从模型目录剔除、仅允许人手动触发；技能来源按三角 Seam 解耦，切到远端主机自动发现远端项目技能。',
        },
        {
          title: 'agentPreset 配置版本隔离（Generation），热更新不惊动老会话',
          detail:
            '将人设、工具集与技能集整体打包为角色预设，并把实际生效版本记入 Session 事件投影。后台修改配置发布第 2 代时，正在运行的老会话继续稳守第 1 代的工具与规则，既避免中途行为割裂，也保住既有前缀缓存。',
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '长期记忆定位',
      claudeCode: '内置轻量本地 Markdown 记忆，只存无法从代码和 Git 推导的元信息',
      deepseekHarness: '内核刻意不内置长期记忆库，通过 MCP 按需挂载或由上层业务插件定制',
    },
    {
      dimension: '存储与分类组织',
      claudeCode: '封闭四类（user / feedback / project / reference）+ MEMORY.md（200 行 / 25KB 双截断）',
      deepseekHarness: '内核持久化 Append-only 原始 Session Log，外部记忆可自由选用启发式、向量或知识图谱',
    },
    {
      dimension: '检索与召回方式',
      claudeCode: '单次扫描前 30 行元数据（最新 200 篇）+ 异步 Sonnet 语义预取最多 5 条',
      deepseekHarness: 'session-query + SQLite FTS5 全文倒排索引，5 个无游标只读工具查会话/事件/血缘/压缩链',
    },
    {
      dimension: '防过时与安全保护',
      claudeCode: 'memoryAge 人类可读过时警告 + TRUSTING_RECALL 核验 + 排除 projectSettings 防路径投毒',
      deepseekHarness: 'cwd 严格隔离与盲猜匿名化 + 隐藏分页游标与 limit（上限 100）+ 复用 spill-policy 落盘',
    },
    {
      dimension: '自动沉淀机制',
      claudeCode: 'Stop Hook 派生 runForkedAgent 共享前缀缓存提取，最小写权限 + pendingContext 防重',
      deepseekHarness: '原始日志天然全量追加永不丢；外部 MCP 记忆由模型按极简工具引导自主读写',
    },
    {
      dimension: '技能目录与保缓存',
      claudeCode: '五源按优先级合并（内置不可覆盖）+ 1% 窗口预算 + <system-reminder> 按代理增量发送',
      deepseekHarness: '<available_skills> 500 字摘要 + 每步 digest 指纹比对无变化不重发 + 删光空目录废止',
    },
    {
      dimension: '执行隔离与长会话连续性',
      claudeCode: 'Inline（contextModifier）与 Fork 子代理双模式 + 远程禁 Shell + 压缩后按 25K 预算回注',
      deepseekHarness: '双入口同渲染 + disable-model-invocation 仅人触发 + agentPreset 配置版本隔离稳守老会话',
    },
  ],
};
