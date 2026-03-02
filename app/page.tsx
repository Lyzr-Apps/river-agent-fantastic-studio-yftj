'use client'

import React, { useState, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { HiArrowTrendingUp, HiSignal } from 'react-icons/hi2'

import Sidebar, { HistoryItem } from './sections/Sidebar'
import InputPanel from './sections/InputPanel'
import AnalysisOutput from './sections/AnalysisOutput'
import FollowUpChat from './sections/FollowUpChat'

const AGENT_ID = '69a545e760efc11acdbd7de8'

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

interface ChatMessage { role: 'user' | 'assistant'; content: string }

const SAMPLE_DATA: AnalysisData = {
  market_overview: { asset: 'BTC/USD', current_context: 'Price is trading within a 4H consolidation range between 67,200 and 69,800 after a strong impulsive move up from 63,500. Currently testing the upper boundary with decreasing momentum.', session: 'New York Session — overlap with London close', dominant_bias: 'Cautiously Bullish — HTF structure intact but LTF showing distribution signs' },
  htf_structure: { trend_direction: 'Bullish — higher highs and higher lows on Daily and 4H timeframes since the 58,000 swing low', key_levels: '**Resistance:** 69,800 (range high), 71,500 (weekly level)\n**Support:** 67,200 (range low), 65,800 (4H demand), 63,500 (swing low)\n**POI:** 68,400 (4H OB), 66,900 (daily FVG)', structural_breaks: 'Last BOS on 4H at 67,200 confirmed bullish continuation. No CHoCH on HTF yet.', bias: 'Bullish — trend intact, price holding above key demand zones' },
  ltf_structure: { structure_relative_to_htf: 'Aligned bullish — LTF is making HH/HL within the HTF range, respecting 15m demand zones', current_sequence: '15m showing 3 consecutive higher lows from 67,800. Currently in a micro pullback toward 68,900 OB.', structural_breaks: '15m BOS at 69,100 confirmed short-term bullish. Watch for CHoCH below 68,600 for invalidation.' },
  liquidity_map: { buy_side_pools: '**69,800** — Triple top equal highs (high probability sweep target)\n**71,500** — Weekly swing high with resting buy stops', sell_side_pools: '**67,200** — Equal lows at range bottom\n**66,900** — Clustered stop losses below daily FVG', sweeps_and_gaps: 'FVG at 68,400-68,600 (4H) — partially filled\nIMB at 67,800-68,000 (1H) — unfilled\nRecent sweep of 68,200 lows followed by aggressive reclaim' },
  volume_order_flow: { volume_profile: 'POC at 68,500 with high volume node. Value area: 67,800-69,200. Price trading above POC, suggesting buyers in control.', delta_analysis: 'Positive cumulative delta on 4H with aggressive buying at 68,400 level. Absorption visible at 69,600 resistance.', footprint_context: 'Large passive buyers detected at 68,400-68,600 range. Sellers showing exhaustion at 69,200+ with decreasing volume per candle.' },
  indicator_confirmation: { rsi: '4H RSI at 58 — neutral-bullish, no divergence. 15m RSI at 52 after cooling from 72.', macd: '4H MACD histogram positive but decreasing — momentum slowing. 15m MACD crossing bullish above zero line.', ema_positions: 'Price above 4H 21/50/200 EMA — bullish alignment. 15m price pulling back to 21 EMA support at 68,900.', divergences: 'No bearish divergence on HTF. Mild hidden bullish divergence on 15m RSI at recent HL.' },
  macro_sentiment: { upcoming_events: 'FOMC Minutes in 18 hours — potential volatility catalyst. CPI data released 3 days ago (inline with expectations).', risk_environment: 'Risk-on — equities at ATH, DXY declining, gold consolidating. Crypto fear/greed index at 72 (Greed).', volatility_regime: 'Moderate — ATR decreasing on daily, Bollinger Bands tightening on 4H. Expect expansion move within 24-48 hours.', intermarket_correlations: 'BTC/SPX correlation at 0.65 (moderate positive). BTC/DXY inverse correlation holding. ETH/BTC ratio stable — no altcoin rotation signal.' },
  final_bias: { direction: 'LONG', confidence_score: 74, confidence_justification: '6 of 7 analysis layers align bullish. HTF/LTF structure confluent, volume supports buyers, indicators neutral-to-bullish. Deducted points for: approaching resistance, FOMC risk, decreasing momentum on 4H.', layer_alignment_summary: '**Aligned Bullish (6/7):** HTF Structure, LTF Structure, Liquidity Map, Volume/Order Flow, Indicators, Macro Sentiment\n**Cautionary (1/7):** Macro Sentiment (FOMC risk)' },
  trade_setup: { has_valid_setup: true, direction: 'LONG', entry_zone: '68,400 - 68,600 (4H OB + FVG confluence)', stop_loss: '67,900 (below 1H IMB and 15m CHoCH level)', tp1: '69,800 (range high / BSL sweep)', tp2: '71,500 (weekly resistance)', tp3: '73,000 (measured move target)', risk_reward: '1:3.2', sizing_logic: 'Risk 1% of account. Entry at 68,500 midpoint, SL at 67,900 = 600 points risk. Position size: Account * 0.01 / 600.', invalidation: 'Close below 67,200 on 4H candle invalidates the bullish thesis and range structure. Exit all positions.' },
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: string }> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { hasError: false, error: '' } }
  static getDerivedStateFromError(error: Error) { return { hasError: true, error: error.message } }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null)
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatLoading, setChatLoading] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const sessionIdRef = useRef<string | undefined>(undefined)

  const [formData, setFormData] = useState({
    asset: '', htf: '', ltf: '', keyLevels: '', volumeContext: '', indicators: '', macroSentiment: '',
  })

  const handleFormChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }, [])

  const buildMessage = useCallback(() => {
    const parts = [`Asset: ${formData.asset}`]
    if (formData.htf || formData.ltf) parts.push(`Timeframes: HTF: ${formData.htf || 'Not specified'}, LTF: ${formData.ltf || 'Not specified'}`)
    if (formData.keyLevels.trim()) parts.push(`Key Price Levels:\n${formData.keyLevels}`)
    if (formData.volumeContext.trim()) parts.push(`Volume Context:\n${formData.volumeContext}`)
    if (formData.indicators.trim()) parts.push(`Indicator Readings:\n${formData.indicators}`)
    if (formData.macroSentiment.trim()) parts.push(`Macro/Sentiment Context:\n${formData.macroSentiment}`)
    return parts.join('\n\n')
  }, [formData])

  const handleSubmit = useCallback(async () => {
    if (!formData.asset.trim() || loading) return
    setLoading(true)
    setError(null)
    setAnalysisData(null)
    setChatMessages([])
    sessionIdRef.current = undefined

    try {
      const message = buildMessage()
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response?.status === 'success') {
        let agentData = result.response.result
        if (typeof agentData === 'string') {
          agentData = parseLLMJson(agentData)
        }
        sessionIdRef.current = result.session_id
        setAnalysisData(agentData as AnalysisData)
        const now = new Date()
        const ts = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
        const newItem: HistoryItem = {
          id: `${Date.now()}`,
          asset: agentData?.market_overview?.asset ?? formData.asset,
          direction: agentData?.final_bias?.direction ?? 'N/A',
          confidence: agentData?.final_bias?.confidence_score ?? 0,
          timestamp: ts,
          data: agentData,
          inputs: { ...formData },
        }
        setHistory(prev => [newItem, ...prev])
        setActiveHistoryId(newItem.id)
      } else {
        setError(result.error ?? result.response?.message ?? 'Analysis failed. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }, [formData, loading, buildMessage])

  const handleRetry = useCallback(() => {
    handleSubmit()
  }, [handleSubmit])

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setAnalysisData(item.data as AnalysisData)
    setActiveHistoryId(item.id)
    setChatMessages([])
    if (item.inputs) {
      setFormData({
        asset: item.inputs.asset ?? '',
        htf: item.inputs.htf ?? '',
        ltf: item.inputs.ltf ?? '',
        keyLevels: item.inputs.keyLevels ?? '',
        volumeContext: item.inputs.volumeContext ?? '',
        indicators: item.inputs.indicators ?? '',
        macroSentiment: item.inputs.macroSentiment ?? '',
      })
    }
  }, [])

  const handleClearHistory = useCallback(() => {
    setHistory([])
    setActiveHistoryId(null)
  }, [])

  const handleChatSend = useCallback(async (message: string) => {
    setChatMessages(prev => [...prev, { role: 'user', content: message }])
    setChatLoading(true)
    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionIdRef.current })
      const text = result?.response?.result?.text ?? result?.response?.message ?? JSON.stringify(result?.response?.result ?? 'No response')
      setChatMessages(prev => [...prev, { role: 'assistant', content: typeof text === 'string' ? text : JSON.stringify(text) }])
      if (result.session_id) sessionIdRef.current = result.session_id
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Failed to get a response. Please try again.' }])
    } finally {
      setChatLoading(false)
    }
  }, [])

  const handleSampleToggle = useCallback((checked: boolean) => {
    setSampleMode(checked)
    if (checked) {
      setAnalysisData(SAMPLE_DATA)
      setFormData({
        asset: 'BTC/USD', htf: '4H', ltf: '15m',
        keyLevels: '69,800 resistance (range high)\n67,200 support (range low)\n68,400 4H OB\n66,900 daily FVG',
        volumeContext: 'POC at 68,500, positive cumulative delta, absorption at 69,600',
        indicators: 'RSI 58 on 4H, MACD positive but slowing, price above all key EMAs',
        macroSentiment: 'FOMC minutes in 18h, risk-on environment, DXY declining',
      })
      setError(null)
    } else {
      setAnalysisData(null)
      setFormData({ asset: '', htf: '', ltf: '', keyLevels: '', volumeContext: '', indicators: '', macroSentiment: '' })
    }
  }, [])

  const displayData = analysisData
  const currentAsset = displayData?.market_overview?.asset ?? formData.asset

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Header */}
        <header className="h-11 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <HiArrowTrendingUp className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold tracking-tight text-foreground">River</span>
            {currentAsset && (
              <Badge className="bg-secondary text-secondary-foreground text-[10px] px-1.5 py-0 h-4 border-0 font-mono">{currentAsset}</Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <HiSignal className={`h-3 w-3 ${loading ? 'text-[hsl(35,85%,55%)] animate-pulse' : 'text-[hsl(160,70%,50%)]'}`} />
              <span className="text-[10px] text-muted-foreground">{loading ? 'Analyzing...' : 'Ready'}</span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-1.5">
              <Label htmlFor="sample-toggle" className="text-[10px] text-muted-foreground cursor-pointer">Sample</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={handleSampleToggle} className="h-4 w-7" />
            </div>
          </div>
        </header>

        {/* Main layout */}
        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            history={history}
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed(prev => !prev)}
            onSelect={handleHistorySelect}
            onClear={handleClearHistory}
            activeId={activeHistoryId}
          />

          <div className="flex-1 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1">
              <div className="max-w-4xl mx-auto p-4 space-y-3">
                <InputPanel
                  formData={formData}
                  onFormChange={handleFormChange}
                  onSubmit={handleSubmit}
                  loading={loading}
                />
                <AnalysisOutput
                  data={displayData}
                  loading={loading}
                  error={error}
                  onRetry={handleRetry}
                />
              </div>
            </ScrollArea>

            <FollowUpChat
              messages={chatMessages}
              onSend={handleChatSend}
              loading={chatLoading}
              hasAnalysis={!!displayData}
            />
          </div>
        </div>

        {/* Agent Info */}
        <div className="border-t border-border bg-card px-4 py-1.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground">Powered by</span>
            <span className="text-[10px] font-medium text-foreground">River Analysis Engine</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-[hsl(35,85%,55%)] animate-pulse' : 'bg-[hsl(160,70%,50%)]'}`} />
            <span className="text-[10px] text-muted-foreground font-mono">{AGENT_ID.slice(0, 8)}...</span>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
