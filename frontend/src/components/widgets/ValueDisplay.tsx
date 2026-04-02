interface ValueDisplayProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  unit?: string;
  color?: string;
}

export function ValueDisplay({ label, value, icon, unit }: ValueDisplayProps) {
  return (
    <div className="p-5 flex flex-col w-full h-full justify-between select-none">
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
        {icon && <div className="text-muted-foreground/40">{icon}</div>}
      </div>
      <div className="flex items-baseline gap-1.5 mt-auto">
        <span className="text-3xl font-semibold tracking-tight leading-none">{value}</span>
        {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
      </div>
    </div>
  )
}
