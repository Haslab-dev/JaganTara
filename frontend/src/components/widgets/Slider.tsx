import { useState, useEffect } from 'react'

interface SliderProps {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  unit?: string
  onChange: (val: number) => void
}

export function Slider({ label, value, min = 0, max = 100, step = 1, unit = '', onChange }: SliderProps) {
  const [localVal, setLocalVal] = useState(value)
  useEffect(() => { setLocalVal(value) }, [value])

  return (
    <div className="flex flex-col p-5 select-none h-full justify-between">
      <div className="flex justify-between items-center mb-3">
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="text-sm font-medium text-primary">{localVal}{unit}</span>
      </div>
      <div>
        <input
          type="range" min={min} max={max} step={step} value={localVal}
          onChange={e => setLocalVal(Number(e.target.value))}
          onMouseUp={() => onChange(localVal)}
          onTouchEnd={() => onChange(localVal)}
          className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
        />
        <div className="flex justify-between mt-1 text-[9px] text-muted-foreground">
          <span>{min}</span><span>{max}</span>
        </div>
      </div>
    </div>
  )
}
