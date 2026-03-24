import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Upload,
  History,
  Settings,
  Sparkles
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', to: '/' },
  { icon: Upload, label: 'Uploads', to: '/uploads' },
  { icon: History, label: 'History', to: '/history' },
  { icon: Settings, label: 'Settings', to: '/settings' },
]

export function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col items-center w-16 border-r border-border/50 py-4 gap-2 shrink-0 glass">
      {/* Logo */}
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 mb-4">
        <Sparkles className="text-white" size={18} />
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === '/'}
            id={`sidebar-nav-${item.label.toLowerCase()}`}
            title={item.label}
            className={({ isActive }) =>
              cn(
                'w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 group relative',
                isActive
                  ? 'bg-primary/15 text-primary shadow-sm shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              )
            }
          >
            <item.icon size={18} />
            {/* Tooltip */}
            <span className="absolute left-full ml-2 px-2 py-1 text-xs font-medium bg-card border border-border rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-xs font-bold text-white cursor-pointer hover:scale-105 transition-transform">
        OD
      </div>
    </aside>
  )
}
