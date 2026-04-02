import { useState } from 'react'
import { Settings, Copy, Trash2, X } from 'lucide-react'

interface ConfigModalProps {
  title: string
  name: string
  onClose: () => void
  onSave: (newName: string, isPublic?: boolean) => Promise<void>
  onDelete?: () => Promise<void>
  placeholder?: string
  isPublic?: boolean
  publicToken?: string
  showSharing?: boolean
  shareId?: string
}

export function ConfigModal({
  title, name, onClose, onSave, onDelete, placeholder,
  isPublic: initialPublic = false, publicToken = '', showSharing = false, shareId = ''
}: ConfigModalProps) {
  const [newName, setNewName] = useState(name)
  const [isPublic, setIsPublic] = useState(initialPublic)
  const [saving, setSaving] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [copied, setCopied] = useState(false)

  const shareUrl = `${window.location.origin}/dashboard/${shareId}${publicToken ? '?token=' + publicToken : ''}`

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md card-elevated p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Settings size={18} className="text-muted-foreground" />
            {title}
          </h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={18} /></button>
        </div>
        
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Name</label>
            <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} className="input-field" placeholder={placeholder || "Enter name"} />
          </div>

          {showSharing && (
            <div className="p-4 rounded-lg border border-border bg-muted/30">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-medium">Public Sharing</p>
                  <p className="text-xs text-muted-foreground">Anyone with the link can view.</p>
                </div>
                <button 
                  onClick={() => setIsPublic(!isPublic)}
                  className={`w-10 h-5 rounded-full relative transition-all ${isPublic ? 'bg-primary' : 'bg-muted'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${isPublic ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>
              {isPublic && publicToken && (
                <button 
                  onClick={() => { navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
                  className="w-full mt-3 py-2 text-xs font-medium text-primary hover:bg-primary/5 rounded-lg border border-primary/20 flex items-center justify-center gap-2 transition-all"
                >
                  {copied ? '✓ Link Copied' : 'Copy Share Link'}
                  <Copy size={12} />
                </button>
              )}
            </div>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <button onClick={onClose} className="btn-ghost" disabled={saving}>Cancel</button>
            <button 
              onClick={async () => { setSaving(true); try { await onSave(newName, isPublic) } finally { setSaving(false) } }} 
              className="btn-primary"
              disabled={saving || (!newName.trim()) || (newName === name && isPublic === initialPublic)}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>

          {onDelete && (
            <div className="pt-4 border-t border-border">
              {!showDeleteConfirm ? (
                <button onClick={() => setShowDeleteConfirm(true)} className="w-full py-2.5 text-xs font-medium text-red-500 hover:bg-red-500/5 rounded-lg border border-red-500/10 flex items-center justify-center gap-2 transition-all">
                  <Trash2 size={14} /> Delete
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={onDelete} className="flex-1 py-2.5 text-xs font-medium bg-red-500 text-white rounded-lg">Confirm Delete</button>
                  <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-2.5 text-xs font-medium btn-ghost">Cancel</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
