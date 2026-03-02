'use client'

import React from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { HiChevronLeft, HiChevronRight, HiTrash, HiClock } from 'react-icons/hi2'

export interface HistoryItem {
  id: string
  asset: string
  direction: string
  confidence: number
  timestamp: string
  data: Record<string, any>
  inputs: Record<string, string>
}

interface SidebarProps {
  history: HistoryItem[]
  collapsed: boolean
  onToggle: () => void
  onSelect: (item: HistoryItem) => void
  onClear: () => void
  activeId: string | null
}

export default function Sidebar({ history, collapsed, onToggle, onSelect, onClear, activeId }: SidebarProps) {
  const getDirectionColor = (dir: string) => {
    const d = (dir ?? '').toUpperCase()
    if (d.includes('LONG') || d.includes('BULL')) return 'bg-[hsl(160,70%,45%)] text-white'
    if (d.includes('SHORT') || d.includes('BEAR')) return 'bg-[hsl(0,75%,55%)] text-white'
    return 'bg-[hsl(35,85%,55%)] text-white'
  }

  if (collapsed) {
    return (
      <div className="w-10 border-r border-border bg-[hsl(220,24%,8%)] flex flex-col items-center py-3 shrink-0">
        <Button variant="ghost" size="sm" onClick={onToggle} className="p-1 h-7 w-7 text-muted-foreground hover:text-foreground">
          <HiChevronRight className="h-4 w-4" />
        </Button>
        {history.length > 0 && (
          <div className="mt-3 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-medium">
            {history.length}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="w-64 border-r border-border bg-[hsl(220,24%,8%)] flex flex-col shrink-0">
      <div className="flex items-center justify-between px-3 py-3 border-b border-border">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">History</span>
        <div className="flex items-center gap-1">
          {history.length > 0 && (
            <Button variant="ghost" size="sm" onClick={onClear} className="p-1 h-6 w-6 text-muted-foreground hover:text-destructive">
              <HiTrash className="h-3 w-3" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onToggle} className="p-1 h-6 w-6 text-muted-foreground hover:text-foreground">
            <HiChevronLeft className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        {history.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <HiClock className="h-6 w-6 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-xs text-muted-foreground">No analyses yet</p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {history.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className={`w-full text-left p-2.5 rounded transition-colors ${activeId === item.id ? 'bg-primary/10 border border-primary/30' : 'hover:bg-secondary border border-transparent'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-foreground truncate">{item.asset || 'Unknown'}</span>
                  <Badge className={`text-[10px] px-1.5 py-0 h-4 ${getDirectionColor(item.direction)}`}>
                    {(item.direction ?? 'N/A').toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">{item.timestamp}</span>
                  <span className="text-[10px] text-muted-foreground">{item.confidence ?? 0}%</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
