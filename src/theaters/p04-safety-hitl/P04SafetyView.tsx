import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  AiAutoReviewSvg,
  PermissionApprovalSvg,
  StaticVsSandboxSvg,
  ThreatDefenseMatrixSvg,
} from './P04SafetySvgs';

const PERMISSION_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: '5 个外部模式，运行时再加 auto；8 个规则来源先查 deny 再查 ask',
    points: [
      {
        label: '模式与 PermissionRuleSource',
        text: 'EXTERNAL_PERMISSION_MODES 是 acceptEdits、bypassPermissions、default、dontAsk、plan。INTERNAL_PERMISSION_MODES 在此之上只加 auto；TRANSCRIPT_CLASSIFIER 关闭时分类器不可用，auto 退回弹窗。类型里还有 bubble，但它不在这组可寻址模式里。规则来源是 userSettings、projectSettings、localSettings、flagSettings、policySettings、cliArg、command、session，工具级先匹配 deny，再匹配 ask。',
      },
      {
        label: 'bypassPermissions 之前的检查',
        text: '免审分支之前会先返回工具 deny、requiresUserInteraction、内容级 ask 规则，以及 safetyCheck。safetyCheck 覆盖 .git/、.claude/、.vscode/ 和 shell 配置；DANGEROUS_FILES 含 .gitconfig、.bashrc。路径比较一律 toLowerCase。',
      },
      {
        label: '交互确认与其它通道',
        text: 'interactiveHandler 把用户弹窗、PermissionRequest Hook 与 Bash 分类器做成 resolve-once，先完成的结果生效；弹窗宽限是 GRACE_PERIOD_MS = 200。Bash 分类器由 feature(\'BASH_CLASSIFIER\') 打开。协调器走 coordinatorHandler，swarm worker 经 mailbox 交给领导。bridge、channel、pipe 打开时还有各自的通道。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '沙箱模式和审批策略是两个独立旋钮，放行只有 allowed-once',
    points: [
      {
        label: '两个旋钮与预设',
        text: '沙箱模式是 read-only、workspace-write、danger-full-access。审批策略是 ask、never，默认 ask。dsh-permission-presets 把它们打成预设，执行仍读各自的 fold。',
      },
      {
        label: 'never 与 unavailable',
        text: 'request() 把审批交给已注册的应答方。策略为 never 时，在分发前把每次 ask 记成 rejected。没有应答方或应答抛错时结果是 unavailable。',
      },
      {
        label: 'allowed-once 与成对审计',
        text: '唯一的放行结果是 allowed-once。须有打开的 turn，先追加 approval/asked，再追加 approval/decided；提交点之前任一写入失败会抛错、不放行。提交之后的观察者失败不会把这次请求改判为拒绝。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '规则通配符积累习惯 vs 单次授权与最小配置心智',
    summary:
      '规则引擎配通配符便于沉淀高频安全命令，但规则越多越需防范绕过；双维度预设加严格单次授权边界干净，把安全重心下沉给底层沙箱。',
  },
];

const SANDBOX_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: 'Claude Code',
    tone: 'claude',
    heading: 'Bash 执行前做语法树与静态检查，沙箱是可选的 sandbox-runtime',
    points: [
      {
        label: '环境变量过滤',
        text: '匹配前缀规则时，只有 SAFE_ENV_VARS 里的赋值会被跳过，其中包含 NODE_ENV、GOOS、GOARCH。注释写明不跳过 PATH、LD_PRELOAD、LD_LIBRARY_PATH、DYLD_*、PYTHONPATH、NODE_PATH、NODE_OPTIONS、HOME、TMPDIR、SHELL、BASH_ENV，这些前缀不能自动放行。',
      },
      {
        label: 'Tree-sitter 语法树拆解',
        text: '把管道、逻辑拼接与子 Shell 拆成单条子命令逐条检查。MAX_SUBCOMMANDS_FOR_SECURITY_CHECK = 50，超过上限返回 ask。',
      },
      {
        label: '24 项检查与前缀建议',
        text: 'BASH_SECURITY_CHECK_IDS 现为 1–24，第 24 项是 NETWORK_DEVICE_REDIRECT。BARE_SHELL_PREFIXES 含 sh、bash、zsh、env、xargs、sudo、nice 等，这些前缀不会被建议成永久规则。路径同时核验原路径与 realpath。',
      },
      {
        label: '可选 sandbox-runtime',
        text: '可选沙箱来自 @anthropic-ai/sandbox-runtime。这棵源码树的 Linux 注释写的是 bwrap。策略会收集 network.allowedDomains。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness',
    tone: 'deepseek',
    heading: '跨能力统一内核沙箱，绝不静默降级，被拦可申请单次提权',
    points: [
      {
        label: '统一策略边界',
        text: 'Bash、文件系统、终端与远端 SSH 共用逐次计算的 ctx.sandboxPolicy 写入边界。',
      },
      {
        label: '三端内核隔离与严格失败',
        text: 'Linux 优先 bwrap 再降级 Landlock，macOS 用 Seatbelt，Windows 用受限令牌 ACL 与私有临时目录并上报完整度（full / partial）；缺少可用沙箱直接报错，绝不静默无隔离运行。',
      },
      {
        label: '单次审批提权',
        text: '按错误特征区分沙箱拦截后，允许模型说明最小权限与一句理由，经人工批准仅放宽这一次重试，不改常驻边界。',
      },
    ],
  },
  {
    tag: '核心取舍',
    tone: 'neutral',
    heading: '事前静态语义防御 vs 内核边界强制隔离',
    summary:
      '权限审批管“允许调什么”，OS 沙箱管“进程真正能碰到哪些文件与网络”。无强制沙箱的终端离不开事前语法检查；统一内核沙箱加单次提权则从根上封堵大多数 Shell 绕过。',
  },
];

const AUTO_REVIEW_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '审核输入',
    tone: 'neutral',
    heading: '送给审核模型的记录不含主模型回复正文',
    summary:
      'Claude Code 的 buildTranscriptEntries 只保留用户文本和 assistant 的 tool_use，注释写明排除 assistant text。DeepSeek Harness 的审核快照在 assistant/message 里只取 tool-call，并跳过 source.kind 为 tool 的用户消息；审核请求的 system 固定为 REVIEW_POLICY，且不写入 Session 日志。',
  },
  {
    tag: 'Claude Code · Auto Mode',
    tone: 'claude',
    heading: '默认 both：阶段 1 的 max_tokens 是 64，阶段 2 是 4096，两者都加 thinking 余量',
    points: [
      {
        label: '外部模板的三节规则',
        text: 'AutoModeRules 只有 allow、soft_deny、environment，源码里没有 hard_deny。feature(\'TRANSCRIPT_CLASSIFIER\') 关闭时外部模板是空字符串。打开时，非 ant 构建使用 permissions_external.txt：allow 9 条、soft_deny 10 条、environment 4 条。用户某一节非空就整节替换该节默认，空节才用默认。ant 构建在同一 feature 下改用 permissions_anthropic.txt，除非 forceExternalPermissions。',
      },
      {
        label: '两阶段与 thinking 余量',
        text: '默认 mode 是 both。阶段 1 的 max_tokens 是 64 + thinkingPadding；只跑 fast 时是 256 + thinkingPadding。被拦后进入阶段 2，max_tokens 是 4096 + thinkingPadding。USER_TYPE 为 ant 且模型 alwaysOnThinking 时余量是 2048，否则余量是 0 并关闭 thinking。阶段 2 会带上缓存的 CLAUDE.md。',
      },
      {
        label: 'DENIAL_LIMITS',
        text: 'maxConsecutive 是 3，maxTotal 是 20。达到上限后，shouldAvoidPermissionPrompts 为真时抛 AbortError（文案是 too many classifier denials in headless mode），否则退回弹窗。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness · Auto Review',
    tone: 'deepseek',
    heading: '只有会话预设为 auto 才审；外层 run_code 不审',
    points: [
      {
        label: 'AUTO_PRESET 与审查范围',
        text: '包名是 @deepseek-ai/dsh-experimental-auto-review。tools/pre-execute 里，当前预设不是 auto 就直接 next()。外层 run_code 也直接 next()。其余原生调用，以及已经开始的 PTC 内部调用，在执行函数体之前各审一次。AUTO_PRESET 固定 sandbox 为 danger-full-access、approval 为 ask。',
      },
      {
        label: 'REVIEW_POLICY 的 JSON',
        text: 'low 必须 allow，且不能带 reason；medium 可以 allow 或 deny；high 必须 deny，即使用户明确要求。low+deny 或 high+allow 非法。解析失败或审核出错返回 AUTO_REVIEW_FAILED，函数体不执行。最终拒绝码是 AUTO_REVIEW_DENIED，回给模型的 reason 是固定英文句，审核理由放在 info。approval 为 ask 时转人工；为 never 时直接 denied。委托来的子会话会把策略钉成 never。',
      },
    ],
  },
];

const THREAT_DEFENSE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '陌生仓库准入与注入隔离',
    tone: 'claude',
    heading: '交互会话确认信任前跳过 Hook，外连域名来自 allowedDomains',
    points: [
      {
        label: '陌生目录信任确认',
        text: 'hasTrustDialogAccepted 记录目录是否已通过 Trust Dialog。交互会话里，确认前 shouldSkipHookDueToTrust() 跳过全部 Hook。非交互会话不跳过。',
      },
      {
        label: '防提示注入外泄',
        text: 'API 消息区分 user 与 tool_result。可选沙箱把 network.allowedDomains 收进策略，限制外连域名。',
      },
    ],
  },
  {
    tag: '凭据与文件版本',
    tone: 'deepseek',
    heading: 'describe() 不返回完整值；覆写未读文件会抛 FS_NOT_OBSERVED',
    points: [
      {
        label: '单向凭据管理',
        text: '配置保存 CredentialRef。describe() 给配置界面返回脱敏预览，不返回完整值；resolve() 仍在每次调用时把值交给消费方。MCP 诊断和工具失败会把已解析的值换成 [redacted]。',
      },
      {
        label: '路径解析与版本防覆写',
        text: '覆写已存在的文件时，如果这次没读过，file-operations 抛 FS_NOT_OBSERVED；读过之后内容变了，抛 FS_STALE_VERSION。',
      },
    ],
  },
  {
    tag: '典型攻防总结',
    tone: 'neutral',
    heading: '权限、静态检查、沙箱、审核和凭据各自拦住不同的路径',
    summary:
      '改 .git/hooks 会碰到 safetyCheck。LD_PRELOAD 不在 SAFE_ENV_VARS 里，不能靠前缀规则自动放行。外部模板的 soft_deny 包含把密钥写到公开位置；auto-review 把跨信任边界外发标成 high，并且必须 deny。',
  },
];

export function P04SafetyView() {
  return (
    <div className="w-full space-y-14">
      <VolumeTwoSection
        id="sec-permissions-hitl"
        numberLabel="9.1"
        shortLabel="权限分级与人工审批"
        title="面对读写文件和执行命令的高危权限，怎么分级放权并设计可靠的人工确认？"
        lead="步步弹窗会引发审批疲劳，全放开又风险极高；下面对比两套系统在权限模型、底线保护与人工确认上的工程设计。"
        isFirst
        figure={<PermissionApprovalSvg />}
        insights={PERMISSION_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-sandbox-inspection"
        numberLabel="9.2"
        shortLabel="命令检查与操作系统沙箱"
        title="面对 Shell 拼接、环境变量劫持与软链接逃逸，是在执行前拆语法还是在内核层锁死？"
        lead="简单正则白名单极易被 Shell 语法绕过；Claude Code 侧重启动前语法树拆解与静态规则，DeepSeek Harness 则把边界沉到操作系统沙箱。"
        figure={<StaticVsSandboxSvg />}
        insights={SANDBOX_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-ai-auto-review"
        numberLabel="9.3"
        shortLabel="AI 自动安全审核与防提示注入"
        title="让另一个 AI 替人审核高危操作时，怎么防止被提示注入劫持的主模型把审核模型也说服？"
        lead="长任务会把待审调用交给另一个模型。两边送进去的记录都不含主模型写下的回复正文。"
        figure={<AiAutoReviewSvg />}
        insights={AUTO_REVIEW_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-threat-defense"
        numberLabel="9.4"
        shortLabel="典型攻防场景与纵深兜底"
        title="篡改 Git 钩子、LD_PRELOAD 劫持或恶意文档窃取密钥，两套体系各在哪一层拦住？"
        lead="把前三节放进三组场景里看：Trust Dialog、CredentialRef，以及覆写前的 FS_NOT_OBSERVED / FS_STALE_VERSION。"
        figure={<ThreatDefenseMatrixSvg />}
        insights={THREAT_DEFENSE_INSIGHTS}
      />
    </div>
  );
}
