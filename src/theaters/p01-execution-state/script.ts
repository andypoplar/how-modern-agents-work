import type { InterviewBrief } from '@/types/theater';

export const P01_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '两套执行引擎的内层骨架其实非常相似，都是极简 ReAct 单循环；真正拉开差异的是外层平台壳子（单会话异步生成器 vs 三层解耦与三态机双队列），以及内层 3 处工程取舍：工具流式并发 vs 先写日志再执行、内存数组主驱 vs 只追加日志派生、压缩重试内置主循环 vs 外挂给外部插件。',
  elevatorPoints: [
    {
      label: '一句话总括',
      text: '两家内层骨架趋同（都是极简 ReAct 单循环）；真正拉开差距的是外层平台壳子，以及内层 3 处取舍：工具何时执行、历史从哪来、压缩重试写在哪。',
      tone: 'neutral',
    },
    {
      label: 'Claude Code · 双层异步生成器',
      text: '交互终端直调 query()、无头入口外包 QueryEngine 管预算与持久化；模型边流式输出边并发跑只读工具，413 和输出截断先在内部扣留自愈。',
      tone: 'claude',
    },
    {
      label: 'DeepSeek Harness · 三层解耦 + 事件溯源',
      text: '接口、生命周期与主循环三层分离，靠三态机与双队列防并发冲突；回复先写入只追加日志再执行工具，压缩、重试与结束前检查全通过事件中间件扩展。',
      tone: 'deepseek',
    },
    {
      label: '选型收尾',
      text: '单机终端优先追求低延迟和线性可读，选流式重叠执行；多端平台需要严格重放、审计和插件生态，选先写日志再执行 + 事件溯源。',
      tone: 'neutral',
    },
  ],
  tradeoffs: [
    {
      question: '1. 正在压缩历史或刚点停止时，用户又发来新消息怎么防止并发冲突？',
      summary:
        '竞态藏在两个缝隙窗口：① 后台跑 5 秒 /compact 压缩时来了新消息；② 刚点「停止」、旧轮次还在收尾的几十毫秒内又发了新指令。',
      claudeCode: [
        {
          title: '单会话入口串行预处理',
          bullets: [
            { label: '命令门控', text: '/compact、/clear 等本地命令在入口 processUserInput() 同步执行完（shouldQuery === false 直接返回），不和内层 query() 重叠' },
            { label: '单实例隔离', text: '每个会话由独立 QueryEngine 实例承接，天然串行避免并发改坏同一份内存数组' },
          ],
        },
        {
          title: '中止信号级联收口',
          bullets: [
            { label: '级联取消', text: 'Ctrl+C 或超预算触发 AbortController，同时中止模型流请求与 StreamingToolExecutor 排队工具' },
            { label: '干净收尾', text: '外层 return 触发 using 自动释放后台记忆预取，并为未跑完工具补齐占位结果再接下一轮' },
          ],
        },
      ],
      deepseekHarness: [
        {
          title: '内部三态、对外两态（解决 /compact 并发冲突）',
          bullets: [
            { label: '内部加锁', text: '跑 /compact 或初始化时独占 maintenance 态（带独立取消信号），拦住新对话用未压缩旧历史并发调模型' },
            { label: '对外折为 idle', text: 'agent.status 故意把 maintenance 折叠成 idle，防止监听 running → idle 判断「对话结束」的插件误触发' },
          ],
          example: '例：5 秒 /compact 期间收到新消息 → 先写进 Inbox 并置位 wakeRequested，压缩完解锁瞬间立刻基于新摘要启动下一轮。',
        },
        {
          title: '取消收尾期不装死（wakingAfterAbort + 循环追尾）',
          bullets: [
            { label: '强制改路由', text: '旧轮次已 abort 还没退出时来新消息，哪怕是中途纠偏（steer）也强制改排到 next-turn，不混进垂死旧轮' },
            { label: '瞬间接续', text: '置位 wakeRequested = true，旧轮次 finally 切回 idle 瞬间立刻拉起新一轮（disposed 销毁永不唤醒）' },
            { label: '循环等空闲', text: 'whenIdle() 用 do/while 追尾等待最新的 activityDone Promise，避免无缝切入新轮时提前返回' },
          ],
        },
      ],
    },
    {
      question: '2. 工具该趁模型输出时提前并发，还是等回复写进日志再跑？中途取消怎么防止下一轮报 400？',
      summary:
        '先抛协议底线（历史里每个 tool_call 必须紧跟配对 tool_result，否则 API 必报 400），再拆两家相反取舍：压低延迟 vs 确定日志边界。',
      claudeCode: [
        {
          title: 'StreamingToolExecutor：边输出边按序分批并发',
          bullets: [
            { label: '藏延迟', text: '模型输出通常要 5~30 秒，每闭合一个只读 tool_use 立刻并发执行，藏掉 ~1 秒 I/O 等待' },
            { label: '按参数判安全', text: '靠 isConcurrencySafe(input) 动态判断（Bash("ls") 可并发、Bash("rm") 独占，新工具默认 false）' },
            { label: '错误隔离', text: '同批某条 Bash 失败经 siblingAbortController 级联取消兄弟命令；读文件失败互不影响' },
          ],
          example: '例：[读A, 读B, 写C, 读D, 读E] → 并发跑 读A+B → 等完独占跑 写C → 再并发跑 读D+E，最终严格按 A→B→C→D→E 原序回传。',
        },
        {
          title: '降级作废 + 取消合成占位防 400',
          bullets: [
            { label: '降级换模型', text: '流式中断切备用模型前，先发 tombstone 作废前半截残缺输出并 discard() 清空旧工具队列' },
            { label: '中途取消', text: '用户按 Ctrl+C 后，在收尾阶段为已发出但未跑完的 tool_use 合成「已中止」占位 tool_result' },
          ],
        },
      ],
      deepseekHarness: [
        {
          title: '严格先写回复日志拿 seq，再批量执行工具',
          bullets: [
            { label: '落日志在先', text: '先调 live.settle() 把完整 assistant/message（含带时间戳原始流）写入日志分配递增 seq' },
            { label: '按快照批量跑', text: '再按第 04 步固定的 ToolStep 交给 ctx.tools.execute() 执行（只读并发默认上限 10、写独占）' },
            { label: '换取确定性', text: '日志先后边界 100% 确定，原生支撑审计与无 API Key 的离线快照回放测试' },
          ],
        },
        {
          title: '两阶段守住 400 底线（写日志前删，写日志后补）',
          bullets: [
            { label: '输出中取消', text: '回复尚未写进日志、工具也没执行 → interruptedBlocks() 直接删掉未执行的 tool_call，已出文字存为 interrupted: true（全空只记排障）' },
            { label: '工具期取消', text: '回复已进不可改日志、删不掉 → 由 ToolCallRecovery 在 catch 里为未闭合调用自动补写「失败/已中止」tool/result' },
          ],
        },
      ],
    },
    {
      question: '3. 对话状态怎么存，才能同时满足「模型省 Token」和「用户看完整原文」？',
      summary:
        '结果上两家都能压缩不丢磁盘原文；本质分叉在于：内存数组主驱 + 多种压缩手段混搭（含原地改写） vs 取消可变内存数组、全状态统一事件溯源 + Surface 双视图。',
      claudeCode: [
        {
          title: '内存 mutableMessages 主驱 + 5 级压缩混搭',
          bullets: [
            { label: '主从关系', text: '运行期直接操作内存消息数组，同步追加保存本地 JSONL 文件供恢复会话' },
            { label: '保留原文', text: 'L1 大输出存盘留 2KB 预览、L2 snip_boundary 过滤、L4 独立 collapse store 投影折叠、L5 compact_boundary 截断发送，磁盘原文不删' },
          ],
        },
        {
          title: '务实取舍：并非严格不可变',
          bullets: [
            { label: '原地改写', text: 'L3 缓存过期（>60m）时，Microcompact 直接原地改写内存旧工具结果（缓存仍热时才改发服务端 cache_edits 保前缀缓存）' },
            { label: '分散存内存', text: '集中运行态、折叠表与文件缓存都留在内存里，省去事件投影基建，单机终端最轻快' },
          ],
        },
      ],
      deepseekHarness: [
        {
          title: '取消可变内存数组，全系统状态只追加写日志',
          bullets: [
            { label: '全量事件化', text: '对话、收件箱排队（inbox/spliced）、模型选择、Todo 与排障记录全写入同一份 .jsonl.zstd，旧行永不改写' },
            { label: '可靠与升级', text: '入口单遍校验纯 JSON，带校验和 Zstd 帧刷盘，重启截断残缺帧恢复；v0→v4 相邻迁移 + 独立线程校验且永不删旧档' },
          ],
        },
        {
          title: '统一 Surface 一源双视图 + 投影缓存提速',
          bullets: [
            { label: '模型视图', text: 'deriveMessages() 按 surface.nodes 读取，自动过滤控制事件与被替换旧记录（WeakSet 增量 deepFreeze 防插件误改）' },
            { label: '前端视图', text: 'isAppendSurfaceEvent() 只读原始追加流，往上翻聊天记录原文一字不丢' },
            { label: '性能保障', text: '统一投影服务做 O(1) 增量折叠 + 两道 Object.is 节流 + 检查点缓存，几百个历史会话秒开' },
          ],
          example: '例：压缩 seq 2..5 时原行不动，末尾追加 seq 7 (replace 2..5) → 模型读 [0, 7(摘要), 6]，前端仍看 [2, 3, 4, 5, 6]。',
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '外层控制流',
      claudeCode: '双层 async function* + yield 按需流转 + while (true) 状态机',
      deepseekHarness: '三层解耦（Registry / AgentLoop / ReactLoopAgent）+ 三态机 + 双队列',
    },
    {
      dimension: '工具执行时机',
      claudeCode: '与模型流式输出重叠，每闭合一个只读 tool_use 立刻并发派发',
      deepseekHarness: '强顺序先把完整回复写入日志拿到 seq，再按屏障批量并发执行工具',
    },
    {
      dimension: '状态与持久化',
      claudeCode: '内存消息数组主驱 + JSONL 持久化，请求前按价格跑 5 级压缩',
      deepseekHarness: 'Append-only .jsonl.zstd 唯一真源 + Surface 双视图 + 增量冻结',
    },
    {
      dimension: '错误与中断恢复',
      claudeCode: '流式错误扣留 + 6+1 内置继续点 + Bash 失败级联取消',
      deepseekHarness: '流式删未执行调用 + 工具期结果补齐 + 请求错误中间件重试',
    },
    {
      dimension: '主循环可扩展性',
      claudeCode: '核心逻辑内聚在 query.ts + 编译期 feature() 宏裁剪',
      deepseekHarness: '精简主循环核心 + 三域事件中间件扩展 + AgentLoop 可整块替换',
    },
    {
      dimension: '最适用场景',
      claudeCode: '单一形态垂直编程工具，追求极致响应延迟与流式加速',
      deepseekHarness: '多端平台级底座（Web / 桌面 / SDK），追求插件解耦与严格可重放',
    },
  ],
};
