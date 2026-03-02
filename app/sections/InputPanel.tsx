'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HiArrowPath, HiBolt } from 'react-icons/hi2'

interface InputPanelProps {
  formData: {
    asset: string
    htf: string
    ltf: string
    keyLevels: string
    volumeContext: string
    indicators: string
    macroSentiment: string
  }
  onFormChange: (field: string, value: string) => void
  onSubmit: () => void
  loading: boolean
}

const TIMEFRAMES = ['1m', '3m', '5m', '15m', '30m', '1H', '2H', '4H', 'Daily', 'Weekly', 'Monthly']

export default function InputPanel({ formData, onFormChange, onSubmit, loading }: InputPanelProps) {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3 pt-4 px-4">
        <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
          <HiBolt className="h-4 w-4 text-primary" />
          Analysis Parameters
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Asset Symbol *</Label>
            <Input
              placeholder="BTC/USD, ES, EURUSD..."
              value={formData.asset}
              onChange={(e) => onFormChange('asset', e.target.value)}
              className="h-8 text-sm bg-input border-border"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">HTF (Higher Timeframe)</Label>
            <Select value={formData.htf} onValueChange={(v) => onFormChange('htf', v)}>
              <SelectTrigger className="h-8 text-sm bg-input border-border">
                <SelectValue placeholder="Select HTF" />
              </SelectTrigger>
              <SelectContent>
                {TIMEFRAMES.filter((_, i) => i >= 5).map((tf) => (
                  <SelectItem key={tf} value={tf}>{tf}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">LTF (Lower Timeframe)</Label>
            <Select value={formData.ltf} onValueChange={(v) => onFormChange('ltf', v)}>
              <SelectTrigger className="h-8 text-sm bg-input border-border">
                <SelectValue placeholder="Select LTF" />
              </SelectTrigger>
              <SelectContent>
                {TIMEFRAMES.filter((_, i) => i <= 6).map((tf) => (
                  <SelectItem key={tf} value={tf}>{tf}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Key Price Levels</Label>
            <Textarea
              placeholder="Swing highs/lows, S/R zones, liquidity levels..."
              value={formData.keyLevels}
              onChange={(e) => onFormChange('keyLevels', e.target.value)}
              className="h-20 text-sm bg-input border-border resize-none"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Volume Context</Label>
            <Textarea
              placeholder="Volume profile observations, delta data, footprint..."
              value={formData.volumeContext}
              onChange={(e) => onFormChange('volumeContext', e.target.value)}
              className="h-20 text-sm bg-input border-border resize-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Indicator Readings (Optional)</Label>
            <Textarea
              placeholder="RSI, MACD, EMAs, divergences..."
              value={formData.indicators}
              onChange={(e) => onFormChange('indicators', e.target.value)}
              className="h-16 text-sm bg-input border-border resize-none"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Macro / Sentiment</Label>
            <Textarea
              placeholder="Upcoming events, risk-on/off, volatility..."
              value={formData.macroSentiment}
              onChange={(e) => onFormChange('macroSentiment', e.target.value)}
              className="h-16 text-sm bg-input border-border resize-none"
            />
          </div>
        </div>

        <Button
          onClick={onSubmit}
          disabled={loading || !formData.asset.trim()}
          className="w-full h-9 bg-primary text-primary-foreground hover:bg-primary/90 font-medium text-sm"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <HiArrowPath className="h-4 w-4 animate-spin" />
              Analyzing...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <HiBolt className="h-4 w-4" />
              Run Analysis
            </span>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
