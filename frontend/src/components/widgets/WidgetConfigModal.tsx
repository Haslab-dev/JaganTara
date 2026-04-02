import { useState } from 'react'
import { X } from 'lucide-react'
import type { WidgetConfig } from './WidgetDesigner'

interface WidgetConfigModalProps {
  widget: WidgetConfig
  onSave: (updated: WidgetConfig) => void
  onClose: () => void
}

export function WidgetConfigModal({ widget, onSave, onClose }: WidgetConfigModalProps) {
  const [config, setConfig] = useState<WidgetConfig>({ ...widget })

  const inputCls = 'input-field'
  const labelCls = 'block text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5 font-medium'

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md card-elevated flex flex-col max-h-[90vh] shadow-xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-muted/20 rounded-t-[1rem]">
          <div>
            <h2 className="text-base font-semibold text-foreground leading-none">Widget Settings</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1.5 font-medium">{config.type}</p>
          </div>
          <button onClick={onClose} className="p-2 btn-ghost rounded-xl">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
          <div>
            <label className={labelCls}>Label</label>
            <input
              className={inputCls}
              value={config.label}
              onChange={e => setConfig({ ...config, label: e.target.value })}
              placeholder="e.g. Temperature"
            />
          </div>

          <div>
            <label className={labelCls}>Datastream Reference</label>
            <input
              className={`${inputCls} font-mono text-xs`}
              value={config.datastream}
              onChange={e => setConfig({ ...config, datastream: e.target.value })}
              placeholder="device_id.stream_key"
            />
            <p className="text-[10px] text-muted-foreground mt-1.5">Format: deviceId.streamKey (e.g. esp32_01.temperature)</p>
          </div>

          <div>
            <label className={labelCls}>Unit</label>
            <input 
              className={inputCls} 
              value={config.unit || ''} 
              onChange={e => setConfig({ ...config, unit: e.target.value })} 
              placeholder="°C, %, V …" 
            />
          </div>

          {(config.type === 'gauge' || config.type === 'chart' || config.type === 'slider') && (
            <div className="flex gap-4">
              <div className="flex-1">
                <label className={labelCls}>Scale Min</label>
                <input type="number" className={inputCls} value={config.min ?? 0} onChange={e => setConfig({ ...config, min: +e.target.value })} />
              </div>
              <div className="flex-1">
                <label className={labelCls}>Scale Max</label>
                <input type="number" className={inputCls} value={config.max ?? 100} onChange={e => setConfig({ ...config, max: +e.target.value })} />
              </div>
            </div>
          )}

          {(config.type === 'chart' || config.type === 'led' || config.type === 'gauge') && (
            <div>
              <label className={labelCls}>Accent Colour</label>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  value={config.color || '#6366f1'} 
                  onChange={e => setConfig({ ...config, color: e.target.value })} 
                  className="w-12 h-10 rounded-lg border border-border bg-transparent cursor-pointer p-0" 
                />
                <input className={`${inputCls} flex-1 font-mono uppercase text-xs`} value={config.color || '#6366f1'} onChange={e => setConfig({ ...config, color: e.target.value })} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-end bg-muted/20 rounded-b-[1rem] gap-3">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={() => onSave(config)} className="btn-primary">Apply Settings</button>
        </div>
      </div>
    </div>
  )
}
