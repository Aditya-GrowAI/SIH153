interface StatusChipProps {
  label: string;
  variant?: 'live' | 'demo' | 'online' | 'offline' | 'degraded';
}

const variantStyles: Record<string, { bg: string; border: string; text: string; dot: string; glow: string }> = {
  live: {
    bg: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.3)',
    text: 'var(--color-emerald-accent)',
    dot: 'var(--color-emerald-accent)',
    glow: 'rgba(16, 185, 129, 0.5)',
  },
  demo: {
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.3)',
    text: 'var(--color-amber-accent)',
    dot: 'var(--color-amber-accent)',
    glow: 'rgba(245, 158, 11, 0.5)',
  },
  online: {
    bg: 'rgba(0, 242, 254, 0.12)',
    border: 'rgba(0, 242, 254, 0.3)',
    text: 'var(--color-now-accent)',
    dot: 'var(--color-now-accent)',
    glow: 'rgba(0, 242, 254, 0.5)',
  },
  offline: {
    bg: 'rgba(244, 63, 94, 0.12)',
    border: 'rgba(244, 63, 94, 0.3)',
    text: 'var(--color-danger)',
    dot: 'var(--color-danger)',
    glow: 'rgba(244, 63, 94, 0.5)',
  },
  degraded: {
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.3)',
    text: 'var(--color-warning)',
    dot: 'var(--color-warning)',
    glow: 'rgba(245, 158, 11, 0.5)',
  },
};

export function StatusChip({ label, variant = 'online' }: StatusChipProps) {
  const style = variantStyles[variant] || variantStyles.online;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold tracking-wider uppercase border transition-all"
      style={{
        background: style.bg,
        borderColor: style.border,
        color: style.text,
      }}
    >
      <span
        className="inline-block w-2 h-2 rounded-full pulse-dot"
        style={{
          background: style.dot,
          boxShadow: `0 0 6px ${style.glow}`,
        }}
      />
      {label}
    </span>
  );
}
