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

const THREE_CONCEPTS_MAP = [
  {
    code: '01',
    name: '长期记忆（Memory）',
    role: '记“代码里查不到的跨会话事实”',
    example: '例如：你的编码偏好、踩过的坑、项目决策、外部看板地址。',
    toneVar: 'var(--color-brand-claude)',
    softVar: 'var(--color-brand-claude-soft)',
  },
  {
    code: '02',
    name: '知识检索（Retrieval）',
    role: '查“已存在但装不下窗口的资料”',
    example: '例如：几千个代码文件、过往聊天记录、公司 PDF 手册。',
    toneVar: 'var(--color-brand-deepseek)',
    softVar: 'var(--color-brand-deepseek-soft)',
  },
  {
    code: '03',
    name: '技能（Skill）',
    role: '存“可复用的标准操作流程”',
    example: '例如：发版步骤、单测规范、线上排障套路，命中时再翻开读。',
    toneVar: 'var(--color-success)',
    softVar: 'var(--color-success-soft)',
  },
];

const MEMORY_BOUNDARY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看痛点与陷阱',
    tone: 'neutral',
    heading: '为什么“把聊过的内容全记下来”反而会害了 Agent？',
    points: [
      {
        label: '日常痛点',
        text: '昨天刚叮嘱过“测试别用 mock，直接连本地测试库”，今天新开一个会话它全忘了，只能一遍遍重复交代。',
      },
      {
        label: '直觉做法的坑',
        text: '很多人第一反应是“让它把聊天记录和读过的代码全存起来”。但代码库每天都在改，记忆里一旦写死某个函数在第几行，三天后代码重构，这条看似笃定的旧记录反而会误导模型直接写出错误代码。',
      },
      {
        label: '破局原则',
        text: '先划清收纳边界：凡是能通过读当前代码、搜仓库、查 Git 历史或看项目说明文档直接确认的事实，一律不进长期记忆。',
      },
    ],
  },
  {
    tag: 'Claude Code 的解法',
    tone: 'claude',
    heading: '内置四类 Markdown 笔记，管住索引体积也防住路径风险',
    points: [
      {
        label: '为什么只允许四类笔记',
        text: '长期记忆被严格收紧在四类“代码里查不到”的信息：user（用户画像与偏好，含角色、目标与背景）、feedback（协作规范与反馈，既记避坑纠正也记可复用做法，并写清原因与适用场景）、project（非代码可推的项目背景与进展，保存时把“下周四”这类相对日期转成绝对日期）、reference（外部资料索引，指向 Linear 项目、Slack 频道或监控面板等外部信息位置）。',
      },
      {
        label: '为什么入口索引要设双重上限',
        text: '每条记忆存为独立 Markdown 文件，入口文件 MEMORY.md 只放一行摘要链接。载入时同时按 200 行与 25,000 字节（约 25 KB）截断——因为如果只限行数，几条超长行依然能把上下文撑爆。',
      },
      {
        label: '为什么不信任仓库自带的路径配置',
        text: '同一 Git 仓库的多个 Git Worktree 会按主仓库根共享一份记忆目录；但自定义记忆路径时故意忽略仓库自带的 projectSettings，防止克隆陌生恶意仓库后，被悄悄把自动写入路径改到系统敏感目录。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 的解法',
    tone: 'deepseek',
    heading: '内核刻意不内置长期记忆库，把选择权留给外部 MCP 服务',
    points: [
      {
        label: '为什么不写死在内核里',
        text: '编程偏好、客服工单分级、陪伴型人物关系对记忆的结构和遗忘规则要求完全不同。如果在通用底座里硬编码一套记忆库，反而会把框架锁死在单一业务假设上。',
      },
      {
        label: '需要长期记忆时怎么接',
        text: '默认发行版只维护不可改写的原始会话日志与全文搜索。需要跨会话记忆时，可通过标准 MCP 按需挂载外部服务——官方提供 Memorix（本地启发式记忆）、MCP Reference Memory（本地 JSONL 实体图谱，做子串匹配而非向量检索）和 Engram（按项目隔离）三份默认关闭的参考配置，显式传入 --patch 才启动，工具名统一为 mcp__服务名__工具名，启动子进程前自动剥离环境凭证。',
      },
    ],
  },
  {
    tag: '新手怎么选',
    tone: 'neutral',
    heading: '看“长期记忆”是不是你的核心业务资产',
    summary:
      '个人或团队编程助手优先用轻量分类 Markdown，人能直接打开审阅和修改；多业务通用平台适合“原始日志 + MCP 按需外挂”，保持内核轻薄；只有当记忆本身就是核心产品价值（如客服 CRM、长期陪伴、知识管理）时，才值得在业务侧自建数据库或关系图谱。',
  },
];

const RETRIEVAL_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先建立直觉',
    tone: 'neutral',
    heading: '为什么不能把所有资料都一股脑切片塞进向量数据库？',
    points: [
      {
        label: '活代码库 → 直接用工具现场查（Glob / Grep / Read）',
        text: '代码每分钟都在改动，离线切块和向量索引建完很快就会过期。现代编程 Agent 直接用目录搜索、正则匹配和按行读取实时核对，既零索引延迟又 100% 准确。',
      },
      {
        label: '过往聊天记录 → 本地倒排全文索引（SQLite FTS5）',
        text: '回查历史会话通常是为了精确定位某次报错堆栈、命令参数或当时拍板的决定，本地 SQLite FTS5 无需外部服务，按词项和短语即可毫秒级找回原文。',
      },
      {
        label: '海量静态文档（PDF / 制度手册）→ 业务侧外接 RAG 服务',
        text: '版面解析、语义分块、BM25 与向量混合召回加结果重排，适合变动慢、靠语义找段落的文档库。Claude Code 与 DeepSeek Harness 两个编程运行时均不内置这条流水线，有需要时通过 MCP 接入业务侧检索服务。',
      },
    ],
  },
  {
    tag: 'Claude Code · 找记忆与补写记忆',
    tone: 'claude',
    heading: '召回不挡主对话，超 1 天直标“已过 N 天”，回合后后台补提',
    points: [
      {
        label: '两种互斥召回模式：看目录 vs 每轮后台挑 Top 5',
        text: '系统通过特性开关在两种互斥模式间切换：关闭预取时，启动直接把 MEMORY.md 索引放进系统提示词；开启预取时（离线本地默认配置为开启），则会跳过整份索引注入，改为每轮主请求开头并发启动后台预取——扫描前 30 行元数据留最新 200 篇，由独立的 Sonnet 侧边查询挑出最多 5 篇相关记忆注入（单篇上限 4 KB、整场累计上限 60 KB），既不卡住主回答又省窗口；省流模式或单个词的输入直接跳过。',
      },
      {
        label: '为什么不写时间戳，而要直写“已过 N 天”',
        text: '大模型并不擅长通过 ISO 时间戳心算日期差，看到“47 天前”比看到“2026-01-12”更能立刻警觉。因此系统对超过 1 天的记忆自动附上天数提示（今昨两天不加噪），要求模型在引用文件或代码行为前先对照当前代码核实。',
      },
      {
        label: '回合结束后怎么悄悄补写遗漏记忆',
        text: '很多人聊完忘了手动记要点，停止钩子会按节流间隔在后台派生共享父级前缀缓存的子 Agent 补提记忆，直接复用热缓存省去重算历史的高成本。如果主对话本轮已经写过则直接跳过，进行中新到的回合暂存排队防冲突；且该子 Agent 的权限锁死为只读查询、只读命令与仅写记忆目录（开启交互终端模式时内部调用复用同一校验）。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 查历史日志',
    tone: 'deepseek',
    heading: '独立派生库保住压缩前原文，按需挂载带安全护栏的五件套',
    points: [
      {
        label: '为什么压缩了十次，原文依然一字不落可查',
        text: 'DeepSeek Harness 的原始会话日志只追加、不删改，SQLite FTS5 建在独立的派生索引库中，绝不改动源存储。程序侧随时可调用 ctx.sessionQuery 检索历史。',
      },
      {
        label: '为什么五个给模型用的检索工具默认不挂',
        text: '面向模型的五个只读工具（搜过往会话、搜单会话事件、查会话血缘、查事件替换链、读完整单条事件）位于独立实验包 dsh-tool-session-query。默认组合不挂载它，避免给不需要回查历史的任务平白增加每轮的工具定义开销；其中两个搜索工具因消费游标排他执行，三个追踪与读取工具可并行。',
      },
      {
        label: '如何防跨项目泄密与结果刷屏',
        text: '跨会话严格要求工作目录（cwd）完全一致，且跨会话搜索自动排除当前会话防自引用；刻意不向模型暴露分页游标与条数上限（默认最多 100 条、超时 30 秒），命中太多时引导模型收窄关键词；异常统一收敛为固定错误码防泄露路径，超长正文交由通用的溢写插件 spill-policy 存盘。若需要按分页浏览工作区与会话元数据，可再按需搭配独立的列表工具包（提供 list_workspace / list_session，默认每页 20 条、上限 100 条）。',
      },
    ],
  },
];

const SKILL_DISCLOSURE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看痛点与解法',
    tone: 'neutral',
    heading: '就像餐厅点菜：开局只发一页精简“菜单”，点到了再翻“完整菜谱”',
    points: [
      {
        label: '全量塞进去的后果',
        text: '如果团队沉淀了 30 套发版、测试、排障技能，开局全贴进系统提示词，首轮就会吃掉数万 Token，还会把无关规程混进上下文，让模型更容易跑偏。',
      },
      {
        label: '渐进式披露（按需加载）',
        text: '两套系统都把“技能发现”和“加载正文”拆开：开局只给模型一份极短的目录（技能名 + 简短说明），任务真正匹配时，再由模型调用技能工具或用户手动输入 /技能名 加载完整正文。',
      },
    ],
  },
  {
    tag: 'Claude Code 的解法',
    tone: 'claude',
    heading: '用 1% 预算封顶目录、按文件路径唤醒条件技能，并拦截外部来源风险',
    points: [
      {
        label: '如何防止技能越装越多撑爆目录',
        text: '技能目录总预算锁定为上下文窗口的 1%（兜底 8,000 字符），单条上限 1,536 字符。超限时优先完整保留内置技能，其余技能平分剩余额度，并按 Agent 编号只增量补发没发过的新技能。',
      },
      {
        label: '无关技能先休眠，碰触对应文件再出现',
        text: '多来源技能合并时以本地定义优先。声明了文件路径规则（paths）的条件技能开局先不进入目录，等会话实际读到或改到匹配路径的文件时再动态激活，减少无关干扰。',
      },
      {
        label: '为什么外部 MCP 技能要单独安检',
        text: '本地受信任技能在展开正文时可替换目录、会话 ID 变量并执行嵌入预处理命令；但来自外部 MCP 的技能明确禁止运行嵌入 Shell 命令，且包含安全白名单之外扩展属性的技能不能自动放行，必须经人工确认。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 的解法',
    tone: 'deepseek',
    heading: '用摘要哈希保住前缀缓存，并给高危技能加上“仅人触发”锁',
    points: [
      {
        label: '怎么避免每步重发目录打碎前缀缓存',
        text: '目录作为持久化用户消息包在 <system-reminder> 与 <available_skills> 中（单条说明默认截断至 500 字符）。每步请求前先计算当前技能列表与完整性的摘要哈希：只要没变就绝不重发，保住前面所有轮次的前缀缓存；真变了就在当前步追加一条带替换声明的新目录（绝不回头改旧历史），全部清空时明确声明旧名称作废。',
      },
      {
        label: '怎么防止模型自作主张触发“发版/清库”',
        text: '给高危不可逆技能加上 disable-model-invocation 开关后，它会从模型目录与 skill 工具里彻底消失，只能由用户在消息任意位置亲手输入以空白分隔的 /技能名 触发。人工触发与模型调用复用同一份正文渲染逻辑，目录末尾还附带指令提醒模型不要重复加载。',
      },
      {
        label: '切到远端环境时项目技能去哪读',
        text: '当会话运行在非本地目标环境时，两个项目级技能目录（.dsh/skills 与 .agents/skills）会自动从目标环境的项目根读取（每次查询重新发现），而自定义目录、用户全局与内置技能根目录仍留在宿主本机，避免本地与远端规范串台。',
      },
    ],
  },
];

const SKILL_ISOLATION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '翻车 1 · 过程噪声污染主对话',
    tone: 'claude',
    heading: 'Claude Code：轻量技能走内联调参，重型探索派独立子 Agent（context: fork）',
    points: [
      {
        label: '为什么需要两种运行方式',
        text: '有的技能只是规范写法，适合直接进主对话；但有的技能要翻几十个文件、反复试错，全留在主对话里会把主线彻底淹没。',
      },
      {
        label: '内联动态调参 vs 子 Agent 隔噪声',
        text: '默认内联模式把正文注入主对话，并允许通过上下文修改器（contextModifier）临时放宽指定工具权限、切换模型档位或调整思考深度；重型技能只需在元数据声明 context: fork，就会派生独立子 Agent 跑完所有中间步骤，只把最终结论交回主对话。',
      },
    ],
  },
  {
    tag: '翻车 2 · 聊久了压缩把技能洗掉',
    tone: 'claude',
    heading: 'Claude Code：全量压缩完成后，按最近使用倒序自动补挂技能正文',
    points: [
      {
        label: '为什么压缩后模型常“忘记规矩”',
        text: '长对话一旦触发全量摘要压缩，早先加载的技能细则容易被浓缩成一两句笼统概括，后续回合模型就会偏离操作规范。',
      },
      {
        label: '有预算、有隔离的自动补挂',
        text: '压缩收尾时，系统按 Agent 编号取出已调用过的技能，按最近调用时间倒序重新注入：单条截断至 5,000 Token，全部已激活技能总预算上限 25,000 Token；父子 Agent 记录彼此独立，Fork 子 Agent 一结束立即清理临时状态。',
      },
    ],
  },
  {
    tag: '翻车 3 · 后台热更新打断老会话',
    tone: 'deepseek',
    heading: 'DeepSeek Harness：打包声明式角色预设，用引用计数保护运行中的老会话',
    points: [
      {
        label: '为什么改个配置会让运行中的会话出事故',
        text: 'DeepSeek Harness 通过声明式预设（agent-preset）把系统提示词、工具集与技能成套打包（例如 Web 应用内置 standard、ptc、minimal、cordis，重复 ID 启动即报错，子 Agent 也能按 ID 直接选用）。如果后台运行期热修改了某套预设，强行把正在跑的老会话切过去，既会中途行为割裂，也会瞬间打碎前缀缓存。',
      },
      {
        label: '引用计数平滑过渡 + 重启按新声明重载',
        text: '进程内每次挂载定义都会生成独立版本实例并统计活跃使用者数。后台卸载或更新预设时，旧版本只被标为已退役——只要还有老会话在用（计数未归零），其插件作用域就不销毁，让老会话安稳跑完；新创建的会话则自动绑定最新版本。会话日志里只记预设 ID（agent-preset/selected），进程重启后按磁盘最新配置重新挂载；若该预设已被删除，则直接拒绝恢复而不是静默切到其他预设。',
      },
    ],
  },
  {
    tag: '全章一条总规律',
    tone: 'neutral',
    heading: '给 Agent 喂额外信息，成败只在三个字：准、轻、不过期',
    summary:
      '长期记忆守住“只记代码查不到的事”，并靠陈旧天数防误导；知识检索按变动频率分流（活代码直查、历史聊天走全文索引、海量静态文档外接 RAG）；技能体系先给精简菜单、命中再翻菜谱，再靠子 Agent 隔离、压缩补挂与版本引用计数守住长会话稳定。',
  },
];

export function P05MemoryView() {
  return (
    <div className="w-full space-y-14">
      {/* Beginner-friendly 3-concept orientation strip */}
      <div className="surface-outer p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <p
            className="text-sm font-bold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            开读前先花 10 秒分清三个概念：同样是给 Agent 补充信息，它们各管什么？
          </p>
          <span
            className="text-xs font-medium"
            style={{ color: 'var(--color-text-muted)' }}
          >
            先建地图，再看前因后果
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {THREE_CONCEPTS_MAP.map((item) => (
            <div
              key={item.code}
              className="rounded-xl p-3.5"
              style={{ backgroundColor: 'var(--color-bg-nested)' }}
            >
              <div className="mb-1.5 flex items-center gap-2">
                <span
                  className="font-mono-num inline-flex h-5 items-center rounded-full px-2 text-[11px] font-bold"
                  style={{ color: item.toneVar, backgroundColor: item.softVar }}
                >
                  {item.code}
                </span>
                <span
                  className="text-[13.5px] font-bold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {item.name}
                </span>
              </div>
              <p
                className="text-[13px] font-semibold leading-snug"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {item.role}
              </p>
              <p
                className="mt-1 text-[12.5px] leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {item.example}
              </p>
            </div>
          ))}
        </div>
      </div>

      <VolumeTwoSection
        id="sec-long-term-memory"
        numberLabel="10.1"
        shortLabel="长期记忆：为什么不能什么都记？"
        title="昨天刚叮嘱过“别用 mock 测数据库”，今天新开对话又忘了——该记什么、又该存在哪里？"
        lead="想让 Agent 越用越懂你，最直觉的想法是“把聊过的全记下来”。但代码库天天在改，过期的记录会误导模型出错。先把收纳红线划清，再看两套系统在“内置”与“外置”之间的架构取舍。"
        isFirst
        figure={<LongTermMemorySvg />}
        insights={MEMORY_BOUNDARY_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-retrieval-rag"
        numberLabel="10.2"
        shortLabel="召回与检索：四类资料为什么各有各的找法？"
        title="记忆攒了几十篇、历史聊了上百次、代码库有几千个文件——怎么精准找出来，还不拖慢对话？"
        lead="新手最常踩两个坑：要么全塞进上下文导致又贵又慢，要么盲目把天天在改的代码切片塞向量库导致结果过期。按资料变化频率选对路，再看两家如何做好记忆召回与历史检索。"
        figure={<MemoryRetrievalSvg />}
        insights={RETRIEVAL_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-skill-disclosure"
        numberLabel="10.3"
        shortLabel="技能按需加载：先给“菜单”，点到再翻“菜谱”"
        title="团队沉淀了 30 套操作流程，开局全贴进提示词又贵又乱——怎么做到按需加载且不越权？"
        lead="把几十份技能全文一次性塞进提示词，还没干活窗口就占掉一大截；全交给模型自由调用，又怕它擅自触发高危操作。渐进式披露用“先目录、后正文 + 高危上锁”同时解开了这两道题。"
        figure={<SkillDisclosureSvg />}
        insights={SKILL_DISCLOSURE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-skill-isolation"
        numberLabel="10.4"
        shortLabel="长会话稳定：防噪声、防遗忘与防热更新抖动"
        title="干重活弄乱主对话、聊久了压缩把技能洗掉、后台改配置打断老会话——三大实战翻车怎么解？"
        lead="技能真放进几十轮的长任务或多人多会话后台里跑，很快会撞上噪声污染、压缩失忆与热更新抖动三个问题。两套系统分别针对不同运行压力给出了清晰解法。"
        figure={<SkillIsolationPresetSvg />}
        insights={SKILL_ISOLATION_INSIGHTS}
      />
    </div>
  );
}
