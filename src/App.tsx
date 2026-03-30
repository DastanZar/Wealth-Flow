import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import SankeyDiagram from './components/SankeyDiagram'
import SimulationPanel from './components/SimulationPanel'

export interface FlowData {
  salary: number
  dividends: number
  rent: number
  food: number
  creditCards: number
  nifty50: number
  mutualFunds: number
  emergencyFund: number
}

const defaultData: FlowData = {
  salary: 85000,
  dividends: 12000,
  rent: 22000,
  food: 15000,
  creditCards: 8000,
  nifty50: 25000,
  mutualFunds: 18000,
  emergencyFund: 9000,
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [flowData, setFlowData] = useState<FlowData>(defaultData)
  const [simulationRate, setSimulationRate] = useState(12)

  const totalInvestments = useMemo(() => {
    return flowData.nifty50 + flowData.mutualFunds + flowData.emergencyFund
  }, [flowData])

  const handleUpdate = (key: keyof FlowData, value: number) => {
    setFlowData(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header onMenuClick={() => setSidebarOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/10 backdrop-blur-[1px] z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          data={flowData}
          onUpdate={handleUpdate}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Sankey Diagram */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Monthly Money Flow</CardTitle>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Income
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-400" />
                      Spending
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Wealth
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <SankeyDiagram data={flowData} />
              </CardContent>
            </Card>

            {/* Simulation Panel */}
            <SimulationPanel
              totalInvestments={totalInvestments}
              simulationRate={simulationRate}
              onRateChange={setSimulationRate}
            />
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
