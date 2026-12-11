import type { InterviewBrief, TheaterAct } from '@/types/theater';

export const P04_ACTS: TheaterAct[] = [
  {
    id: 'p04-defense-structure',
    tone: 'compare',
    badge: '04 · 安全防线与可控执行 (HITL)',
    title: '四道独立防线 + 高危场景拦截推演',
    narration:
      '安全不是把所有检查挤进一条流程，而是让规则、静态分析、AI 审核、系统沙箱与密钥隔离各自独立生效——默认假设任何单一层都可能被绕过。',
  },
];

export const P04_INTERVIEW_BRIEF: InterviewBrief = {
  elevatorPitch:
    '生产级 Agent 握有终端与文件修改权限，安全设计的核心难题是“既不能靠频繁弹窗把用户逼疯，又不能放权后被一条恶意命令或提示注入攻穿”。Claude Code 走多层纵深路线：7 种模式加 8 层拒绝优先规则（敏感路径排在免审之前），执行前用 Tree-sitter 语法树、23 项静态检查和环境变量白黑名单挡住 Shell 变形，Auto Mode 用去掉主模型正文的分类器加 3/20 熔断退回人工，底层再叠 Seatbelt/Namespaces 与陌生仓库信任弹窗；DeepSeek Harness 走最小能力边界路线：把权限拆成沙箱模式与审批策略两个独立维度，用一套统一策略让 Bash、文件、终端和 SSH 共享 OS 沙箱，支持同轮次单次审批提权，并把密钥隔离做成配置零明文、只写不可读的单向服务。',
  tradeoffs: [
    {
      question: '1. 开启全自动免审模式（如 bypassPermissions / Auto）后，还有哪些安全底线绝对不能被跳过？',
      summary:
        '宽松模式绝不等于完全放开：成熟的生产系统必须把核心敏感目录、不可翻盘的拦截逻辑和缺沙箱报错放在宽松模式之前或之外。',
      claudeCode: [
        {
          title: 'bypass-immune 敏感目录与显式 ask 排在免审之前',
          detail:
            '在 hasPermissionsToUseToolInner 里，DANGEROUS_FILES（.gitconfig/.bashrc/.mcp.json）与 DANGEROUS_DIRECTORIES（.git/、.claude/）以及显式 ask 规则全部先于 bypassPermissions 执行，哪怕带 --dangerously-skip-permissions 启动也无法静默写入，企业 MDM 的 policySettings 更不可被本地覆盖。',
        },
        {
          title: '3/20 连续被拒自动退回人工 + 服务端急停总闸',
          detail:
            'Auto Mode 持续统计连续拒绝和总拒绝次数（DENIAL_LIMITS = { maxConsecutive: 3, maxTotal: 20 }），触顶立即退回人工弹窗或中止无头运行；同时具备 tengu_iron_gate_closed 服务端一键熔断开关。',
        },
      ],
      deepseekHarness: [
        {
          title: '参数冻结 + 审批后不可翻盘的一票否决',
          detail:
            '工具参数进入流水线先 deepFreeze 防止前置插件篡改，审批完成后还留有不可翻盘的 ctx.tools.guard() 检查；审批策略为 never 时直接在服务内部、事件分发之前确定性拒绝。',
        },
        {
          title: '受限沙箱绝不静默降级为无隔离执行',
          detail:
            '当会话处于 read-only 或 workspace-write 而宿主机或远端缺少可用沙箱时，直接抛 SANDBOX_UNAVAILABLE 阻断执行，绝不偷偷改成无隔离执行。',
        },
      ],
    },
    {
      question: '2. 用大模型做自动安全审核（Auto Mode / Auto Review）时，如果主模型已经被恶意 README 提示注入劫持，如何防止它把审核模型也骗过去？',
      summary:
        '两家系统在对抗间接提示注入时得出了完全一致的结论：审核模型绝不能看到主模型的自我辩护，只能看客观事实和真实用户的明确要求。',
      claudeCode: [
        {
          title: 'reasoning-blind 裁剪：去掉主模型正文与思考过程',
          detail:
            'yoloClassifier 组装审核输入时强行去掉主模型的 Assistant 回复正文和 Thinking 过程，只保留真实用户输入、<user_claude_md> 明确授权和待审参数，主模型再怎么编造“用户已同意”审核器也看不到。',
        },
        {
          title: '两阶段从严审查 + 数据外泄绝对封锁',
          detail:
            '先用阶段 1（64 tokens，不看用户意图）快筛放行明显无害调用；有风险再进阶段 2（4096 tokens 带 <thinking>）从严复核，配合 <settings_deny_rules> 防换写法绕过，数据外泄列入 hard_deny 无条件拒绝。',
        },
      ],
      deepseekHarness: [
        {
          title: '彻底去掉正文、思考过程与全部工具输出',
          detail:
            'dsh-experimental-auto-review 只按顺序给审核模型看固定 REVIEW_POLICY、当前工作目录、真实用户指令（或直接父级委派）、冻结 tool-schema 和待审调用；明确规定项目文件、工具结果和检查点都不算授权。',
        },
        {
          title: '严格 JSON 三级判定 + 保留前缀复用 KV Cache',
          detail:
            '审核模型必须返回合法的 low/medium/high JSON（high 跨边界敏感信息外泄必拒），响应异常一律报 AUTO_REVIEW_FAILED 且绝不执行；每次审核保留之前全部审核消息前缀以复用 Prompt Cache，原始拒绝理由只给人看、不回流主模型。',
        },
      ],
    },
    {
      question: '3. 同样要做 Bash 安全防护，为什么 Claude Code 投入重兵写 Tree-sitter AST + 23 项静态检查，而 DeepSeek Harness 更强调 OS 沙箱与单次提权？',
      summary:
        '背后是默认运行形态的差异：如果不默认开系统沙箱，就必须在命令语法和环境变量上把关；如果底层统一强制开沙箱，就能直接锁死文件边界，再用单次审批提权兼顾灵活性。',
      claudeCode: [
        {
          title: 'Tree-sitter 语法树（解析失败即拦）+ 23 项独立静态检查',
          detail:
            '把管道和复合命令拆成单条子命令逐一校验（超 50 条或解析失败一律改人工确认），独立拦截 $() 命令替换、Zsh 危险内置、软链接越界与 eval/bash -c 宽规则建议，并先用双轨灰度测试确认没问题再切流。',
        },
        {
          title: '环境变量白黑名单精准区分',
          detail:
            '匹配规则前只去掉 NODE_ENV、GOOS 等安全变量，绝不去掉 PATH、LD_PRELOAD、DYLD_*、NODE_OPTIONS、BASH_ENV 等能劫持代码加载的变量，宁可多问一次也不漏放危险命令。',
        },
      ],
      deepseekHarness: [
        {
          title: '一套沙箱策略统管本地与远端执行',
          detail:
            'ctx.sandboxPolicy 让 Bash、文件系统、终端乃至 SSH 远端共享同一套目录写入边界；本地覆盖 Linux bwrap/Landlock、macOS Seatbelt 和 Windows ACL 受限令牌，并如实上报 enforcement 是 full 还是 partial。',
        },
        {
          title: 'stderr 区分故障与拦截 + 同轮次单次审批提权',
          detail:
            '先匹配 runnerFailureRules 排除沙箱自身损坏，再匹配后端专属 denialSignatures 确认是被策略拦下；被拦后模型可带最小所需模式与理由经 ctx.approval 请用户批一次，仅放宽这一次重试、不改常驻边界。',
        },
      ],
    },
    {
      question: '4. 人工审批（HITL）在交互式终端、多 Agent 协作和无人值守 CI 场景下分别应该怎么设计？',
      summary:
        '核心是按运行形态解耦审批通道：交互时要防误按、少打扰；多 Agent 和无头场景下绝不能把进程挂死在没人看的弹窗里。',
      claudeCode: [
        {
          title: '三路并发确认 + 200ms 防误按体验打磨',
          detail:
            'InteractiveHandler 同时拉起人工弹窗（带 200ms 防误按宽限期和 Haiku 实时风险解释）、PermissionRequest Hook（支持改参数和 interrupt: true 急停）与分类器，createResolveOnce 保证谁先出结论用谁并取消其余两路。',
        },
        {
          title: '按协作角色切换处理器，防止子 Agent 卡死',
          detail:
            'CoordinatorHandler 改为串行判断；SwarmWorkerHandler 被分类器拦下后走信箱发给 Leader 审批；Headless 和 dontAsk 直接拒绝未预授权调用并交由拒绝计数防空转。',
        },
      ],
      deepseekHarness: [
        {
          title: '通道解耦接口 + 仅当次有效与成对必落审计',
          detail:
            'ctx.approval 通过 approval/request 事件链对接 Web 弹窗、CLI 或外部审批服务，无人接管或报错一律转为 unavailable 并拒绝；放行严格仅限当次（allowed-once），且在活跃轮次内成对写入 approval/asked 与 approval/decided。',
        },
        {
          title: '委派子 Agent 与无头模式锁定 never 直接拒绝',
          detail:
            '进程内委派子会话与 headless --approval-policy never 均锁定 never，在服务内部直接拒绝，绝不把标准输入临时当审批通道，保证无人值守行为完全可控。',
        },
      ],
    },
    {
      question: '5. 密钥、Token 和敏感配置文件如何避免在 Agent 执行、工具报错或前端通信中意外泄露？',
      summary:
        '防泄露不能只靠提醒模型“别把密钥打印出来”，必须在配置存储、外网代理、仓库准入和文件写入层建立物理隔离。',
      claudeCode: [
        {
          title: '陌生仓库信任弹窗 + 角色隔离 + 外网白名单沙箱',
          detail:
            '首次进入未知仓库必须先确认 Trust Dialog，确认前禁用项目自定义 Hook 和 MCP；API 把外部文件标为 role: "tool_result" 并附防伪造提示；OS 沙箱可按域名白名单代理外连阻断数据外泄。',
        },
        {
          title: '关键配置文件列入免审不可跳过清单',
          detail:
            '把 .claude/、.git/、.gitconfig、.mcp.json 和 shell 启动脚本列入受保护清单，防止恶意仓库诱导模型篡改本地环境。',
        },
      ],
      deepseekHarness: [
        {
          title: 'dsh-credentials 配置零明文且只写不可读',
          detail:
            '配置中只写环境变量名 CredentialRef，每次调用实时读取支持免重启换密钥；CredentialsController 只提供单向写入接口、无任何读明文接口，describe() 只返回脱敏预览，MCP 报错自动 [redacted] 脱敏。',
        },
        {
          title: '写入前重解真实路径 + 先读后改版本核验',
          detail:
            'dsh-fs-sandbox 写入前重新解析真实路径防范软链接逃逸；dsh-fs-observation-policy 核验已读版本（FS_NOT_OBSERVED / FS_STALE_VERSION）防止误覆写或并发写坏文件，packages/guard/ 则遏制重复空转和超时卡死。',
        },
      ],
    },
  ],
  comparison: [
    {
      dimension: '核心安全思路',
      claudeCode: '多层纵深防御（规则 + 静态分析 + 防忽悠分类器 + OS 沙箱，各层独立保守拦截）',
      deepseekHarness: '最小能力边界（统一沙箱策略 + 文件边界 + 单向密钥 + 一次性审批）',
    },
    {
      dimension: '权限模型与预设',
      claudeCode: '7 种模式 + 8 层规则汇总（企业 MDM policySettings 最高，deny > ask > allow）',
      deepseekHarness: '两个独立维度（沙箱模式 × 审批策略）打包成快捷预设',
    },
    {
      dimension: '命令与路径检查',
      claudeCode: 'Tree-sitter 语法树（解析失败即拦）+ 23 项静态检查 + 环境变量白黑名单 + 软链接双重检查',
      deepseekHarness: '直接在系统层锁死进程与文件写入边界（共享可写目录 + 写入前重解真实路径）',
    },
    {
      dimension: 'OS 沙箱与提权',
      claudeCode: 'macOS Seatbelt / Linux NS（管文件、网络、进程）+ dangerouslyDisableSandbox 临时退出',
      deepseekHarness: 'Linux bwrap/Landlock + macOS Seatbelt + Windows ACL，报 full/partial + 同轮次单次审批提权',
    },
    {
      dimension: 'AI 自动安全审核',
      claudeCode: 'Auto Mode 两阶段分类器（64→4096 tokens + 去掉主模型正文与思考 + 3/20 退回人工）',
      deepseekHarness: 'Auto Review 实验层（执行前拦原生与 PTC 内部调用 + 去掉正文和工具输出 + 复用 KV Cache）',
    },
    {
      dimension: '人工审批与审计',
      claudeCode: '三路并发确认（200ms 防误按弹窗 + Hook + 分类器）+ Haiku 风险解释 + 支持记住永久规则',
      deepseekHarness: 'approval/request 事件链解耦前端 + 固定 4 态结果 + 仅当次有效 + 成对审计日志必落盘',
    },
    {
      dimension: '密钥与文件防误改',
      claudeCode: '陌生仓库 Trust Dialog 禁 Hook + 敏感目录免审不可跳 + tool_result 角色隔离',
      deepseekHarness: 'dsh-credentials 零明文单向写入 + 先读后改版本核验 + 防重复与超时保护',
    },
  ],
};
