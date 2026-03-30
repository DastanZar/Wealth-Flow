import { Menu, TrendingUp } from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
}

function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-md hover:bg-accent transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 text-muted-foreground" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-background" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground leading-tight tracking-tight">
              Wealth Flow
            </h1>
            <p className="text-[10px] text-muted-foreground leading-tight">
              Personal Finance Visualizer
            </p>
          </div>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/50 border border-border">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span className="text-[11px] text-muted-foreground font-medium">Live</span>
      </div>
    </header>
  )
}

export default Header
