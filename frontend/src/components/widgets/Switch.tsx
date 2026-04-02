interface SwitchProps {
  label: string;
  isOn: boolean;
  onToggle: (state: boolean) => void;
}

export function Switch({ label, isOn, onToggle }: SwitchProps) {
  return (
    <div className="p-5 flex justify-between items-center w-full h-full select-none">
      <span className="text-sm font-medium">{label}</span>
      <button 
        onClick={() => onToggle(!isOn)}
        className={`w-11 h-6 rounded-full transition-all relative ${isOn ? 'bg-primary' : 'bg-muted'}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${isOn ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  )
}
