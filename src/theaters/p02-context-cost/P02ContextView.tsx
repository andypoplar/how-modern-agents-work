import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  CostGuardsSvg,
  ProgressiveCompactionSvg,
  PromptCacheLayoutSvg,
  SummaryMechanicsSvg,
} from './P02ContextSvgs';

const PROMPT_CACHE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '为什么前缀缓存最关键',
    tone: 'neutral',
    heading: '命中 KV Cache 可把输入成本压低约 90%，前提是开头逐字节稳定',
    points: [
      {
        label: '复利效应',
        text: '多轮 Agent 每步都要重发系统提示词、工具清单与历史上下文，跑几十轮输入量轻易破百万 Token；命中前缀缓存后读取成本降至约 1/10 并显著压低首字延迟。',
      },
      {
        label: '严格逐字匹配',
        text: '服务端从第 0 个字节逐字比对，开头只要变动一个时间、目录路径或工具顺序，后面数万 Token 的缓存立刻失效重算。',
      },
    ],
  },
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '静态/动态切分 + 两处显式断点，首轮锁定缓存键并哈希归因断裂',
    points: [
      {
        label: '静态段共享缓存',
        text: '按 tools → system → messages 排布，在静态规则末尾打第 1 个 cache_control 断点（无个人 MCP 时可享全局共享缓存，装 MCP 后降级为组织共享，新会话或清空仍命中 50K~100K 基础前缀）。',
      },
      {
        label: '动态信息后置',
        text: '输出风格与开场 Git 快照（截断 2,000 字）切到边界之后，每轮重算段须标明理由；CLAUDE.md 放入 messages[0]，记忆与技能以提醒追在末尾，第 2 个断点随最新回复后移。',
      },
      {
        label: '锁定参数与断裂归因',
        text: '1 小时缓存时长与 4 个 Beta 请求头参与服务端缓存键计算，首轮即锁死直到清空或压缩；请求前记录哈希，命中骤降时自动排查是 TTL 过期、客户端变动还是服务端驱逐。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '锁死第 0 条系统提示词，插件热更新只追加末尾原生 system 补丁',
    points: [
      {
        label: '开场即锁定前缀',
        text: '配置固定 tools[] 顺序，开场将活跃插件的系统提示词合并写入第 0 条 system 消息并锁死，禁止模板引入 {{cwd}} 或时间等易变变量；工作区文档与 @file 作为持久消息向后追加。',
      },
      {
        label: '热更新尾部打补丁',
        text: '运行中途插件增删绝不回改第 0 条，仅在末尾追加原生 role: "system" 补丁，待后续压缩时再统一合并重整回新的第 0 条。',
      },
      {
        label: '四重覆盖保障',
        text: '依靠贴近当前提问的近因效应、与第 0 条平级的原生 system 权限、明文替代或作废声明，以及单头 system 协议下适配器自动合并回顶部确保生效。',
      },
    ],
  },
];

const COMPACTION_LADDER_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code · L1 & L2',
    tone: 'claude',
    heading: 'L1 超大输出存磁盘 + L2 历史剪裁（History Snip），先清大块头与无效探索',
    points: [
      {
        label: 'L1 工具结果预算（零费用）',
        text: '单条工具输出超 50,000 字符直接存磁盘文件，上下文只留路径与前 2KB 预览（按需用 Read 回查），并持久化替换决策确保重启后占位字节一致护缓存。',
      },
      {
        label: 'L2 历史剪裁（History Snip）',
        text: '按模型挑出的无效探索 UUID 或 /force-snip 边界精准剥离早期旧消息，同时把释放的估算 Token 传入 L5 阈值公式扣减，避免因旧 usage 虚高过早触发全量摘要。',
      },
    ],
  },
  {
    tag: 'Claude Code · L3 微压缩',
    tone: 'claude',
    heading: 'L3（Microcompact）按缓存冷热走互斥路径，兼顾清理与热前缀保护',
    points: [
      {
        label: '冷路径 A（离开 >60 分钟）',
        text: '缓存已过期必重传，直接在本地将 8 类常见工具早期结果改为占位符、仅留最近 5 条，顺带减少缓存写入费。',
      },
      {
        label: '热路径 B（累计 >10 条旧工具）',
        text: '本地消息一字不改以保住 100K+ 热前缀，改发服务端 cache_edits 指令就地删旧结果，并在后续请求持续按原位重发该指令保持字节一致。',
      },
      {
        label: 'API 原生策略（路径 C）',
        text: '清理旧工具强制设 140K 下限（避免省少量 Token 赔掉整段重写费），闲置超 1 小时才放开清理旧思考块。',
      },
    ],
  },
  {
    tag: 'Claude Code · L4 & L5',
    tone: 'claude',
    heading: 'L4 局部区间折叠主动抑制 L5，兜底再走 L5 全量摘要',
    points: [
      {
        label: 'L4 区间折叠（Context Collapse）',
        text: '不改原始数组，由后台子代理把早期连续段预压成短摘要暂存：约 90% 水位渐进提交、95% 阻塞补做，并在约 93% 主动抑制 L5 防止提前覆盖细粒度上下文；撞 413 时一次性全量提交。',
      },
      {
        label: 'L5 全量摘要（Autocompact）',
        text: '前四级仍压不住时触发：先试 5a 直接复用本会话持续维护的 summary.md 工作笔记（免调模型），没有再走 5b 调子代理按 9 段模板生成摘要。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · 4 级插件流水线',
    tone: 'deepseek',
    heading: '4 级独立插件通过只追加日志协同：入库留头尾 → 阈值门控 → 免费剪裁 → 兜底摘要',
    points: [
      {
        label: '1 级：入日志前留头尾存盘',
        text: '扣掉提示语开销精准留头 50% + 尾 50%（保住环境与末尾堆栈），全文存盘回查；read 工具豁免防循环存盘，PTC 脚本仍拿完整原值，不伤旧缓存。',
      },
      {
        label: '2 级：统一容量阈值门控',
        text: '由计量服务按 min(窗口 × 80%, 窗口 − 输出预留 − 65,536) 把关，未触线绝不改动上下文。',
      },
      {
        label: '3 级：零模型费工具裁剪与图片卸载',
        text: '旧工具裁剪按完整字符（不切碎 emoji）将超 8,192 字旧输出剪为前 4,096 + 后 1,024 字（降回安全线直接跳过摘要）；多模态超限按时间卸载最老的 K 张图换路径占位且不扣重试次数。',
      },
      {
        label: '4 级：兜底全量摘要',
        text: '免费插件全部压完仍超阈值，才触发全量摘要并向日志追加替换区间。',
      },
    ],
  },
];

const SUMMARY_MECHANICS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '优先复用会话笔记免调模型，压后立即恢复最近 5 个文件防失忆',
    points: [
      {
        label: '优先用笔记、兜底 9 段模板',
        text: '先复用后台持续维护的 summary.md 工作笔记（独立于长期记忆 MEMORY.md）并留尾部 10K~40K 原文；无笔记时派无工具子代理先草稿再按 9 段固定模板输出正式摘要，连败 3 次熔断。',
      },
      {
        label: '压后主动恢复工作现场',
        text: '压缩完毕立刻按预算重新取回最近读过的 5 个文件（单文件 ≤ 5K）以及已激活技能与计划状态，防止立刻遗忘刚改过的代码细节。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '摘要请求回放前缀复用热缓存，大窗切小窗请旧模型代写',
    points: [
      {
        label: '回放原前缀省摘要费',
        text: '绝不另起新系统提示词，而是逐字节原样回放第 0 条系统提示词、工具定义与历史原文，仅在末尾追加摘要指令，让摘要请求直接命中热缓存，并默认保留近期约 16% 有效容量原文。',
      },
      {
        label: '跨模型切小窗平滑交接',
        text: '从 1M 大窗切到 64K 小窗且新模型装不下历史时，先请上一个成功回答的旧大模型把历史压进 64K 内再交接；全程写持久锁防并发死锁，前端上翻历史一字不丢。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '压后主动恢复现场 vs 回放前缀省摘要费与跨模型切窗',
    summary:
      'Claude Code 围绕单模型长编码会话做到极致：用工作笔记省调用、压后补回关键文件；DeepSeek Harness 将只追加日志与前缀缓存复用到底，兼顾低摘要成本、多模型热切与原文零丢失。',
  },
];

const COST_GUARDS_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '01 零额外调用估算 Token',
    tone: 'neutral',
    heading: '不花额外接口费算准窗口水位，驱动压缩与界面展示',
    points: [
      {
        label: 'Claude Code',
        text: '倒序找最近一条带服务端精确 usage 的回复做基准锚点，仅对后续新增消息按字符粗估（普通文本约 4 字 1 Token、密集 JSON 约 2 字 1 Token），误差 ≤ 5% 且零网络延迟。',
      },
      {
        label: 'DeepSeek Harness',
        text: '独立计量服务回放持久日志，请求头不变时复用服务端 usage 并同时输出总用量与逐条用量，让压缩、进度条与遥测共用同一口径。',
      },
    ],
  },
  {
    tag: '02 预算、轮次与输出上限',
    tone: 'neutral',
    heading: '严控单次输出预留与累计费用，防压缩后忘掉已花额度',
    points: [
      {
        label: 'Claude Code',
        text: '实测 99% 回复不超 5K，默认将输出上限卡在 8K，真遇截断再升至 64K 重试；外层核对 maxBudgetUsd 与 maxTurns，每次压缩把已耗额度从剩余预算扣减。',
      },
      {
        label: 'DeepSeek Harness',
        text: '统一容量公式提前触发压缩；切换小模型前先按新窗口核验容量，装不下时安全回退且不丢用户输入。',
      },
    ],
  },
  {
    tag: '03 慢工具超时与防重复空转',
    tone: 'neutral',
    heading: '外层硬上限兜底总费用，内层工具守卫叫停卡死与死循环',
    points: [
      {
        label: 'Claude Code',
        text: '主要靠外层总金额、总轮次硬上限以及自动压缩连续失败 3 次熔断止损。',
      },
      {
        label: 'DeepSeek Harness',
        text: '下沉两个工具期插件：超时策略对声明时限的工具（如网页抓取 30 秒）挂协作取消信号；重复调用提醒将参数按键排序，识别连续 3 / 5 / 8 次相同调用分级提醒（豁免轮询并穿透记待办防掩盖）。',
      },
    ],
  },
];

export function P02ContextView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-prompt-cache"
        numberLabel="7.1"
        shortLabel="上下文排布与前缀缓存"
        title="多轮 Agent 动辄消耗数百万 Token，怎么排布上下文才能把输入成本压低近 90%？"
        lead="决定成本与首字延迟的第一杠杆不是压缩，而是前缀缓存（Prompt Cache）——只要开头一字节不改，服务端就能直接复用前几十轮计算结果。"
        isFirst
        figure={<PromptCacheLayoutSvg />}
        insights={PROMPT_CACHE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-progressive-compaction"
        numberLabel="7.2"
        shortLabel="渐进式上下文压缩"
        title="Claude Code 的 5 级压缩流水线与 DeepSeek Harness 的 4 级插件如何逐级减压且不打碎缓存？"
        lead="直接调大模型写摘要既花钱又会清空热缓存，因此两套系统都将压缩拆成由轻到重的阶梯，尽可能用零费用局部清理解决水位压力。"
        figure={<ProgressiveCompactionSvg />}
        insights={COMPACTION_LADDER_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-summary-mechanics"
        numberLabel="7.3"
        shortLabel="摘要压缩如何省钱又防“失忆”"
        title="真走到全量摘要这一步时，怎么压低摘要成本、保留工作现场，并扛住大模型切小模型？"
        lead="全量摘要落地有三个经典难点：重算历史很贵、压完忘掉刚改的文件、大窗切小窗装不下摘要请求。下面对照两套系统的解法。"
        figure={<SummaryMechanicsSvg />}
        insights={SUMMARY_MECHANICS_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-cost-guards"
        numberLabel="7.4"
        shortLabel="预算上限、输出节流与防空转"
        title="除了缓存和压缩，怎么用用量估算、预算上限和工具守卫彻底兜住费用？"
        lead="哪怕缓存命中率很高，慢工具卡死、重复参数空转或盲目预留过大输出上限依然会导致费用失控，需要计量、预算与工具守卫共同兜底。"
        figure={<CostGuardsSvg />}
        insights={COST_GUARDS_INSIGHTS}
      />
    </div>
  );
}
