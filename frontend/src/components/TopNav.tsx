import { Link } from '@tanstack/react-router'
import { Activity } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'

export function TopNav() {
  return (
    <nav className="h-16 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6">
      <div className="flex items-center gap-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <Activity size={16} className="text-white" />
          </div>
          <span className="font-semibold text-sm tracking-tight">Jagantara</span>
        </Link>
        <Link 
          to="/projects" 
          className="text-sm text-muted-foreground hover:text-foreground transition-colors [&.active]:text-foreground [&.active]:font-medium"
        >
          Projects
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
      </div>
    </nav>
  )
}
