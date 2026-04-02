import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { 
  ChevronLeft, Save, Settings, X, Zap, 
  Database, ArrowRight, Play, Bell, Globe
} from 'lucide-react'
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  type Connection,
  type Edge,
  type Node
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

export const Route = createFileRoute('/flows/$id')({
  component: FlowDesigner,
})



const nodeTypes = {
  custom: CustomNode
};

function FlowDesigner() {
  const params = Route.useParams() as any
  const id = params.id
  const [flow, setFlow] = useState<any>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [saving, setSaving] = useState(false)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

  useEffect(() => {
    api.flows.get(id).then(data => {
      setFlow(data)
      const mappedNodes = (data.config?.nodes || []).map((n: any, i: number) => {
        if (!n.position) {
          return {
            id: n.id || crypto.randomUUID(),
            type: 'custom',
            position: { x: 100 + i * 50, y: 100 + i * 50 },
            data: { ...n }
          }
        }
        return n
      })
      setNodes(mappedNodes)
      setEdges(data.config?.edges || [])
    })
  }, [id])

  const onConnect = (params: Connection) => setEdges((eds) => addEdge(params, eds));

  const onDragOver = (event: any) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const onDrop = (event: any) => {
    event.preventDefault();

    const type = event.dataTransfer.getData('application/reactflow');
    if (typeof type === 'undefined' || !type || !reactFlowInstance) return;

    const position = reactFlowInstance.screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });

    const newNode: Node = {
      id: crypto.randomUUID(),
      type: 'custom',
      position,
      data: {
        type,
        label: `New ${type}`,
        config: {}
      }
    };

    setNodes((nds) => nds.concat(newNode));
  };

  const updateNodeConfig = (key: string, value: any) => {
    setNodes(nds => nds.map(n => {
      if (n.id === selectedNodeId) {
        const currentData = n.data as any;
        return { 
          ...n, 
          data: { 
            ...currentData, 
            config: { ...(currentData.config || {}), [key]: value } 
          } 
        }
      }
      return n;
    }))
  }

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.flows.update(id, { config: { nodes, edges } })
    } finally {
      setSaving(false)
    }
  }

  const addNode = (type: string) => {
    const newNode: Node = {
      id: crypto.randomUUID(),
      type: 'custom',
      position: { x: 100 + nodes.length * 20, y: 100 + nodes.length * 20 },
      data: {
        type,
        label: `New ${type}`,
        config: {}
      }
    }
    setNodes(p => [...p, newNode])
  }

  if (!flow) return <div className="p-8 text-muted-foreground">Loading flow...</div>

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Designer Header */}
      <header className="h-[72px] px-8 border-b border-border/40 glass flex items-center justify-between shadow-sm relative z-50">
        <div className="flex items-center gap-6">
          <Link to={"/projects/$id" as any} params={{ id: flow.projectId } as any} className="p-2 hover:bg-muted/50 rounded-xl transition-all text-muted-foreground hover:text-foreground">
            <ChevronLeft size={18} />
          </Link>
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 flex items-center justify-center text-purple-400 border border-purple-500/20">
            <Zap size={20} />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight leading-none mb-1">{flow.name}</h1>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider leading-none">Flow Designer</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-primary hover:bg-primary/90 rounded-xl text-xs font-bold transition-all shadow-[0_0_15px_rgba(var(--primary),0.3)] disabled:opacity-50 text-primary-foreground">
            {saving ? <div className="w-3 h-3 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <Save size={14} />}
            Save Flow
          </button>
          <button className="p-2.5 bg-muted/30 hover:bg-muted/50 rounded-xl transition-all border border-border/40 text-muted-foreground hover:text-foreground">
            <Settings size={18} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Node Palette */}
        <aside className="w-64 border-r border-border/30 glass flex flex-col p-4 shadow-sm z-10">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4 px-2">Node Palette</p>
          
          <div className="space-y-6">
            <section>
              <h3 className="text-[11px] font-bold text-muted-foreground opacity-70 mb-2 px-2 flex items-center gap-2">
                 Triggers
              </h3>
              <div className="space-y-1">
                <PaletteItem icon={Database} label="Telemetry Input" onClick={() => addNode('telemetry_in')} color="blue" type="telemetry_in" />
                <PaletteItem icon={Play} label="Timer Trigger" onClick={() => addNode('timer')} color="blue" type="timer" />
              </div>
            </section>

            <section>
              <h3 className="text-[11px] font-bold text-muted-foreground opacity-70 mb-2 px-2 flex items-center gap-2">
                 Logic
              </h3>
              <div className="space-y-1">
                <PaletteItem icon={ArrowRight} label="Condition" onClick={() => addNode('condition')} color="amber" type="condition" />
                <PaletteItem icon={ArrowRight} label="Transform" onClick={() => addNode('transform')} color="amber" type="transform" />
              </div>
            </section>

            <section>
              <h3 className="text-[11px] font-bold text-muted-foreground opacity-70 mb-2 px-2 flex items-center gap-2">
                 Actions
              </h3>
              <div className="space-y-1">
                <PaletteItem icon={Globe} label="Webhook" onClick={() => addNode('webhook')} color="pink" type="webhook" />
                <PaletteItem icon={Bell} label="Notification" onClick={() => addNode('notify')} color="pink" type="notify" />
                <PaletteItem icon={Database} label="Write Data" onClick={() => addNode('telemetry_out')} color="pink" type="telemetry_out" />
              </div>
            </section>
          </div>
        </aside>

        {/* Workspace */}
        <main className="flex-1 relative overflow-hidden bg-background">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            onPaneClick={() => setSelectedNodeId(null)}
            nodeTypes={nodeTypes}
            fitView
            className="bg-background"
            proOptions={{ hideAttribution: true }}
          >
            <Background color="var(--muted-foreground)" gap={24} size={1} className="opacity-25" />
            <Controls className="bg-card text-foreground border-border/40 shadow-xl" />
          </ReactFlow>

          {nodes.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground pointer-events-none">
               <Zap size={48} className="mb-4 opacity-20" />
               <p className="text-sm font-semibold tracking-tight">Workspace Empty</p>
               <p className="text-xs mt-2 opacity-70 text-center max-w-xs font-medium">Drag nodes from the palette or click them to start building your flow.</p>
            </div>
          )}
        </main>

        {/* Node Configuration Panel */}
        {selectedNode && (
          <aside className="w-80 border-l border-border/30 glass flex flex-col shadow-xl z-20 animate-in slide-in-from-right overflow-y-auto">
            <div className="p-4 border-b border-border/30 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold tracking-tight">{(selectedNode.data as any).label}</h3>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{(selectedNode.data as any).type}</p>
              </div>
              <button onClick={() => setSelectedNodeId(null)} className="p-2 btn-ghost rounded-xl">
                <X size={16} />
              </button>
            </div>
            
            <div className="p-5 space-y-6 flex-1">
               {(selectedNode.data as any).type === 'telemetry_in' && (
                 <div>
                   <label className="block text-xs font-semibold text-muted-foreground mb-2">Datastream Key</label>
                   <input 
                     value={(selectedNode.data as any).config?.datastreamId || ''} 
                     onChange={(e) => updateNodeConfig('datastreamId', e.target.value)}
                     className="input-field" placeholder="e.g. v_temp" 
                   />
                   <p className="text-[10px] text-muted-foreground mt-2 font-medium">This node triggers when new telemetry arrives matching this key.</p>
                 </div>
               )}
               {(selectedNode.data as any).type === 'condition' && (
                 <>
                   <div>
                     <label className="block text-xs font-semibold text-muted-foreground mb-2">Operator</label>
                     <select 
                       value={(selectedNode.data as any).config?.operator || '>'} 
                       onChange={(e) => updateNodeConfig('operator', e.target.value)}
                       className="input-field"
                     >
                        <option value=">">Greater Than (&gt;)</option>
                        <option value="<">Less Than (&lt;)</option>
                        <option value="==">Equals (==)</option>
                        <option value="!=">Not Equals (!=)</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-xs font-semibold text-muted-foreground mb-2">Threshold Value</label>
                     <input 
                       value={(selectedNode.data as any).config?.threshold || ''} 
                       onChange={(e) => updateNodeConfig('threshold', e.target.value)}
                       className="input-field" placeholder="e.g. 30" 
                     />
                   </div>
                 </>
               )}
               {(selectedNode.data as any).type === 'transform' && (
                 <div>
                   <label className="block text-xs font-semibold text-muted-foreground mb-2">Math Expression (JS)</label>
                   <input 
                     value={(selectedNode.data as any).config?.expression || 'value * 1'} 
                     onChange={(e) => updateNodeConfig('expression', e.target.value)}
                     className="input-field font-mono text-xs" placeholder="value * 1.8 + 32" 
                   />
                   <p className="text-[10px] text-muted-foreground mt-2 font-medium">Use 'value' as the incoming variable.</p>
                 </div>
               )}
               {(selectedNode.data as any).type === 'notify' && (
                 <div>
                   <label className="block text-xs font-semibold text-muted-foreground mb-2">Alert Message</label>
                   <textarea 
                     value={(selectedNode.data as any).config?.message || ''} 
                     onChange={(e) => updateNodeConfig('message', e.target.value)}
                     className="input-field min-h-[80px]" placeholder="Critical warning: {{value}}" 
                   />
                 </div>
               )}
               {(selectedNode.data as any).type === 'telemetry_out' && (
                 <div>
                   <label className="block text-xs font-semibold text-muted-foreground mb-2">Target Datastream Key</label>
                   <input 
                     value={(selectedNode.data as any).config?.datastreamId || ''} 
                     onChange={(e) => updateNodeConfig('datastreamId', e.target.value)}
                     className="input-field" placeholder="e.g. v_temp_fahrenheit" 
                   />
                   <p className="text-[10px] text-muted-foreground mt-2 font-medium">Saves the evaluated output into the database as a new stream.</p>
                 </div>
               )}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

function PaletteItem({ icon: Icon, label, onClick, color, type }: any) {
  const colors: any = {
    blue: 'text-blue-500 bg-blue-500/10',
    amber: 'text-amber-500 bg-amber-500/10',
    pink: 'text-pink-500 bg-pink-500/10'
  }

  const onDragStart = (event: any) => {
    event.dataTransfer.setData('application/reactflow', type);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div 
      onClick={onClick}
      onDragStart={onDragStart}
      draggable
      className="w-full flex items-center gap-3 p-3 rounded-[14px] transition-all text-left group bg-muted/10 hover:bg-muted/40 border border-transparent hover:border-border/30 hover:shadow-sm cursor-grab active:cursor-grabbing"
    >
      <div className={`p-1.5 rounded-lg flex items-center justify-center ${colors[color]}`}>
         <Icon size={14} className="flex-shrink-0" />
      </div>
      <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground pointer-events-none">{label}</span>
    </div>
  )
}

function CustomNode({ data }: { data: any }) {
  const isTrigger = ['telemetry_in', 'timer'].includes(data.type);
  const isAction = ['webhook', 'notify', 'telemetry_out'].includes(data.type);

  return (
    <div className="glass border border-border/40 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 rounded-2xl p-4 shadow-xl transition-all relative group bg-card min-w-[200px]">
       {!isTrigger && (
           <Handle type="target" position={Position.Left} className="w-4 h-4 rounded border-[3px] border-background bg-primary -ml-2" />
       )}
       
       <div className="flex items-center gap-3 mb-2">
         <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
            <Zap size={14} className="text-primary" />
         </div>
         <span className="text-sm font-semibold tracking-tight truncate flex-1">{data.label}</span>
       </div>
       <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-80">{data.type}</div>
       
       {!isAction && (
           <Handle type="source" position={Position.Right} className="w-4 h-4 rounded border-[3px] border-background bg-primary -mr-2" />
       )}
    </div>
  )
}
