export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 40 36"
      width={size}
      height={Math.round((size * 36) / 40)}
      fill="none"
      aria-hidden="true"
      className="brand-totem shrink-0"
    >
      <rect
        x="2"
        y="3"
        width="36"
        height="30"
        rx="11"
        fill="var(--color-btn-primary-bg)"
      />
      <rect
        className="brand-totem-eye"
        x="11.5"
        y="12.5"
        width="4.5"
        height="11"
        rx="2.25"
        fill="var(--color-btn-primary-text)"
      />
      <circle
        className="brand-totem-eye"
        cx="25.5"
        cy="18"
        r="3.8"
        fill="var(--color-accent)"
      />
    </svg>
  );
}
