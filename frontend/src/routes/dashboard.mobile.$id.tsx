import { createFileRoute, Link } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'
import GridLayout, { WidthProvider } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import { api } from '../services/api'
import { ConfigModal } from '../components/modals/ConfigModal'
import { useTelemetry } from '../store/telemetry'
import { Gauge } from '../components/widgets/Gauge'
import { Switch } from '../components/widgets/Switch'
import { ValueDisplay } from '../components/widgets/ValueDisplay'
import { LineChart } from '../components/widgets/LineChart'
import { LED } from '../components/widgets/LED'
import { Slider } from '../components/widgets/Slider'
import { ChevronLeft, Edit2, Plus, Settings, Trash2, X, Save, Smartphone, LayoutGrid, MonitorPlay, Orbit, ActivitySquare, ToggleLeft, ArrowUpRight } from 'lucide-react'
import { WIDGET_TYPES, makeWidget, type WidgetConfig } from '../components/widgets/WidgetDesigner'
import { WidgetConfigModal } from '../components/widgets/WidgetConfigModal'

// ─── react-grid-layout setup ──────────────────────────────────────────────────
const RGL = WidthProvider(GridLayout)
const ROW_HEIGHT = 80 // Slightly shorter for mobile
const GRID_COLS = 4    // 4 columns for mobile (2x2 or 4x1 layouts)

export const Route = createFileRoute('/dashboard/mobile/$id')({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: (search.token as string) || undefined,
    }
  },
  component: MobileDashboardViewer,
})

function migrateWidgets(raw: any[]): WidgetConfig[] {
  return (raw || []).map((w: any, i: number) => ({
    id: w.id ?? crypto.randomUUID(),
    type: w.type ?? 'value',
    label: w.label ?? 'Widget',
    datastream: w.datastream ?? '',
    unit: w.unit,
    min: w.min ?? 0,
    max: w.max ?? 100,
    color: w.color ?? '#a855f7',
    x: w.x ?? 0,
    y: w.y ?? i * 2,
    w: w.w ?? 2,
    h: w.h ?? 2,
  }))
}

// ─── Main Mobile Dashboard ───────────────────────────────────────────────────
function MobileDashboardViewer() {
  const { id } = Route.useParams()
  const { token } = Route.useSearch()
  const isPublic = !!token
  const [dashboard, setDashboard] = useState<any>(null)
  const [widgets, setWidgets] = useState<WidgetConfig[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [configWidgetId, setConfigWidgetId] = useState<string | null>(null)
  const [wsStatus, setWsStatus] = useState<'connecting' | 'live' | 'offline'>('connecting')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [showWidgetPicker, setShowWidgetPicker] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    api.dashboards.get(id, token).then(data => {
      setDashboard(data)
      const raw = data.config?.blocks || data.config?.widgets || []
      setWidgets(migrateWidgets(raw))
      if (!token) {
        // Only load devices if we are authenticated (have no token)
      }
    })
  }, [id, token])

  const telemetry = useTelemetry(dashboard?.projectId ?? '')

  useEffect(() => {
    let ws: WebSocket, timer: any
    function connect() {
      ws = new WebSocket('ws://localhost:4001')
      ws.onopen = () => setWsStatus('live')
      ws.onerror = () => setWsStatus('offline')
      ws.onclose = () => { setWsStatus('offline'); timer = setTimeout(connect, 3000) }
    }
    connect()
    return () => { clearTimeout(timer); ws?.close() }
  }, [])

  const showToast = (msg: string) => {
    setToast(msg); setTimeout(() => setToast(null), 3000)
  }

  const onLayoutChange = useCallback((newLayout: any[]) => {
    const map = new Map(newLayout.map(l => [l.i, l]))
    setWidgets(prev => prev.map(w => {
      const l = map.get(w.id)
      return l ? { ...w, x: l.x, y: l.y, w: l.w, h: l.h } : w
    }))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.dashboards.update(id, { config: { blocks: widgets } })
      showToast('Dashboard saved!')
      setIsEditing(false)
    } finally { setSaving(false) }
  }

  const addWidget = (type: any) => {
    const newWidget = makeWidget(type, widgets.length)
    newWidget.w = 4 // Default to full width on mobile
    newWidget.x = 0
    newWidget.y = widgets.length * 2
    setWidgets(p => [...p, newWidget])
    setShowWidgetPicker(false)
    showToast(`${newWidget.label} added!`)
  }

  if (!dashboard) return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col" style={{ maxWidth: 480, margin: '0 auto', borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
      
      {/* Toast */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] px-4 py-2 glass border border-border/40 shadow-xl rounded-full text-xs flex items-center gap-2 font-medium">
          <span className="text-primary">✓</span> {toast}
        </div>
      )}

      {/* ── Top Bar ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 h-[72px] border-b border-border/40 glass flex items-center px-6 gap-3 shadow-sm">
        {!isPublic && (
          <Link to="/projects/$id" params={{ id: dashboard.projectId }} className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground mr-1">
            <ChevronLeft size={18} />
          </Link>
        )}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h1 className="text-sm font-semibold truncate leading-none mb-1">{dashboard.name}</h1>
          <div className="flex items-center gap-1.5">
            <div className={`status-pulse ${wsStatus === 'live' ? 'status-pulse-online' : 'status-pulse-offline'}`} />
            <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider leading-none">
              {wsStatus === 'live' ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>

        {!isPublic && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(v => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${isEditing ? 'bg-primary text-white shadow-[0_4px_12px_rgba(99,102,241,0.3)]' : 'bg-muted text-muted-foreground hover:text-foreground border border-border/40'}`}
            >
              {isEditing ? <Save size={12} /> : <Edit2 size={12} />}
              {isEditing && <span>Done</span>}
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 border border-border/40 bg-muted/30 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
            >
              <Settings size={16} />
            </button>
          </div>
        )}
      </header>

      {/* ── Main Dashboard Content ─────────────────────────────────── */}
      <main className={`flex-1 p-2 relative overflow-x-hidden ${!isPublic ? 'pb-24' : 'pb-8'}`}>
        <RGL
          layout={widgets.map(w => ({ i: w.id, x: w.x, y: w.y, w: w.w, h: w.h }))}
          cols={GRID_COLS}
          rowHeight={ROW_HEIGHT}
          isDraggable={isEditing}
          isResizable={isEditing}
          onLayoutChange={onLayoutChange}
          margin={[8, 8]}
          containerPadding={[8, 8]}
          useCSSTransforms={true}
          className={isEditing ? 'bg-[radial-gradient(var(--foreground)_1px,transparent_1px)] [background-size:24px_24px] z-0 opacity-100' : ''}
        >
          {widgets.map(widget => (
            <div
              key={widget.id}
              className={`group relative rounded-[2rem] overflow-hidden transition-all duration-300 glass border border-border/40 shadow-xl ${
                isEditing ? 'ring-2 ring-primary/20 active:ring-primary/50 cursor-move' : ''
              }`}
            >
              {isEditing && (
                <div className="absolute top-2 right-2 z-20 flex gap-1.5">
                  <button
                    onMouseDown={e => e.stopPropagation()}
                    onClick={() => setConfigWidgetId(widget.id)}
                    className="p-1.5 bg-background shadow-md border border-border/40 hover:bg-primary rounded-xl text-muted-foreground hover:text-primary-foreground transition-all"
                  >
                    <Settings size={12} />
                  </button>
                  <button
                    onMouseDown={e => e.stopPropagation()}
                    onClick={() => setWidgets(p => p.filter(w => w.id !== widget.id))}
                    className="p-1.5 bg-background shadow-md border border-border/40 hover:bg-destructive rounded-xl text-muted-foreground hover:text-destructive-foreground transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}

              <div className="w-full h-full pointer-events-none">
                {widget.type === 'gauge' && (
                  <div className="p-2 h-full flex flex-col justify-center transform scale-90 origin-center">
                    <Gauge label={widget.label} value={parseFloat(telemetry[widget.datastream] || '0')} min={widget.min} max={widget.max} unit={widget.unit} />
                  </div>
                )}
                {widget.type === 'switch' && (
                  <div className="p-1 h-full flex items-center justify-center">
                     <div className="scale-75 pointer-events-auto">
                        <Switch label={widget.label} isOn={telemetry[widget.datastream] === 'true' || telemetry[widget.datastream] === '1'} onToggle={() => {}} />
                     </div>
                  </div>
                )}
                {widget.type === 'value' && (
                  <div className="p-4 h-full flex flex-col justify-center text-center">
                     <ValueDisplay label={widget.label} value={telemetry[widget.datastream] || '—'} unit={widget.unit} />
                  </div>
                )}
                {widget.type === 'led' && (
                  <div className="p-4 h-full flex items-center justify-center">
                     <LED label={widget.label} isOn={telemetry[widget.datastream] === 'true' || telemetry[widget.datastream] === '1'} color={widget.color} />
                  </div>
                )}
                {widget.type === 'slider' && (
                   <div className="p-4 h-full flex items-center justify-center pointer-events-auto">
                      <Slider 
                        label={widget.label} 
                        value={parseFloat(telemetry[widget.datastream] || '0')} 
                        min={widget.min} 
                        max={widget.max} 
                        unit={widget.unit}
                        onChange={v => {
                           const [deviceId, datastreamId] = widget.datastream.split('.')
                           if (deviceId && datastreamId) api.telemetry.send({ deviceId, datastreamId, value: v.toString() })
                        }}
                      />
                   </div>
                )}
                {widget.type === 'chart' && (
                   <LineChart label={widget.label} value={telemetry[widget.datastream] || '0'} unit={widget.unit} color={widget.color} />
                )}
              </div>
            </div>
          ))}
        </RGL>

        {widgets.length === 0 && !isEditing && (
          <div className="py-24 text-center opacity-30 text-muted-foreground">
             <Smartphone size={56} className="mx-auto mb-4" />
             <p className="font-bold text-sm uppercase tracking-widest">Dashboard Empty</p>
          </div>
        )}
      </main>

      {/* ── Bottom Controls ── Only in Private mode */}
      {!isPublic && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] p-6 glass bg-background/80 border-t border-border/40 z-50">
          {isEditing ? (
            <div className="flex gap-3">
               <button
                 onClick={() => setShowWidgetPicker(true)}
                 className="flex-1 bg-muted hover:bg-muted/80 text-foreground py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 border border-border/40 shadow-sm transition-all"
               >
                 <Plus size={16} /> Add Widget
               </button>
               <button
                 onClick={handleSave}
                 disabled={saving}
                 className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-2xl font-bold text-sm shadow-[0_0_20px_rgba(var(--primary),0.3)] disabled:opacity-50 transition-all font-semibold"
               >
                 {saving ? 'Saving…' : 'Save Layout'}
               </button>
            </div>
          ) : (
            <nav className="flex justify-around items-center">
               <div className="p-3 text-primary bg-primary/10 rounded-2xl shadow-sm border border-primary/20"><Smartphone size={24} /></div>
               <button onClick={() => setIsEditing(true)} className="p-3 text-muted-foreground hover:bg-muted/50 rounded-2xl hover:text-foreground transition-all"><LayoutGrid size={24} /></button>
               <button onClick={() => setShowSettings(true)} className="p-3 text-muted-foreground hover:bg-muted/50 rounded-2xl hover:text-foreground transition-all"><Settings size={24} /></button>
            </nav>
          )}
        </div>
      )}

      {/* Dashboard Settings Modal */}
      {showSettings && (
        <ConfigModal
          title="Mobile App Settings"
          name={dashboard.name}
          isPublic={dashboard.isPublic}
          publicToken={dashboard.publicToken}
          showSharing={true}
          shareId={`mobile/${dashboard.id}`}
          onClose={() => setShowSettings(false)}
          onSave={async (newName, isPublic) => {
            await api.dashboards.update(id, { name: newName, isPublic })
            setDashboard({ ...dashboard, name: newName, isPublic })
            setShowSettings(false)
            showToast('Settings updated!')
          }}
          onDelete={async () => {
            await api.dashboards.delete(id)
            window.history.back()
          }}
        />
      )}

      {/* Widget Picker Modal */}
      {showWidgetPicker && (
         <div className="fixed inset-0 z-[200] flex items-end justify-center p-4 bg-background/80 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="w-full max-w-sm glass border-border/40 rounded-t-[32px] p-8 pb-12 animate-in slide-in-from-bottom duration-500 shadow-2xl">
               <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-semibold tracking-tight">Add Widget</h2>
                  <button onClick={() => setShowWidgetPicker(false)} className="p-2 btn-ghost rounded-xl"><X size={20} /></button>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  {WIDGET_TYPES.map(w => (
                     <button
                       key={w.type}
                       onClick={() => addWidget(w.type)}
                       className="p-6 bg-muted/40 hover:bg-card border border-border/40 hover:border-primary/30 rounded-[2rem] flex flex-col items-center gap-4 transition-all group shadow-sm hover:shadow-lg"
                     >
                        <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary/60 group-hover:text-primary transition-all shadow-inner group-hover:bg-primary/10">
                           {w.type === 'value' && <MonitorPlay size={24} strokeWidth={1.5} />}
                           {w.type === 'gauge' && <Orbit size={24} strokeWidth={1.5} />}
                           {w.type === 'chart' && <ActivitySquare size={24} strokeWidth={1.5} />}
                           {w.type === 'switch' && <ToggleLeft size={24} strokeWidth={1.5} />}
                           {w.type === 'led' && <div className="w-4 h-4 rounded-full bg-primary ring-4 ring-primary/20 blur-[1px]" />}
                           {w.type === 'slider' && <ArrowUpRight size={24} strokeWidth={1.5} className="rotate-45" />}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-foreground">{w.label}</span>
                     </button>
                  ))}
               </div>
            </div>
         </div>
      )}

      {/* Config Modal */}
      {configWidgetId && (
        <WidgetConfigModal
          widget={widgets.find(w => w.id === configWidgetId)!}
          onSave={updated => {
            setWidgets(p => p.map(w => w.id === updated.id ? updated : w))
            setConfigWidgetId(null)
          }}
          onClose={() => setConfigWidgetId(null)}
        />
      )}
    </div>
  )
}
