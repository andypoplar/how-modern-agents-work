import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  LongTermMemorySvg,
  MemoryRetrievalSvg,
  SkillDisclosureSvg,
  SkillIsolationPresetSvg,
} from './P05MemorySvgs';

const MEMORY_BOUNDARY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '内置封闭四类 Markdown 记忆，只存不可从代码推导的元信息',
    points: [
      {
        label: '严格收纳边界',
        text: '读当前仓库或查 Git 即可确认的代码现状一律不存，限定封闭四类：user（身份偏好）、feedback（纠正与肯定并重且写清原因）、project（决策转绝对日期）与 reference（外部入口）。',
      },
      {
        label: '双层截断与防路径投毒',
        text: '每条记忆为独立带 YAML 元数据的文件，MEMORY.md 只留一行索引并在开机执行「200 行 + 25,000 字节」双截断；同仓库多 Worktree 共享记忆目录，且自定义路径排除 projectSettings 防恶意仓库投毒。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '内核刻意不内置长期记忆库，只守原始日志与 MCP 扩展口',
    points: [
      {
        label: '避免绑定业务栈',
        text: '不同业务对记忆需求截然不同（编码偏好、客服工单分级、陪伴人物图谱），内核强行内置向量库与遗忘算法会把底座锁死在单一方案上。',
      },
      {
        label: '按需外挂 MCP 记忆',
        text: '内核只维护原始会话日志与检索接口，跨会话记忆经 MCP 按需挂载外部服务（官方提供 Memorix、MCP Reference Memory、Engram 等参考配置），接入即变普通读写工具。',
      },
    ],
  },
  {
    tag: '三大记忆流派选型',
    tone: 'neutral',
    heading: '按记忆是否为核心业务资产选择架构路线',
    points: [
      {
        label: '个人编码与工具型助手',
        text: '优先采用封闭分类轻量 Markdown，低维护且不易过时。',
      },
      {
        label: '通用底座与企业多场景平台',
        text: '采用原始日志检索 + MCP 外挂解耦，按业务自由插拔。',
      },
      {
        label: '客服 CRM / 陪伴 / 日记产品',
        text: '记忆本身即核心资产，值得自建结构化主表、向量检索与关系图谱结合的业务记忆引擎。',
      },
    ],
  },
];

const RETRIEVAL_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code · 异步预取与后台提炼',
    tone: 'claude',
    heading: '吐字期并行预取最多 5 条记忆并贴天数警告，回合后共享缓存后台提取',
    points: [
      {
        label: '并行预取与新鲜度标注',
        text: '单次扫描全部记忆前 30 行元数据（按修改时间留最新 200 篇），吐字期后台用 Sonnet 挑最多 5 条相关记忆（去重并过滤工具噪声）；时间戳换算为可读天数，超 1 天附新鲜度警告，要求引用前先查实代码。',
      },
      {
        label: '回合后后台提炼',
        text: 'Stop Hook 发现主对话未写记忆时，派生共享父级热缓存的后台子代理提炼（写权限锁在记忆目录内），并用等待队列防连续回合并发写乱。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 原始日志 FTS5 检索',
    tone: 'deepseek',
    heading: '对永不删除的原始日志建 SQLite FTS5 索引，4 道硬约束防越权与爆窗',
    points: [
      {
        label: '5 个只读回溯工具',
        text: '即便老会话经历多次摘要压缩，原始报错堆栈与命令输出仍可经单文件 FTS5 索引逐字查回（覆盖跨会话全文检索、单会话搜索、父子血缘树、压缩替换链与单条原始事件读取）。',
      },
      {
        label: '4 道防越权与防爆窗约束',
        text: '鉴权取自运行上下文（跨会话要求 cwd 严格相等，猜错返回同“不存在”防探测）；隐藏分页参数写死上限 100 条防爆窗；大事件走通用存盘截断；数据库诊断仅写内部日志、对外收口安全错误码。',
      },
    ],
  },
  {
    tag: '外部知识库 RAG 与实时检索选型',
    tone: 'neutral',
    heading: '按数据源是否高频变动选对检索方式，不盲目一概做离线切片',
    points: [
      {
        label: '海量静态文档 → 离线 4 阶段 RAG',
        text: '依次经过版面解析、上下文增强切片（向量 + BM25 双路 + 父子块）、混合召回扩父块与 Cross-Encoder 精排、带页码溯源生成。',
      },
      {
        label: '长合同财报 / 活代码与日志',
        text: '条款互相指代的厚文档适合建层级目录树自主翻阅；高频变动的代码库与日志切片极易过时，直接走 Glob/Grep/Read 或 SQLite FTS5 实时检索更准确。',
      },
    ],
  },
];

const SKILL_DISCLOSURE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '五源按内置优先合并，1% 预算增量披露，远程 MCP 技能禁跑 Shell',
    points: [
      {
        label: '五源优先级与 1% 预算目录',
        text: '按「内置 > 本地目录 > 工作流 > 插件 > MCP」合并去重并支持 paths 条件可见；目录总预算锁在窗口 1%（单条 ≤ 250 字，超限先保内置再均分），按 agentId 以 <system-reminder> 增量下发护缓存。',
      },
      {
        label: '预处理与远程安全隔离',
        text: '命中后补根目录、替换参数与会话变量，对本地技能并行执行嵌入命令注入最新状态；采用前向属性白名单，对远程 MCP 技能显式跳过嵌入 Shell 执行与本地技能目录变量替换。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '500 字目录靠 digest 指纹护缓存，高危技能限人手触发并支持 SSH 发现',
    points: [
      {
        label: 'digest 指纹增量目录',
        text: '开局以持久 user 消息下发目录（单条默认 ≤ 500 字符），步前比对 digest 指纹无变不重发；仅变更时在末尾追加替换目录（全删时追加空目录明文废止旧名防幻觉调用）。',
      },
      {
        label: '人机边界与跨环境发现',
        text: '手敲 /name 与调 skill() 共用正文渲染；标 disable-model-invocation 的高危技能不进模型目录、仅人可触发；切到远端 SSH 主机自动从远端发现项目技能（全局已装技能留宿主）。',
      },
    ],
  },
];

const SKILL_ISOLATION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code · 执行隔离与压缩保活',
    tone: 'claude',
    heading: 'Inline 动态调参 vs Fork 子代理隔离，压缩后按预算重新注入技能',
    points: [
      {
        label: 'Inline 与 Fork 双运行模式',
        text: 'Inline 模式将正文注入主对话，允许经 contextModifier 自动授权 allowedTools、覆盖模型/思考深度或挂局部 Hook；高噪声或需收窄权限时设 context: fork 派生独立子代理，按 allowedTools 限定工具池并只交回终值。',
      },
      {
        label: '全量压缩后自动保活',
        text: '记录已调用技能正文、时间与 agentId，全量压缩后按最近调用倒序重新注入（单技能 ≤ 5,000 Token、总预算 25,000 Token），父子代理隔离且 Fork 结束立即清理。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 角色预设与代际隔离',
    tone: 'deepseek',
    heading: '打包人设/工具/技能为声明式预设，热升级时老会话稳守旧代际',
    points: [
      {
        label: '声明式预设打包',
        text: '通过 agentPreset 将 persona、工具集与技能集打包（如 standard / ptc / minimal），派发子代理也可直接按名选用。',
      },
      {
        label: '配置代际隔离（Generation）',
        text: '后台热修改发布第 2 代预设时，运行中的老会话稳守第 1 代配置既防行为割裂又保热缓存，仅新会话或空白会话切入第 2 代；生效代际持久化记录，确保重启恢复一致。',
      },
    ],
  },
];

export function P05MemoryView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-long-term-memory"
        numberLabel="10.1"
        shortLabel="长期记忆：内置轻量档案 vs 内核外置"
        title="Agent 应该记住什么、不该记什么？长期记忆该做进内核，还是外置给插件？"
        lead="新会话彻底失忆体验糟糕，把代码现状全写进记忆又会迅速失真；两套系统在长期记忆边界上做出了截然不同的架构取舍。"
        isFirst
        figure={<LongTermMemorySvg />}
        insights={MEMORY_BOUNDARY_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-retrieval-rag"
        numberLabel="10.2"
        shortLabel="记忆读写、历史检索与 RAG 选型"
        title="记忆何时写入与召回？面对历史会话、活代码库与静态文档库，分别该用什么检索方式？"
        lead="让记忆与外部知识真正好用的三大关键：不拖慢主循环、不盲信过时记录，以及按数据源变动频率选对检索路线。"
        figure={<MemoryRetrievalSvg />}
        insights={RETRIEVAL_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-skill-disclosure"
        numberLabel="10.3"
        shortLabel="技能按需披露与安全隔离"
        title="几十份专业指南不能开局全塞进提示词，怎么做到按需加载且不破前缀缓存？"
        lead="两套系统都用“开局发轻量目录、命中再读完整正文”的渐进式披露治理技能，但在缓存保护与安全隔离上各有侧重。"
        figure={<SkillDisclosureSvg />}
        insights={SKILL_DISCLOSURE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-skill-isolation"
        numberLabel="10.4"
        shortLabel="技能运行隔离、压缩保活与角色版本隔离"
        title="技能在主对话跑还是开子代理跑？长对话压缩后技能丢了怎么办？热升级怎么不惊动老会话？"
        lead="在真实长会话与后台热更新场景下，噪声隔离、压缩后重新注入以及配置代际稳定性决定了技能体系能否长期可靠。"
        figure={<SkillIsolationPresetSvg />}
        insights={SKILL_ISOLATION_INSIGHTS}
      />
    </div>
  );
}
