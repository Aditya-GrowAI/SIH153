interface StatusChipProps {
  label: string;
  variant?: 'live' | 'demo' | 'online' | 'offline' | 'degraded';
}

const variantStyles: Record<string, { bg: string; text: string; dot: string }> = {
  live: { bg: 'rgba(76, 175, 80, 0.12)', text: 'hsl(160, 45%, 45%)', dot: 'hsl(160, 45%, 45%)' },
  demo: { bg: 'rgba(214, 180, 80, 0.12)', text: 'hsl(45, 65%, 55%)', dot: 'hsl(45, 65%, 55%)' },
  online: { bg: 'rgba(76, 175, 80, 0.12)', text: 'hsl(160, 45%, 45%)', dot: 'hsl(160, 45%, 45%)' },
  offline: { bg: 'rgba(211, 76, 64, 0.12)', text: 'hsl(4, 60%, 52%)', dot: 'hsl(4, 60%, 52%)' },
  degraded: { bg: 'rgba(214, 180, 80, 0.12)', text: 'hsl(30, 65%, 55%)', dot: 'hsl(30, 65%, 55%)' },
};

export function StatusChip({ label, variant = 'online' }: StatusChipProps) {
  const style = variantStyles[variant] || variantStyles.online;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium tracking-wide uppercase"
      style={{ background: style.bg, color: style.text }}
    >
      <span
        className="inline-block w-1.5 h-1.5 rounded-full"
        style={{ background: style.dot }}
      />
      {label}
    </span>
  );
}
