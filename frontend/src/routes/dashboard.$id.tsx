import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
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
import {
  ChevronLeft, Edit2, ToggleLeft, ActivitySquare, Orbit, ArrowUpRight, MonitorPlay,
  Save, Settings, Plus, Trash2, X, Activity
} from 'lucide-react'
import { WIDGET_TYPES, makeWidget, type WidgetConfig } from '../components/widgets/WidgetDesigner'
import { WidgetConfigModal } from '../components/widgets/WidgetConfigModal'

// ─── react-grid-layout setup ──────────────────────────────────────────────────
const RGL = WidthProvider(GridLayout)
const ROW_HEIGHT = 80
const GRID_COLS = 12

export const Route = createFileRoute('/dashboard/$id')({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: (search.token as string) || undefined,
    }
  },
  component: DashboardViewer,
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
    color: w.color ?? 'var(--primary)',
    x: w.x ?? (i * 3) % GRID_COLS,
    y: w.y ?? Math.floor((i * 3) / GRID_COLS) * 2,
    w: w.w ?? 3,
    h: w.h ?? 2,
  }))
}

function renderWidget(w: WidgetConfig, val: string, onCommand?: (ds: string, val: string) => void) {
  const num = parseFloat(val || '0')
  const isOn = val === '1' || val === 'true'

  switch (w.type) {
    case 'gauge':
      return <Gauge label={w.label} value={num} min={w.min} max={w.max} unit={w.unit} color={w.color} />
    case 'switch':
      return <Switch label={w.label} isOn={isOn} onToggle={(state: boolean) => onCommand?.(w.datastream, state ? '1' : '0')} />
    case 'value':
      return <ValueDisplay label={w.label} value={val || '0'} unit={w.unit} color={w.color} />
    case 'chart':
      return <LineChart label={w.label} value={num} unit={w.unit} color={w.color} />
    case 'led':
      return <LED label={w.label} isOn={isOn} color={w.color} />
    case 'slider':
      return (
        <div className="pointer-events-auto w-full h-full">
          <Slider label={w.label} value={num} min={w.min} max={w.max} unit={w.unit} onChange={v => onCommand?.(w.datastream, String(v))} />
        </div>
      )
    default:
      return <div>Unknown</div>
  }
}

// ─── Widget Grid Component ───────────────────────────────────────────────────
function WidgetGrid({
  widgets,
  isEditing,
  telemetry,
  onLayoutChange,
  onDelete,
  onConfig,
  onDrop,
  onCommand,
}: {
  widgets: WidgetConfig[]
  isEditing: boolean
  telemetry: Record<string, string>
  onLayoutChange: (l: any[]) => void
  onDelete: (id: string) => void
  onConfig: (id: string) => void
  onDrop: (_layout: any, item: any, e: any) => void
  onCommand?: (datastreamId: string, value: string) => void
}) {
  const layout = widgets.map(w => ({
    i: w.id,
    x: w.x,
    y: w.y,
    w: w.w,
    h: w.h,
    minW: 2,
    minH: 1,
  }))

  return (
    <RGL
      layout={layout}
      cols={GRID_COLS}
      rowHeight={ROW_HEIGHT}
      isDraggable={isEditing}
      isResizable={isEditing}
      isDroppable={isEditing}
      onLayoutChange={onLayoutChange}
      onDrop={onDrop}
      droppingItem={{ i: "__dropping-elem__", w: 3, h: 2 }}
      margin={[20, 20]}
      containerPadding={[20, 20]}
      useCSSTransforms={true}
      style={{ minHeight: 'calc(100vh - 180px)' }}
      className={isEditing ? 'bg-[radial-gradient(var(--foreground)_1px,transparent_1px)] [background-size:24px_24px] z-0' : ''}
    >
      {widgets.map(widget => (
        <div
          key={widget.id}
          className={`group relative rounded-[2.5rem] overflow-hidden transition-all duration-500 glass border-border/40 hover:border-primary/20 hover:shadow-2xl hover:scale-[1.005] ${
            isEditing ? 'ring-2 ring-primary/10 cursor-move' : ''
          }`}
        >
          {/* Action buttons (edit mode) */}
          {isEditing && (
            <div className="absolute top-4 right-4 z-20 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all scale-95 group-hover:scale-100">
              <button
                onMouseDown={e => e.stopPropagation()}
                onClick={e => { e.stopPropagation(); onConfig(widget.id) }}
                className="p-2 bg-background border border-border/40 hover:bg-primary hover:text-white rounded-xl transition-all"
                title="Settings"
              >
                <Settings size={14} />
              </button>
              <button
                onMouseDown={e => e.stopPropagation()}
                onClick={e => { e.stopPropagation(); onDelete(widget.id) }}
                className="p-2 bg-background border border-border/40 hover:bg-red-500 hover:text-white rounded-xl transition-all"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}

          {/* Edit mode dashed border */}
          {isEditing && (
            <div className="absolute inset-0 border border-dashed border-primary/10 rounded-[2.5rem] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10" />
          )}

          <div className="w-full h-full">
            {renderWidget(widget, telemetry[widget.datastream] || '0', onCommand)}
          </div>
        </div>
      ))}
    </RGL>
  )
}

// ─── Main Viewer Component ────────────────────────────────────────────────────
function DashboardViewer() {
  const { id } = Route.useParams()
  const { token } = Route.useSearch()
  const [dashboard, setDashboard] = useState<any>(null)
  const [widgets, setWidgets] = useState<WidgetConfig[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const [showConfig, setShowConfig] = useState(false)
  const [configWidgetId, setConfigWidgetId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  
  const telemetry = useTelemetry(state => state.data)
  const isPublic = !!token

  useEffect(() => {
    api.dashboards.get(id, token).then(data => {
      setDashboard(data)
      setWidgets(migrateWidgets(data.config?.widgets))
    })
  }, [id, token])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const handleSave = async () => {
    showToast('Saving mission configuration...')
    await api.dashboards.update(id, { config: { widgets } })
    setIsEditing(false)
    showToast('Environment updated successfully.')
  }

  const handleLayoutChange = (layout: any[]) => {
    setWidgets(prev => prev.map(w => {
      const l = layout.find(item => item.i === w.id)
      return l ? { ...w, x: l.x, y: l.y, w: l.w, h: l.h } : w
    }))
  }

  const handleAddWidget = (type: any) => {
    const newWidget = makeWidget(type.type, widgets.length)
    setWidgets(prev => [...prev, newWidget])
    setShowPicker(false)
  }

  const handleDeleteWidget = (id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id))
  }

  const handleConfigWidget = (id: string, updates: Partial<WidgetConfig>) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w))
  }

  const configWidget = widgets.find(w => w.id === configWidgetId)

  if (!dashboard) return (
    <div className="h-screen flex items-center justify-center bg-background">
       <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden selection:bg-primary/20">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 glass rounded-2xl border border-primary/20 shadow-2xl text-xs font-semibold tracking-wide animate-fade-up">
          <div className="flex items-center gap-3">
             <div className="status-pulse status-pulse-online" />
             {toast}
          </div>
        </div>
      )}

      {/* ── Top Navigation Bar ────────────────────────────────────────────── */}
      <header className="flex-shrink-0 h-[72px] border-b border-border/40 glass flex items-center px-8 gap-6 z-50 shadow-sm relative">
        {!isPublic && (
          <>
            <Link to="/projects/$id" params={{ id: dashboard.projectId }} className="p-2 hover:bg-muted/50 rounded-xl transition-all text-muted-foreground mr-2">
              <ChevronLeft size={18} />
            </Link>
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                  <Activity size={16} />
               </div>
               <div>
                  <h1 className="text-sm font-semibold tracking-tight leading-none mb-1">{dashboard.name}</h1>
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider leading-none">Web Dashboard</p>
               </div>
            </div>
          </>
        )}
        
        {isPublic && (
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-white">
                 <Activity size={18} />
              </div>
              <h1 className="text-sm font-bold tracking-tight">{dashboard.name}</h1>
           </div>
        )}

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          {!isPublic && (
            <>
              <div className="flex bg-muted/30 p-1.5 rounded-2xl border border-border/40 mr-4">
                 {isEditing && (
                    <button onClick={() => setShowPicker(!showPicker)} className="px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 hover:bg-primary/10 text-primary hover:shadow-sm mr-2">
                       <Plus size={14} /> Add Widget
                    </button>
                 )}
                 <button onClick={() => {
                   if (isEditing) handleSave()
                   else setIsEditing(true)
                 }} className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${isEditing ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}>
                   {isEditing ? <Save size={14} /> : <Edit2 size={14} />}
                   {isEditing ? 'Save Layout' : 'Edit Layout'}
                 </button>
              </div>
              <button onClick={() => setShowConfig(true)} className="p-2.5 hover:bg-muted/50 rounded-xl transition-all border border-border/40 text-muted-foreground hover:text-foreground">
                <Settings size={18} />
              </button>
            </>
          )}
          <div className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center gap-2 ml-2">
             <div className="status-pulse status-pulse-online" />
             <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Environment Live</span>
          </div>
        </div>
      </header>

      {/* ── Main Layout Workspace ─────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Content Canvas */}
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-[radial-gradient(circle_at_center,var(--foreground)_1px,transparent_1px)] [background-size:64px_64px] [background-opacity:0.01]">

          {/* Grid Canvas */}
          <div className="p-4">
             <WidgetGrid
               widgets={widgets}
               isEditing={isEditing}
               telemetry={telemetry}
               onLayoutChange={handleLayoutChange}
               onDelete={handleDeleteWidget}
               onConfig={(id) => setConfigWidgetId(id)}
               onDrop={(_l, item) => handleAddWidget({ id: 'value', label: 'New Sensor View' })}
               onCommand={(ds, val) => api.telemetry.send({ deviceId: 'system', datastreamId: ds, value: val })}
             />
          </div>
        </main>
      </div>

      {/* ── Modals & Overlays ─────────────────────────────────────────────── */}
      {showPicker && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="w-full max-w-2xl glass rounded-[3rem] p-12 border-primary/10 shadow-3xl">
              <div className="flex justify-between items-center mb-10">
                 <div>
                    <h2 className="text-3xl font-bold tracking-tighter">Sensor Node Picker</h2>
                    <p className="text-sm font-medium text-muted-foreground mt-1">Select a visualization cluster to deploy into your environment.</p>
                 </div>
                 <button onClick={() => setShowPicker(false)} className="p-3 bg-muted/50 hover:bg-muted text-foreground rounded-2xl transition-all">
                    <X size={20} />
                 </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                 {WIDGET_TYPES.map(type => (
                   <button
                     key={type.type}
                     onClick={() => handleAddWidget(type)}
                     className="flex flex-col items-center p-8 glass hover:bg-card border border-border/40 rounded-[2rem] hover:border-primary/30 transition-all group shadow-sm hover:shadow-xl hover:scale-105"
                   >
                     <div className="w-16 h-16 rounded-3xl bg-primary/5 flex items-center justify-center text-primary/60 group-hover:text-primary transition-all mb-4 group-hover:bg-primary/10 shadow-inner">
                        {type.type === 'value' && <MonitorPlay size={28} strokeWidth={1.5} />}
                        {type.type === 'gauge' && <Orbit size={28} strokeWidth={1.5} />}
                        {type.type === 'chart' && <ActivitySquare size={28} strokeWidth={1.5} />}
                        {type.type === 'switch' && <ToggleLeft size={28} strokeWidth={1.5} />}
                        {type.type === 'led' && <div className="w-5 h-5 rounded-full bg-primary ring-4 ring-primary/20 blur-[1px]" />}
                        {type.type === 'slider' && <ArrowUpRight size={28} strokeWidth={1.5} className="rotate-45" />}
                     </div>
                     <span className="text-[11px] font-bold uppercase tracking-widest text-foreground">{type.label}</span>
                     <span className="text-[10px] text-muted-foreground mt-1 text-center font-medium leading-tight opacity-70 group-hover:opacity-100">{type.desc}</span>
                   </button>
                 ))}
              </div>
           </div>
         </div>
      )}

      {configWidget && (
        <WidgetConfigModal
          widget={configWidget}
          onClose={() => setConfigWidgetId(null)}
          onSave={(updates) => {
            handleConfigWidget(configWidget.id, updates)
            setConfigWidgetId(null)
          }}
        />
      )}

      {showConfig && (
        <ConfigModal
          title="Dashboard Authority"
          name={dashboard.name}
          isPublic={dashboard.isPublic}
          publicToken={dashboard.publicToken}
          showSharing={true}
          shareId={dashboard.id}
          onClose={() => setShowConfig(false)}
          onSave={async (newName, isPub) => {
            await api.dashboards.update(id, { name: newName, isPublic: isPub })
            setDashboard({ ...dashboard, name: newName, isPublic: isPub })
            setShowConfig(false)
          }}
        />
      )}
    </div>
  )
}
