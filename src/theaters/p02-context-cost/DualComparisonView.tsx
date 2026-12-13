import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown, Code2, RotateCcw } from 'lucide-react';
import { ClaudeCodeContextSvg } from './ClaudeCodeContextSvg';
import { DeepSeekContextSvg } from './DeepSeekContextSvg';
import { GlossaryText } from '@/components/glossary/GlossaryText';

interface DiffAxis {
  id: string;
  label: string;
  ccHighlightIds: string[];
  dshHighlightIds: string[];
  ccOneLiner: string;
  dshOneLiner: string;
  ccDetail: string;
  dshDetail: string;
  whenToChoose: string;
}

const DIFF_AXES: DiffAxis[] = [
  {
    id: 'organization',
    label: '压缩防线编排方式',
    ccHighlightIds: ['l1-budget', 'l2-snip', 'l3-microcompact', 'l4-collapse', 'l5-autocompact'],
    dshHighlightIds: ['system-prefix', 'spill-policy', 'pressure-gate', 'tool-pruner', 'compaction-basic'],
    ccOneLiner: '集中在每轮调模型前走一道 5 级总闸，各层直接共享释放量与抑制状态。',
    dshOneLiner: '按请求组装、工具执行、步前检查与错误恢复拆成 5 组独立插件，通过日志视图零耦合协同。',
    ccDetail:
      'query() 顶部依次运行 Tool Result 预算存盘 → History Snip → Microcompact → Context Collapse → Autocompact，换取层间最紧密协同（如 snipTokensFreed 直接修正第 5 级阈值、Context Collapse 在 ~93% 主动抑制 Autocompact）；遇请求超长（PTL）还有内部 Reactive Compact 自愈。',
    dshDetail:
      '基于 Cordis 把上下文治理拆到不同生命周期钩子上（system-prompt、spill-policy、timeout-policy、repeat-tool-reminder、tool-result-pruner、image-offload、compaction-basic），插件之间不直接互相调用，统一通过只追加日志与 Surface 活跃序号表同步状态。',
    whenToChoose:
      '单一产品深度优化、追求层间极致联动，选集中式请求前流水线；需要多团队按需启停策略或跨端复用底座，选分布式生命周期插件。',
  },
  {
    id: 'prefix-cache',
    label: '前缀缓存（KV Cache）保护',
    ccHighlightIds: ['api-tools', 'api-system-static', 'cache-guard'],
    dshHighlightIds: ['dsh-tools', 'system-prefix', 'context-plugins', 'system-patch'],
    ccOneLiner: '静态与动态切边界并显式打 cache_control ① / ②，首轮锁 TTL 与请求头，再用哈希监测归因。',
    dshOneLiner: '依托自动前缀缓存，首轮写死第 0 条系统提示词不动，中途插件变更只追在对话末尾，压缩时顺手合并。',
    ccDetail:
      '通过 SYSTEM_PROMPT_DYNAMIC_BOUNDARY 切开通用静态段与会话动态尾部（无 MCP 可走全局共享缓存），CLAUDE.md 与日期置入 messages[0]，首轮锁存 1h TTL 与 4 个 Beta Header 直至 /clear 或 /compact，并靠 promptCacheBreakDetection 两阶段哈希比对自动归因断裂根因。',
    dshDetail:
      '第 0 条 system/message 写入后受保护不改写；会话中途插件加载或卸载时，仅在对话末尾追加带 replacement / retirement 声明的原生 system 消息（前面几万 Token 一字节未动），直到触发 /compact 时再合并重整写回全新的第 0 条；动态环境严禁写进模板，强制走独立上下文通道。',
    whenToChoose:
      '面向单一模型提供商、能掌控缓存断点与专用请求头时，选边界切割 + 锁存 + 哈希归因；面对运行期插件热插拔和多模型协议适配时，选第 0 条锁死 + 末尾增量补丁。',
  },
  {
    id: 'free-reduction',
    label: '大输出存盘与零费用裁剪',
    ccHighlightIds: ['l1-budget', 'l2-snip', 'l3-microcompact', 'l4-collapse'],
    dshHighlightIds: ['spill-policy', 'tool-pruner', 'image-offload'],
    ccOneLiner: '超 5 万字符先存盘留 2KB 预览；旧工具按缓存冷热走本地替换或服务端就地删。',
    dshOneLiner: '入库前先存盘留头尾各半；临近上限先免费把超 8 千字旧工具剪成前 4K + 后 1K。',
    ccDetail:
      'applyToolResultBudget 超 50,000 字符存盘并靠 ContentReplacementState 保证跨轮占位字节完全一致；Microcompact 在缓存已冷（>60m）时本地直接清成占位符，在缓存仍热时不动本地消息、改发 cache_edits 由服务端就地删旧结果；Context Collapse 用独立视图折叠旧段落不改原文。',
    dshDetail:
      'spill-policy 在 tools/post-execute 入库前扣净提示开销后二分留头 50% + 尾 50%（read 豁免，PTC 拿完整原值）；达到容量线时先跑零模型费的 tool-result-pruner（按 Unicode 码点把 >8,192 字剪为 4,096 + 1,024）与 image-offload（按时间卸旧图且不扣重试预算），降回安全线即免调摘要模型。',
    whenToChoose:
      '两家都把「超大输出入库前先存盘」与「免费本地裁剪优先于大模型摘要」当成铁律；区别在于历史清理是依赖服务端热编辑指令，还是在本地只追加日志上切换活跃视图。',
  },
  {
    id: 'summary-recovery',
    label: '全量摘要与切模型保护',
    ccHighlightIds: ['l5-autocompact'],
    dshHighlightIds: ['pressure-gate', 'compaction-basic', 'surface-spine'],
    ccOneLiner: '优先复用后台会话笔记免调模型，否则 9 段模板摘要，压完立刻回注前 5 个文件与技能。',
    dshOneLiner: '留近期 16% 原文且不劈开工具对，原样回放前缀让摘要吃满热缓存，切小模型由旧模型代写。',
    ccDetail:
      'Autocompact 预留 13K 缓冲，先试 5a Session Memory Compact 复用 summary.md，否则 5b Fork 子代理先写 <analysis> 草稿再按 9 段模板填 <summary>（连续失败 3 次熔断）；完成后立刻按预算回注最近 5 个文件（≤5K/个）与已激活技能（≤25K）防失忆。',
    dshDetail:
      'compaction-basic 永远跳过第 0 条并留近期 (W − O) × 16% 原文，经 toolPairingBalanced 保证绝不劈散 tool_call/tool_result；先写 compaction/start 持久锁防崩溃死锁，并原样回放会话前缀只在末尾追一句指令让摘要调用直接命中热 KV Cache；1M 切 64K 装不下时读 compactionAnsweredRoute 由旧大模型代写。',
    whenToChoose:
      '有持续后台笔记文件且聚焦单模型长会话，优先复用 summary.md + 压后回注文件；需要多模型频繁热切换且想大幅压低摘要成本，选原样回放前缀复用热缓存 + 旧模型代写。',
  },
  {
    id: 'cost-guards',
    label: '防空转与总费用兜底',
    ccHighlightIds: ['api-messages', 'l5-autocompact', 'budget-meter'],
    dshHighlightIds: ['timeout-policy', 'repeat-guard'],
    ccOneLiner: '以硬预算闭环为主：外层金额与轮次硬上限、跨压缩结转任务预算、3 次失败自动熔断。',
    dshOneLiner: '把防空转下沉为工具期插件：声明式协作超时返回清晰报错，连续 3/5/8 次重复调用温和纠偏。',
    ccDetail:
      '外层 QueryEngine 实时核查 maxBudgetUsd 与 maxTurns，每次压缩把已用额度从 taskBudgetRemaining 扣除防止“压完忘花过的钱”，默认输出槽位限 8K 截断才升 64K，且 Autocompact 连续失败 3 次直接熔断止损。',
    dshDetail:
      'timeout-policy 只对声明 timeoutMs 的工具派生协作式 AbortSignal，到期返回结构化 TOOL_TIMEOUT；repeat-tool-reminder 按深度键排序识别连续 3/5/8 次相同调用并温和提醒，同时豁免等待轮询、穿透 todo_write 防止记笔记掩盖死循环。',
    whenToChoose:
      '生产级 Agent 最好两手兼备：外层设好金额与轮次硬上限兜住总费用，内层配上工具超时和重复调用纠偏阻止单轮无效空转。',
  },
];

const ALWAYS_VISIBLE = () => true;

const OVERVIEW_DIFF_ROWS = [
  {
    axisId: 'organization',
    scope: '编排形态',
    title: '防线怎么组织',
    ccTitle: '集中式请求前 5 级总闸',
    ccDesc: '调模型前一口气跑完 5 级压缩，层间直接共享释放量与抑制状态',
    dshTitle: '分布式 5 道生命周期插件',
    dshDesc: '拆到组装、工具、步前与报错钩子上，靠只追加日志零耦合协同',
  },
  {
    axisId: 'prefix-cache',
    scope: '前缀缓存',
    title: '怎么保住系统提示词缓存',
    ccTitle: '静态/动态切分 + 会话锁存',
    ccDesc: '边界切开通用与动态段、首轮锁 TTL 与请求头，发前/回包哈希归因',
    dshTitle: '第 0 条锁死 + 末尾增量补丁',
    dshDesc: '首条永不回改，插件增删只追在对话末尾，等压缩时顺手合并重整',
  },
  {
    axisId: 'free-reduction',
    scope: '免费减压',
    title: '大输出与旧工具怎么控体积',
    ccTitle: '超 50K 存盘 + 冷热双路径清理',
    ccDesc: '大结果存盘留 2KB 预览；热缓存发指令服务端就地删，不改本地字节',
    dshTitle: '入库前留头尾各半 + 触线免费剪',
    dshDesc: '大结果进日志前先留头尾各 50%；超容量线先免费把 >8K 剪成 4K+1K',
  },
  {
    axisId: 'summary-recovery',
    scope: '全量摘要',
    title: '压成摘要怎么保事实又省钱',
    ccTitle: '优先复用笔记 + 压后回注现场',
    ccDesc: '先复用 summary.md 免调模型，否则 9 段模板摘要并回注最近 5 个文件',
    dshTitle: '回放前缀吃热缓存 + 旧模型代写',
    dshDesc: '留近期 16% 原文且不劈开工具对，原样回放前缀复用热缓存，支持跨模型切窗',
  },
  {
    axisId: 'cost-guards',
    scope: '成本守卫',
    title: '怎么防止费用失控与空转',
    ccTitle: '外层硬上限 + 3 次失败熔断',
    ccDesc: '跨压缩结转任务预算，外层控金额与轮次上限，输出默认限 8K 按需扩容',
    dshTitle: '工具协作超时 + 重复调用提醒',
    dshDesc: '慢工具按声明定时中止，连续 3/5/8 次相同参数调用温和提醒换思路',
  },
] as const;

export function DualComparisonView() {
  const [activeAxisId, setActiveAxisId] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const axis = activeAxisId ? DIFF_AXES.find((a) => a.id === activeAxisId) ?? null : null;

  const handleToggleAxis = (id: string) => {
    setActiveAxisId((prev) => (prev === id ? null : id));
    setShowDetails(false);
  };

  const handleSelectByNode = (side: 'cc' | 'dsh', id: string) => {
    const matched = DIFF_AXES.find((item) =>
      side === 'cc' ? item.ccHighlightIds.includes(id) : item.dshHighlightIds.includes(id),
    );
    if (matched) {
      setActiveAxisId(matched.id);
      setShowDetails(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Dimension Pill Switcher (Borderless Pure Solid) */}
      <div className="flex flex-wrap items-center gap-2">
        {DIFF_AXES.map((item) => {
          const selected = item.id === activeAxisId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleToggleAxis(item.id)}
              className="rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: selected ? 'var(--color-tab-active-bg)' : 'var(--color-bg-surface)',
                color: selected ? 'var(--color-tab-active-text)' : 'var(--color-text-secondary)',
              }}
            >
              {item.label}
            </button>
          );
        })}

        {activeAxisId && (
          <button
            type="button"
            onClick={() => {
              setActiveAxisId(null);
              setShowDetails(false);
            }}
            className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw className="h-3 w-3" />
            <span>返回总览</span>
          </button>
        )}
      </div>

      {/* Side-by-Side Architecture Diagrams with Fixed Desktop Height */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Claude Code Diagram Card */}
        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-claude-soft)',
                color: 'var(--color-brand-claude)',
              }}
            >
              Claude Code
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              上下文组装 + 5 级压缩 + 缓存与预算
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <ClaudeCodeContextSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.ccHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('cc', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
          </div>
        </div>

        {/* DeepSeek Harness Diagram Card */}
        <div className="surface-outer flex flex-col p-5 md:p-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-deepseek-soft)',
                color: 'var(--color-brand-deepseek)',
              }}
            >
              DeepSeek Harness
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              5 道插件防线 + 只追加日志双视图
            </span>
          </div>

          <div className="relative flex items-center justify-center lg:h-[520px]">
            <DeepSeekContextSvg
              isVisible={ALWAYS_VISIBLE}
              isCurrent={(_order, id) => (axis ? axis.dshHighlightIds.includes(id) : false)}
              onSelectNode={(_order, id) => handleSelectByNode('dsh', id)}
              className="h-auto w-full max-w-[540px] select-none lg:h-full lg:w-auto lg:max-w-full"
            />
          </div>
        </div>
      </div>

      {/* Bottom Comparison Strip: Default Overview or Selected Dimension */}
      <motion.div
        key={axis ? axis.id : 'overview'}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="surface-card p-5 md:p-6"
      >
        {axis ? (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-claude)' }}
                >
                  Claude Code · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.ccOneLiner} />
                </p>
              </div>

              <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
                <div
                  className="mb-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-brand-deepseek)' }}
                >
                  DeepSeek Harness · {axis.label}
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                  <GlossaryText text={axis.dshOneLiner} />
                </p>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl px-4 py-3 text-[13px] leading-relaxed"
              style={{
                backgroundColor: 'var(--color-bg-nested)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                工程选型建议：
              </span>
              <GlossaryText text={axis.whenToChoose} />
            </div>

            {/* Collapsible Source Implementation Comparison */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowDetails((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-left text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: 'var(--color-bg-subtle)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Code2 className="h-3.5 w-3.5" style={{ color: 'var(--color-text-muted)' }} />
                  <span>展开源码实现细节</span>
                </span>
                <ChevronDown
                  className="h-3.5 w-3.5 transition-transform"
                  style={{
                    color: 'var(--color-text-muted)',
                    transform: showDetails ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                />
              </button>

              {showDetails && (
                <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div
                    className="rounded-xl p-3.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <div
                      className="mb-1 font-semibold"
                      style={{ color: 'var(--color-brand-claude)' }}
                    >
                      Claude Code 源码细节
                    </div>
                    <GlossaryText text={axis.ccDetail} />
                  </div>
                  <div
                    className="rounded-xl p-3.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-bg-nested)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    <div
                      className="mb-1 font-semibold"
                      style={{ color: 'var(--color-brand-deepseek)' }}
                    >
                      DeepSeek Harness 源码细节
                    </div>
                    <GlossaryText text={axis.dshDetail} />
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            {/* Shared Goal Banner */}
            <div
              className="rounded-xl px-4 py-3"
              style={{ backgroundColor: 'var(--color-bg-nested)' }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  共同底线
                </span>
                <span
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  护住前缀缓存、先做零模型费裁剪、实在不够才调模型摘要
                </span>
              </div>
              <p
                className="mt-1.5 text-xs leading-relaxed"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                两家都绝不放任超大工具输出撑爆窗口，也绝不把旧历史随便改写打碎 KV Cache；真正拉开差距的，是防线如何组织以及下面 5 处工程实现。
              </p>
            </div>

            {/* 5 Head-to-Head Difference Rows */}
            <div className="space-y-2.5">
              {OVERVIEW_DIFF_ROWS.map((row) => (
                <button
                  key={row.axisId}
                  type="button"
                  onClick={() => handleToggleAxis(row.axisId)}
                  className="group w-full rounded-xl p-3 text-left transition-colors"
                  style={{ backgroundColor: 'var(--color-bg-subtle)' }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-num rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                        style={{
                          backgroundColor: 'var(--color-bg-surface)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        {row.scope}
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {row.title}
                      </span>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-medium"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      <span>看对应节点</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    <div
                      className="rounded-lg px-3 py-2"
                      style={{ backgroundColor: 'var(--color-brand-claude-soft)' }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[11px] font-bold"
                          style={{ color: 'var(--color-brand-claude)' }}
                        >
                          Claude Code
                        </span>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          · {row.ccTitle}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 text-[11.5px] leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {row.ccDesc}
                      </p>
                    </div>

                    <div
                      className="rounded-lg px-3 py-2"
                      style={{ backgroundColor: 'var(--color-brand-deepseek-soft)' }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[11px] font-bold"
                          style={{ color: 'var(--color-brand-deepseek)' }}
                        >
                          DeepSeek Harness
                        </span>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          · {row.dshTitle}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 text-[11.5px] leading-relaxed"
                        style={{ color: 'var(--color-text-secondary)' }}
                      >
                        {row.dshDesc}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
