interface GaugeProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  color?: string;
}

export function Gauge({ label, value, min = 0, max = 100, unit = '%', color = '#6366f1' }: GaugeProps) {
  const pct = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);
  const dash = `${pct} 100`;

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-4 select-none">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">{label}</p>
      <div className="relative w-28 h-28">
        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
          <path className="stroke-border" strokeWidth="3" fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          <path stroke={color} strokeWidth="3" strokeDasharray={dash} strokeLinecap="round" fill="none"
            className="transition-all duration-700 ease-out"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight leading-none">{value}</span>
          <span className="text-[10px] text-muted-foreground">{unit}</span>
        </div>
      </div>
    </div>
  )
}
