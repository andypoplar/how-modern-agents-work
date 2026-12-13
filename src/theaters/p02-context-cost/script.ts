import type { InterviewBrief } from '@/types/theater';

export const P02_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '两家上下文工程的目标完全一致——不打碎前缀缓存、先用免费本地手段腾空间、实在不够再调模型摘要；但组织形态走出了两条路线：Claude Code 按 tools → system → messages 排布并显式打两处 cache_control，在每轮发请求前跑集中式 5 级压缩；DeepSeek Harness 依托自动前缀缓存锁死第 0 条系统提示词、把插件变更追在末尾，把存盘、防空转、免费裁剪与热缓存回放摘要拆到独立生命周期插件上，全靠只追加日志零耦合协同。',
  elevatorPoints: [
    {
      label: '一句话总括',
      text: '上下文工程的核心是「带着缓存约束控体积」：先按稳定性排好请求前缀，再用零模型费的存盘和裁剪省空间，严禁随手改写旧历史打碎 KV Cache，实在不够再调模型做摘要。',
      tone: 'neutral',
    },
    {
      label: 'Claude Code · 显式双断点 + 请求前 5 级压缩',
      text: '切开 system 静态/动态段并显式打两处 cache_control（① 锁基础前缀、② 随最新消息后移），配合 DANGEROUS_ 护栏、只开不关锁定与哈希归因；发前按价格走 L1~L5 渐进压缩。',
      tone: 'claude',
    },
    {
      label: 'DeepSeek Harness · 自动缓存锁第 0 条 + 生命周期插件',
      text: '无需手动打断点，首轮写死第 0 条 system、插件变更追在末尾；工具入库前存盘留头尾各半，触线先免费剪旧结果；摘要原样回放前缀吃满热缓存，全靠只追加日志双视图协同。',
      tone: 'deepseek',
    },
    {
      label: '选型收尾',
      text: '单一产品深度打磨选集中式流水线，层间联动最直接；多插件热插拔、多模型频繁切换选分布式生命周期插件 + 回放前缀复用热缓存。',
      tone: 'neutral',
    },
  ],
  tradeoffs: [
    {
      question: '1. 为什么上下文压缩稍不注意就会“省了窗口、反而让调用费用翻倍”？两家怎么护住 KV Cache？',
      summary:
        '服务端前缀缓存（KV Cache）按「tools → system → messages」逐字节前缀匹配：只要靠前位置改了 1 个字节或请求头中途翻变，后面几万 Token 的缓存会立刻作废并按原价重算。',
      claudeCode: [
        {
          title: '请求排布：前静态后动态 + 显式双 cache_control 断点',
          bullets: [
            { label: '断点 ① 锁底座', text: '打在 system 静态段末尾，把 tools[] + 通用核心指令（50K~100K）锁进缓存，新会话或 /clear 也能直接复用' },
            { label: '断点 ② 追历史', text: 'Claude 显式缓存不会自动存历史，必须每轮把 ② 挪到最新非思考消息末尾复用前序对话（后台查询打在倒数第二条防污染主链）' },
            { label: '易变内容后移', text: 'CLAUDE.md 与当前日期放 messages[0]，记忆、技能和延迟工具用 <system-reminder> 追在末尾，不碰顶部 system' },
          ],
          example: '例：第 1 轮在 msg1 末尾打 ②；第 20 轮把 ② 挪到 msg20 末尾 → 前 19 轮直接命中第 19 轮 ② 的 1 折缓存，只按原价算 msg20。',
        },
        {
          title: '四道运行防线：代码护栏 + 只开不关锁定 + 持续重发 + 哈希归因',
          bullets: [
            { label: 'DANGEROUS_ 护栏', text: '常规提示词段每会话只算一次；必须每轮重算的段强制调用 DANGEROUS_ 前缀接口并注明理由，在代码评审阶段标红' },
            { label: '只开不关锁定', text: '1h TTL 与 4 个 Beta 请求头（AFK/fast-mode/cache-editing/thinking-clear）一经启用就锁死至 /clear 或 /compact，防灰度开关关闭打碎 50K~70K 缓存' },
            { label: '热删持续重发', text: '热缓存下发 cache_edits 让服务端就地删旧工具，并用 pinCacheEdits 钉在原消息位置每轮持续携带；另靠发前/回包哈希比对自动归因断裂根因' },
          ],
          example: '例：第 12 轮发「删工具 #1~#5」指令并钉在消息[12]，第 13~15 轮必须原位继续带着发，否则前缀字节对不上整段缓存立刻断裂。',
        },
      ],
      deepseekHarness: [
        {
          title: '日常运行：自动前缀缓存 + 第 0 条 system 锁死 + 末尾补丁',
          bullets: [
            { label: '绝不回改第 0 条', text: '服务端自动按前缀命中缓存（无需手动打断点）；开场写死第 0 条 system，中途插件增删只在对话末尾追加原生 role: "system" 补丁' },
            { label: '四重保障生效', text: '靠近因效应 + 原生 system 权限 + 显式替代/作废声明；遇只认顶部单一 system 的协议由适配器自动合并，等 /compact 再顺手重整第 0 条' },
            { label: '踢出动态环境', text: '模板严禁写 {{cwd}}（写了直接组装报错），工作目录、时间与 AGENTS.md 全部走独立持久消息插件，不污染第 0 条前缀' },
          ],
          example: '例：第 10 轮装了新插件，绝不回改第 0 条，只在末尾追加原生 system 补丁保住前 9 轮缓存；直到触发 /compact 时再顺手合并回全新的第 0 条。',
        },
        {
          title: '摘要时刻：原样回放会话前缀，让摘要请求自己吃满热缓存',
          bullets: [
            { label: '反直觉回放', text: '不另起「你是摘要助手」新请求，而是把第 0 条 system + tools + 待压缩历史一字不差原样回放，仅在末尾加一句摘要指令' },
            { label: '只为增量付费', text: '前面几万字与刚才对话逐字节一致，直接命中热 KV Cache，只按原价计算末尾几十个字指令和新生成的摘要' },
          ],
          example: '例：常规另起摘要系统提示词会让 10 万字缓存全失按原价重算；原样回放前缀则直接吃满热缓存，省下整段历史重算费。',
        },
      ],
    },
    {
      question: '2. 为什么要做多层渐进压缩，而不是快满时直接调一次大模型做摘要？超大输出怎么治？',
      summary:
        '直接调模型全量摘要有三大成本：额外摘要费用、等待延迟、以及重写历史清零前缀缓存；两家都坚持「入库前先拦大输出 → 零模型费本地裁剪优先 → 实在不够才调模型摘要」。',
      claudeCode: [
        {
          title: '前 4 级本地 / 低成本拦截（尽量不走到 L5 全量摘要）',
          bullets: [
            { label: 'L1 超 50K 存盘', text: '单条大输出写入磁盘，上下文只留路径与 2KB 预览，并持久化替换记录确保跨轮占位字节完全一致' },
            { label: 'L2 ~ L3 免费清理', text: 'Snip 按模型选 ID 或 /force-snip 标记剥离（释放量扣除后续阈值）；Microcompact 按冷热走本地替换或 cache_edits，API 原生清理强设一次至少清 140K 回本' },
            { label: 'L4 区间暂存折叠', text: '后台 ctx-agent 预先把早期连续消息压成 <collapsed> 放进暂存队列，平时 90% 一点点提交保细节、93% 主动抑制 L5，底层原文不改' },
          ],
          example: '例：L4 提前把第 4~11 条排查日志压成 1 条 <collapsed> 暂存；平时到 90% 按需提交几段就够用，真遇 PTL 超长才一次性全量提交。',
        },
        {
          title: '第 5 级优先复用笔记 + 请求超长（PTL）两步兜底',
          bullets: [
            { label: '5a 免调摘要模型', text: '真到全量压缩线时，先复用后台持续维护的本会话 summary.md，没有现成笔记才派子代理生成摘要' },
            { label: 'PTL 两步自愈', text: '单轮突发大输出触发 Prompt-Too-Long（PTL）时先内部扣留报错，第一顺位一次性全量提交暂存折叠，仍不够再走 Reactive Compact' },
          ],
        },
      ],
      deepseekHarness: [
        {
          title: '源头止血：工具进日志前先存盘 + 防死循环空转',
          bullets: [
            { label: '入库前留头尾各半', text: 'spill-policy 挂在工具返回进日志之前，扣净提示语预算后二分留头尾各 50%，全文存盘给 read/grep 路径，对旧前缀零缓存损伤' },
            { label: '特例与防空转', text: 'read 豁免防递归存盘、PTC 拿完整原值；叠加协作式超时（TOOL_TIMEOUT）与 3/5/8 次重复调用提醒（穿透 todo_write）防原地空烧' },
          ],
          example: '例：单条上限 10,000 Token、Bash 吐出 50,000 Token → 先扣 100 提示语 → 留前 4,950（启动环境）+ 后 4,950（最终报错）。',
        },
        {
          title: '临近上限：先免费裁剪与卸图，达标直接省掉摘要',
          bullets: [
            { label: '零费用第一刀', text: '达 min(W×80%, W−O−65,536) 时，tool-result-pruner 按 Unicode 码点把当前活跃视图里超 8,192 字旧结果剪为 4,096 + 1,024' },
            { label: '达标即免摘要', text: '剪完重测若已回落容量线以下直接省掉大模型摘要；图片超限由 image-offload 按序卸最老 K 张图且不扣重试预算' },
          ],
        },
      ],
    },
    {
      question: '3. 做全量摘要压缩时，如何保证关键信息不丢失，又不把工具调用对劈散报 400？',
      summary:
        '不能只靠一句「请总结对话」赌模型自由发挥，必须按「压前保原文 → 压中锁槽位/边界 → 压后恢复工作现场」三段式兜底。',
      claudeCode: [
        {
          title: '压中：两阶段草稿 + 9 槽固定模板（按「需求 · 排查 · 交接」3 组记）',
          bullets: [
            { label: '先分析再填空', text: '5b 子代理严禁调工具，先输出 <analysis> 逐条分析草稿再填 9 个固定槽位 <summary>，随后剥离草稿只留正式摘要（兼顾深度与体积）' },
            { label: '9 槽分 3 组记', text: '① 需求与禁令（槽 1 原始请求 + 槽 6 全部用户原话与安全禁令）；② 技术与排查（槽 2 技术概念 + 槽 3 读写文件与代码段 + 槽 4 报错与修复 + 槽 5 排查进展）；③ 交接现场（槽 7 待办 + 槽 8 当前正在做 + 槽 9 下一步附原话引用防跑偏）' },
            { label: '5a 笔记防劈散', text: '若走 5a 复用 10 槽本会话 summary.md（含标题/当前状态/文件函数/工作流/报错纠正等），尾部留 10K~40K 原文并自动挪切口，不劈散 tool_use/tool_result 与 thinking 块' },
          ],
          example: '例：用户曾强调「只改前端、不要动数据库迁移」，槽 6 会原字锁住这条禁令，槽 9 会附带最近原话引用，防止压完后模型擅自改库或跑偏。',
        },
        {
          title: '压后：按严格 Token 预算立刻把当前工作现场补回来',
          bullets: [
            { label: '回注代码与技能', text: '摘要完成立刻从缓存回注最近读过的 5 个文件（单文件 ≤5K、总 ≤50K）、已激活技能（≤25K）以及活跃 Plan 状态，防模型忘记刚改过的文件' },
            { label: '重发清单与隔离', text: '重新通告被压缩吃掉的延迟工具与 MCP 指令，并按主线程/子代理边界隔离清理，防子代理压缩误清主线程缓存' },
          ],
        },
      ],
      deepseekHarness: [
        {
          title: '压中选区三道红线：保第 0 条、留近 16% 原文、绝不劈开工具对',
          bullets: [
            { label: '第 0 条永不压', text: 'selectCompactableRange() 永远跳过第 0 条系统提示词，全局角色与核心规则绝不被浓缩走样' },
            { label: '尾部留 16% 原文', text: '从最新消息倒推一字不改保留约 (W − O) × 16% 原文（如 200K 窗口留近 30K），形成近因缓冲区防刚压完就失忆' },
            { label: '配对边界校验', text: '允许切进 30 步超长单轮内部，但切口两端必须过 toolPairingBalanced 校验——若正好落在 tool_call 与 tool/result 之间，自动退回边界保证成对' },
          ],
          example: '例：切口算在第 18 步的 tool_call 和 tool/result 中间 → 校验触发，自动退回第 17 步结束处，绝不留下孤儿调用导致下轮 API 报 400。',
        },
        {
          title: '多轮续写合并事实 + 底层只追加日志原文永不删',
          bullets: [
            { label: '合并保留旧事实', text: '第 2、3 次压缩遇旧 <compacted-summary> 时，指令要求把仍成立的事实合并进新摘要、淘汰过期结论，并拒收图片块' },
            { label: '底层原文零丢失', text: '只追加日志旧行一字不改，仅追加替换标记更新模型活跃视图；模型省 Token，前端界面与历史审计始终保留 100% 原始记录' },
          ],
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '用量计量与上下文注入',
      claudeCode: '锚定最近一次服务端 usage + 估算新增尾部（误差 <5%）；CLAUDE.md 置 messages[0] + <system-reminder> 附件',
      deepseekHarness: '独立计量服务回放日志统一算清总用量与逐条用量（全系统同口径）；工作区指令与时间走独立持久消息插件',
    },
    {
      dimension: '系统提示词与前缀缓存',
      claudeCode: '静态/动态切分 + 显式双 cache_control ①/② + DANGEROUS_ 护栏 + 只开不关锁定 + 哈希归因',
      deepseekHarness: '服务端自动前缀缓存：第 0 条系统提示词写死不动，插件变更追在末尾，等 /compact 顺手重整',
    },
    {
      dimension: '超大工具输出存盘',
      claudeCode: '超 50,000 字符存磁盘留 2KB 预览，持久化替换记录确保跨轮次占位字节完全一致',
      deepseekHarness: '工具返回入库前拦截存盘，扣净提示开销后二分留头 50% + 尾 50%（read 豁免，PTC 拿原值）',
    },
    {
      dimension: '零模型费减压层',
      claudeCode: 'Snip 剪裁 + Microcompact（冷替换 / 热 cache_edits 持续重发 / API 至少清 140K）+ Context Collapse 局部折叠',
      deepseekHarness: 'tool-result-pruner（>8,192 码点剪为 4,096 + 1,024）+ image-offload（按序卸最老图，零配额重试）',
    },
    {
      dimension: '全量摘要与现场恢复',
      claudeCode: '留 13K 缓冲，优先复用 summary.md，否则 9 段模板摘要（3 次失败熔断）；压后回注前 5 文件与技能',
      deepseekHarness: '留近期 16% 原文且校验工具配对，原样回放前缀吃热缓存；1M 切 64K 由旧大模型代写摘要',
    },
    {
      dimension: '防空转与费用兜底',
      claudeCode: '外层 maxBudgetUsd / maxTurns 硬顶 + 跨压缩结转任务预算 + 默认 8K 输出槽位截断升 64K + PTL 应急压缩',
      deepseekHarness: '声明式协作超时（TOOL_TIMEOUT）+ 连续 3/5/8 次重复调用提醒（穿透 todo_write，豁免等待轮询）',
    },
  ],
};
