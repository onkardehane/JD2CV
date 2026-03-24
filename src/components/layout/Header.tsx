import { Bell, Search, Zap } from 'lucide-react'

export function Header() {
  return (
    <header className="h-14 border-b border-border/50 flex items-center justify-between px-4 lg:px-6 shrink-0 glass">
      <div className="flex items-center gap-3">
        {/* Brand (mobile) */}
        <div className="flex items-center gap-2 md:hidden">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Zap size={14} className="text-white" />
          </div>
          <span className="font-semibold text-sm gradient-text">JD2CV</span>
        </div>

        {/* Page title */}
        <div className="hidden md:flex flex-col">
          <h1 className="text-sm font-semibold text-foreground leading-none">Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">AI-Powered CV Tailoring</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <button
          id="header-search-btn"
          className="hidden sm:flex items-center gap-2 h-8 px-3 rounded-lg bg-muted/60 border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-all text-xs"
        >
          <Search size={13} />
          <span>Search…</span>
          <kbd className="ml-2 text-[10px] font-mono bg-background/60 px-1.5 py-0.5 rounded border border-border">⌘K</kbd>
        </button>

        {/* Notifications */}
        <button
          id="header-notifications-btn"
          className="relative w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all"
        >
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
        </button>

        {/* Pro badge */}
        <div className="hidden sm:flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-gradient-to-r from-violet-500/20 to-indigo-500/20 border border-violet-500/30">
          <Zap size={11} className="text-violet-400" />
          <span className="text-[11px] font-medium text-violet-300">Pro</span>
        </div>
      </div>
    </header>
  )
}
