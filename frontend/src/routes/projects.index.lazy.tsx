import { createLazyFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { Plus, Folder, LayoutDashboard, Smartphone, ArrowRight } from 'lucide-react'
import { TopNav } from '../components/TopNav'

export const Route = createLazyFileRoute('/projects/')({
  component: Projects,
})

function Projects() {
  const [projects, setProjects] = useState<any[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')

  const fetchProjects = async () => {
    const data = await api.projects.list()
    setProjects(data)
  }

  useEffect(() => { fetchProjects() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await api.projects.create({ name })
    setName('')
    setShowCreate(false)
    fetchProjects()
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="max-w-5xl mx-auto px-6 py-10 animate-fade-up">
        {/* Header */}
        <div className="flex justify-between items-start mb-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight mb-1">Projects</h1>
            <p className="text-sm text-muted-foreground">Manage your IoT environments and connected devices.</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus size={16} />
            New Project
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(project => (
            <Link 
              key={project.id}
              to="/projects/$id"
              params={{ id: project.id }}
              className="card-interactive p-5 flex flex-col gap-4 no-underline text-foreground"
            >
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Folder size={20} />
                </div>
                <div className="status-dot-live" />
              </div>
              
              <div>
                <h3 className="font-medium text-sm mb-0.5">{project.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {project.description || 'IoT environment with real-time telemetry monitoring.'}
                </p>
              </div>
              
              <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
                <div className="flex gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><LayoutDashboard size={12} /> Dashboards</span>
                  <span className="flex items-center gap-1"><Smartphone size={12} /> Mobile</span>
                </div>
                <ArrowRight size={14} className="text-muted-foreground" />
              </div>
            </Link>
          ))}
          
          {projects.length === 0 && !showCreate && (
            <button 
              onClick={() => setShowCreate(true)}
              className="col-span-full py-20 flex flex-col items-center gap-3 text-center rounded-xl border-2 border-dashed border-border hover:border-primary/30 hover:bg-muted/30 transition-all"
            >
              <Folder size={40} className="text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">Create your first project</p>
              <p className="text-xs text-muted-foreground/60">Connect devices and visualize telemetry data.</p>
            </button>
          )}
        </div>

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm" onClick={() => setShowCreate(false)}>
            <div className="w-full max-w-md card-elevated p-6 shadow-xl" onClick={e => e.stopPropagation()}>
              <h2 className="text-lg font-semibold mb-1">New Project</h2>
              <p className="text-sm text-muted-foreground mb-6">Give your project a name to get started.</p>
              <form onSubmit={handleCreate} className="space-y-4">
                <input 
                  autoFocus
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Smart Home, Factory Floor"
                />
                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button>
                  <button type="submit" className="btn-primary">Create</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
