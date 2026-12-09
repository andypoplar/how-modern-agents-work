import { useState } from 'react';
import { motion } from 'motion/react';

interface DiffAxis {
  id: string;
  label: string;
  ccHighlight: number;
  dshHighlight: number;
  ccTakeaway: string;
  dshTakeaway: string;
  whenToChoose: string;
}

const DIFF_AXES: DiffAxis[] = [
  {
    id: 'control',
    label: '控制流范式',
    ccHighlight: 1,
    dshHighlight: 1,
    ccTakeaway: '拉式双层 async function*：外层 QueryEngine 消费内层 query()，天然带背压、7 个继续点直接线性 continue。',
    dshTakeaway: '推式三态机 + 事件溯源双队列 Inbox：idle / maintenance / running 配合 wakeRequested 便签彻底堵死并发撞车。',
    whenToChoose: '单形态 CLI 追求线性清晰选拉式生成器；多端平台并发输入与维护任务选三态机 + 队列。',
  },
  {
    id: 'tools',
    label: '工具执行时机',
    ccHighlight: 3,
    dshHighlight: 4,
    ccTakeaway: 'StreamingToolExecutor 流式抢跑：模型还在吐字，已闭合的只读工具就提前并行开跑，隐藏 1~2s 延迟。',
    dshTakeaway: '强顺序先落盘 assistant/message 拿到 seq，再交给 ctx.tools.execute() 批量并发，保 100% 确定日志边界。',
    whenToChoose: '极致响应速度选流式抢跑；需要严格审计重放与无密钥快照测试选落盘后再执行。',
  },
  {
    id: 'state',
    label: '落盘与压缩真源',
    ccHighlight: 2,
    dshHighlight: 3,
    ccTakeaway: '内存 mutableMessages + 磁盘 JSONL transcript，请求前过 4~5 级防御性压缩流水线与读时折叠。',
    dshTakeaway: 'Append-only 流水账旧行一字不删，靠 Surface 表层序号数组实现「模型看摘要、人类看完整原文」。',
    whenToChoose: '单机轻终端选内存主驱；需要多端同步、历史不丢原文与秒开 200+ 会话选事件溯源 + 投影缓存。',
  },
  {
    id: 'recovery',
    label: '异常与中断抢救',
    ccHighlight: 4,
    dshHighlight: 4,
    ccTakeaway: '错误扣留（Withholding）静默升级 64K / 续写 3 次，前端零感知；Bash 失败用 siblingAbortController 级联取消。',
    dshTakeaway: '吐字中断用 interruptedBlocks 删残缺工具调用；工具中断靠 ToolCallRecovery 自动补齐孤儿 tool/result 平账。',
    whenToChoose: '两者都守住了“绝不给模型留下孤儿 tool_call 报 400”这条铁律，只是收口时机不同。',
  },
  {
    id: 'extend',
    label: '主循环可扩展性',
    ccHighlight: 4,
    dshHighlight: 5,
    ccTakeaway: '1,729 行 query.ts 内置 7 个 Continue Sites，配合构建期 feature() 树摇裁剪内部能力。',
    dshTakeaway: '727 行极简核心，重试/压缩/守门全挂三域事件洋葱门（Data decides），甚至主循环插件可整块热替换。',
    whenToChoose: '团队自用单一产品可内置换直觉；平台级底座面向多业务定制必须走微内核插件化。',
  },
];

const CC_LAYERS = [
  '用户输入',
  'QueryEngine 会话外壳',
  '防御性压缩流水线',
  '流式调模型 ⇄ 抢跑工具',
  '7 继续点与错误扣留',
  '预算结算与输出',
];

const DSH_LAYERS = [
  '入口门面 AgentRegistry',
  'Inbox 双队列与三态机',
  'preStep 快照与洋葱门',
  '落盘日志与 Surface 视图',
  '流式先拿 seq → 工具平账',
  '守门判定与 turn/end',
];

export function DualComparisonView() {
  const [activeAxisId, setActiveAxisId] = useState<string>(DIFF_AXES[0].id);
  const axis = DIFF_AXES.find((a) => a.id === activeAxisId) ?? DIFF_AXES[0];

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
              onClick={() => setActiveAxisId(item.id)}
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
      </div>

      {/* Side-by-Side Vertical Spines */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Claude Code Spine */}
        <div className="surface-outer flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-claude-soft)',
                color: 'var(--color-brand-claude)',
              }}
            >
              Claude Code · 纵向主干
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              双层拉式生成器
            </span>
          </div>

          <div className="space-y-2">
            {CC_LAYERS.map((label, idx) => {
              const lit = idx === axis.ccHighlight;
              return (
                <div
                  key={label}
                  className="flex items-center justify-between px-4 py-3 text-xs font-semibold transition-colors"
                  style={{
                    borderRadius: 'var(--radius-card-inner)',
                    backgroundColor: lit ? 'var(--color-brand-claude-soft)' : 'var(--color-bg-nested)',
                    color: lit ? 'var(--color-brand-claude)' : 'var(--color-text-primary)',
                  }}
                >
                  <span>{label}</span>
                  <span
                    className="font-mono-num text-[11px]"
                    style={{ color: lit ? 'var(--color-brand-claude)' : 'var(--color-text-muted)' }}
                  >
                    0{idx + 1}
                  </span>
                </div>
              );
            })}
          </div>

          <motion.p
            key={`cc-${axis.id}`}
            initial={{ opacity: 0.4, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-inner mt-4 p-4 text-xs leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {axis.ccTakeaway}
          </motion.p>
        </div>

        {/* DeepSeek Harness Spine */}
        <div className="surface-outer flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between">
            <span
              className="font-mono-num rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-brand-deepseek-soft)',
                color: 'var(--color-brand-deepseek)',
              }}
            >
              DeepSeek Harness · 纵向主干
            </span>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              事件溯源 + 三域事件
            </span>
          </div>

          <div className="space-y-2">
            {DSH_LAYERS.map((label, idx) => {
              const lit = idx === axis.dshHighlight;
              return (
                <div
                  key={label}
                  className="flex items-center justify-between px-4 py-3 text-xs font-semibold transition-colors"
                  style={{
                    borderRadius: 'var(--radius-card-inner)',
                    backgroundColor: lit ? 'var(--color-brand-deepseek-soft)' : 'var(--color-bg-nested)',
                    color: lit ? 'var(--color-brand-deepseek)' : 'var(--color-text-primary)',
                  }}
                >
                  <span>{label}</span>
                  <span
                    className="font-mono-num text-[11px]"
                    style={{ color: lit ? 'var(--color-brand-deepseek)' : 'var(--color-text-muted)' }}
                  >
                    0{idx + 1}
                  </span>
                </div>
              );
            })}
          </div>

          <motion.p
            key={`dsh-${axis.id}`}
            initial={{ opacity: 0.4, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-inner mt-4 p-4 text-xs leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {axis.dshTakeaway}
          </motion.p>
        </div>
      </div>

      {/* Concise Decision Takeaway */}
      <motion.div
        key={`choose-${axis.id}`}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        className="surface-outer px-6 py-4 text-xs leading-relaxed md:text-sm"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <strong style={{ color: 'var(--color-text-primary)' }}>选型判断：</strong>
        {axis.whenToChoose}
      </motion.div>
    </div>
  );
}
