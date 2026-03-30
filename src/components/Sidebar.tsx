import { X, Briefcase, Wallet, Home, ShoppingCart, CreditCard, BarChart3, PiggyBank, ShieldCheck } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { FlowData } from '../App'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  data: FlowData
  onUpdate: (key: keyof FlowData, value: number) => void
}

function FieldInput({
  label,
  icon,
  value,
  onChange,
}: {
  label: string
  icon: React.ReactNode
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {icon}
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground font-medium">
          ₹
        </span>
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="pl-7 pr-14 h-9 text-sm"
          min={0}
          step={1000}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
          /mo
        </span>
      </div>
    </div>
  )
}

function SectionDivider({ label, dot }: { label: string; dot: string }) {
  return (
    <div className="flex items-center gap-2.5 pt-1">
      <span className={cn('w-1 h-4 rounded-full', dot)} />
      <h3 className="text-[11px] font-semibold text-foreground/70 uppercase tracking-wider">
        {label}
      </h3>
      <span className="flex-1 h-px bg-border" />
    </div>
  )
}

function Sidebar({ isOpen, onClose, data, onUpdate }: SidebarProps) {
  const totalIncome = data.salary + data.dividends
  const totalSpending = data.rent + data.food + data.creditCards
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalSpending) / totalIncome * 100).toFixed(1) : '0.0'

  return (
    <aside
      className={cn(
        'fixed lg:static inset-y-0 left-0 z-40',
        'w-[300px] bg-card border-r border-border',
        'transform transition-transform duration-200 ease-out',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        'flex flex-col overflow-hidden'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">
          Monthly Inputs
        </h2>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-md hover:bg-accent transition-colors"
          aria-label="Close menu"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Scrollable fields */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {/* Income */}
        <div className="space-y-3">
          <SectionDivider label="Income" dot="bg-blue-500" />
          <FieldInput
            label="Salary"
            icon={<Briefcase className="w-3.5 h-3.5" />}
            value={data.salary}
            onChange={(v) => onUpdate('salary', v)}
          />
          <FieldInput
            label="Dividends"
            icon={<Wallet className="w-3.5 h-3.5" />}
            value={data.dividends}
            onChange={(v) => onUpdate('dividends', v)}
          />
        </div>

        {/* Spending */}
        <div className="space-y-3">
          <SectionDivider label="Spending" dot="bg-rose-400" />
          <FieldInput
            label="Rent / Housing"
            icon={<Home className="w-3.5 h-3.5" />}
            value={data.rent}
            onChange={(v) => onUpdate('rent', v)}
          />
          <FieldInput
            label="Food & Groceries"
            icon={<ShoppingCart className="w-3.5 h-3.5" />}
            value={data.food}
            onChange={(v) => onUpdate('food', v)}
          />
          <FieldInput
            label="Credit Cards"
            icon={<CreditCard className="w-3.5 h-3.5" />}
            value={data.creditCards}
            onChange={(v) => onUpdate('creditCards', v)}
          />
        </div>

        {/* Investments */}
        <div className="space-y-3">
          <SectionDivider label="Investments" dot="bg-emerald-500" />
          <FieldInput
            label="Nifty 50 ETF"
            icon={<BarChart3 className="w-3.5 h-3.5" />}
            value={data.nifty50}
            onChange={(v) => onUpdate('nifty50', v)}
          />
          <FieldInput
            label="Mutual Funds"
            icon={<PiggyBank className="w-3.5 h-3.5" />}
            value={data.mutualFunds}
            onChange={(v) => onUpdate('mutualFunds', v)}
          />
          <FieldInput
            label="Emergency Fund"
            icon={<ShieldCheck className="w-3.5 h-3.5" />}
            value={data.emergencyFund}
            onChange={(v) => onUpdate('emergencyFund', v)}
          />
        </div>
      </div>

      {/* Summary footer */}
      <div className="px-4 py-3 border-t border-border bg-muted/30">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Income</p>
            <p className="text-sm font-semibold text-foreground">
              ₹{(totalIncome / 1000).toFixed(0)}K
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Spending</p>
            <p className="text-sm font-semibold text-foreground">
              ₹{(totalSpending / 1000).toFixed(0)}K
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Savings</p>
            <p className="text-sm font-semibold text-emerald-600">{savingsRate}%</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
