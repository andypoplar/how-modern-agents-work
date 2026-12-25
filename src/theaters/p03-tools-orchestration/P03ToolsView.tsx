import {
  CodeCompareRow,
  CodeExampleFold,
  MarkdownCodeBlock,
} from '@/components/book/MarkdownCodeBlock';
import {
  VolumeTwoSection,
  type VolumeTwoInsight,
} from '@/components/book/VolumeTwoSection';
import {
  ConcurrencyBarrierSvg,
  CrossEnvExecutionSvg,
  McpGovernanceSvg,
  PtcSandboxSvg,
  ToolDesignValidationSvg,
  ToolExecutionPipelineSvg,
  ToolRegistryDiscoverySvg,
  ToolResultStorageSvg,
} from './P03ToolsSvgs';

const TOOL_DESIGN_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '1. 工具怎么写',
    tone: 'accent',
    heading: '内置工具与 MCP 共用一套接口规范：按模型阅读和传参习惯逐项设计',
    summary:
      '生产环境里，工具不仅给代码调用，更要给大模型阅读和传参。下面逐条对照“容易让模型出错的写法”与“生产标准写法”：',
    points: [
      {
        label: '参数尽量扁平、能用枚举就不用自由字符串',
        text: '避免深层嵌套对象和含糊的自由文本：有限取值直接用 enum 限死，对象显式声明 additionalProperties: false 防止模型编造未定义字段，并在字段 description 中写清格式与单位。',
        example: (
          <CodeExampleFold badge="正解 vs 反例" badgeTone="success" label="扁平参数 + enum + 禁多余字段 vs 多层嵌套 + 自由字符串">
            <CodeCompareRow
              goodTitle="扁平参数 + enum + 禁多余字段"
              goodCode={`// ✅ 扁平字段、取值限死、写清格式与范围
parameters: {
  filePath: {
    type: 'string',
    required: true,
    description: '绝对路径，如 /var/log/auth.log',
  },
  level: {
    type: 'string',
    enum: ['error', 'warn', 'info'],
    description: '过滤级别，默认 error',
  },
  maxLines: {
    type: 'integer',
    description: '返回行数上限（1~200，默认 50）',
  },
},
additionalProperties: false`}
              badTitle="多层嵌套 + 自由字符串"
              badCode={`// ❌ 嵌套过深、自由文本、未禁多余字段
parameters: {
  query: {
    type: 'object', // 没写 additionalProperties: false
    properties: {
      target: {
        type: 'object',
        properties: {
          file: { type: 'string' },
        },
      },
      // 模型可能填 "ERR" / "error" / "严重"
      level: { type: 'string' },
      // 没写单位和范围，模型靠猜
      limit: { type: 'number' },
    },
  },
}`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '描述写清适用边界，工作流指引随工具生命周期绑定',
        text: '先分清两块说明的去向：description 发在标准 API 的 tools[] 里，写清单个工具“何时用、何时不用、缺前置信息先调谁”；而多工具配合的工作流建议不要硬写死在全局 System Prompt 里，像 DeepSeek Harness 的 guidance（Claude Code 对应 tool.prompt()）是框架在宿主侧抽出来自动拼进 System Prompt 的字段——==工具一旦被禁用或卸载，对应段落就自动从 System Prompt 消失==，避免提示词教模型去调一个不存在的工具（轻量 Agent 若不动态裁剪工具，直接把简短边界写进 description 即可）。',
        example: (
          <CodeExampleFold badge="正解 vs 反例" badgeTone="success" label="边界清晰 + guidance 随工具绑定 vs 无边界 + 写死全局提示词">
            <CodeCompareRow
              goodTitle="边界清晰 + guidance 随工具绑定"
              goodCode={`// ✅ 边界清晰；guidance 由框架拼进 System Prompt，
//    工具被禁用或卸载时自动移除，绝不残留
const good = defineTool({
  name: 'query_service_logs',
  // → 发在请求体 tools[].description
  description:
    '按级别只读检索单个服务日志。不可用于修改文件；' +
    '不确定路径时请先调用 glob。',
  // → 非标准 API 字段，由框架自动拼进 System Prompt
  guidance:
    '排查线上异常先用 query_service_logs 定位报错行，' +
    '再按需读取对应源码文件。',
});`}
              badTitle="无边界 + 写死全局提示词"
              badCode={`// ❌ 没写边界且把指引写死在全局 System Prompt：
//    若只读模式禁用了 logs，残留提示词仍会误导模型
const bad = {
  name: 'logs',
  description: '查日志',
};

// 硬拼进全局 System Prompt，工具卸载后不会同步消失
systemPrompt += '排查报错优先调用 logs 工具';`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '安全属性默认保守（Fail-Closed）并按入参动态判断',
        text: '新工具默认视为“有写入副作用、不可并发、需要权限校验”；同一个命令行工具必须按具体入参分别判定（只读查询可并发，修改命令则独占排队），绝不能一刀切标成并发安全。',
        example: (
          <CodeExampleFold badge="正解 vs 反例" badgeTone="success" label="按具体命令入参动态判定 vs 一刀切允许并发">
            <CodeCompareRow
              goodTitle="默认 false，按具体命令入参动态判定"
              goodCode={`// ✅ 默认保守为 false；按本次命令动态区分读写
isReadOnly: (input) =>
  isSafeReadOnlyCommand(input.command),

// ls / git status → true（可并发）
// rm / git checkout → false（独占排队）
isConcurrencySafe: (input) =>
  isSafeReadOnlyCommand(input.command)`}
              badTitle="一刀切允许并发"
              badCode={`// ❌ 不分入参全部放行并发：
//    模型同轮发出 git status 和 git checkout 时
//    会并行执行并写坏工作区
isConcurrencySafe: () => true`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '报错必须带可执行的修正建议',
        text: '工具失败不能抛出未捕获异常中断主循环，而是转为带 is_error 的普通结果交回模型，且报错文本要写清错在哪、下一步怎么改，让模型能够自主修正。',
        example: (
          <CodeExampleFold badge="正解 vs 反例" badgeTone="success" label="返回带修正指引的结构化错误 vs 直接抛底层异常">
            <CodeCompareRow
              goodTitle="返回带修正指引的结构化错误"
              goodCode={`// ✅ 错误是给模型看的修正指引：
//    明确指出错因和下一步调哪个工具补信息
return {
  isError: true,
  message:
    \`文件不存在: \${args.filePath}。\` +
    '请先调用 glob("logs/**/*.log") 确认真实路径后重试。',
};`}
              badTitle="直接抛底层异常"
              badCode={`// ❌ 直接抛底层错误：
//    模型只看见 ENOENT 或“匹配失败”，
//    下一轮不知道该怎么修正，只能盲猜重试
throw new Error(
  'ENOENT: no such file or directory',
);`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '2. 注册错了怎么办',
    tone: 'neutral',
    heading: '防止工程师写坏 Schema 或外部服务下发畸形定义：在启动期、加载期与缓存期提前拦截',
    summary:
      '线上故障往往不是模型传错参数，而是工具定义本身注册错了（用了模型不支持的 Schema 语法、两个工具重名、或者缓存串用了旧 Schema）。两套系统在启动和加载期设了三道防错：',
    points: [
      {
        label: '注册当下立刻编译校验（DeepSeek Harness defineTool）',
        text: '调用 defineTool() 时立即运行 Schema 编译器：混用 type 与 oneOf、对象漏写 additionalProperties、使用不兼容关键字或空 enum，==启动注册阶段直接抛错拒绝，不拖到发给大模型 API 时才报 400==。同时靠 TypeScript 泛型把参数推导给 execute(args)，读错字段编译期即报错。',
        example: (
          <CodeExampleFold badge="DSH 源码示例" badgeTone="deepseek" label="defineTool() 注册当下拦截 3 类错误 Schema 写法">
            <MarkdownCodeBlock
              title="DeepSeek Harness · packages/core/tools/src/schema.ts"
              language="ts"
              code={`defineTool({
  name: 'bad_schema_tool',
  description: '演示注册期立刻拦截',
  parameters: {
    // ❌ 混用 type 与 oneOf → 注册当下直接抛 authorError
    target: { type: 'string', oneOf: [{ type: 'string' }, { type: 'number' }] },
    // ❌ object 漏写 additionalProperties: true | false → 注册当下抛错
    filter: { type: 'object', properties: { id: { type: 'string' } } },
    // ❌ enum 不能为空数组；禁止模型不支持的冷门 Schema 关键字
    mode:   { type: 'string', enum: [] },
  },
});`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '重名冲突、白名单拼错与坏 MCP 清单直接拒收',
        text: '同作用域注册两个同名工具或出现循环引入，直接抛 ToolCompositionError 并点名冲突来源；白名单拼错工具名立刻报错，黑名单允许提前禁未加载工具；外部 MCP 下发重复工具名或无法编译的 outputSchema 时整批拒收并保留上一版正常清单。',
        example: (
          <CodeExampleFold badge="DSH 源码示例" badgeTone="deepseek" label="同作用域重名抛错与 restrict 白/黑名单防错校验">
            <MarkdownCodeBlock
              title="注册冲突与作用域裁剪防错校验"
              language="ts"
              code={`// ❌ 同作用域注册两个同名工具 → 立即抛 INVALID_TOOL_COMPOSITION 点名冲突来源
ctx.tools.register(readFileV1);
ctx.tools.register(readFileV2);

// ❌ 白名单拼错工具名 → 当场抛错并列出已知工具名，避免静默失效
agentCtx.tools.restrict({ allow: ['raed_file'] });

// ✅ 黑名单允许提前禁用尚未加载的外部工具
agentCtx.tools.restrict({ deny: ['future_mcp_tool'] });`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: 'Schema 缓存键必须带内容指纹（Claude Code 真实线上事故）',
        text: 'Claude Code 早期把工具 Schema 缓存只按 tool.name 索引，结果同名工具（如 StructuredOutput）在不同工作流中 Schema 不同，命中旧缓存导致调用错误率从 5.4% 飙升至 51%。修复后==缓存键强制拼上 Schema 序列化指纹==。',
        example: (
          <CodeExampleFold badge="正解 vs 反例" badgeTone="claude" label="缓存键拼入 Schema 内容指纹 vs 只按 tool.name 缓存">
            <CodeCompareRow
              goodTitle="缓存键拼入 Schema 内容指纹"
              goodCode={`// ✅ 生产修复：缓存键包含 inputJSONSchema 指纹
const cacheKey =
  'inputJSONSchema' in tool && tool.inputJSONSchema
    ? \`\${tool.name}:\${JSON.stringify(tool.inputJSONSchema)}\`
    : tool.name;`}
              badTitle="只按 tool.name 缓存（5.4% → 51% 报错）"
              badCode={`// ❌ 事故写法：同名不同参的工具命中上一轮旧 Schema
const cacheKey = tool.name;`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '3. 参数怎么校验',
    tone: 'neutral',
    heading: '模型并不擅长稳定输出 100% 合法的参数：调用期必须做结构校验 + 业务语义校验',
    points: [
      {
        label: '第 1 层 · 结构与类型校验（Zod / JSON Schema + 延迟工具盲调检测）',
        text: 'Claude Code 调用前先跑 Zod safeParse（含轻量类型转换），失败格式化出字段级错误，并检查是否因为工具被延迟加载、模型未展开 Schema 就盲填参数；DeepSeek Harness 先做无损 JSON 快照并 deepFreeze 冻结，再严查类型与禁多余字段，且出参也过 output.schema 校验。',
        example: (
          <CodeExampleFold badge="运行期代码示例" badgeTone="neutral" label="第 1 层：Zod safeParse + 延迟工具未展开提示 + deepFreeze">
            <MarkdownCodeBlock
              title="第 1 层：结构校验 + 延迟工具未展开提示 + 参数只读冻结"
              language="ts"
              code={`const parsed = tool.inputSchema.safeParse(rawInput);
if (!parsed.success) {
  let err = formatZodValidationError(tool.name, parsed.error);
  // ✅ 关键细节：检测是否属于延迟加载工具未展开就凭记忆盲填
  if (isDeferredAndNotLoaded(tool, ctx.messages)) {
    err += '\\n提示：请先调用 ToolSearch 加载该工具完整 Schema 后再重试。';
  }
  return { is_error: true, content: \`<tool_use_error>\${err}</tool_use_error>\` };
}
// ✅ 深拷贝并只读冻结，确保日志记录、界面展示与底层执行 100% 一致
const frozenInput = deepFreeze(structuredClone(parsed.data));`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '第 2 层 · 业务语义校验（结构合法不代表业务合法）',
        text: 'Schema 只能管字段类型，管不了“文件存不存在、路径是否越界、改前是否已读”。Claude Code 通过工具自定义 validateInput() 做业务检查（支持直接拒绝或返回 ask 弹窗交由用户决定）；DeepSeek Harness 则可以把“先读后改”作为独立插件挂在文件系统接口层。',
        example: (
          <CodeExampleFold badge="运行期代码示例" badgeTone="neutral" label="第 2 层：validateInput 业务检查与 behavior: 'ask' 人工确认">
            <MarkdownCodeBlock
              title="第 2 层：validateInput 业务语义检查与转人工确认"
              language="ts"
              code={`const semantic = await tool.validateInput?.(frozenInput, ctx);
if (semantic && !semantic.result) {
  if (semantic.behavior === 'ask') {
    // ✅ 边界不确定时不直接拒死，交由用户弹窗决定
    const ok = await askUserApproval(tool.name, frozenInput, semantic.message);
    if (!ok) return { is_error: true, content: '用户拒绝了本次操作' };
  } else {
    return { is_error: true, content: \`业务校验失败: \${semantic.message}\` };
  }
}`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '4. 怎么调用更稳定',
    tone: 'neutral',
    heading: '生产环境把工具调用一次成功率拉高的 5 项工程措施',
    points: [
      {
        label: '措施 1 · 开启服务端严格模式（strict: true 受限解码）',
        text: '在模型支持时开启 strict: true，==由服务端在解码阶段施加语法约束，强制输出 100% 符合参数 Schema 的 JSON==，从源头消灭字段拼错、漏必填项和非法类型；且与延迟加载兼容。',
        example: (
          <CodeExampleFold badge="配置示例" badgeTone="claude" label="按模型能力条件开启 strict: true">
            <MarkdownCodeBlock
              title="按模型能力条件开启 strict: true"
              language="ts"
              code={`// ✅ 仅在工具声明 strict 且目标模型支持受限输出时启用
if (tool.strict === true && modelSupportsStructuredOutputs(options.model)) {
  apiToolSchema.strict = true;
}`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '措施 2 · 控制单轮可见工具数量',
        text: '配合 8.2 节的延迟加载、按需加载与按角色裁剪，把与当前任务无关的工具从模型视野中隐藏（Claude Code 的 isEnabled() / DeepSeek Harness 的 restrict()），工具越少越聚焦，模型选错的概率越低。',
      },
      {
        label: '措施 3 · 大参数工具开启精细流式传输（eager_input_streaming）',
        text: '模型写长文件或大 JSON 参数时，开启精细流式输入避免服务端整块缓冲导致长时间无响应或超时；注意该字段仅在直连官方 API 时启用，接入第三方网关或兼容代理时需关闭以防 400 报错。',
        example: (
          <CodeExampleFold badge="配置示例" badgeTone="claude" label="仅直连官方 API 开启精细流式，避开第三方网关 400 坑">
            <MarkdownCodeBlock
              title="仅直连官方 API 开启精细流式，避开第三方网关 400 兼容坑"
              language="ts"
              code={`// ✅ 直连官方 API 才开启；第三方兼容网关（如 LiteLLM / 代理）传此字段易报 400
if (isFirstPartyDirectApi(options.baseUrl)) {
  apiToolSchema.eager_input_streaming = true;
}`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '措施 4 · 把所有错误与旧工具名转化为可自纠信号',
        text: '参数校验失败、延迟工具未展开就调用、调用了已废弃的旧工具名（通过 aliases 兼容执行并在结果里附迁移提示）、以及运行时报错，一律转为带修正方向的文本交回模型，让模型下一轮自主修正。',
        example: (
          <CodeExampleFold badge="配置示例" badgeTone="claude" label="用 aliases 平滑兼容旧工具名并引导迁移">
            <MarkdownCodeBlock
              title="用 aliases 平滑兼容旧工具名并引导迁移"
              language="ts"
              code={`// ✅ 工具改名后保留旧名到 aliases：模型按旧记忆调用仍能成功执行，并在结果里收到迁移提醒
const fileEditTool = buildTool({
  name: 'FileEdit',
  aliases: ['EditFile'],
  strict: true,
});`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '措施 5 · 保证“模型看到的定义”与“实际执行的工具”完全一致',
        text: '通过缓存键带 Schema 指纹防串用旧定义，再配合后续小节的 ToolStep 单步快照防热更新参数错配（见 8.2 节）与参数只读冻结防日志与执行脱节（见 8.5 节），从根本上消除隐蔽的线上调用异常。',
      },
    ],
  },
];

const COMPLETE_TOOL_EXAMPLE_CODE = `import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineTool } from '@deepseek-ai/dsh-tools';

// 综合演示 8.1 全部生产规范的完整工具范本（实际落地时按所用框架保留对应字段）：
// 扁平强约束参数 + 清晰边界描述 + 保守安全属性 + 业务语义校验 + 出参 Schema + 可自纠报错
export const queryServiceLogsTool = defineTool({
  name: 'query_service_logs',
  aliases: ['search_logs'], // 兼容旧名称，避免改名破坏已有提示词与模型习惯
  strict: true,             // 目标模型支持时启用服务端受限解码，源头保证 JSON 合法

  // 1) description 发在标准请求 tools[] 里，写清“何时用、何时不用、缺路径先调谁”
  description:
    '按日志级别只读检索单个服务日志。仅用于排查报错，不可用于修改文件；不确定文件路径时请先调用 glob。',
  // 框架扩展字段（非标准 API 字段）：宿主会自动拼进 System Prompt，工具禁用时同步移除
  guidance:
    '排查线上报错优先使用 query_service_logs 提取关键错误行，再按需读取对应源码。',

  // 2) 扁平参数 + enum 限死取值 + 写清格式与范围 + 显式禁止多余字段
  parameters: {
    filePath: {
      type: 'string',
      required: true,
      description: '日志文件绝对路径（必须位于当前工作区或 /var/log 下）',
    },
    level: {
      type: 'string',
      enum: ['error', 'warn', 'info'],
      description: '过滤级别，默认 error',
    },
    maxLines: {
      type: 'integer',
      description: '最多返回行数（1~200，默认 50），控制单次输出体积',
    },
  },
  additionalProperties: false,

  // 3) 默认保守（Fail-Closed）：本工具确认纯只读后显式声明可并发
  isReadOnly: () => true,
  isConcurrencySafe: () => true,

  // 4) 声明规范化出参 Schema（供 PTC 脚本读取结构化字段，同时防止畸形输出）
  output: {
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        matched: { type: 'integer' },
        lines: { type: 'array', items: { type: 'string' } },
      },
    },
    render: (_args, value) => [
      { type: 'text', text: \`命中 \${value.matched} 行:\\n\${value.lines.join('\\n')}\` },
    ],
  },

  // 5) 第 2 层业务语义校验：结构合法之外，再查路径越界与边界范围
  async validateInput(args, ctx) {
    const absPath = resolve(args.filePath);
    if (!absPath.startsWith(ctx.workspaceRoot) && !absPath.startsWith('/var/log/')) {
      return {
        result: false,
        behavior: 'ask', // 越出常规目录时转交人工确认弹窗
        message: \`请求读取工作区外路径 \${absPath}，是否放行？\`,
      };
    }
    if (args.maxLines !== undefined && (args.maxLines < 1 || args.maxLines > 200)) {
      return { result: false, message: 'maxLines 必须在 1~200 之间，请缩小范围后重试。' };
    }
    return { result: true };
  },

  // 6) 执行主体：支持取消信号，失败返回带修正建议的结构化错误（绝不崩溃主循环）
  async execute(args, exec) {
    if (!existsSync(args.filePath)) {
      return {
        isError: true,
        message: \`文件不存在: \${args.filePath}。请先调用 glob("logs/**/*.log") 确认真实路径后重试。\`,
      };
    }
    return scanLogFile(
      args.filePath,
      args.level ?? 'error',
      args.maxLines ?? 50,
      exec.signal,
    );
  },
});`;

const REGISTRY_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看三个具体故障',
    tone: 'neutral',
    heading: '还没读第一行代码，把 80 个工具一股脑塞进请求就会先触发三个问题',
    summary:
      '假设你让 Agent 排查一个线上登录报错、修好代码并上远端测试机验证。环境里接了文件读写、终端、Git、监控、工单、文档等七八十个工具。直接全量拼接进请求，马上会撞上三个具体故障：',
    points: [
      {
        label: '故障 1 · 开局先消耗数万 Token，模型容易选错工具',
        text: '每轮发给模型的请求都会携带全部工具名称、描述和参数 JSON Schema。七八十个工具动辄占掉 2 万~4 万 Token，对话还没开始窗口就先被吃掉一截，相似工具越多，模型选错或填错参数的概率越高。',
      },
      {
        label: '故障 2 · 外部工具按字母插队，直接击碎前缀缓存',
        text: '模型服务端的前缀缓存从第 0 个字节开始逐字比对。如果把内置工具和 MCP 外部工具混在一起按字母排序（如 [Bash, Edit, mcp__github__issue, Read]），中途接入一个新 MCP 插在中间，后面的 Read、Grep 以及整段系统提示词缓存全部失效重算。',
      },
      {
        label: '故障 3 · 运行中热更新插件导致“旧参数传给新实现”',
        text: '如果底座支持插件热更新，模型第 0 秒按旧版参数 Schema 开始思考，第 2 秒插件已被升级成新版、字段名变了；第 4 秒模型输出调用指令，若直接按名字从注册表查找，旧参数就会错打到新版工具上。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '分区排序保前缀缓存 + ToolSearch 两轮延迟展开',
    points: [
      {
        label: '编译期裁剪 + 分区排序（assembleToolPool）',
        text: '先在构建期通过 Bun 的 feature() 宏直接删除未启用的实验工具（二进制中物理不存在），运行期再按模式与 deny 规则过滤。合并工具池时故意不做全局字母排序，而是==让内置工具按名称排成连续前缀块，MCP 工具排在后面作后缀块，缓存断点设在内置块末尾==——这样增删外部服务只动后缀，内置前缀块缓存继续命中；同时用 uniqBy 按首次出现去重，保证 MCP 绝不能覆盖同名内置工具。',
      },
      {
        label: 'defer_loading + ToolSearch 两轮完整流转',
        text: '先看真实流程：第 1 轮本地 Claude Code 在 HTTP 请求体 tools[] 里仍携带全部 80 个工具定义，但给 75 个低频工具设置 defer_loading: true；Anthropic 大模型 API 服务端收到后，把这 75 个先登记在服务端的合法工具表里，开局只把 3~5 个高频核心工具和 ToolSearch 放进模型上下文，同时只在对话里提供一张极简的 <available-deferred-tools> 纯工具名目录（只有名字、不含描述和参数 Schema，仅占几百 Token）。模型扫一眼名字目录知道有 mcp__github__list_issues 可用后，调用 ToolSearch({ query: "select:mcp__github__list_issues" })（也支持关键词或 "+前缀 关键词" 搜索）；本地 Claude Code 搜出工具名后不改头部 tools[]，只在 tool_result 里返回 { type: "tool_reference", tool_name: "mcp__github__list_issues" }；第 2 轮发请求时头部 tools[] 原封不动（前缀缓存继续命中），大模型 API 服务端看到末尾的 tool_reference 后，从本次请求自带的 tools[] 里取出完整参数定义直接展开到对话末尾，下一秒模型就能正常调用它。',
      },
    ],
  },
  {
    tag: '常见疑问',
    tone: 'accent',
    heading: '为什么开局非要发 75 个延迟工具？模型看不到它们，又怎么知道要搜哪个？',
    summary:
      '这里没有单独的“Claude Code 服务端”，只有本地 Agent（Claude Code）与云端大模型 API 服务端（Anthropic API）两端配合。把四个最容易疑惑的点一次拆清：',
    points: [
      {
        label: '① 为什么不能开局只发 5 个，本地搜出来之后第 2 轮再加进 tools[]？',
        text: '因为前缀缓存是从第 0 个字节逐字比对的。如果第 1 轮头部 tools[] 只发 5 个，第 2 轮本地搜到新工具后把头部 tools[] 改成 6 个，头部一变，后面的 System Prompt 和前面所有聊天记录的前缀缓存会全部失效重算。',
      },
      {
        label: '② 那不改头部 tools[]，本地搜完直接把工具说明当普通文本放进 tool_result 行不行？',
        text: '也不行。大模型 API 是无状态请求，且服务端规定：==模型只能调用本次请求 tools[] 字段里正式声明过的工具==（strict 受限解码语法也是按 tools[] 编译的）。只把工具说明当普通聊天文本塞进消息里，服务端不认它是合法工具。',
      },
      {
        label: '③ 所以为什么非要第 1 轮就发 75 个并标 defer_loading: true？',
        text: '就是为了同时满足两个条件：每轮请求体里的 tools[] 始终带着全部 80 个（这样服务端随时能核验合法性，且能在第 2 轮凭 tool_reference 里的名字找到完整定义展开到对话末尾），同时因为这 75 个标了 defer_loading: true，服务端在开局不会把它们放进模型上下文，头部前缀缓存从第 1 轮到第 N 轮一字不改、全程命中。',
      },
      {
        label: '④ 模型看不到那 75 个工具，怎么知道要搜哪个？为什么工具少的时候不默认开启？',
        text: '模型不是盲猜——==本地会在对话中注入一张仅含工具名的 <available-deferred-tools> 目录==（每行一个名字，无长描述和参数 Schema，75 个工具仅占几百 Token，远小于完整定义动辄 2 万~4 万 Token；后续只有新增延迟工具时才增量追加新名字，不破坏前文缓存）。这样既省上下文、减少注意力干扰，又保住前缀缓存；唯一代价是调用延迟工具要多花 1 轮 ToolSearch 往返，因此源码设了 10% 自动启用阈值（==工具定义占上下文窗口达 10% 才自动开启==，工具少时直接全放开局反而更快）。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '解决动态插件平台的四个具体问题：新工具进来怎么保缓存、怎么切换展示、怎么按 Agent 裁权限、怎么防热更新传错参数',
    summary:
      'Claude Code 依赖 Anthropic API 服务端的 defer_loading 机制；而 DeepSeek Harness 允许运行中随时增删插件、按需加载 MCP 工具、跑多个不同权限的子 Agent，还支持一键切换原生调用和沙箱代码调用（PTC）。它用四个机制把这套动态工具体系管住：',
    points: [
      {
        label: '① 运行中有新工具进来时，怎么保住前面的前缀缓存？（projectToolUpdates 按模型路由分三档）',
        text: '无论是热加载新插件，还是模型调用 load_tools 按需加载新 MCP 工具（先注册进当前 Agent 自己的局部工具表，不影响子 Agent），DeepSeek Harness 的 LLM 适配层（packages/llm/llm/src/content.ts）都不会粗暴重写头部 tools[]，而是根据目标模型 API 的能力分三档处理：① 支持完整对话中工具更新的路由（toolUpdate: "in-history"，如 Anthropic Messages）：==请求头部的初始 tools[] 保持原封不动，把中途新增或移除的工具写成一条追加在对话历史里的更新消息==（developer 角色的 tool-addition / tool-removal 块），前面的前缀缓存 100% 保住；② 仅支持“只增不删”的路由（toolUpdate: "addition-only"，如支持对话中新增工具的 OpenAI 兼容路由）：新增工具同样追加在对话历史中保住缓存，只有遇到删除工具时才用最新工具集重建一次基线；③ 不支持对话中更新工具的普通模型 API：协议只认请求头部的 tools[]，适配层只能把新工具直接加进当前 Agent 下一次请求头部的 tools[]（该轮会重算一次前缀缓存，之后工具集不变则继续命中缓存）。',
      },
      {
        label: '② 存放层与展示层分离（工具注册表 + 根注册表 setRoot）',
        text: '为什么分两层？因为不想为了换一种调用方式就把 30 个工具重写一遍。第一层是“工具存放表”：文件、命令行、MCP 插件只管调用 ctx.tools.register() 把 30 个工具存进来；第二层是“面向模型的展示层”（源码里叫根注册表，通过 ctx.tools.setRoot 切换）：挂上 Native 展示层，模型直接看到 30 个标准 Function Calling 工具；换成 PTC 展示层，发给模型的 tools[] 瞬间只剩 1 个 run_code 入口，原本的 30 个工具自动转成沙箱里的 TypeScript 函数——工具本身代码一行不用改。此外，工具专属的使用指引（guidance）也和工具绑在一起注册，工具一旦被禁用，对应提示词同步从 System Prompt 移除。',
        example: (
          <CodeExampleFold badge="DSH 示例" badgeTone="deepseek" label="两层分离：工具统一注册，换一层展示策略即可切换 Native ↔ PTC">
            <MarkdownCodeBlock
              title="存放层 register() vs 展示层 setRoot()"
              language="ts"
              code={`// 第 1 层（存放层）：所有插件只管往里注册工具，不关心模型怎么调
ctx.tools.register(readFileTool);
ctx.tools.register(grepTool);
ctx.tools.register(editFileTool);

// 第 2 层（展示层 / 根注册表）：决定模型最终看到什么形态
ctx.tools.setRoot(nativeRootRegistry); // → 模型 tools[] 看到 30 个标准工具
ctx.tools.setRoot(ptcRootRegistry);    // → 模型 tools[] 只剩 1 个 run_code，其余变沙箱 SDK`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '③ 按单个 Agent 裁剪权限（restrict 多层规则只收不放）',
        text: '假设全局有 6 个工具 [read, grep, glob, write, edit, bash]，主 Agent 全部可用，但派出去做代码审查的子 Agent 绝对不能改文件或跑危险命令。这时只给这个子 Agent 套上 agent.ctx.tools.restrict(...)，完全不影响主 Agent 和其他子 Agent。如果同一个 Agent 同时叠了多层限制（例如角色规则 allow: [read, grep, bash] + 临时只读规则 deny: [bash]），每层都必须放行才算通过（取交集，最终只剩 [read, grep]），绝不允许后加的规则把前面禁掉的权限重新放开。并且 allow 里拼错工具名（如 "raed"）当场抛错，deny 则允许提前禁用尚未加载的外部工具。',
        example: (
          <CodeExampleFold badge="DSH 示例" badgeTone="deepseek" label="只给子 Agent 裁权限：多层 restrict 取交集 + 白名单拼错即报错">
            <MarkdownCodeBlock
              title="packages/core/tools/src/index.ts · restrict()"
              language="ts"
              code={`// 只给“审查子 Agent”套限制，主 Agent 依然拥有全部工具
const disposeRole = reviewAgent.ctx.tools.restrict({ allow: ['read', 'grep', 'bash'] });
const disposeTemp = reviewAgent.ctx.tools.restrict({ deny: ['bash'] });
// 两层取交集 → 该子 Agent 最终只能看到 ['read', 'grep']（只能越收越紧）

// 退出临时模式时撤销第 2 层，立刻恢复回 ['read', 'grep', 'bash']
disposeTemp();

// 防错校验：allow 拼错名字立刻抛错；deny 允许提前禁尚未加载的工具
reviewAgent.ctx.tools.restrict({ allow: ['raed'] });           // ❌ 当场报错
reviewAgent.ctx.tools.restrict({ deny: ['future_mcp_tool'] }); // ✅ 合法`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '④ 单步快照防热更新传错参数（ToolStep 用 === 核对工具对象）',
        text: '想象一个热插拔系统的真实事故：t = 0 秒发请求前，系统告诉模型 read_file 的参数叫 path（v1 版对象）；t = 2 秒模型还在思考，插件热更新把注册表里的 read_file 换成了新版 v2 对象（参数改名叫 file_path）；t = 4 秒模型按旧说明书返回 read_file({ path: "a.ts" })。如果此时直接按名字从注册表查，旧参数就会错传给新版函数！DeepSeek Harness 在每次发请求前先调用 ToolStep.capture() 拍下当前发给模型的工具对象引用表；==真正执行前用 === 核对“注册表里现在的对象，是不是拍照时发给模型的同一个对象”==（v1 !== v2）。一旦发现中途被替换或卸载，当场返回 UNKNOWN_TOOL 拦截本次调用，让模型下一轮拿到 v2 新参数定义后再正常调用。',
        example: (
          <CodeExampleFold badge="DSH 源码示例" badgeTone="deepseek" label="ToolStep.capture() 拍照 + === 比对对象引用防热更新错配">
            <MarkdownCodeBlock
              title="packages/core/tools/src/step.ts（核心逻辑仅 47 行）"
              language="ts"
              code={`// t = 0s：发起本轮模型请求前，拍照记录精确的工具对象引用
const step = ToolStep.capture(ctx.tools, agent); // entries.get('read_file') === readV1

// t = 2s：模型思考途中，插件热更新把 read_file 替换成了新对象 readV2（参数改名）

// t = 4s：模型按 v1 传参调用 read_file，真正执行前先做严格引用核对
declares(currentDefinition: ToolDefinition): boolean {
  // 用 === 比较是不是同一个对象实例：readV1 !== readV2 → 返回 false
  return this.entries.get(currentDefinition.name) === currentDefinition;
}
// 核对失败 → 直接返回 UNKNOWN_TOOL 拦截，绝不把旧参数传给新函数，下步再启用 readV2`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
];

const CONCURRENCY_BARRIER_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先算清两笔基础账',
    tone: 'neutral',
    heading: '先看模型往返次数，再看为什么“全串行太慢、全并发必写坏文件”',
    summary:
      '工具清单理顺后，Agent 开始查日志、改代码。处理多工具调用前，先厘清两个最基础的事实：',
    points: [
      {
        label: '最小往返账：读 2 个文件，模型至少要推理几次？',
        text: '一次用户任务（Turn）不等于一次模型推理（Step）。哪怕只让 Agent 读 a.ts 和 b.ts 并总结，模型也至少答 2 次：第 1 次手里没有文件内容，只能输出 tool_use 请求并停下；宿主读完磁盘把两条 tool_result 拼回上下文后，模型第 2 次才看见内容作答。若模型第 1 次只读了 a.ts，看到导入关系后第 2 次再请求读 b.ts，往返就会变成 3 次。',
      },
      {
        label: '同一批读写混合调用为什么不能直接 Promise.all？',
        text: '假设模型一轮发出 4 个调用：[1] Read(old.ts, 3s) → [2] Read(pkg.json, 0.5s) → [3] Edit(app.ts, 1s) → [4] Read(app.ts, 0.5s)。全串行要等模型流式说完 6 秒再逐个跑 5 秒，共 11 秒；但如果直接全部并发，[3] 改写文件时 [1][2] 还没读完，更严重的是 [4] 若跳过 [3] 提前执行，读到的将是修改前的旧文件。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: 'StreamingToolExecutor 流式抢跑：把只读 I/O 藏进模型流式生成窗口',
    points: [
      {
        label: '边吐字边并发，压低端到端感知延迟',
        text: '模型流式输出往往持续 5~30 秒。StreamingToolExecutor 不等整条回复说完，只要流式输出里刚闭合一个并发安全的 tool_use（如第 2 秒闭合 [1]、第 3 秒闭合 [2]），就立刻在后台启动执行。等到第 6 秒模型刚说完，前两个只读工具早已完成，直接进入 [3] 写操作，把总耗时从 11 秒压到约 7.5 秒。',
      },
      {
        label: '默认保守串行 + 兄弟取消 + 重试清理',
        text: '所有工具默认 fail-closed 标记 isConcurrencySafe: () => false，且与 isReadOnly 分开按入参判断（如 Bash 跑只读查询可并发，跑修改命令则独占）。流式路径不设固定并发数上限，静态批量路径默认上限 10。同一批任务中只有 Bash 出错会通过 siblingAbortController 中止正在执行的兄弟工具，普通读文件失败互不牵连；若流式半路遇 API 故障回退重试，必须调用 discard() 强制中止已经抢跑的子进程。最终结果严格按模型发出的 1→2→3→4 顺序交付。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '不提前抢跑：整步落盘后进入有界并发池，确保事件日志与回放严格一致',
    points: [
      {
        label: '为什么等整条回复落盘再派发？',
        text: 'DeepSeek Harness 坚持事件日志记录与离线确定性回放：==先等整条 assistant 消息落盘、拿到确定的 tool/call 事件序号，再送进 batch.ts 调度执行==。这样流式半路断线时未落盘调用可直接丢弃，不会产生半截磁盘副作用，也避免了抢跑后再中止回滚的复杂度。',
      },
      {
        label: '有界并发池（上限 10）+ 队头保序提交 + 独占屏障',
        text: 'batch.ts 按三项规则调度：① 有界并发池（DEFAULT_MAX_PARALLEL_TOOL_CALLS = 10）通过 Promise.race 动态补位——池里只要有 1 个任务先完成腾出空位，立刻补入第 11 个，不需要等前 10 个里最慢的那个结束；② 先完成的调用暂存 slots[] 等队头——[2] 在 0.5 秒跑完存入 slots[1]，但 committed 指针等 3 秒的 [1] 返回后，才按 [1] → [2] 原序执行收尾并落盘；③ 独占调用充当写操作屏障——遇到 [3] Edit 立刻停止补入后续任务，绝不跳过 [3] 提前执行 [4]，等写操作彻底落盘后再并发执行写后批次。',
      },
      {
        label: '中途取消兜底：等在途任务停稳，未启动项补写合成结果',
        text: '用户中途点停止时，已经启动的 [1][2] 必须等待其执行结束并结算；尚未启动的 [3][4] 不再执行，由 settlement.skip() 按原序补写合成错误（ABORTED_BEFORE_DISPATCH），严格保证日志里“每条 tool_call 必有配对的 tool_result”。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '追求交互终端最低延迟选流式抢跑；追求严格事件溯源与离线回放选落盘后有界并发调度',
    summary:
      '两条路线本质是延迟与确定性的取舍：Claude Code 用流式抢跑最大限度隐藏只读工具耗时；DeepSeek Harness 用“先落盘再并发 + 严格保序结算”确保任意时刻中断或回放都不会出现状态不一致。',
  },
];

const PTC_SANDBOX_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先算清 15 份日志的账',
    tone: 'neutral',
    heading: '就算并发上限开到 10，用原生调用扫 15 份日志依然又慢又撑爆上下文',
    summary:
      '假设任务是“扫描 logs/ 下 15 份日志文件，找出报错次数最多的前 3 行”。即便用上 8.3 节的并发调度，原生 Tool Calling 仍绕不开两道硬瓶颈：',
    points: [
      {
        label: '多轮往返延迟叠高',
        text: '第 1 轮先调用 glob 拿到 15 个路径；第 2 轮并发读前 10 份；第 3 轮并发读后 5 份；第 4 轮模型再汇总作答。一次纯机械筛选被迫跑出 4 轮大模型推理。',
      },
      {
        label: '几万行一次性原始日志永久污染对话窗口',
        text: '这 15 份日志动辄数万行，但真正有用的只有最终统计出的 3 行结论。原生模式下，所有读回来的原始文本都会作为 tool_result 塞进对话历史，既烧输入费用又稀释模型注意力，甚至直接触发压缩。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness PTC 怎么做',
    tone: 'deepseek',
    heading: '切根注册表生成 TypeScript SDK，让模型写一段沙箱脚本一次筛完',
    points: [
      {
        label: '工具代码一行不改，入口收口为唯一 run_code',
        text: '把 8.2 节的根注册表从 native 换成 @deepseek-ai/dsh-tool-registry-ptc 后，模型工具表瞬间只剩 1 个独占入口 run_code，其余所有受管内置工具与外部 MCP 自动编译为沙箱里的 tools.* TypeScript SDK 声明。模型第 1 轮直接写出 6 行确定性代码：glob 列表 → Promise.all 并发读取 → 正则统计过滤 → inspect(top3)。==15 份原始日志全在沙箱内存中用完即扔，第 2 次推理只看见 3 行精炼结论即可作答==。',
      },
      {
        label: '独立 Node 子进程 + OS 文件沙箱 + Scoped REPL 跨轮留变量',
        text: '模型代码绝不在主进程 eval()，而是跑在套有当前 Session OS 文件沙箱的独立 Node 子进程中（V8 堆默认上限 512 MiB，禁用 eval / new Function / WebAssembly）。默认开启 persistent-in-memory（Scoped REPL）：第 1 轮 run_code 读完的 logs 数组会留在常驻子进程内存中，第 2 轮 run_code 可直接 logs.filter(...) 复用而无需重读磁盘，且专门支持跨轮重复 const 声明不报语法错误。进程若因策略变更或崩溃退出，会发出 state-lost 提醒模型重建变量。',
      },
      {
        label: '四项安全约束守住执行边界（审批、限额终止、输出过滤、工作区变更停机）',
        text: '① 权限与并发不降级：代码里每次调用 tools.* 都经控制通道回到宿主，分配 <parent>:ptc:<n> 子 ID，照常走权限确认、guard() 拦截、上限 10 并发池与写操作屏障；② 防死循环强行终止：按超时折算硬性总调用额度（默认每分钟 1,024 次 × 2 分钟超时 = 2,048 次），==超限时宿主不抛可被 try/catch 捕获的 JS 异常，而是直接走取消通道终止进程并返回 CODE_RUN_FAILED==；③ 双通道与 inspect() 过滤：工具返回结构化 value 供脚本计算，但脚本末尾 return 与表达式返回值默认丢弃（Node 原生 console 的 stdout/stderr 仍会被捕获），系统指引统一用 inspect(...) 精准挑选送回模型的内容（图片也返回轻量 Image 句柄，不 inspect 不消耗视觉 Token）；④ 切换工作区根目录时立刻停止后续排队调用，防止在旧目录误写。',
      },
    ],
  },
  {
    tag: '常见追问',
    tone: 'accent',
    heading: '既然都是写脚本，为什么不直接让模型跑一段 Bash / Shell 脚本代替 PTC？',
    summary:
      '两者的安全边界和可编排能力完全不在一个层级：',
    points: [
      {
        label: '细粒度工具审批边界不同',
        text: '普通 Shell 脚本一旦放行，脚本内部执行了哪些读写、删改或循环就脱离了工具级逐次审批与调用计数；而 PTC 脚本里的每一次 tools.* 调用都会回到宿主接受独立审批、guard() 拦截与 2,048 次硬上限监控。',
      },
      {
        label: '工具生态与数据形态不同',
        text: 'Shell 只能调用本机命令行，无法直接调用挂在宿主上的远程 MCP 服务（如 GitHub、监控、工单系统），也拿不到带 Schema 校验的结构化 JSON 对象与按需入窗的多模态 Image 句柄；PTC 能把本机文件、命令行与远程 MCP 无缝编排在同一段 TypeScript 流水线里。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '少步探索用原生并发，多文件扫描、批量聚合与跨 MCP 编排用 PTC',
    summary:
      '如果只需读两三个文件做局部修改，原生并发调用零脚本编写开销更直接；一旦涉及扫描几十个文件、批量拉取过滤远程 MCP 数据或需要把大量一次性中间产物留在上下文之外，PTC 在往返耗时、Token 成本与统计确定性上具备数量级优势。同一套沙箱底座在第 12 章还会把编排对象从“工具”进一步扩展为多子 Agent 并发任务（动态代码工作流 workflow-ptc / Dynamic Workflows），而面向任务规程封装的 Skills 按需挂载则在第 10 章拆解。',
  },
];

const PIPELINE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看核心分歧',
    tone: 'neutral',
    heading: '定位 Bug 后准备改文件、跑命令：前置钩子到底能不能改写调用参数？',
    summary:
      '一条工具调用绝不能直接拿模型吐出的原始参数去碰磁盘和终端。除了最基础的参数校验、权限审批和防输出撑爆外，两套系统在“前置扩展能不能改参”上走出了根本分叉：',
    points: [
      {
        label: '具体例子：模型发来 { path: "auth.ts" }',
        text: '团队常想在工具执行前挂一段自定义钩子，把相对路径自动改成绝对路径 { path: "/abs/auth.ts" }，或自动补上安全参数。这样在个人终端里定制非常灵活，但会留下一个工程隐患：模型记忆和审计日志里记着参数 A，底层实际执行的却是被改过的参数 B，事后排障复盘和离线确定性回放就会对不上账。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '允许 PreToolUse 钩子返回 updatedInput 改参，并行预检安全并设三级输出上限',
    points: [
      {
        label: '两阶段校验 + 并行预检与改参',
        text: '调用进来先过 Zod Schema 结构校验与类型强制转换，再过工具自定义 validateInput() 语义校验（如检查目标文件是否存在）。随后 PreToolUse 钩子与 Bash 安全分类器并行启动以减少等待，且钩子与权限决策均允许返回 updatedInput 替换本次调用参数。',
      },
      {
        label: '8 来源拒绝优先 + 三级输出防爆窗',
        text: '权限系统汇总用户、项目、本地、命令行、企业策略、临时会话等 8 个来源，严格执行“拒绝 > 询问 > 允许”，并记录连续拒绝次数自动注入引导提示防死循环。输出控制设三道硬上限：单条超 50,000 字符写入本地文件只保留开头预览；单条硬上限 100,000 Token（约 400KB）；单条用户消息内所有并发工具结果聚合不超过 200,000 字符（防止 10 个并发工具各自返回 4 万字合力撑爆本轮）。运行时异常不崩主循环，一律转为带 is_error 的可读文本，最后分成功（PostToolUse）与失败（PostToolUseFailure）触发双后置钩子。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '准备、执行、收尾三阶段（5 道关卡）：入参只读冻结，审批后再加单向否决守卫',
    points: [
      {
        label: '阶段 1（prepare，按序串行）：deepFreeze 冻结参数 + 审批 + guard() 硬限制',
        text: '参数进入流水线立刻深拷贝并 deepFreeze() 冻结为只读，严禁前置扩展改写参数，确保日志、界面展示与底层执行 100% 一致。随后经过两道权限关卡：关卡 1（tools/pre-execute）负责可配置的 allow / deny / ask 审批；关卡 2（ctx.tools.guard()）排在常规审批之后，==只能返回拒绝理由或弃权、没有 allow 返回值——即便开启全自动免审模式也无法绕过==（例如子 Agent 交完结构化结果后立刻拦截后续排队调用）。',
      },
      {
        label: '阶段 2（dispatch，并发）与阶段 3（complete，按序）：双通道产出与只读事件通知',
        text: '关卡 3（tools/execute）作为中间件包装层挂载独立超时与重试插件，执行后同时产出原始 JSON value（供 PTC 脚本处理）与渲染图文 content（供模型阅读）。关卡 4（tools/post-execute）按原序执行大结果存盘溢写、重复调用提醒，并支持通过 block 将成功结果改写为错误反馈；关卡 5（tools/result）在结果冻结后以只读方式通知日志与监控插件，监听插件报错不影响主流程。',
      },
      {
        label: '协作式取消：精确区分“未执行”还是“执行中途被取消”',
        text: '流水线融合用户取消信号与超时信号交给工具本体，不直接 Promise.race 弃置后台进程。若取消发生在进入 execute 之前，返回 ABORTED_BEFORE_DISPATCH（明确无副作用）；若已进入 execute 中途被取消，必须等待工具完成清理并停稳（drain），即便在取消前返回了成功值也强制标记为 ABORTED，提醒模型操作可能仅部分落盘。',
      },
    ],
  },
  {
    tag: '排障必看',
    tone: 'accent',
    heading: '在日志或流里看到 tool_use / tool_call，就能确定文件已经读过了吗？',
    summary:
      '不能。assistant 消息里的 tool_use / tool_call 只代表模型发出了“调用意图”，离“文件已被读出且正文进入上下文”之间隔着多道可能拦截或改写结果的关口：',
    points: [
      {
        label: '① 执行前就被丢弃或拦下',
        text: '模型流式吐出 tool_use 时若半路取消或断线，可能尚未落盘执行（DeepSeek Harness 会直接丢弃未提交调用）；进入流水线后，也可能在 Schema 校验、ToolStep 热更新引用核对、权限规则、PreToolUse 钩子、guard() 守卫或人工审批处被拒，根本未触及磁盘。',
      },
      {
        label: '② 执行失败或结果并未完整送达',
        text: '真正执行时可能遇文件不存在、无权限、超时，或在 Claude Code 同批调用中因兄弟 Bash 命令失败被级联中止；即便执行成功，超大文件也可能被截断存盘只剩开头预览，或命中 Claude Code 的 readFileCache 返回 file_unchanged 占位标记。排障时只能以配对的 tool_result（未报错且含有效正文）作为是否读到的唯一依据。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '个人终端看重灵活纠偏可允许钩子改参；多端审计与离线回放优先冻结入参配单向守卫',
    summary:
      '如果目标是个人开发命令行，允许前置钩子改参能快速实现路径补全与本地自动化；如果平台强调全链路审计对账、离线确定性回放以及全自动模式下的硬安全底线，只读冻结入参并配单向否决守卫更稳妥。',
  },
];

const TOOL_RESULT_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '1. 结果怎么回传',
    tone: 'accent',
    heading: '不只是返回一段字符串：空输出处理、保留原始数据与错误转文本',
    summary:
      '工具执行完之后，结果并不会直接原样塞回对话历史。在放进上下文之前，框架要先处理空输出、报错格式，以及“给脚本用”和“给模型看”的区别：',
    points: [
      {
        label: '空输出不能直接留空（Claude Code inc-4586）',
        text: '静默成功的 Shell 命令或返回空数组（content: []）的 MCP 工具很常见。如果把空的 tool_result 原样放在请求末尾，部分模型会误以为本轮已经结束、输出 0 个字直接停掉。因此 Claude Code 在收到结果时先检查是否为空字符串或纯空白块，==为空时补一句默认提示 (<toolName> completed with no output)，确保模型始终有内容可以继续往下推理==。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码模式"
            badgeTone="claude"
            label="空输出处理：防止空 tool_result 触发模型提前结束本轮"
          >
            <MarkdownCodeBlock
              title="src/utils/toolResultStorage.ts（空结果处理）"
              language="ts"
              code={`if (isToolResultContentEmpty(content)) {
  // ✅ 静默成功命令 / 空数组 MCP 返回，补一句短提示防模型误判本轮结束
  return {
    ...toolResultBlock,
    content: \`(\${toolName} completed with no output)\`,
  };
}`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '同时保留原始 JSON 数据和给模型看的文本/图片（DeepSeek Harness）',
        text: '在 DeepSeek Harness 里，工具执行后会同时保留两份数据：一份是原始 JSON 对象（value），供 PTC 沙箱里的代码直接按字段筛选统计；另一份是排版好的文本和图片块（content），发给大模型阅读。工具执行出错时，一律转成带 is_error 的普通文本结果返回给模型，不抛出未捕获异常中断主循环。',
      },
    ],
  },
  {
    tag: '2. 两层大小控制',
    tone: 'neutral',
    heading: '结果太大怎么办：先在工具内部截断，再由框架统一存成文件',
    summary:
      '排查线上报错时，一条 grep 或日志查询动辄返回几万行。生产系统不会只靠一处硬切，而是分成“工具自己先截断”和“框架统一存文件”两层：',
    points: [
      {
        label: '第 1 层：工具内部先截断（如 DeepSeek Harness 的 dsh-output-retention）',
        text: '数据还没离开工具就先控住内存和返回长度，并记录省掉了多少：列表类工具（glob / grep）用 ItemRetainer 只保留前 N 条，同时把后面一共省略了多少条数清楚；命令输出和网页抓取（bash / web_fetch）用 TextRetainer 按字节保留开头、结尾或首尾两段，并在切口自动修剪不完整的字符字节，避免把中文或表情符号切坏导致乱码；而 read 单独走 offset / limit 按行分页，不套用通用截断。',
        example: (
          <CodeExampleFold
            badge="DSH 源码示例"
            badgeTone="deepseek"
            label="ItemRetainer 与 TextRetainer：按上限截断并统计省略数量"
          >
            <MarkdownCodeBlock
              title="@deepseek-ai/dsh-output-retention"
              language="ts"
              code={`// 1. 列表类工具（glob / grep）：保留前 N 项，同时数清后面一共省了多少条
const list = new ItemRetainer<{ path: string }>({ kind: 'head', maxItems: 200 });
for await (const entry of candidates) list.push(entry);
const { items, omitted } = list.finish();

// 2. 字节流工具（bash / web_fetch）：只留头尾两段，切口自动修剪残缺 UTF-8 字符
const stream = new TextRetainer({ kind: 'headTail', headBytes: 8_192, tailBytes: 8_192 });
child.stdout.on('data', (chunk: Buffer) => stream.push(chunk));
const { text, omittedBytes } = stream.finish();`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '第 2 层：框架统一把大结果存成文件',
        text: '当发给模型的结果依然太大时，==绝不直接丢掉后半段内容，而是把完整原文存进当前会话的私有文件，对话里只放预览、文件路径和读取提示==；模型真需要某几行细节时，自己调 read（带 offset / limit）或 grep 去查这个文件。如果磁盘满或没权限导致写文件失败，则记一条警告并直接保留原始结果，不丢掉已经查出来的数据。',
      },
    ],
  },
  {
    tag: '3. 两家真实实现',
    tone: 'accent',
    heading: 'Claude Code 的三个大小上限 vs DeepSeek Harness 的文字图片共用上限',
    points: [
      {
        label: 'Claude Code',
        tone: 'claude',
        text: '在 src/utils/toolResultStorage.ts 与 constants/toolLimits.ts 中设了三个上限：单条结果默认超过 50,000 字符就存文件（单个工具可以调小，也可以设成 Infinity 关闭这项限制）；单条最大上限 100,000 Token（约 400KB）；以及==同一条用户消息里多个并发工具的结果加起来不能超过 200,000 字符（防 10 个并发工具各自返回 4 万字合力撑爆本轮，超过时优先把最大的几条存成文件直到降回上限内）==。完整原文以不覆盖已有文件的方式（wx 模式）存进 <sessionId>/tool-results/<tool_use_id>.txt（数组内容存 .json），对话里换成 <persisted-output> 包裹的路径和前 2,000 字节预览；包含图片的结果跳过存文件，原样传给模型。',
      },
      {
        label: 'DeepSeek Harness',
        tone: 'deepseek',
        text: '把大结果存文件拆成 3 个独立包：存储接口（dsh-spill）、本地文件存储（dsh-spill-local）和裁剪策略插件（dsh-spill-policy，挂在 tools/post-execute）。策略按 maxInlineTokens 把文字估算 Token 和当前模型的图片 Token 占用合并计算；超过上限时，扣掉提示语后首尾各留一半、中间用 [...] 省略（查报错日志时能直接看到末尾堆栈）。图片不复制进文本文件，而是单独存进附件存储，只在结果文件里记下附件路径（模型先用 read 找到路径，再调 read_image 看图）；策略自动跳过 read 工具本身，防止“用 read 读结果文件又触发存文件”的死循环；PTC 子调用依然把完整 value 交给脚本，只对发给模型和写入日志的副本做长度裁剪。',
      },
      {
        label: '安全保存与定期清理（dsh-spill-local）',
        text: '工具结果里经常包含线上日志和业务数据，不能随便丢在公共临时目录。dsh-spill-local 把文件存在仅当前用户可读写的 0700 目录 <root>/session-<hash>/<random>-<safeName> 下，对文件名里的特殊字符和 .. 做转义防路径穿越，用 open(path, "wx", 0o600) 创建文件防符号链接把数据写到错误路径，并在进程启动时异步清理超过 cleanupPeriodDays（默认 30 天）的旧文件。',
        example: (
          <CodeExampleFold
            badge="正解 vs 反例"
            badgeTone="success"
            label="大结果存文件留首尾预览和读取路径 vs 直接硬切字符串丢掉后半段"
          >
            <CodeCompareRow
              goodTitle="正解：原文存私有文件 + 留首尾预览 + 给出读取方式"
              goodCode={`// ✅ 原文存进会话私有文件（0700 目录 + wx 0o600）
const ref = await spillStore.saveText({
  owner: { sessionId },
  suggestedName: 'query_service_logs.txt',
  content: fullOutput,
});

// ✅ 对话里留开头和结尾关键段落，并告诉模型怎么按需去读完整文件
return \`\${headPreview}\\n\\n[...]\\n\\n\${tailPreview}\\n\\n\` +
  \`(Omitted \${omittedBytes} bytes. Full output saved to: \${ref.locator}. \` +
  \`Use read with offset/limit, or grep this path to search within it.)\`;`}
              badTitle="反例：直接 slice 硬切丢弃正文，模型看不到末尾报错"
              badCode={`// ❌ 直接硬切前 4000 字符，后半段真正的报错堆栈永久丢失
if (fullOutput.length > 4000) {
  return fullOutput.slice(0, 4000) + '\\n...truncated';
}
// ❌ 也没保存文件：模型看不全时只能反复重跑同一个命令，白烧 Token`}
            />
          </CodeExampleFold>
        ),
      },
    ],
  },
  {
    tag: '4. 保住前缀缓存',
    tone: 'neutral',
    heading: '存文件之后最容易踩的坑：历史占位文本只要变了一点点，整段缓存就会失效',
    summary:
      '不少团队做了大结果存文件之后，发现前缀缓存命中率反而掉了。原因往往不是存文件本身，而是后面几轮又重新算了一遍旧结果的占位文本：',
    points: [
      {
        label: '为什么历史占位文本不能重算',
        text: '前缀缓存要求历史消息逐字节完全一致。如果下一轮重新判断“哪些旧结果该存文件”，或者升级代码改了一句提示语模板、文件大小格式，哪怕历史消息里某一条占位文本多了一个空格，它后面几十万 Token 的缓存都会瞬间失效。',
      },
      {
        label: 'Claude Code 的做法：用 ContentReplacementState 记下每次决定不再改动',
        text: '每条会话维护一份 ContentReplacementState（seenIds 集合 + replacements: Map<toolUseId, 精确占位文本>），并作为 ContentReplacementRecord 写进会话记录持久化。==一条结果一旦判断过，留原文还是换预览的决定就固定下来不再重算；重启恢复会话或 Fork 子 Agent 时直接查表填回当年一模一样的占位文本==，既不再读磁盘，也能保证历史前缀逐字节不变。',
        example: (
          <CodeExampleFold
            badge="Claude Code 源码结构"
            badgeTone="claude"
            label="ContentReplacementState：记下每次替换文本，恢复会话与 Fork 原样重放"
          >
            <MarkdownCodeBlock
              title="src/utils/toolResultStorage.ts（保住前缀缓存的状态记录）"
              language="ts"
              code={`export type ContentReplacementState = {
  // 已判断过的结果 ID：不管当时留了原文还是存了文件，后续轮次一律不再重判
  seenIds: Set<string>;
  // 已存文件 ID → 当时发给模型的逐字节精确占位文本（直接查表重放，不再读磁盘）
  replacements: Map<string, string>;
};

// 持久化进会话记录：重启 resume 或 Fork 共享缓存的子 Agent 时原封不动重建
export type ContentReplacementRecord = {
  kind: 'tool-result';
  toolUseId: string;
  replacement: string;
};`}
            />
          </CodeExampleFold>
        ),
      },
      {
        label: '与第 07 章（7.5 渐进式压缩与旧结果清理）的分工',
        text: '本节讲的是“工具刚执行完那一刻”的结果整理、截断与存文件，只处理追加在对话末尾的新结果；多轮之后历史旧结果逐渐过时、需要无费用清理或通过 cache_edits 在热缓存里删旧内容的机制，见第 07 章 7.5 节。',
      },
    ],
  },
];

const CROSS_ENV_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先分清三个层级',
    tone: 'neutral',
    heading: '本机沙箱、本地 Git Worktree 与跨主机远端验证，解决的是三件不同的事',
    summary:
      '修好登录 Bug 后要跑验证，很多人容易把“开沙箱”“开 Worktree”“上远端测试机”混在一起。先按代码实际运行的机器把边界划清楚：',
    points: [
      {
        label: '层级 1 · 本机进程沙箱（仍在开发者本机）',
        text: '代码和测试命令依然在本机执行，只是在命令外层套一层操作系统隔离（macOS Seatbelt / sandbox-exec、Linux bwrap 与 Landlock、Windows ACL 受限令牌），按只读或仅允许写入当前工作区收紧边界，防止测试命令误删宿主目录或随意联网。',
      },
      {
        label: '层级 2 · 本地 Git Worktree（仍在开发者本机）',
        text: '解决的是“想在本机并行改多个分支、跑本地测试，但不想污染主工作区”。以 Claude Code 为例，它在 .claude/worktrees/<slug> 下新建独立工作目录、校验 slug 防止 .. 路径逃逸，并支持通过配置（worktree.symlinkDirectories）软链接主仓库的 node_modules 等大目录避免磁盘翻倍。它依然依赖本机系统和本机环境，并不是换机器验证。',
      },
      {
        label: '层级 3 · 跨主机远端验证（真正切到远端测试机或云端容器）',
        text: '当本机缺少目标 Linux 环境、内网测试库或必须进入隔离容器跑最终验证时，工具调用就必须真正落到另一台主机上。正是在这一层，两套系统走出了两条截然不同的架构路线。',
      },
    ],
  },
  {
    tag: 'Claude Code 怎么做',
    tone: 'claude',
    heading: '整套 Agent 会话迁到远端执行，本地只留控制前端与鉴权代理',
    points: [
      {
        label: 'SSH 远端会话（探测 → 自动部署 → 反向鉴权隧道）',
        text: '连上远端测试机时，Claude Code 并不是让本地工具隔空读写远端，而是先把远端探测一遍（probeRemote）：如果远端没装或版本不匹配，直接下发对应架构的二进制（deployBinary）。接着在本地启动 SSHAuthProxy，==用 ssh -R 反向转发 Unix Socket（Windows 用 TCP），让模型 API 凭据始终留在本地不落远端磁盘==；随后直接在远端拉起完整的 claude 进程以 stream-json 通信。远端上的 Read、Edit、Bash 依然原生直连磁盘，本地终端只做流式渲染和交互控制。',
      },
      {
        label: '云端远端环境 CCR（WebSocket 收流 + 远程审批桥接）',
        text: '需要彻底脱离本机时，整段会话直接托管到云端容器。本地通过 SessionsWebSocket 接收流式消息、用 HTTP POST 发送用户输入；远端触发敏感操作需要确认时，通过 control_request 与 control_response 协议把权限弹窗桥接回本地确认，确认后再由云端继续执行。',
      },
    ],
  },
  {
    tag: 'DeepSeek Harness 怎么做',
    tone: 'deepseek',
    heading: '主循环与日志留在本机，靠三层能力接口（Seam）切换远端后端',
    points: [
      {
        label: '三层解耦 + 验签单文件 Helper（防篡改、隔离流、不重放）',
        text: '底层能力严格拆为“抽象接口（ctx.fs / ctx.subprocess / ctx.sandbox）— 后端实现 — 面向模型的消费工具”三层。把底层后端实现从 *-local 切换为 fs-ssh / subprocess-ssh / sandbox-ssh，上层 read、edit、bash、LSP 与 PTC 无需改动一行代码即可在远端主机运行，而 Harness 主循环、模型传输与 Session 日志全部留在本机。远端只需部署无 Node 依赖的单文件 ssh-helper-runtime：建连前强制校验 SHA-256 摘要（helperHash），OpenSSH 启用 BatchMode、严格校验主机密钥并禁用 Agent 转发；管理 RPC 走主连接，每条 stdin/stdout/stderr 走独立转发 Unix Socket 并用随机 256 位 TLS 预共享密钥认证；远端带 30 秒心跳租期超时自动清理，且断连时如实报错、绝不自动重连重放以免重复写入。',
      },
      {
        label: '多主机切换与防静默回退（明确拦截不兼容工具）',
        text: '显式组合实验插件 dsh-tool-environment 后，可在同一会话按 switch（change_host 工具或宿主选择）、parameter（工具附加 host 参数）或 prefix（按主机生成前缀工具）三种方式切换主机。工具流水线在准备阶段先解析目标主机：==未适配远端的工具会在策略检查前直接报 ENVIRONMENT_UNSUPPORTED 拦截，绝不静默退回本机误改宿主文件==；一旦会话使用过本地 worktree，change_host 会直接返回 HOST_SWITCH_AFTER_WORKTREE 禁止再切主机，防止本地与远端路径混淆。远端命令若处于受限沙箱模式且远端缺少 bwrap 等 runner，同样直接报 SANDBOX_UNAVAILABLE 拒绝在无沙箱保护下运行。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '看重远端原生低延迟选“整套会话迁移”；需要本地统一日志与多底座复用选“三层接口解耦”',
    summary:
      '把整个 Agent 迁去远端实现简单、工具零抽象开销，前提是远端机器能部署完整运行环境；把主循环留在本机、通过三层接口替换远端后端则能保证本地事件日志与凭据完全集中，适合多端统一管控或远端环境受限的场景。',
  },
];

const MCP_GOVERNANCE_INSIGHTS: VolumeTwoInsight[] = [
  {
    tag: '先看接入方案',
    tone: 'accent',
    heading: '按外部服务运行位置，MCP 接入分为三类传输与编排方案',
    summary:
      '修完代码验证通过后，Agent 还要连接 GitHub 提变更、去监控平台查指标。MCP 协议本身并不限定只有一种连法，两套系统按部署形态提供了三类接入方案：',
    points: [
      {
        label: '方案 1 · 本地子进程（stdio）',
        text: 'Claude Code 与 DeepSeek Harness 均支持。宿主直接拉起本地命令行子进程，通过标准输入输出交换 JSON-RPC 消息，零网络延迟，适合本地代码库、数据库客户端或个人工具。DeepSeek Harness 在拉起子进程前会自动清洗宿主环境变量，避免把本地密钥意外透传给外部子进程。',
      },
      {
        label: '方案 2 · 远端网络服务（Streamable HTTP / SSE / WebSocket）',
        text: '用于连接部署在内网或云端的共享 MCP 服务。DeepSeek Harness 将网络传输统一收口为最新的 Streamable HTTP 标准；Claude Code 则同时覆盖 Streamable HTTP、旧版 SSE 流式传输与双向 WebSocket，以兼容存量生态服务。',
      },
      {
        label: '方案 3 · 生态专用集成与运行时动态管理',
        text: '针对复杂宿主集成，Claude Code 额外提供进程内 SDK 传输（sdk）、IDE 扩展专用通道（sse-ide / ws-ide）与云端代理（claudeai-proxy），合计 6 种底层传输、8 种服务端配置；DeepSeek Harness 则在静态单台配置（dsh-mcp-client）之上提供 mcp-manager 管理插件，支持在运行期动态增删改与启停单台服务器而无需重启主进程。',
      },
    ],
  },
  {
    tag: '五道生产防护',
    tone: 'neutral',
    heading: '接入几十个外部 MCP 服务时，必须逐一落地的 5 道防护关口',
    summary:
      '协议连通只是起点。生产环境接入大量第三方服务后，必须逐一补齐准入、重名、上下文溢出、凭据泄密与断线五类防护，两套系统的具体落地如下：',
    points: [
      {
        label: '防护 1 · 准入审批与越权拦截（防恶意仓库配置投毒）',
        text: 'Claude Code 划分 7 层配置作用域，==代码仓库自带的项目级 .mcp.json 不会静默启动，必须先经用户显式审批通过==；企业管理员还可通过 managed-mcp.json 配合 allowedMcpServers / deniedMcpServers 按名称、命令或 URL 强制封禁。DeepSeek Harness 则让所有 MCP 工具统一经过 ctx.tools 的权限审批与不可绕过的 guard() 守卫，并对服务器注入的 instructions 设 32KB（maxInstructionBytes）字节上限，超限直接拒连。',
      },
      {
        label: '防护 2 · 命名隔离与冲突拒收（防重名顶替内置工具）',
        text: '两套系统都用 mcp__<服务名>__<工具名> 隔离多服务重名。Claude Code 在组装工具池时让内置工具分区排前并通过去重保留内置优先，杜绝外部工具覆盖核心工具；DeepSeek Harness 则强制用本地配置名作前缀、绝不信任远端汇报的 serverInfo.name，遇非法字符或超长规范化时追加 12 位 SHA-256 哈希防碰撞，且服务器返回重复工具名或与现有工具冲突时会整批拒收。',
      },
      {
        label: '防护 3 · 按需加载与输出截断（防多工具与大返回撑爆窗口）',
        text: 'Claude Code 复用 8.2 节的 defer_loading + ToolSearch 机制按需展开低频 MCP 工具，并对单条 MCP 输出设默认 25,000 Token 上限，超限就地截断，图片块会先压缩再塞进剩余预算。DeepSeek Harness 支持按单台服务器开启 toolLoading: on-demand，开局只在系统提示词放精简目录（每条摘要上限 160 字）并暴露 mcp__<服务名>__load_tools，模型需要哪个再加载哪个，且只对当前 Agent 生效、不污染子 Agent 或 Fork 会话。',
      },
      {
        label: '防护 4 · 鉴权流程、环境清洗与凭据脱敏（防密钥进日志或对话）',
        text: 'Claude Code 内置 OAuth 2.0 + PKCE（Token 存 macOS Keychain 自动轮换）以及面向企业身份源的 XAA（OIDC 跨应用一次登录多 MCP）。DeepSeek Harness 叠加三道防泄密措施：stdio 启动前先通过 scrubbedParentEnv() 剥离所有匹配 KEY/PASSWORD/SECRET/TOKEN 及 DSH_* 的宿主环境变量；使用 ${credential:REF} 模板或 OAuth 时，将解析过及历史轮换过的全部密钥（含 URL 编码形态）在错误诊断与 MCP isError 返回文本中自动替换为 [redacted]；OAuth 请求强制 HTTPS（回环除外）并拒绝重定向。',
      },
      {
        label: '防护 5 · 断线退避重连与整批原子替换（防残缺工具集与重复副作用）',
        text: 'Claude Code 对远程传输（HTTP / SSE / WS）启用指数退避重连（1 秒起、上限 30 秒，最多 5 次；stdio 与 sdk 不自动重连），并通过 HTTP 404 与 JSON-RPC -32001 识别会话过期。DeepSeek Harness 对 stdio 与 Streamable HTTP 均提供 500 毫秒起、上限 30 秒、最多 10 次的指数退避重连与默认 60 秒单次超时；刷新工具列表坚持“整批原子替换”（拉取失败保留上一版清单，冲突则整体回滚），且会话过期后只对明确未执行的被拒请求重发一次，正在等待应答的直接报 MCP_CONNECTION_CLOSED 绝不盲目重放。',
      },
    ],
  },
  {
    tag: '怎么选',
    tone: 'neutral',
    heading: '快速对接复杂个人/团队生态看重协议覆盖与仓库审批；平台化多端治理优先收口传输并补齐环境清洗与脱敏',
    summary:
      '面向开发者终端快速对接各类 IDE、旧版 SSE 与企业 OIDC，Claude Code 的宽协议覆盖和 7 层作用域审批非常实用；面向平台底座统一托管多台服务，DeepSeek Harness 的协议收口、宿主环境变量清洗、错误脱敏与整批原子替换更利于把稳定性与审计风险压到最低。',
  },
];

const CHAPTER_ROADMAP = [
  {
    code: '8.1',
    sectionId: 'sec-tool-design-validation',
    name: '编写与入参校验',
    desc: '写清 Schema、注册期拦错、运行期两层校验与纠偏',
  },
  {
    code: '8.2',
    sectionId: 'sec-tool-registry',
    name: '发现与保前缀缓存',
    desc: '七八十个工具分区排序、按需展开与热更新快照',
  },
  {
    code: '8.3',
    sectionId: 'sec-concurrency-barrier',
    name: '并发调度与写屏障',
    desc: '只读工具流式抢跑或并发池，遇写操作独占保序',
  },
  {
    code: '8.4',
    sectionId: 'sec-ptc-sandbox',
    name: 'PTC 沙箱批量筛选',
    desc: '用一段沙箱脚本筛完 15 份日志，省掉多轮往返',
  },
  {
    code: '8.5',
    sectionId: 'sec-execution-pipeline',
    name: '单次调用流水线',
    desc: '钩子改参 vs 冻结入参、守卫拦截与协作式取消',
  },
  {
    code: '8.6',
    sectionId: 'sec-tool-result-handling',
    name: '大结果整理与存盘',
    desc: '空输出兜底、大结果存文件留预览并锁定缓存前缀',
  },
  {
    code: '8.7',
    sectionId: 'sec-cross-env',
    name: '跨环境与远端验证',
    desc: '本机沙箱、Worktree、整套远端迁移 vs 接口解耦',
  },
  {
    code: '8.8',
    sectionId: 'sec-mcp-governance',
    name: 'MCP 接入与五道防护',
    desc: '三类传输接入，守住准入、重名、爆窗、脱敏与重连',
  },
];

export function P03ToolsView() {
  const handleJumpSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full space-y-14">
      {/* Chapter-wide 8-stage orientation map (placed before 8.1 so each section figure stays focused) */}
      <div className="surface-outer p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <p
            className="text-sm font-bold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            全章总览：围绕一次“排查登录报错并远端验证”任务，工具系统依次要过哪 8 道关？
          </p>
          <span
            className="text-xs font-medium"
            style={{ color: 'var(--color-text-muted)' }}
          >
            点击卡片直达对应小节
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CHAPTER_ROADMAP.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => handleJumpSection(item.sectionId)}
              className="group rounded-xl bg-[var(--color-bg-nested)] p-3 text-left transition-colors hover:bg-[var(--color-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <div className="mb-1 flex items-center gap-2">
                <span
                  className="font-mono-num inline-flex h-5 items-center rounded-full px-2 text-[11px] font-bold"
                  style={{
                    color: 'var(--color-accent)',
                    backgroundColor: 'var(--color-accent-soft)',
                  }}
                >
                  {item.code}
                </span>
                <span
                  className="truncate text-[13px] font-bold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {item.name}
                </span>
              </div>
              <p
                className="text-[12px] leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {item.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      <VolumeTwoSection
        id="sec-tool-design-validation"
        numberLabel="8.1"
        shortLabel="工具编写、参数校验与稳定调用"
        title="从单个工具立住第一关：工具应该怎么写？注册错了怎么拦？调用入参又如何两层校验并稳定自纠？"
        lead="在谈几十个工具并发、沙箱和远端执行之前，先把单个工具的闭环跑稳：划清哪些定义发给模型、哪些代码留在宿主，把错误 Schema 拦在启动注册期，并在调用期用“结构 + 业务”两层校验把每次出错转化为模型可自主修正的信号。"
        isFirst
        figure={<ToolDesignValidationSvg />}
        insights={TOOL_DESIGN_INSIGHTS}
        footer={
          <div className="space-y-3 pt-1">
            <p
              className="text-[13.5px] leading-[1.78]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              <strong style={{ color: 'var(--color-text-primary)' }}>
                谁来执行下面的校验与函数代码？
              </strong>
              不是大模型——发给大模型的只有 name、description、parameters Schema（以及框架拼进 System Prompt 的 guidance）；validateInput、isConcurrencySafe、execute 和 output.render 全部留在你的宿主程序（Agent Runtime）里，由宿主在收到模型的调用 JSON 后按顺序自动执行。
            </p>
            <CodeExampleFold
              badge="完整范本"
              badgeTone="success"
              label="queryServiceLogsTool.ts（整合 8.1 全部规范的完整生产工具代码）"
            >
              <MarkdownCodeBlock
                title="queryServiceLogsTool.ts（完整生产工具范本）"
                language="ts"
                caption="整合了扁平参数、enum、additionalProperties: false、边界描述、Fail-Closed 安全声明、两层校验、output.schema、strict 与 aliases"
                code={COMPLETE_TOOL_EXAMPLE_CODE}
              />
            </CodeExampleFold>
          </div>
        }
      />

      <VolumeTwoSection
        id="sec-tool-registry"
        numberLabel="8.2"
        shortLabel="工具多了怎么办：保缓存、按需展开与热更新一致"
        title="开场接入七八十个工具：怎么保住前面的前缀缓存、按需展开低频工具，还不怕热更新参数错配？"
        lead="单个工具写稳之后，很快会面临数量膨胀。当环境里挂了七八十个内置与外部 MCP 工具，全部塞进请求会立刻撞上开局占满上下文、前缀缓存失效与热更新参数错配三道难题。"
        figure={<ToolRegistryDiscoverySvg />}
        insights={REGISTRY_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-concurrency-barrier"
        numberLabel="8.3"
        shortLabel="并发调度、独占屏障与保序提交"
        title="一轮发出多个读写混合调用：怎么把等待耗时压下来，同时保证写操作不乱序、不读旧文件？"
        lead="工具清单理顺后，Agent 开始批量读源码、改文件。这一节用同一组 4 个读写混合调用对比两条调度路线：Claude Code 的流式抢跑，以及 DeepSeek Harness 落盘后的有界并发池与独占屏障。"
        figure={<ConcurrencyBarrierSvg />}
        insights={CONCURRENCY_BARRIER_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-ptc-sandbox"
        numberLabel="8.4"
        shortLabel="编程式工具调用（PTC）与沙箱约束"
        title="要扫 15 份日志找出报错最多的 3 行：怎么用一段沙箱代码把多轮往返和数万行原文压掉？"
        lead="就算只读并发跑得再快，原生 Tool Calling 仍要反复往返大模型并把原始日志全灌进上下文。这一节拆透 DeepSeek Harness 的 PTC 编程式工具调用、Scoped REPL 跨轮留变量以及 4 项安全约束。"
        figure={<PtcSandboxSvg />}
        insights={PTC_SANDBOX_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-execution-pipeline"
        numberLabel="8.5"
        shortLabel="单次调用流水线、参数约束与取消语义"
        title="准备改文件、跑命令：一次工具调用进门后要过哪些保护关口，前置钩子该不该改写参数？"
        lead="参数填错了怎么拦、高危命令谁来审、输出太大怎么控、用户点停止怎么收尾？更重要的是——允许钩子改写参数还是入参只读冻结，直接决定了灵活性与审计对账能力。"
        figure={<ToolExecutionPipelineSvg />}
        insights={PIPELINE_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-tool-result-handling"
        numberLabel="8.6"
        shortLabel="工具结果处理：大结果存文件、图文上限与缓存稳定"
        title="工具执行完之后：空输出怎么处理、结果太大怎么存成文件、多个并发结果合起来太长怎么办，又怎么不破坏前缀缓存？"
        lead="一次工具调用并没有在 execute 返回那一刻结束。把结果安全放回对话历史，还要处理好空输出、工具内部截断、大结果存文件、文字和图片共用 Token 上限，以及固定历史占位文本不破坏前缀缓存。"
        figure={<ToolResultStorageSvg />}
        insights={TOOL_RESULT_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-cross-env"
        numberLabel="8.7"
        shortLabel="跨环境执行与远端验证"
        title="修完代码后怎么隔离验证：是本机开 Worktree，还是切到远端测试机？"
        lead="登录 Bug 改完后，验证环境往往不止本机一个目录。先划清本机沙箱、本地 Worktree 与跨主机远端验证三档边界，再看两套系统如何把工具执行安全切到远端主机。"
        figure={<CrossEnvExecutionSvg />}
        insights={CROSS_ENV_INSIGHTS}
      />

      <VolumeTwoSection
        id="sec-mcp-governance"
        numberLabel="8.8"
        shortLabel="MCP 生态接入与五道生产防护"
        title="接入 GitHub、监控等外部 MCP 服务：有哪几种接入方案，生产环境必须设哪 5 道防护？"
        lead="代码验证通过后，Agent 还要连上外部平台提变更、查指标。MCP 统一了协议，但真正进入生产使用，必须先按部署形态选对接入方案，再把准入、重名、爆窗、泄密与断线 5 道防护全部落到位。"
        figure={<McpGovernanceSvg />}
        insights={MCP_GOVERNANCE_INSIGHTS}
      />
    </div>
  );
}
