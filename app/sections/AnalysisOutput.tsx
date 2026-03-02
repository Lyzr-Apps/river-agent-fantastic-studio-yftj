'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { HiChevronDown, HiChevronUp, HiGlobeAlt, HiChartBar, HiAdjustmentsHorizontal, HiCurrencyDollar, HiSignal, HiCpuChip, HiNewspaper, HiArrowTrendingUp, HiShieldCheck } from 'react-icons/hi2'

interface AnalysisData {
  market_overview?: { asset?: string; current_context?: string; session?: string; dominant_bias?: string }
  htf_structure?: { trend_direction?: string; key_levels?: string; structural_breaks?: string; bias?: string }
  ltf_structure?: { structure_relative_to_htf?: string; current_sequence?: string; structural_breaks?: string }
  liquidity_map?: { buy_side_pools?: string; sell_side_pools?: string; sweeps_and_gaps?: string }
  volume_order_flow?: { volume_profile?: string; delta_analysis?: string; footprint_context?: string }
  indicator_confirmation?: { rsi?: string; macd?: string; ema_positions?: string; divergences?: string }
  macro_sentiment?: { upcoming_events?: string; risk_environment?: string; volatility_regime?: string; intermarket_correlations?: string }
  final_bias?: { direction?: string; confidence_score?: number; confidence_justification?: string; layer_alignment_summary?: string }
  trade_setup?: { has_valid_setup?: boolean; direction?: string; entry_zone?: string; stop_loss?: string; tp1?: string; tp2?: string; tp3?: string; risk_reward?: string; sizing_logic?: string; invalidation?: string; no_setup_reason?: string }
}

interface AnalysisOutputProps {
  data: AnalysisData | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-2 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-sm mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) {
          const parts = line.slice(2).split(/\*\*(.*?)\*\*/g)
          return <li key={i} className="ml-3 list-disc text-xs text-foreground/80">{parts.length > 1 ? parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="font-semibold text-foreground">{p}</strong> : p) : line.slice(2)}</li>
        }
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-3 list-decimal text-xs text-foreground/80">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        const parts = line.split(/\*\*(.*?)\*\*/g)
        return <p key={i} className="text-xs text-foreground/80">{parts.length > 1 ? parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="font-semibold text-foreground">{p}</strong> : p) : line}</p>
      })}
    </div>
  )
}

function FieldRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return (
    <div className="space-y-0.5">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</span>
      <div>{renderMarkdown(value)}</div>
    </div>
  )
}

function SectionSkeleton() {
  return (
    <div className="space-y-2 p-3">
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  )
}

const SECTIONS: { key: string; label: string; letter: string; icon: React.ReactNode }[] = [
  { key: 'market_overview', label: 'Market Overview', letter: 'A', icon: <HiGlobeAlt className="h-3.5 w-3.5" /> },
  { key: 'htf_structure', label: 'HTF Structure', letter: 'B', icon: <HiChartBar className="h-3.5 w-3.5" /> },
  { key: 'ltf_structure', label: 'LTF Structure', letter: 'C', icon: <HiAdjustmentsHorizontal className="h-3.5 w-3.5" /> },
  { key: 'liquidity_map', label: 'Liquidity Map', letter: 'D', icon: <HiCurrencyDollar className="h-3.5 w-3.5" /> },
  { key: 'volume_order_flow', label: 'Volume & Order Flow', letter: 'E', icon: <HiSignal className="h-3.5 w-3.5" /> },
  { key: 'indicator_confirmation', label: 'Indicator Confirmation', letter: 'F', icon: <HiCpuChip className="h-3.5 w-3.5" /> },
  { key: 'macro_sentiment', label: 'Macro / Sentiment', letter: 'G', icon: <HiNewspaper className="h-3.5 w-3.5" /> },
]

function getDirectionBadge(dir?: string) {
  const d = (dir ?? '').toUpperCase()
  if (d.includes('LONG') || d.includes('BULL'))
    return <Badge className="bg-[hsl(160,70%,45%)] text-white text-xs px-2 py-0.5">{d}</Badge>
  if (d.includes('SHORT') || d.includes('BEAR'))
    return <Badge className="bg-[hsl(0,75%,55%)] text-white text-xs px-2 py-0.5">{d}</Badge>
  return <Badge className="bg-[hsl(35,85%,55%)] text-white text-xs px-2 py-0.5">{d || 'NEUTRAL'}</Badge>
}

function getConfidenceColor(score: number) {
  if (score >= 70) return 'bg-[hsl(160,70%,50%)]'
  if (score >= 40) return 'bg-[hsl(35,85%,55%)]'
  return 'bg-[hsl(0,75%,55%)]'
}

function getConfidenceTextColor(score: number) {
  if (score >= 70) return 'text-[hsl(160,70%,50%)]'
  if (score >= 40) return 'text-[hsl(35,85%,55%)]'
  return 'text-[hsl(0,75%,55%)]'
}

const FIELD_MAP: Record<string, string[]> = {
  market_overview: ['asset', 'current_context', 'session', 'dominant_bias'],
  htf_structure: ['trend_direction', 'key_levels', 'structural_breaks', 'bias'],
  ltf_structure: ['structure_relative_to_htf', 'current_sequence', 'structural_breaks'],
  liquidity_map: ['buy_side_pools', 'sell_side_pools', 'sweeps_and_gaps'],
  volume_order_flow: ['volume_profile', 'delta_analysis', 'footprint_context'],
  indicator_confirmation: ['rsi', 'macd', 'ema_positions', 'divergences'],
  macro_sentiment: ['upcoming_events', 'risk_environment', 'volatility_regime', 'intermarket_correlations'],
}

function formatFieldLabel(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    .replace('Htf', 'HTF').replace('Ltf', 'LTF').replace('Rsi', 'RSI')
    .replace('Macd', 'MACD').replace('Ema', 'EMA').replace('Tp1', 'TP1')
    .replace('Tp2', 'TP2').replace('Tp3', 'TP3')
}

export default function AnalysisOutput({ data, loading, error, onRetry }: AnalysisOutputProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    market_overview: true, htf_structure: true, ltf_structure: true,
    liquidity_map: true, volume_order_flow: true, indicator_confirmation: true,
    macro_sentiment: true, final_bias: true, trade_setup: true,
  })

  const toggle = (key: string) => setOpenSections(prev => ({ ...prev, [key]: !prev[key] }))

  if (error) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="p-6 text-center">
          <p className="text-destructive text-sm mb-3">{error}</p>
          <button onClick={onRetry} className="text-sm text-primary hover:underline">Retry Analysis</button>
        </CardContent>
      </Card>
    )
  }

  if (!data && !loading) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="py-16 text-center">
          <HiArrowTrendingUp className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
          <h3 className="text-sm font-medium text-foreground mb-1">No Analysis Yet</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">Enter your market parameters above and run the analysis engine to generate a comprehensive multi-layer trading assessment.</p>
        </CardContent>
      </Card>
    )
  }

  const confidence = data?.final_bias?.confidence_score ?? 0

  return (
    <div className="space-y-2">
      {/* Sections A-G */}
      {SECTIONS.map((sec) => {
        const sectionData = data ? (data as Record<string, any>)[sec.key] : null
        const fields = FIELD_MAP[sec.key] ?? []
        return (
          <Collapsible key={sec.key} open={openSections[sec.key] ?? true} onOpenChange={() => toggle(sec.key)}>
            <Card className="border-border bg-card overflow-hidden">
              <CollapsibleTrigger className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-secondary/50 transition-colors">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-primary/15 text-primary flex items-center justify-center text-[10px] font-bold">{sec.letter}</span>
                  <span className="text-primary/70">{sec.icon}</span>
                  <span className="text-xs font-medium text-foreground">{sec.label}</span>
                </div>
                {openSections[sec.key] ? <HiChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <HiChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="px-3 pb-3 pt-0">
                  {loading ? <SectionSkeleton /> : (
                    <div className="space-y-2 pt-1">
                      {fields.map((f) => (
                        <FieldRow key={f} label={formatFieldLabel(f)} value={sectionData?.[f]} />
                      ))}
                    </div>
                  )}
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )
      })}

      {/* Section H: Final Bias */}
      <Collapsible open={openSections.final_bias ?? true} onOpenChange={() => toggle('final_bias')}>
        <Card className="border-border bg-card overflow-hidden">
          <CollapsibleTrigger className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-primary/15 text-primary flex items-center justify-center text-[10px] font-bold">H</span>
              <HiArrowTrendingUp className="h-3.5 w-3.5 text-primary/70" />
              <span className="text-xs font-medium text-foreground">Final Bias & Confidence</span>
            </div>
            {openSections.final_bias ? <HiChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <HiChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="px-3 pb-3 pt-0">
              {loading ? <SectionSkeleton /> : (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-3">
                    {getDirectionBadge(data?.final_bias?.direction)}
                    <div className="flex items-center gap-2 flex-1">
                      <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${getConfidenceColor(confidence)}`} style={{ width: `${confidence}%` }} />
                      </div>
                      <span className={`text-sm font-bold font-mono ${getConfidenceTextColor(confidence)}`}>{confidence}%</span>
                    </div>
                  </div>
                  <FieldRow label="Confidence Justification" value={data?.final_bias?.confidence_justification} />
                  <FieldRow label="Layer Alignment Summary" value={data?.final_bias?.layer_alignment_summary} />
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Section I: Trade Setup */}
      <Collapsible open={openSections.trade_setup ?? true} onOpenChange={() => toggle('trade_setup')}>
        <Card className={`overflow-hidden ${data?.trade_setup?.has_valid_setup === true ? 'border-[hsl(160,70%,45%)]/30 bg-card' : data?.trade_setup?.has_valid_setup === false ? 'border-[hsl(0,75%,55%)]/30 bg-card' : 'border-border bg-card'}`}>
          <CollapsibleTrigger className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-primary/15 text-primary flex items-center justify-center text-[10px] font-bold">I</span>
              <HiShieldCheck className="h-3.5 w-3.5 text-primary/70" />
              <span className="text-xs font-medium text-foreground">Trade Setup</span>
              {data?.trade_setup?.has_valid_setup === true && <Badge className="bg-[hsl(160,70%,45%)]/20 text-[hsl(160,70%,50%)] text-[10px] px-1.5 py-0 h-4 border-0">VALID</Badge>}
              {data?.trade_setup?.has_valid_setup === false && <Badge className="bg-[hsl(0,75%,55%)]/20 text-[hsl(0,75%,55%)] text-[10px] px-1.5 py-0 h-4 border-0">NO SETUP</Badge>}
            </div>
            {openSections.trade_setup ? <HiChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <HiChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="px-3 pb-3 pt-0">
              {loading ? <SectionSkeleton /> : data?.trade_setup?.has_valid_setup === false ? (
                <div className="pt-2">
                  <div className="bg-[hsl(0,75%,55%)]/10 border border-[hsl(0,75%,55%)]/20 rounded p-3">
                    <p className="text-xs font-medium text-[hsl(0,75%,55%)] mb-1">NO VALID SETUP</p>
                    <p className="text-xs text-foreground/70">{data?.trade_setup?.no_setup_reason ?? 'Conditions not met for a trade entry.'}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getDirectionBadge(data?.trade_setup?.direction)}
                    {data?.trade_setup?.risk_reward && (
                      <Badge className="bg-primary/15 text-primary text-[10px] px-1.5 py-0 h-4 border-0">R:R {data.trade_setup.risk_reward}</Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <div className="bg-primary/10 rounded p-2">
                      <span className="text-[10px] text-muted-foreground uppercase">Entry</span>
                      <p className="text-xs font-mono font-medium text-primary">{data?.trade_setup?.entry_zone ?? '-'}</p>
                    </div>
                    <div className="bg-[hsl(0,75%,55%)]/10 rounded p-2">
                      <span className="text-[10px] text-muted-foreground uppercase">Stop Loss</span>
                      <p className="text-xs font-mono font-medium text-[hsl(0,75%,55%)]">{data?.trade_setup?.stop_loss ?? '-'}</p>
                    </div>
                    <div className="bg-[hsl(160,70%,50%)]/10 rounded p-2">
                      <span className="text-[10px] text-muted-foreground uppercase">TP1</span>
                      <p className="text-xs font-mono font-medium text-[hsl(160,70%,50%)]">{data?.trade_setup?.tp1 ?? '-'}</p>
                    </div>
                    <div className="bg-[hsl(160,70%,40%)]/10 rounded p-2">
                      <span className="text-[10px] text-muted-foreground uppercase">TP2</span>
                      <p className="text-xs font-mono font-medium text-[hsl(160,70%,40%)]">{data?.trade_setup?.tp2 ?? '-'}</p>
                    </div>
                  </div>
                  {data?.trade_setup?.tp3 && (
                    <div className="bg-[hsl(160,70%,35%)]/10 rounded p-2 w-1/2 md:w-1/4">
                      <span className="text-[10px] text-muted-foreground uppercase">TP3</span>
                      <p className="text-xs font-mono font-medium text-[hsl(160,70%,35%)]">{data.trade_setup.tp3}</p>
                    </div>
                  )}
                  <FieldRow label="Sizing Logic" value={data?.trade_setup?.sizing_logic} />
                  <FieldRow label="Invalidation" value={data?.trade_setup?.invalidation} />
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  )
}
