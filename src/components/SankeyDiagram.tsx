import { useMemo, useRef, useState, useEffect, useCallback } from 'react'
import type { FlowData } from '../App'

interface SankeyDiagramProps {
  data: FlowData
}

interface NodeDef {
  name: string
  color: string
  column: number
}

interface FlowLink {
  source: number
  target: number
  value: number
}

const formatCurrency = (value: number) => {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`
  return `₹${value}`
}

function SankeyDiagram({ data }: SankeyDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(700)
  const [hoveredLink, setHoveredLink] = useState<number | null>(null)
  const [hoveredNode, setHoveredNode] = useState<number | null>(null)

  const handleResize = useCallback((entries: ResizeObserverEntry[]) => {
    for (const entry of entries) {
      setWidth(Math.max(400, entry.contentRect.width))
    }
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver(handleResize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [handleResize])

  const diagram = useMemo(() => {
    const height = 380
    const nodeWidth = 10
    const padding = { top: 20, bottom: 20, left: 130, right: 150 }
    const nodeGap = 12

    const nodes: NodeDef[] = [
      { name: 'Salary', color: '#3b82f6', column: 0 },
      { name: 'Dividends', color: '#60a5fa', column: 0 },
      { name: 'Rent', color: '#f43f5e', column: 1 },
      { name: 'Food', color: '#fb7185', column: 1 },
      { name: 'Credit Cards', color: '#fda4af', column: 1 },
      { name: 'Nifty 50 ETF', color: '#10b981', column: 2 },
      { name: 'Mutual Funds', color: '#34d399', column: 2 },
      { name: 'Emergency Fund', color: '#6ee7b7', column: 2 },
    ]

    const links: FlowLink[] = [
      { source: 0, target: 2, value: data.rent },
      { source: 0, target: 3, value: data.food },
      { source: 0, target: 4, value: data.creditCards },
      { source: 0, target: 5, value: data.nifty50 },
      { source: 0, target: 6, value: data.mutualFunds },
      { source: 0, target: 7, value: data.emergencyFund },
      { source: 1, target: 5, value: Math.round(data.dividends * 0.5) },
      { source: 1, target: 6, value: Math.round(data.dividends * 0.3) },
      { source: 1, target: 7, value: Math.round(data.dividends * 0.2) },
    ].filter(l => l.value > 0)

    if (links.length === 0) return null

    // Column X positions
    const colX = [
      padding.left,
      width / 2 - nodeWidth / 2,
      width - padding.right - nodeWidth,
    ]

    // Node values
    const nodeValues = nodes.map((_, i) => {
      const outgoing = links.filter(l => l.source === i).reduce((s, l) => s + l.value, 0)
      const incoming = links.filter(l => l.target === i).reduce((s, l) => s + l.value, 0)
      return Math.max(outgoing, incoming, 1)
    })

    const maxValue = Math.max(...nodeValues)
    const usableHeight = height - padding.top - padding.bottom
    const minNodeH = 14

    // Group by column
    const columns: number[][] = [[], [], []]
    nodes.forEach((_, i) => columns[nodes[i].column].push(i))

    // Position nodes
    const nodePos: { x: number; y: number; h: number }[] = []

    columns.forEach((col, colIdx) => {
      const totalVal = col.reduce((s, i) => s + nodeValues[i], 0)
      const scaledH = (totalVal / maxValue) * usableHeight
      const adjH = Math.max(scaledH, col.length * minNodeH)
      const startY = padding.top + (usableHeight - adjH) / 2

      let curY = startY
      col.forEach(nodeIdx => {
        const rawH = (nodeValues[nodeIdx] / maxValue) * usableHeight
        const h = Math.max(rawH, minNodeH)
        nodePos[nodeIdx] = { x: colX[colIdx], y: curY, h }
        curY += h + nodeGap
      })
    })

    // Generate link paths with bezier curves
    const linkPaths = links.map((link, i) => {
      const s = nodePos[link.source]
      const t = nodePos[link.target]

      // Offset within source/target nodes
      const srcLinks = links.filter(l => l.source === link.source)
      const tgtLinks = links.filter(l => l.target === link.target)

      const srcOff = srcLinks
        .slice(0, srcLinks.indexOf(link))
        .reduce((sum, l) => sum + (l.value / nodeValues[link.source]) * s.h, 0)
      const tgtOff = tgtLinks
        .slice(0, tgtLinks.indexOf(link))
        .reduce((sum, l) => sum + (l.value / nodeValues[link.target]) * t.h, 0)

      const srcH = (link.value / nodeValues[link.source]) * s.h
      const tgtH = (link.value / nodeValues[link.target]) * t.h

      const sy1 = s.y + srcOff
      const sy2 = sy1 + Math.max(srcH, 1.5)
      const ty1 = t.y + tgtOff
      const ty2 = ty1 + Math.max(tgtH, 1.5)

      const sx = s.x + nodeWidth
      const tx = t.x
      const cpx = (tx - sx) * 0.45

      // SVG path: closed shape from source top → target top → target bottom → source bottom
      const path = [
        `M ${sx},${sy1}`,
        `C ${sx + cpx},${sy1} ${tx - cpx},${ty1} ${tx},${ty1}`,
        `L ${tx},${ty2}`,
        `C ${tx - cpx},${ty2} ${sx + cpx},${sy2} ${sx},${sy2}`,
        `Z`,
      ].join(' ')

      // Color scheme based on target type
      const targetCol = nodes[link.target].column
      let fillColor: string
      let strokeColor: string
      if (targetCol === 1) {
        // Spending → soft rose
        fillColor = '#fecdd3'
        strokeColor = '#fda4af'
      } else {
        // Wealth → soft emerald
        fillColor = '#a7f3d0'
        strokeColor = '#6ee7b7'
      }

      return { path, fillColor, strokeColor, value: link.value, idx: i }
    })

    return { nodes, nodePos, linkPaths, height, nodeValues, nodeWidth }
  }, [data, width])

  if (!diagram) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        Enter amounts in the sidebar to visualize your money flow
      </div>
    )
  }

  const { nodes, nodePos, linkPaths, height, nodeValues, nodeWidth } = diagram

  return (
    <div ref={containerRef} className="w-full">
      <svg width={width} height={height} className="overflow-visible">
        {/* Gradient definitions for links */}
        <defs>
          {linkPaths.map((link) => (
            <linearGradient key={`grad-${link.idx}`} id={`link-grad-${link.idx}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={nodes[link.idx]?.color ?? '#3b82f6'} stopOpacity="0.6" />
              <stop offset="100%" stopColor={link.fillColor} stopOpacity="0.5" />
            </linearGradient>
          ))}
        </defs>

        {/* Links layer */}
        <g className="links">
          {linkPaths.map((link) => (
            <path
              key={link.idx}
              d={link.path}
              fill={link.fillColor}
              fillOpacity={hoveredLink === link.idx ? 0.65 : hoveredLink !== null ? 0.15 : 0.4}
              stroke={link.strokeColor}
              strokeWidth={0.5}
              strokeOpacity={0.5}
              className="transition-all duration-200 cursor-pointer"
              onMouseEnter={() => setHoveredLink(link.idx)}
              onMouseLeave={() => setHoveredLink(null)}
            >
              <title>{formatCurrency(link.value)}</title>
            </path>
          ))}
        </g>

        {/* Nodes layer */}
        <g className="nodes">
          {nodes.map((node, i) => {
            const pos = nodePos[i]
            const isActive = hoveredNode === i
            return (
              <g
                key={i}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNode(i)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {/* Node bar */}
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={nodeWidth}
                  height={pos.h}
                  rx={3}
                  fill={node.color}
                  fillOpacity={isActive ? 1 : 0.9}
                  className="transition-all duration-150"
                />

                {/* Label */}
                <text
                  x={node.column === 0 ? pos.x - 8 : pos.x + nodeWidth + 8}
                  y={pos.y + pos.h / 2}
                  textAnchor={node.column === 0 ? 'end' : 'start'}
                  dominantBaseline="middle"
                  fontSize={12}
                  fontWeight={600}
                  fill="hsl(var(--foreground))"
                  className="select-none"
                >
                  {node.name}
                </text>

                {/* Value */}
                <text
                  x={node.column === 0 ? pos.x - 8 : pos.x + nodeWidth + 8}
                  y={pos.y + pos.h / 2 + 15}
                  textAnchor={node.column === 0 ? 'end' : 'start'}
                  dominantBaseline="middle"
                  fontSize={10}
                  fill="hsl(var(--muted-foreground))"
                  className="select-none"
                >
                  {formatCurrency(nodeValues[i])}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}

export default SankeyDiagram
