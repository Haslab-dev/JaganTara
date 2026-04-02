import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { ConfigModal } from '../components/modals/ConfigModal'
import { 
  Smartphone, Zap, Settings, ChevronLeft,
  AlertTriangle, Database, Plus, Cpu, Globe, ArrowRight, Copy, Check
} from 'lucide-react'
import { TopNav } from '../components/TopNav'

export const Route = createFileRoute('/projects/$id')({
  component: ProjectDetail,
})

function ProjectDetail() {
  const { id } = Route.useParams()
  const [project, setProject] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('devices')

  const fetchProject = () => {
    api.projects.get(id).then(setProject).catch(() => setError('Project not found'))
  }
  useEffect(() => { fetchProject() }, [id])

  if (error) return (
    <div className="h-screen flex flex-col items-center justify-center bg-background">
      <AlertTriangle size={48} className="text-accent-rose mb-4" />
      <h2 className="text-xl font-semibold mb-2">{error}</h2>
      <Link to="/projects" className="btn-ghost text-primary">← Back to projects</Link>
    </div>
  )
  if (!project) return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const tabs = [
    { id: 'devices', label: 'Devices', icon: Cpu },
    { id: 'web', label: 'Web Dashboards', icon: Globe },
    { id: 'mobile', label: 'Mobile Apps', icon: Smartphone },
    { id: 'flow', label: 'Automation', icon: Zap },
    { id: 'logs', label: 'Data Logs', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="max-w-5xl mx-auto px-6 py-8 animate-fade-up">
        {/* Breadcrumb */}
        <Link to="/projects" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ChevronLeft size={14} /> Projects
        </Link>

        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Active</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Manage devices, dashboards, and automation for this project.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border mb-8 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm transition-all whitespace-nowrap border-b-2 -mb-[1px] ${
                activeTab === tab.id 
                  ? 'border-primary text-foreground font-medium' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="animate-fade-up">
          {activeTab === 'devices' && <DeviceList projectId={id} />}
          {activeTab === 'web' && <DashboardList projectId={id} type="web" />}
          {activeTab === 'mobile' && <DashboardList projectId={id} type="mobile_app" />}
          {activeTab === 'flow' && <FlowList projectId={id} />}
          {activeTab === 'logs' && <DataLogs projectId={id} />}
          {activeTab === 'settings' && <ProjectSettings project={project} onUpdate={(updated) => setProject({ ...project, ...updated })} />}
        </div>
      </main>
    </div>
  )
}

/* ── Device List ────────────────────────── */
function DeviceList({ projectId }: { projectId: string }) {
  const [devices, setDevices] = useState<any[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [configDevice, setConfigDevice] = useState<any>(null)
  const [showAddStream, setShowAddStream] = useState<string | null>(null)
  
  const fetchDevices = () => { api.projects.devices(projectId).then(setDevices) }
  useEffect(() => { fetchDevices() }, [projectId])

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Devices</h2>
        <button onClick={() => setShowCreate(true)} className="btn-primary text-sm">
          <Plus size={14} /> Add Device
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map(device => (
          <div key={device.id} className="card-elevated p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Cpu size={20} />
              </div>
              <button 
                onClick={() => setConfigDevice(device)}
                className="btn-ghost p-1.5"
              >
                <Settings size={16} />
              </button>
            </div>
            
            <h4 className="font-medium text-sm mb-1">{device.name}</h4>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[10px] font-medium text-muted-foreground px-1.5 py-0.5 bg-muted rounded">{device.type}</span>
            </div>

            <CopyField label="Device ID" value={device.id} />

            <div className="flex gap-2 mt-4 pt-4 border-t border-border">
              <button onClick={() => setShowAddStream(device.id)} className="flex-1 btn-ghost text-xs text-primary">
                + Stream
              </button>
            </div>
          </div>
        ))}
      </div>

      {showCreate && <CreateDeviceModal projectId={projectId} onClose={() => setShowCreate(false)} onCreated={fetchDevices} />}
      
      {configDevice && (
        <ConfigModal
          title="Device Settings"
          name={configDevice.name}
          onClose={() => setConfigDevice(null)}
          onSave={async (newName) => {
            await api.devices.update(configDevice.id, { name: newName })
            fetchDevices()
            setConfigDevice(null)
          }}
          onDelete={async () => {
            await api.devices.delete(configDevice.id)
            fetchDevices()
            setConfigDevice(null)
          }}
        />
      )}

      {showAddStream && (
        <AddStreamModal deviceId={showAddStream} onClose={() => setShowAddStream(null)} onCreated={fetchDevices} />
      )}
    </div>
  )
}

/* ── Dashboard List ────────────────────── */
function DashboardList({ projectId, type }: { projectId: string, type: 'web' | 'mobile_app' }) {
  const [dashboards, setDashboards] = useState<any[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [configDash, setConfigDash] = useState<any>(null)

  const fetchDashboards = () => { api.projects.dashboards(projectId).then(setDashboards) }
  useEffect(() => { fetchDashboards() }, [projectId])

  const handleCreate = async (name: string) => {
    await api.projects.createDashboard(projectId, { name, type, config: type === 'web' ? { widgets: [] } : { blocks: [] } })
    setShowCreate(false)
    fetchDashboards()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">{type === 'web' ? 'Web Dashboards' : 'Mobile Apps'}</h2>
        <button onClick={() => setShowCreate(true)} className="btn-primary text-sm">
          <Plus size={14} /> Create
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {dashboards.filter(d => d.type === type).map(dashboard => (
          <div key={dashboard.id} className="card-elevated p-5">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue">
                {type === 'web' ? <Globe size={20} /> : <Smartphone size={20} />}
              </div>
              <button onClick={() => setConfigDash(dashboard)} className="btn-ghost p-1.5">
                <Settings size={16} />
              </button>
            </div>
            
            <h4 className="font-medium text-sm mb-1">{dashboard.name}</h4>
            <span className="text-[10px] text-muted-foreground">{type === 'web' ? 'Web Dashboard' : 'Mobile App'}</span>

            <CopyField label="ID" value={dashboard.id} />

            <div className="mt-4 pt-4 border-t border-border">
              <Link 
                to={type === 'web' ? "/dashboard/$id" : "/dashboard/mobile/$id" as any}
                params={{ id: dashboard.id } as any}
                className="text-xs font-medium text-primary hover:text-primary/80 flex items-center gap-1"
              >
                Open editor <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        ))}
        
        <button 
          onClick={() => setShowCreate(true)}
          className="flex flex-col items-center justify-center gap-2 p-8 rounded-xl border-2 border-dashed border-border hover:border-primary/30 hover:bg-muted/30 transition-all text-muted-foreground"
        >
          {type === 'web' ? <Globe size={24} /> : <Smartphone size={24} />}
          <span className="text-xs font-medium">Add {type === 'web' ? 'Dashboard' : 'App'}</span>
        </button>
      </div>

      {showCreate && <CreateNameModal label={type === 'web' ? 'Dashboard' : 'App'} onClose={() => setShowCreate(false)} onCreated={handleCreate} />}
      
      {configDash && (
        <ConfigModal
          title="Dashboard Settings"
          name={configDash.name}
          isPublic={configDash.isPublic}
          publicToken={configDash.publicToken}
          showSharing={true}
          shareId={type === 'mobile_app' ? `mobile/${configDash.id}` : configDash.id}
          onClose={() => setConfigDash(null)}
          onSave={async (newName, isPublic) => {
            await api.dashboards.update(configDash.id, { name: newName, isPublic })
            fetchDashboards()
            setConfigDash(null)
          }}
          onDelete={async () => {
            await api.dashboards.delete(configDash.id)
            fetchDashboards()
            setConfigDash(null)
          }}
        />
      )}
    </div>
  )
}

/* ── Data Logs ────────────────────────── */
function DataLogs({ projectId }: { projectId: string }) {
  const [logs, setLogs] = useState<any[]>([])
  
  useEffect(() => {
    api.projects.logs(projectId).then(setLogs)
    const interval = setInterval(() => api.projects.logs(projectId).then(setLogs), 5000)
    return () => clearInterval(interval)
  }, [projectId])

  return (
    <div>
      <h2 className="text-lg font-semibold mb-6">Telemetry Data</h2>
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Device</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Stream</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Value</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {logs.length === 0 && (
              <tr><td colSpan={4} className="py-12 text-center text-muted-foreground text-sm">No telemetry data yet.</td></tr>
            )}
            {logs.map((log, i) => (
              <tr key={i} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3 font-medium">{log.deviceName || '—'}</td>
                <td className="px-4 py-3"><code className="text-xs bg-muted px-1.5 py-0.5 rounded">{log.datastreamId}</code></td>
                <td className="px-4 py-3 font-medium">{log.value}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(log.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ── Flow List ────────────────────────── */
function FlowList({ projectId }: { projectId: string }) {
  const [flows, setFlows] = useState<any[]>([])
  const [showCreate, setShowCreate] = useState(false)

  const fetchFlows = () => api.projects.flows(projectId).then(setFlows)
  useEffect(() => { fetchFlows() }, [projectId])

  const handleCreate = async (name: string) => {
    await api.projects.createFlow(projectId, { name })
    setShowCreate(false)
    fetchFlows()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Automation Flows</h2>
        <button onClick={() => setShowCreate(true)} className="btn-primary text-sm">
          <Plus size={14} /> New Flow
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {flows.map(flow => (
          <Link key={flow.id} to="/flows/$id" params={{ id: flow.id }} className="card-interactive p-5 no-underline text-foreground">
            <div className="w-10 h-10 rounded-lg bg-accent-amber/10 flex items-center justify-center text-accent-amber mb-4">
              <Zap size={20} />
            </div>
            <h4 className="font-medium text-sm mb-1">{flow.name}</h4>
            <p className="text-xs text-muted-foreground">Automation logic chain</p>
          </Link>
        ))}
      </div>

      {showCreate && <CreateNameModal label="Flow" onClose={() => setShowCreate(false)} onCreated={handleCreate} />}
    </div>
  )
}

/* ── Reusable modals/components ────── */
function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="mt-3 p-2.5 bg-muted/50 rounded-lg flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-[10px] text-muted-foreground mb-0.5">{label}</p>
        <p className="text-[11px] font-mono truncate">{value}</p>
      </div>
      <button 
        onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
        className="btn-ghost p-1 flex-shrink-0"
      >
        {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
      </button>
    </div>
  )
}

function CreateDeviceModal({ projectId, onClose, onCreated }: { projectId: string; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('ESP32')
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md card-elevated p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-1">Add Device</h2>
        <p className="text-sm text-muted-foreground mb-6">Register a new hardware device.</p>
        <form onSubmit={async e => { e.preventDefault(); await api.projects.createDevice(projectId, { name, type }); onCreated(); onClose() }} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Name</label>
            <input autoFocus value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder="e.g. Temperature Sensor" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Type</label>
            <select value={type} onChange={e => setType(e.target.value)} className="input-field">
              <option>ESP32</option><option>ESP8266</option><option>Arduino</option><option>Raspberry Pi</option><option>STM32</option>
            </select>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Add</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CreateNameModal({ label, onClose, onCreated }: { label: string; onClose: () => void; onCreated: (name: string) => void }) {
  const [name, setName] = useState('')
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md card-elevated p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">New {label}</h2>
        <form onSubmit={e => { e.preventDefault(); if (name.trim()) onCreated(name) }} className="space-y-4">
          <input autoFocus value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder={`${label} name`} />
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AddStreamModal({ deviceId, onClose, onCreated }: { deviceId: string; onClose: () => void; onCreated: () => void }) {
  const [key, setKey] = useState('')
  const [type, setType] = useState('number')
  const [mode, setMode] = useState('telemetry')
  
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md card-elevated p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">New Data Stream</h2>
        <form onSubmit={async e => { e.preventDefault(); await api.devices.createDatastream(deviceId, { key, type: type as any, mode: mode as any }); onCreated(); onClose() }} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Stream Key</label>
            <input autoFocus value={key} onChange={e => setKey(e.target.value)} className="input-field" placeholder="e.g. temperature" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Type</label>
              <select value={type} onChange={e => setType(e.target.value)} className="input-field">
                <option value="number">Number</option><option value="boolean">Boolean</option><option value="string">String</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)} className="input-field">
                <option value="telemetry">Telemetry</option><option value="command">Command</option><option value="hybrid">Hybrid</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ProjectSettings({ project, onUpdate }: { project: any, onUpdate: (p: any) => void }) {
  const [name, setName] = useState(project.name || '')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const navigate = Route.useNavigate()

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await api.projects.update(project.id, { name })
      onUpdate(updated)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) return
    setDeleting(true)
    try {
      await api.projects.delete(project.id)
      navigate({ to: '/projects' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="max-w-xl mt-4">
      <div className="card-elevated p-6 shadow-sm border border-border/40 space-y-8 glass">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-1">Project Settings</h2>
          <p className="text-xs text-muted-foreground mb-4">View and manage your project details and authority.</p>
          <div className="mb-6">
             <CopyField value={project.id} label="Project ID" />
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Project Name</label>
            <input 
               value={name} 
               onChange={e => setName(e.target.value)} 
               className="input-field" 
               placeholder="Project name"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center shadow-md">
             {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="pt-8 border-t border-border/40">
           <h3 className="text-sm font-bold text-destructive mb-1 uppercase tracking-widest">Danger Zone</h3>
           <p className="text-xs text-muted-foreground mb-6">Deleting this project will permanently remove all associated devices, dashboards, automations, and data logs. This action cannot be undone.</p>
           <button onClick={handleDelete} disabled={deleting} className="px-4 py-3 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground rounded-xl transition-all font-semibold text-xs border border-destructive/20 w-full shadow-sm">
              {deleting ? 'Terminating Project...' : 'Delete Project'}
           </button>
        </div>
      </div>
    </div>
  )
}
