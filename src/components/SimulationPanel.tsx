import { useMemo } from 'react'
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { TrendingUp } from 'lucide-react'

interface SimulationPanelProps {
  totalInvestments: number
  simulationRate: number
  onRateChange: (rate: number) => void
}

interface ChartDataPoint {
  year: number
  amount: number
  invested: number
}

const formatCurrency = (value: number) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`
  return `₹${value}`
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: number }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg px-4 py-3 shadow-lg">
        <p className="text-xs text-muted-foreground mb-1">Year {label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-semibold" style={{ color: entry.color }}>
            {entry.name}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    )
  }
  return null
}

function SimulationPanel({ totalInvestments, simulationRate, onRateChange }: SimulationPanelProps) {
  const chartData: ChartDataPoint[] = useMemo(() => {
    const data: ChartDataPoint[] = []
    const monthlyInvestment = totalInvestments
    const annualRate = simulationRate / 100

    for (let year = 0; year <= 10; year++) {
      let futureValue = 0
      for (let m = 0; m < year * 12; m++) {
        futureValue = (futureValue + monthlyInvestment) * (1 + annualRate / 12)
      }
      data.push({
        year,
        amount: Math.round(futureValue),
        invested: Math.round(monthlyInvestment * year * 12),
      })
    }
    return data
  }, [totalInvestments, simulationRate])

  const finalAmount = chartData[chartData.length - 1]?.amount || 0
  const totalInvested = chartData[chartData.length - 1]?.invested || 0
  const growthMultiplier = totalInvested > 0 ? (finalAmount / totalInvested).toFixed(1) : '0'

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-foreground" />
            </div>
            <div>
              <CardTitle>10-Year Growth Simulation</CardTitle>
              <CardDescription>
                Compound growth of ₹{totalInvestments.toLocaleString('en-IN')}/mo investments
              </CardDescription>
            </div>
          </div>

          {/* Slider control */}
          <div className="flex items-center gap-3 bg-muted/30 rounded-lg px-4 py-3 border border-border min-w-[280px]">
            <div className="flex-1">
              <div className="flex justify-between mb-2">
                <span className="text-xs text-muted-foreground">Projected Return</span>
                <span className="text-xs font-semibold text-foreground">{simulationRate}% p.a.</span>
              </div>
              <Slider
                value={[simulationRate]}
                onValueChange={(val) => onRateChange(val[0])}
                min={0}
                max={25}
                step={0.5}
                className="w-full"
              />
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-muted-foreground">0%</span>
                <span className="text-[10px] text-muted-foreground">25%</span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-muted/30 rounded-lg p-3 border border-border/50">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Total Invested</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(totalInvested)}</p>
          </div>
          <div className="bg-emerald-50/50 rounded-lg p-3 border border-emerald-200/50">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Projected Value</p>
            <p className="text-lg font-bold text-emerald-700">{formatCurrency(finalAmount)}</p>
          </div>
          <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-200/50">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Wealth Gain</p>
            <p className="text-lg font-bold text-blue-700">{growthMultiplier}x</p>
          </div>
        </div>

        {/* Chart */}
        <div className="h-[280px] sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradInvested" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#64748b" stopOpacity={0.08} />
                  <stop offset="95%" stopColor="#64748b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis
                dataKey="year"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={(val) => `Yr ${val}`}
              />
              <YAxis
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                tickFormatter={(val) => formatCurrency(val)}
                width={65}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="invested"
                stroke="#94a3b8"
                strokeWidth={1.5}
                fillOpacity={1}
                fill="url(#gradInvested)"
                name="Invested"
                strokeDasharray="6 4"
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#16a34a"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#gradAmount)"
                name="Projected Value"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6">
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-4 h-0.5 bg-emerald-600 rounded inline-block" />
            Projected Value
          </span>
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-4 h-0 border-t-[1.5px] border-dashed border-slate-400 rounded inline-block" />
            Total Invested
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

export default SimulationPanel
