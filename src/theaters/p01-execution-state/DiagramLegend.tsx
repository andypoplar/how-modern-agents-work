interface DiagramLegendProps {
  accentColor: string;
  dashedLabel?: string;
  className?: string;
}

export function DiagramLegend({
  accentColor,
  dashedLabel = '正常循环 / 并行',
  className = '',
}: DiagramLegendProps) {
  return (
    <div
      className={`pointer-events-none flex flex-col gap-1.5 text-[11px] leading-none ${className}`}
      style={{ color: 'var(--color-text-muted)' }}
      aria-label="架构图线条图例"
    >
      <span className="inline-flex items-center gap-2">
        <svg width="18" height="6" viewBox="0 0 18 6" aria-hidden="true" className="shrink-0">
          <line x1="0" y1="3" x2="18" y2="3" stroke={accentColor} strokeWidth="1.8" />
        </svg>
        <span>主路径</span>
      </span>

      <span className="inline-flex items-center gap-2">
        <svg width="18" height="6" viewBox="0 0 18 6" aria-hidden="true" className="shrink-0">
          <line
            x1="0"
            y1="3"
            x2="18"
            y2="3"
            stroke={accentColor}
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
        </svg>
        <span>{dashedLabel}</span>
      </span>

      <span className="inline-flex items-center gap-2">
        <svg width="18" height="6" viewBox="0 0 18 6" aria-hidden="true" className="shrink-0">
          <line
            x1="0"
            y1="3"
            x2="18"
            y2="3"
            stroke="var(--color-text-muted)"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
        </svg>
        <span>条件 / 异常 / 辅助</span>
      </span>
    </div>
  );
}
