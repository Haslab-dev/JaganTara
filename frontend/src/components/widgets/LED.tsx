import { clsx } from 'clsx'
import { motion } from 'framer-motion'

interface LEDProps {
  label: string
  isOn: boolean
  color?: string
}

export function LED({ label, isOn, color = 'var(--active, #10b981)' }: LEDProps) {
  return (
    <div className="flex flex-col items-center justify-center p-5 select-none h-full">
      <div className="mb-4">
        <div className="relative">
          {isOn && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 0.3 }}
              transition={{ repeat: Infinity, duration: 2, repeatType: "reverse" }}
              className="absolute inset-0 rounded-full blur-md"
              style={{ backgroundColor: color }}
            />
          )}
          
          <div 
            className={clsx(
              "w-8 h-8 rounded-full border-2 transition-all duration-300 relative z-10",
              isOn ? "shadow-[0_0_15px_rgba(0,0,0,0.1)]" : "bg-muted border-border opacity-50"
            )}
            style={{ 
              backgroundColor: isOn ? color : undefined,
              borderColor: isOn ? 'white' : undefined,
              opacity: isOn ? 1 : 0.5
            }}
          />
        </div>
      </div>
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium text-center">{label}</span>
      <span className={clsx("text-xs mt-1 font-medium", isOn ? "text-foreground" : "text-muted-foreground")}>
        {isOn ? 'Active' : 'Idle'}
      </span>
    </div>
  )
}
