import { AspectBookFlow } from '@/components/book/AspectBookFlow';
import {
  ClaudeCodeSafetyAspectSvg,
  type ClaudeCodeSafetyAspectId,
} from './ClaudeCodeSafetyAspectSvgs';

interface AspectKeyPoint {
  heading: string;
  body: string;
}

interface MetaCell {
  label: string;
  value: string;
}

export interface ClaudeCodeSafetyAspectSpec {
  id: ClaudeCodeSafetyAspectId;
  code: string;
  shortLabel: string;
  title: string;
  overview: string;
  metaCells: [MetaCell, MetaCell, MetaCell];
  keyPoints: AspectKeyPoint[];
  file: string;
  codeSnippet: string;
}

export const CLAUDE_CODE_SAFETY_ASPECTS: ClaudeCodeSafetyAspectSpec[] = [
  {
    id: 'permission-chain',
    code: '01',
    shortLabel: '权限规则与三路并发',
    title: '7 种模式、8 层规则拒绝优先，免审跳不过敏感路径，弹窗支持三路并发审批',
    overview:
      'Claude Code 用一套分层的规则判断链统管所有工具权限：企业管控策略优先级最高，敏感目录检查排在免审模式之前，需要人工确认时同时启动三路审批兼顾响应速度和安全性。',
    metaCells: [
      { label: '规则来源', value: '8 层汇总 · deny > ask > allow' },
      { label: '安全底线', value: '敏感路径排在免审模式前' },
      { label: '确认体验', value: '三路并发 + 200ms 防误按' },
    ],
    keyPoints: [
      {
        heading: '8 层规则汇总，企业管控策略本地不可覆盖',
        body: '规则汇总自 policySettings（企业 MDM 统一下发，本机无法改写）、user/project/local 配置文件、CLI 参数、特性开关、斜杠命令与当前 session，严格按 deny > ask > allow 判定，并支持通配符与工具级细粒度规则。',
      },
      {
        heading: 'bypass-immune 敏感目录与显式 ask 绝不给免审让路',
        body: '在 hasPermissionsToUseToolInner 里，DANGEROUS_FILES（.gitconfig/.bashrc/.mcp.json 等）与 DANGEROUS_DIRECTORIES（.git/、.claude/ 等，忽略大小写）检查，以及显式配置的 ask 规则，全部排在 bypassPermissions 之前——哪怕开了全自动免审模式也无法静默改写。',
      },
      {
        heading: 'InteractiveHandler 三路并发，按协作形态自动切换',
        body: '终端交互时同时跑人类弹窗（带 200ms 防误按宽限期和 Haiku 实时风险解释）、PermissionRequest Hook（支持改参数和 interrupt: true 中止整轮）以及分类器，createResolveOnce 保证谁先出结果用谁并取消其余两路；Coordinator 改为串行，SwarmWorker 则发给 Leader 审批。',
      },
    ],
    file: 'src/utils/permissions/permissions.ts · filesystem.ts · interactiveHandler.ts',
    codeSnippet:
      'deny > bypass-immune(DANGEROUS_DIRS) > ask > mode(7) > InteractiveHandler.race(UI, Hook, Classifier)',
  },
  {
    id: 'bash-ast-env',
    code: '02',
    shortLabel: 'Bash 语法树与环境过滤',
    title: 'Tree-sitter 语法树拆解（解析失败即拦）+ 23 项静态检查 + 环境变量白黑名单',
    overview:
      'Shell 命令很容易通过管道拼接、变量替换和环境变量前缀绕过简单正则。Claude Code 在命令真正启动前，叠加环境变量区分、AST 拆解、静态规则与路径检查四道关卡。',
    metaCells: [
      { label: '语法解析', value: 'Tree-sitter AST（保守拦截）' },
      { label: '静态检查', value: '23 项独立规则 · 上限 50 子命令' },
      { label: '环境变量', value: '安全变量剥离 · 危险变量保留' },
    ],
    keyPoints: [
      {
        heading: '环境变量白黑名单：宁可多问一次，绝不漏放危险命令',
        body: '匹配规则前只去掉 SAFE_ENV_VARS（如 NODE_ENV、GOOS、RUST_LOG 等只影响运行参数、不改代码加载的变量），让 NODE_ENV=prod npm test 能正常命中放行规则；而 PATH、LD_PRELOAD、DYLD_*、NODE_OPTIONS、PYTHONPATH、BASH_ENV 等能劫持进程执行的变量原样保留，禁止自动放行。',
      },
      {
        heading: 'Tree-sitter 逐条拆解子命令，上线前先双轨灰度验证',
        body: '把带管道、逻辑与、子 Shell 的复合命令拆成单条子命令逐一检查，超过 50 个子命令或语法解析失败一律改为人工确认；工程上先用 Shadow 双轨测试并行对比新旧解析器差异，确认没问题再切流。',
      },
      {
        heading: '23 项独立静态规则与软链接双重路径检查',
        body: '23 项检查各自独立运行（拦 $() 命令替换、反引号、Zsh 危险内置 zmodload/ztcp、IFS 篡改，禁止为 eval/bash -c 自动生成永久放行规则），命中任一项即拦截；PATH_EXTRACTORS 还会提取 rm/mv/cp 的目标路径，同时检查原路径和 realpath，防止软链接指向工作区外。',
      },
    ],
    file: 'src/utils/bash/ast.ts · treeSitterAnalysis.ts · pathValidation.ts',
    codeSnippet:
      'stripSafeWrappers(SAFE_ENV_VARS) → parseAST(failClosed, maxSubcmds=50) → 23 checks → symlinkSymmetry()',
  },
  {
    id: 'auto-classifier',
    code: '03',
    shortLabel: 'Auto 两阶段安全分类',
    title: '裁剪主模型正文防忽悠 + 64→4096 两阶段复核 + 连续被拒自动退回人工',
    overview:
      'Auto Mode 用专门的安全分类器替代高频弹窗，同时在输入侧直接去掉主模型的自我辩护，用两级推理预算平衡速度与准确率，连续碰壁时强制交回人类接管。',
    metaCells: [
      { label: '防忽悠机制', value: '去掉主模型正文与思考过程' },
      { label: '两阶段预算', value: '64 tokens 初筛 → 4096 细审' },
      { label: '熔断退回', value: '连续 3 次 / 累计 20 次交回人工' },
    ],
    keyPoints: [
      {
        heading: 'reasoning-blind 输入裁剪：不让主模型替自己辩护',
        body: '给分类器组装输入时，强行去掉主模型的 Assistant 回复正文和 Thinking 思考过程，只留真实用户输入、<user_claude_md> 明确授权、历史工具记录和本次待审参数，杜绝被提示注入劫持的主模型靠“用户刚才已经同意”把分类器骗过去。',
      },
      {
        heading: '4 类自然语言规则 + 两阶段从严审查',
        body: '内置 allow(16)、soft_deny(62)、hard_deny(1：数据外泄)、environment(21) 四类规则，并附带 <settings_deny_rules> 防换种写法绕过禁令。阶段 1 只花 64 tokens 不看用户意图快速放行明显无害操作；只要有风险就送进阶段 2（4096 tokens 带 <thinking>），从严把关，拿不准一律拒绝。',
      },
      {
        heading: '连续被拒熔断退回人工 + 服务端急停总开关',
        body: 'denialTracking.ts 持续统计连续拒绝和总拒绝次数：达到连续 3 次或累计 20 次（成功执行只清零连续计数），交互会话立刻退回人工弹窗，无头模式直接报错退出；同时配有 tengu_iron_gate_closed 服务端总闸与 auto-mode critique 规则盲区体检。',
      },
    ],
    file: 'src/utils/permissions/yoloClassifier.ts · denialTracking.ts · classifierDecision.ts',
    codeSnippet:
      'DENIAL_LIMITS = { maxConsecutive: 3, maxTotal: 20 } // reasoning-blind → Stage1(64) → Stage2(4096)',
  },
  {
    id: 'sandbox-injection',
    code: '04',
    shortLabel: 'OS 沙箱与注入防护',
    title: 'Seatbelt / Namespaces 系统级隔离 + 消息角色分离与陌生仓库信任确认',
    overview:
      '即便上层语义判断被恶意文本绕过，底层还有操作系统沙箱和仓库准入确认兜底：沙箱锁住文件、网络和子进程，首次进入陌生仓库前先冻结所有自动脚本。',
    metaCells: [
      { label: '系统隔离', value: 'Seatbelt / Linux NS（默认关闭）' },
      { label: '管控范围', value: '文件目录 + 网络代理 + 子进程' },
      { label: '陌生仓库', value: '未确认信任前禁用自定义 Hook' },
    ],
    keyPoints: [
      {
        heading: '三方面 OS 沙箱，开启后可大幅减少手工弹窗',
        body: 'SandboxManager 基于 @anthropic-ai/sandbox-runtime（macOS Seatbelt / Linux namespaces），同时限制文件可写目录、外连域名白名单代理和子进程继承隔离。开启后配合 autoAllowBashIfSandboxed 可用底层隔离替代频繁弹窗；确需关闭沙箱时，必须显式传 dangerouslyDisableSandbox 并重走完整审批。',
      },
      {
        heading: 'API 消息角色隔离与防伪造 <system-reminder> 警示',
        body: '输入消息天然区分用户输入（role: "user"）与外部文件/命令输出（role: "tool_result"），并在工具结果前注入防伪造提示，让模型识别恶意文档里伪造的系统标签或“忽略之前指令”话术，主动向用户告警。',
      },
      {
        heading: '陌生仓库 Trust Dialog 与纵深防御思路',
        body: '首次在未知项目目录启动时必须先由用户确认信任，确认前全面禁用项目里的自定义 Hook 和 MCP 服务，防止 clone 恶意仓库后自动执行本地脚本。整套设计遵循“假设每一层都可能失守”，各道防线独立生效且默认保守拦截。',
      },
    ],
    file: 'src/utils/sandbox/sandbox-adapter.ts · src/components/SandboxViolationExpandedView.tsx',
    codeSnippet:
      'SandboxManager(FS + NetworkProxy + ChildProc) + TrustDialog(disableHooksUntilTrusted) + role:"tool_result"',
  },
];

export function ClaudeCodeSafetyView() {
  return (
    <AspectBookFlow
      items={CLAUDE_CODE_SAFETY_ASPECTS.map((item) => ({
        id: item.id,
        code: item.code,
        shortLabel: item.shortLabel,
        title: item.title,
        lead: item.overview,
        figure: <ClaudeCodeSafetyAspectSvg aspectId={item.id} />,
        metaCells: item.metaCells,
        keyPoints: item.keyPoints,
        file: item.file,
        codeSnippet: item.codeSnippet,
      }))}
      accentColor="var(--color-brand-claude)"
      accentSoft="var(--color-brand-claude-soft)"
    />
  );
}
