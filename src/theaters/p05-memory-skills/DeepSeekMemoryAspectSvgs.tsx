import { useId } from 'react';

export type DeepSeekMemoryAspectId =
  | 'memory-boundary'
  | 'session-query'
  | 'skill-catalog'
  | 'preset-generation';

interface AspectSvgProps {
  aspectId: DeepSeekMemoryAspectId;
  className?: string;
}

export function DeepSeekMemoryAspectSvg({
  aspectId,
  className = 'h-auto w-full max-w-[620px] select-none lg:h-full lg:w-auto lg:max-w-full',
}: AspectSvgProps) {
  const uid = useId().replace(/:/g, '');
  const arrowId = `dsh-mem-asp-arrow-${uid}`;
  const brand = 'var(--color-brand-deepseek)';
  const brandSoft = 'var(--color-brand-deepseek-soft)';

  return (
    <svg
      viewBox="0 0 640 520"
      className={className}
      role="img"
      aria-label={`DeepSeek Harness 记忆与技能切面结构图：${aspectId}`}
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill={brand} />
        </marker>
      </defs>

      {aspectId === 'memory-boundary' && (
        <g>
          {/* Top Zone: What the Kernel Keeps */}
          <rect
            x={20}
            y={18}
            width={600}
            height={146}
            rx={24}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={44} fontSize="12.5" fontWeight={700} fill={brand}>
            内核边界之内 · 只守两件通用基础设施
          </text>
          <text x={602} y={44} textAnchor="end" fontSize="10" fontWeight={600} fill="var(--color-text-secondary)">
            刻意不建 packages/memory/
          </text>

          <rect x={36} y={62} width={274} height={84} rx={16} fill="var(--color-bg-nested)" />
          <text x={173} y={90} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            1. 不可变原始 Session Log + FTS5
          </text>
          <text x={173} y={112} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            精确留存所有对话与工具原始事实
          </text>
          <text x={173} y={130} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            不受 /compact 影响 · 零外部数据库依赖
          </text>

          <rect x={330} y={62} width={274} height={84} rx={16} fill="var(--color-bg-nested)" />
          <text x={467} y={90} textAnchor="middle" fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            2. 标准 MCP 与插件扩展接口
          </text>
          <text x={467} y={112} textAnchor="middle" fontSize="10.5" fill="var(--color-text-secondary)">
            按需接入外部记忆服务或业务插件
          </text>
          <text x={467} y={130} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            不绑死 Embedding、向量库与遗忘算法
          </text>

          {/* Dashed Boundary Line */}
          <line x1={32} y1={186} x2={608} y2={186} stroke="var(--color-border-strong)" strokeWidth={1.2} strokeDasharray="6 4" />
          <rect x={210} y={175} width={220} height={22} rx={11} fill="var(--color-bg-nested)" />
          <text x={320} y={190} textAnchor="middle" fontSize="10.5" fontWeight={700} fill="var(--color-text-secondary)">
            以下划在内核之外 · 两条平行外置路线
          </text>

          {/* Bottom-Left: MCP External Memory */}
          <rect
            x={20}
            y={210}
            width={290}
            height={236}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={38} y={236} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            路线 A · MCP 外置长期记忆
          </text>
          <text x={38} y={254} fontSize="10" fill={brand} fontWeight={600}>
            通过 --patch 即插即用（默认关闭）
          </text>

          <rect x={36} y={268} width={258} height={48} rx={12} fill="var(--color-bg-surface)" />
          <text x={165} y={289} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">Memorix（本地启发式）</text>
          <text x={165} y={306} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">沿用 Git 项目标识隔离 · 无需向量库</text>

          <rect x={36} y={324} width={258} height={48} rx={12} fill="var(--color-bg-surface)" />
          <text x={165} y={345} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">MCP Reference Memory</text>
          <text x={165} y={362} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">本地 JSONL 知识图谱（实体/关系/观察）</text>

          <rect x={36} y={380} width={258} height={48} rx={12} fill="var(--color-bg-surface)" />
          <text x={165} y={401} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">Engram（Go 轻量本地库）</text>
          <text x={165} y={418} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">统一暴露 mcp__&lt;server&gt;__save / search</text>

          {/* Bottom-Right: Domain-Specific Upper-Layer Memory */}
          <rect
            x={330}
            y={210}
            width={290}
            height={236}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={348} y={236} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            路线 B · 重业务记忆留给上层
          </text>
          <text x={348} y={254} fontSize="10" fill="var(--color-text-muted)">
            长期记忆强绑定业务模型，不存在通用万能表
          </text>

          <rect x={346} y={268} width={258} height={48} rx={12} fill="var(--color-bg-surface)" />
          <text x={475} y={289} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">编程助手场景</text>
          <text x={475} y={306} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">95% 事实直接查源码更准，仅记少量偏好</text>

          <rect x={346} y={324} width={258} height={48} rx={12} fill="var(--color-bg-surface)" />
          <text x={475} y={345} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">客服与 CRM 场景</text>
          <text x={475} y={362} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">必须打通工单、客户分级与企业权限体系</text>

          <rect x={346} y={380} width={258} height={48} rx={12} fill="var(--color-bg-surface)" />
          <text x={475} y={401} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">陪伴与日记反思场景</text>
          <text x={475} y={418} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">需人物关系表、情绪时间线与冲突消解</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            接入 MCP 后只补一句与存储无关的提示：“要求记住时写入，可能相关时先检索”
          </text>
        </g>
      )}

      {aspectId === 'session-query' && (
        <g>
          {/* Top Half: WHEN TO WRITE (Append-Only + FTS5) */}
          <rect
            x={20}
            y={18}
            width={600}
            height={138}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill={brand}>
            什么时候写 · 事件溯源天然落盘，压缩绝不删原始记录
          </text>

          <rect x={36} y={58} width={174} height={80} rx={14} fill="var(--color-bg-nested)" />
          <text x={123} y={84} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">不可变原始日志</text>
          <text x={123} y={104} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">每步追加写入 Session Log</text>
          <text x={123} y={122} textAnchor="middle" fontSize="9.5" fill={brand}>/compact 仅改视图不删原文</text>

          <path d="M 210 98 L 229 98" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={233} y={58} width={174} height={80} rx={14} fill="var(--color-bg-nested)" />
          <text x={320} y={84} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">SQLite FTS5 索引</text>
          <text x={320} y={104} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">本地单文件全文倒排索引</text>
          <text x={320} y={122} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">三角 Seam 解耦可换引擎</text>

          <path d="M 407 98 L 426 98" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={430} y={58} width={174} height={80} rx={14} fill="var(--color-bg-nested)" />
          <text x={517} y={84} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">ctx.sessionQuery</text>
          <text x={517} y={104} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">服务 Web / 导出与工具</text>
          <text x={517} y={122} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">结果完全确定 · 零模型费</text>

          {/* Bottom Half: WHEN TO READ (5 Tools + 4 Hard Guards) */}
          <rect
            x={20}
            y={176}
            width={600}
            height={270}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={38} y={202} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            什么时候取 · 模型按需调 5 个只读工具（opt-in）+ 4 道安全护栏
          </text>

          {/* 2 Exclusive Search + 3 Concurrent Read/Trace */}
          <rect x={36} y={218} width={274} height={88} rx={14} fill="var(--color-bg-surface)" />
          <text x={173} y={242} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>2 个全文搜索工具（独占 · 30s 超时）</text>
          <text x={173} y={263} textAnchor="middle" fontSize="10" fill="var(--color-text-primary)">session_search · 搜其他历史会话与摘录</text>
          <text x={173} y={281} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">session_event_search · 会话内事件搜索</text>
          <text x={173} y={297} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">查当前会话自动截停在当前步之前</text>

          <rect x={330} y={218} width={274} height={88} rx={14} fill="var(--color-bg-surface)" />
          <text x={467} y={242} textAnchor="middle" fontSize="11.5" fontWeight={700} fill="var(--color-text-primary)">3 个追踪与读取工具（支持并发）</text>
          <text x={467} y={263} textAnchor="middle" fontSize="10" fill="var(--color-text-primary)">session_trace · 父子血缘与后代树</text>
          <text x={467} y={281} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">session_event_trace · Surface 压缩链</text>
          <text x={467} y={297} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">session_event_read · 读完整原始事件 JSON</text>

          {/* 4 Hard Guards */}
          <rect x={36} y={322} width={132} height={106} rx={14} fill={brandSoft} fillOpacity={0.28} />
          <text x={102} y={348} textAnchor="middle" fontSize="11" fontWeight={700} fill={brand}>护栏 1 · 鉴权</text>
          <text x={102} y={370} textAnchor="middle" fontSize="9.5" fill="var(--color-text-primary)">身份取 exec.agent</text>
          <text x={102} y={388} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">cwd 字符串严格相等</text>
          <text x={102} y={406} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">盲猜返回同不存在</text>

          <rect x={180} y={322} width={132} height={106} rx={14} fill={brandSoft} fillOpacity={0.28} />
          <text x={246} y={348} textAnchor="middle" fontSize="11" fontWeight={700} fill={brand}>护栏 2 · 无游标</text>
          <text x={246} y={370} textAnchor="middle" fontSize="9.5" fill="var(--color-text-primary)">隐藏 cursor / offset</text>
          <text x={246} y={388} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">不暴露 limit 上限</text>
          <text x={246} y={406} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">写死 100 促缩词</text>

          <rect x={324} y={322} width={132} height={106} rx={14} fill={brandSoft} fillOpacity={0.28} />
          <text x={390} y={348} textAnchor="middle" fontSize="11" fontWeight={700} fill={brand}>护栏 3 · 溢写</text>
          <text x={390} y={370} textAnchor="middle" fontSize="9.5" fill="var(--color-text-primary)">不另造截断轮子</text>
          <text x={390} y={388} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">超大原始事件直交</text>
          <text x={390} y={406} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">spill-policy 落盘</text>

          <rect x={468} y={322} width={136} height={106} rx={14} fill={brandSoft} fillOpacity={0.28} />
          <text x={536} y={348} textAnchor="middle" fontSize="11" fontWeight={700} fill={brand}>护栏 4 · 净化</text>
          <text x={536} y={370} textAnchor="middle" fontSize="9.5" fill="var(--color-text-primary)">SQLite 诊断写内日志</text>
          <text x={536} y={388} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">对外统一安全错误码</text>
          <text x={536} y={406} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">越界血缘匿名占位</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            历史客观事实查 FTS5 原始日志不失真；主观偏好交外部 MCP 自主读写
          </text>
        </g>
      )}

      {aspectId === 'skill-catalog' && (
        <g>
          {/* Top: Cache-Friendly Digest Check */}
          <rect
            x={20}
            y={18}
            width={600}
            height={176}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={38} y={43} fontSize="12.5" fontWeight={700} fill={brand}>
            开局目录与前缀缓存保护（agent/pre-step digest 指纹比对）
          </text>

          <rect x={36} y={58} width={174} height={116} rx={16} fill="var(--color-bg-nested)" />
          <text x={123} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">极简摘要目录</text>
          <text x={123} y={107} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">&lt;available_skills&gt;</text>
          <text x={123} y={125} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">单条描述默认限 500 字</text>
          <text x={123} y={145} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>明令先领全文再动手</text>

          <path d="M 210 116 L 229 116" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={233} y={58} width={174} height={116} rx={16} fill="var(--color-bg-nested)" />
          <text x={320} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">每步比对 digest</text>
          <text x={320} y={107} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">目录没变动 → 绝不重发</text>
          <text x={320} y={125} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">有增删改 → 末尾追加新表</text>
          <text x={320} y={145} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>100% 护住前缀 KV Cache</text>

          <path d="M 407 116 L 426 116" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={430} y={58} width={174} height={116} rx={16} fill="var(--color-bg-nested)" />
          <text x={517} y={85} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--color-text-primary)">删空废止旧名</text>
          <text x={517} y={107} textAnchor="middle" fontSize="10" fill="var(--color-text-secondary)">所有技能被移除时</text>
          <text x={517} y={125} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">专门追加空目录明文废止</text>
          <text x={517} y={145} textAnchor="middle" fontSize="9.5" fontWeight={600} fill={brand}>防模型靠历史惯性幻觉调</text>

          {/* Bottom-Left: Dual Entry & Protection */}
          <rect x={20} y={214} width={290} height={232} rx={22} fill="var(--color-bg-nested)" />
          <text x={38} y={240} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            双入口统一渲染与防重保护
          </text>

          <rect x={36} y={258} width={258} height={54} rx={14} fill="var(--color-bg-surface)" />
          <text x={165} y={280} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">
            模型 skill(&#123; name &#125;) 与人敲 /name
          </text>
          <text x={165} y={299} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">
            注入完全相同的 &lt;skill_content&gt; 正文
          </text>

          <rect x={36} y={322} width={258} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={165} y={344} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">
            目录自带防重复加载提示
          </text>
          <text x={165} y={361} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">
            已被 /name 内联注入时勿再重复调工具
          </text>

          <rect x={36} y={382} width={258} height={50} rx={14} fill={brandSoft} fillOpacity={0.35} />
          <text x={165} y={404} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>
            disable-model-invocation 安全开关
          </text>
          <text x={165} y={421} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
            高危技能不进目录，仅允许人手动 /name 触发
          </text>

          {/* Bottom-Right: Tri-Source Seam */}
          <rect x={330} y={214} width={290} height={232} rx={22} fill="var(--color-bg-nested)" />
          <text x={348} y={240} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            技能来源三角解耦（ctx.skills）
          </text>

          <rect x={346} y={258} width={258} height={54} rx={14} fill="var(--color-bg-surface)" />
          <text x={475} y={280} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">skill-filesystem（本地与热监听）</text>
          <text x={475} y={299} textAnchor="middle" fontSize="10" fill="var(--color-text-muted)">扫描项目、自定义与用户目录并监视变更</text>

          <rect x={346} y={322} width={258} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={475} y={344} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">skill-office（内置办公文档）</text>
          <text x={475} y={361} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">随包提供 Word / PPT / Excel 专业指南</text>

          <rect x={346} y={382} width={258} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={475} y={404} textAnchor="middle" fontSize="11.5" fontWeight={700} fill={brand}>切远端 SSH 主机自动发现</text>
          <text x={475} y={421} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">change_host 后项目技能自动从远端读取</text>

          <rect x={20} y={466} width={600} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            兼顾开局轻量、前缀缓存稳定、高危人工确认与跨主机透明发现
          </text>
        </g>
      )}

      {aspectId === 'preset-generation' && (
        <g>
          {/* Top: Preset Packaging */}
          <rect x={24} y={18} width={592} height={110} rx={22} fill="var(--color-bg-nested)" />
          <text x={44} y={44} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            声明式角色预设打包（agentPreset · 如 standard / ptc / minimal）
          </text>

          <rect x={44} y={60} width={170} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={129} y={83} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">人设（persona）</text>
          <text x={129} y={100} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">可组装的系统指令角色</text>

          <text x={226} y={91} textAnchor="middle" fontSize="16" fontWeight={700} fill={brand}>+</text>

          <rect x={238} y={60} width={170} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={323} y={83} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">工具集（tools）</text>
          <text x={323} y={100} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">按角色裁剪可见能力</text>

          <text x={420} y={91} textAnchor="middle" fontSize="16" fontWeight={700} fill={brand}>+</text>

          <rect x={432} y={60} width={164} height={50} rx={14} fill="var(--color-bg-surface)" />
          <text x={514} y={83} textAnchor="middle" fontSize="12" fontWeight={600} fill="var(--color-text-primary)">技能集（skills）</text>
          <text x={514} y={100} textAnchor="middle" fontSize="9.5" fill="var(--color-text-muted)">派生子代理可按名选用</text>

          {/* Config Hot-Update Event */}
          <path d="M 320 128 L 320 154" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          <rect x={128} y={158} width={384} height={46} rx={16} fill={brandSoft} stroke={brand} strokeWidth={1.4} />
          <text x={320} y={185} textAnchor="middle" fontSize="12.5" fontWeight={700} fill={brand}>
            后台热更新配置：预设从 Gen 1 升级发布 Gen 2
          </text>

          {/* Split to Running Sessions (Gen 1) vs New Sessions (Gen 2) */}
          <path d="M 240 204 L 240 226 L 166 226 L 166 248" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />
          <path d="M 400 204 L 400 226 L 474 226 L 474 248" fill="none" stroke={brand} strokeWidth={1.8} markerEnd={`url(#${arrowId})`} />

          {/* Left: Old Running Sessions stay on Gen 1 */}
          <rect
            x={24}
            y={252}
            width={284}
            height={194}
            rx={22}
            fill="var(--color-bg-nested)"
            stroke="var(--color-border-strong)"
            strokeWidth={1.1}
            strokeDasharray="6 4"
          />
          <text x={42} y={278} fontSize="12.5" fontWeight={700} fill="var(--color-text-primary)">
            运行中的老会话 → 继续沿用 Gen 1
          </text>
          <text x={42} y={297} fontSize="10" fill="var(--color-text-muted)">
            代际保留（Generation Retention）
          </text>

          <rect x={40} y={312} width={252} height={52} rx={14} fill="var(--color-bg-surface)" />
          <text x={166} y={334} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">不中途改变工具表与提示词</text>
          <text x={166} y={352} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">避免行为割裂，守住老会话热 KV Cache</text>

          <rect x={40} y={376} width={252} height={52} rx={14} fill="var(--color-bg-surface)" />
          <text x={166} y={398} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">从 Session 投影还原实际版本</text>
          <text x={166} y={416} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">断点续跑与跨端恢复时配置 100% 一致</text>

          {/* Right: New or Empty Sessions get Gen 2 */}
          <rect
            x={332}
            y={252}
            width={284}
            height={194}
            rx={22}
            fill={brandSoft}
            fillOpacity={0.22}
            stroke={brand}
            strokeOpacity={0.35}
            strokeWidth={1.1}
          />
          <text x={350} y={278} fontSize="12.5" fontWeight={700} fill={brand}>
            新会话 / 空白会话 → 挂入 Gen 2
          </text>
          <text x={350} y={297} fontSize="10" fill="var(--color-text-secondary)">
            无历史包袱，即刻生效最新配置
          </text>

          <rect x={348} y={312} width={252} height={52} rx={14} fill="var(--color-bg-nested)" />
          <text x={474} y={334} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-primary)">新建对话默认采用最新一代</text>
          <text x={474} y={352} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">尚未发送首条消息的空白会话也可切换</text>

          <rect x={348} y={376} width={252} height={52} rx={14} fill="var(--color-bg-nested)" />
          <text x={474} y={398} textAnchor="middle" fontSize="11.5" fontWeight={600} fill={brand}>Host 共享 Agent Loop</text>
          <text x={474} y={416} textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">各会话按选定代际隔离使用各自工具与技能</text>

          <rect x={24} y={466} width={592} height={36} rx={16} fill="var(--color-bg-subtle)" />
          <text x={320} y={488} textAnchor="middle" fontSize="11.5" fontWeight={600} fill="var(--color-text-secondary)">
            平滑发布秘诀：配置可随时热更新，但不惊动任何正在运行的长会话
          </text>
        </g>
      )}
    </svg>
  );
}
