import type { InterviewBrief } from '@/types/theater';

export const P03_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '生产级工具系统的难点，早已不只是“让模型调几个函数”，而是怎么解决多轮往返延迟、大量工具占满上下文、并发写冲突以及跨环境迁移。Claude Code 走极致单机终端路线：统一 Tool 接口与默认串行防线，靠分区排序与 ToolSearch 稳住前缀缓存，并用 StreamingToolExecutor 把只读工具提前叠进模型流式输出窗口并发跑完；DeepSeek Harness 走平台化三层解耦路线：换一个根注册表就能把几十个工具一键变成沙箱里的 TypeScript SDK（PTC），一次代码编排替代几十轮模型往返，换一个底层 Provider 后端就能让全部工具零改动切到沙箱或远端 SSH。',
  tradeoffs: [
    {
      question: '1. 为什么传统多轮 Function Calling 碰到批量任务会又慢又贵？直接让模型写 bash 脚本不行吗，为什么还要做 PTC？',
      summary:
        '像“扫描 20 个文件统计 TODO 超过 5 个的文件”这类任务，原生调用要往返多轮并把几十万字源码全灌进上下文；而 bash 脚本只管得到本机命令行，管不住整个受管工具生态。',
      claudeCode: [
        {
          title: '流式提前并发压缩单轮耗时',
          detail:
            '在原生调用范式下，靠 StreamingToolExecutor 把多个只读工具提前叠进流式生成期间并发执行，把单次往返里的 I/O 延迟尽量藏掉。',
        },
        {
          title: '大结果存盘 + 独立动态工作流',
          detail:
            '面对超大返回用 50K 存盘防占满窗口；面对几十个子 Agent 的大规模并发派发任务，则通过独立的 Dynamic Workflows 体系用脚本编排，并额外提供断点续跑日志与 Git Worktree 隔离。',
        },
      ],
      deepseekHarness: [
        {
          title: '1 轮代码替代多轮往返，中间数据不污染历史',
          detail:
            '切到 PTC 根注册表后，工具代码一行不改就变成沙箱里的 TS SDK。模型 1 轮写出循环、过滤和汇总代码，20 个文件的源码全留在独立进程内存里用完即释放，只有显式 inspect() 打印出的几行干货进入上下文。',
        },
        {
          title: '为什么 bash 替代不了 PTC',
          detail:
            'bash 调不了宿主挂载的外部 MCP（如 GitHub、Jira），也走不了人工弹窗审批和结构化 JSON/Image 通道；而 PTC 里的每一次 tools.* 调用都会通过 IPC 回宿主完整走完 5 道安检关卡、硬守卫、并发屏障与事件日志，还能用 Scoped REPL 跨轮次记住大数组变量。',
        },
      ],
    },
    {
      question: '2. 模型一轮同时吐出“读、读、写、读、搜”5 个工具调用，怎么保证既快又不把文件写花、顺序不错乱？',
      summary:
        '两家都遵守同一条安全铁律：默认串行（未明确声明并发安全一律串行），并且把所有写操作当作必须单独执行的状态分界线（独占屏障）。',
      claudeCode: [
        {
          title: '流式窗口提前派发，遇写操作立刻停顿',
          detail:
            'StreamingToolExecutor 每收完一个只读工具就立刻开跑；一旦遇到非并发安全工具，暂停派发新任务，等在途工具全部跑完再让它独占执行。',
        },
        {
          title: 'Bash 失败级联取消，结果按原序交付',
          detail:
            '同批 Bash 命令出错时，siblingAbortController 会顺带取消其余兄弟调用；无论哪个只读工具先跑完，结果一律按模型原本输出的顺序（FIFO）交给下一轮。静态路径则按默认上限 10 分批并发。',
        },
      ],
      deepseekHarness: [
        {
          title: '滑动并发池（上限 10）+ 独占屏障',
          detail:
            'batch.ts 把连续并发安全工具放进上限 10 的滑动池，用 Promise.race 谁跑完立刻补进下一个；扫到写文件或命令调用立刻暂停立屏障，绝不跳过写操作提前执行后面的读和搜，避免读到旧文件。',
        },
        {
          title: '仅 dispatch 重叠，前后严格保持原始顺序',
          detail:
            '调用硬拆为 prepare → dispatch → complete：跑得快的任务先在 slots 里排队等队头，凑齐后严格按模型顺序做质检并写入日志；中途取消时，已启动的等其安全退出，未启动的由 settlement.skip() 统一补写失败结果保配对。',
        },
      ],
    },
    {
      question: '3. 工具执行前到底该不该允许 Hook 改写参数？为什么 DeepSeek 还要单独多加一道 ctx.tools.guard()？',
      summary:
        '这是“灵活改写”与“审计回放一致性 + 不可绕过安全红线”之间的典型架构取舍。',
      claudeCode: [
        {
          title: 'PreToolUse 允许改写参数，强调灵活扩展',
          detail:
            'PreToolUse Hook 与工具自身的权限检查都允许返回 updatedInput 改写参数，方便用户脚本在执行前自动补齐标志或修正路径；同时用并行执行把 Hook 和 Bash 分类器耗时叠在一起。',
        },
        {
          title: '8 类规则按“拒绝优先”兜底',
          detail:
            '即使 Hook 返回放行，仍受配置里的 deny / ask 规则和特殊确认约束；跨来源严格按 deny > ask > allow 裁决，企业策略的禁止规则永远不会被会话临时授权覆盖。',
        },
      ],
      deepseekHarness: [
        {
          title: '参数进门即冻结，禁止 pre-execute 修改',
          detail:
            '参数先深拷贝并 deepFreeze 只读冻结，刻意禁止审批链修改参数——否则日志和界面记着参数 A，底层实际跑了参数 B，审计和确定性回放会彻底裂开。想拦截就直接 deny 告诉模型原因。',
        },
        {
          title: 'ctx.tools.guard() 守住不可绕过的安全底线',
          detail:
            'pre-execute 是可商量的审批链（比如全自动免审模式会把所有工具都改成 allow）；而排在后面的 guard() 只能返回拒绝理由或弃权，根本没有“放行”选项。例如子 Agent 交完 structured_output 后，guard 直接封死后续排队命令，免审模式也绕不过。',
        },
      ],
    },
    {
      question: '4. 接入几十上百个内置与 MCP 工具时，怎么防止光工具定义就把上下文占满、或者动一个 MCP 就打碎全站缓存？',
      summary:
        '工具数量一多，最容易同时踩中两个坑：开局 Token 占用暴涨，以及外部工具增删导致系统前缀缓存反复失效。',
      claudeCode: [
        {
          title: '分区排序 + 同名内置优先',
          detail:
            'assembleToolPool() 故意把内置工具排在前面、MCP 工具排在后面，而不是混在一起按字母排序；增删 MCP 只影响尾部，内置前缀块缓存稳稳命中，且同名时内置工具永远优先。',
        },
        {
          title: 'API 侧 defer_loading + ToolSearch 按需展开',
          detail:
            '开局只常驻 3~5 个高频工具，其余标 defer_loading: true 留在服务端目录不进上下文；模型搜到后由服务端在对话末尾追加 tool_reference 就地展开，原前缀和严格模式语法缓存都不需要重建。',
        },
      ],
      deepseekHarness: [
        {
          title: '宿主侧 on-demand 按需加载，不绑死特定模型厂商',
          detail:
            '大型 MCP 开启 toolLoading: "on-demand" 后，系统提示词里只放工具名加首行摘要的极简目录，并暴露 load_tools 加载器；模型要哪个现拉哪个，且只对当前 Agent 生效、不污染子 Agent。',
        },
        {
          title: '本地限定命名 + 原子切换 + 凭据自动脱敏',
          detail:
            '强制按本地配置名拼 mcp__<local>__<tool>，不轻信远程自报名；断线指数退避重连，刷新工具列表整套原子替换不留半成品；报错和结果里匹配到的密钥和 OAuth Token 自动打码为 [redacted]。',
        },
      ],
    },
    {
      question: '5. 当业务要求把原本跑在本机的读写和 Bash 工具迁到沙箱或远端 SSH 服务器时，两套架构的改造成本差在哪？',
      summary:
        '核心差别在于工具代码是直接耦合本机环境，还是通过面向接口的三层解耦隔离了执行载体。',
      claudeCode: [
        {
          title: '深度绑定本机体验，靠沙箱与远程会话切换形态',
          detail:
            '工具代码与本机命令解析、安全检查及 React UI.tsx 深度结合，单机终端的交互细节（如 23 项 Bash 安全检查、diff 渲染、同类折叠）极其扎实；隔离主要靠 macOS sandbox-exec / Linux bwrap、Git Worktree 或整会话迁往远程环境（CCR）。',
        },
      ],
      deepseekHarness: [
        {
          title: '三层接口解耦（Seam 模式）：换后端不改一行工具代码',
          detail:
            '把文件、Shell、子进程都拆成接口（Definition）、干活后端（Provider）和模型工具（Consumer）。部署配置里把 fs-local / subprocess-local 换成 fs-ssh / subprocess-ssh，所有上层读写、搜索、终端和 LSP 自动切到远端主机且共享同一目录状态。',
        },
        {
          title: '多环境防呆 + 旁路规则即插即用',
          detail:
            'prepare 阶段校验工具声明的环境归属，不支持远端环境的工具直接报 ENVIRONMENT_UNSUPPORTED，绝不静默退回本机误改宿主文件；像“先读才能改”这类策略做成独立旁路插件（fs-observation-policy），一行配置即可启停。',
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '工具注册与裁剪',
      claudeCode: '静态集中清单 + Bun 编译期 feature() 剔除 + 运行时四层过滤',
      deepseekHarness: 'Cordis 动态注册表 + restrict 交集滤网 + ToolStep 对象引用快照防热更错配',
    },
    {
      dimension: '模型调用范式',
      claudeCode: '原生 Function Calling 为主，配独立 Dynamic Workflows 编排子 Agent',
      deepseekHarness: '双根注册表一键切换：Native ↔ PTC（单入口 run_code + 沙箱 TS SDK + workflow-ptc）',
    },
    {
      dimension: '并发调度与保序',
      claudeCode: 'StreamingToolExecutor 流式提前并发 + 写独占 + Bash 失败级联取消 + FIFO 保序',
      deepseekHarness: '先写日志再进 batch.ts 上限 10 滑动并发池 + 独占屏障 + 严格按原序提交',
    },
    {
      dimension: '权限拦截与参数约束',
      claudeCode: 'PreToolUse Hook 与 Bash 分类器并行，允许改写参数；8 类规则按 deny > ask > allow 裁决',
      deepseekHarness: '参数 deepFreeze 禁止修改；pre-execute 审批之后另设不可绕过的 ctx.tools.guard()',
    },
    {
      dimension: '大工具集控 Token',
      claudeCode: '内置排前、MCP 排后分区排序 + API 侧 defer_loading 与 ToolSearch 尾部展开',
      deepseekHarness: '宿主侧 toolLoading: "on-demand" 极简目录 + load_tools 按需加载（不污染子 Agent）',
    },
    {
      dimension: '执行环境解耦',
      claudeCode: '工具直连本机并自带 UI.tsx 自渲染，靠 OS 沙箱 / Worktree / 远程会话隔离',
      deepseekHarness: '接口 / 后端 / 工具三层解耦（Seam 模式），换 Provider 零改动切本地、沙箱与远端 SSH',
    },
    {
      dimension: '大输出与取消治理',
      claudeCode: '三级上限（50K 存盘 / 100K 单条 / 200K 聚合）+ MCP 25K 截断；错误转 is_error 数据',
      deepseekHarness: '协作式取消等退出（区分 ABORTED_BEFORE_DISPATCH）+ 双通道输出（value / content）',
    },
  ],
};
