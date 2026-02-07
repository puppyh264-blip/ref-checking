'use client'

import React from 'react'
import { useState, useCallback } from 'react'
import { Header } from '@/components/header'
import { ReferenceInput } from '@/components/reference-input'
import { FormatSelector } from '@/components/format-selector'
import { ErrorReport } from '@/components/error-report'
import { CorrectedOutput } from '@/components/corrected-output'
import type { ProviderConfig } from '@/components/provider-selector'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Search,
  Loader2,
  BookOpen,
  FileCheck,
  Sparkles,
  Download,
} from 'lucide-react'
import type { JournalFormat, CheckResult, CompletionResult } from '@/lib/types'
import { exportToExcel } from '@/lib/export-excel'
import { localCheck } from '@/lib/local-checker'

export default function Page() {
  const [references, setReferences] = useState('')
  const [selectedFormat, setSelectedFormat] = useState<JournalFormat | null>(
    null
  )
  const [customFormatDesc, setCustomFormatDesc] = useState('')
  const [checkResults, setCheckResults] = useState<CheckResult[]>([])
  const [completionResults, setCompletionResults] = useState<
    CompletionResult[]
  >([])
  const [isChecking, setIsChecking] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [hasChecked, setHasChecked] = useState(false)
  const [usedFallback, setUsedFallback] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [providerConfig, setProviderConfig] = useState<ProviderConfig>({
    providerId: 'vercel',
    apiKey: '',
    modelId: 'anthropic/claude-sonnet-4-20250514',
    endpointId: '',
  })

  const handleCheck = useCallback(async () => {
    if (!references.trim() || !selectedFormat) return

    setIsChecking(true)
    setHasChecked(false)
    setCheckResults([])
    setCompletionResults([])
    setUsedFallback(false)
    setErrorMessage('')

    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          references: references.trim(),
          formatName: selectedFormat.name,
          formatDescription: selectedFormat.description,
          formatExample: selectedFormat.example,
          customFormatDesc:
            selectedFormat.publisher === 'AI 解析'
              ? selectedFormat.description
              : '',
          providerId: providerConfig.providerId,
          apiKey: providerConfig.apiKey,
          modelId: providerConfig.modelId,
        }),
      })

      const data = await res.json()

      if (data?.error === 'ai_unavailable' || !res.ok) {
        const fallbackResults = localCheck(
          references.trim(),
          selectedFormat.id,
          selectedFormat.name
        )
        setCheckResults(fallbackResults)
        setUsedFallback(true)
        setHasChecked(true)
      } else if (data?.results) {
        setCheckResults(data.results)
        setHasChecked(true)
      }
    } catch {
      const fallbackResults = localCheck(
        references.trim(),
        selectedFormat.id,
        selectedFormat.name
      )
      setCheckResults(fallbackResults)
      setUsedFallback(true)
      setHasChecked(true)
    } finally {
      setIsChecking(false)
    }
  }, [references, selectedFormat, providerConfig])

  const handleComplete = useCallback(async () => {
    if (!references.trim() || !selectedFormat || isCompleting) return

    setIsCompleting(true)

    try {
      const res = await fetch('/api/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          references: references.trim(),
          formatName: selectedFormat.name,
          formatDescription: selectedFormat.description,
          providerId: providerConfig.providerId,
          apiKey: providerConfig.apiKey,
          modelId: providerConfig.modelId,
        }),
      })

      const data = await res.json()
      if (data?.error === 'ai_unavailable' || !res.ok) {
        setErrorMessage(
          'AI 补全服务当前不可用。请在右上角"AI 引擎设置"中配置可用的 API 密钥。'
        )
      } else if (data?.results) {
        setCompletionResults(data.results)
      }
    } catch {
      setErrorMessage(
        'AI 补全服务当前不可用。本地检测器不支持智能补全功能。'
      )
    } finally {
      setIsCompleting(false)
    }
  }, [references, selectedFormat, isCompleting, providerConfig])

  const handleExportExcel = useCallback(() => {
    exportToExcel(checkResults)
  }, [checkResults])

  const canCheck = references.trim().length > 0 && selectedFormat !== null

  return (
    <div className="min-h-screen bg-background">
      <Header
        providerConfig={providerConfig}
        onProviderConfigChange={setProviderConfig}
      />

      <main className="mx-auto max-w-5xl px-6 py-8">
        {/* Hero section */}
        <div className="mb-10 border-b border-border pb-8">
          <h2 className="font-serif text-2xl font-bold leading-tight text-foreground sm:text-3xl text-balance">
            学术参考文献格式严格检测
          </h2>
          <p className="mt-2 max-w-2xl font-mono text-sm leading-relaxed text-muted-foreground">
            100% 一致性检测，对标目标期刊格式要求。支持期刊论文、书籍、会议论文、学位论文、网页等全部文献类型。粘贴文献、选择格式、即刻获得结果。
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <Feature icon={BookOpen} text="30+ 内置期刊格式" />
            <Feature icon={FileCheck} text="100% 严格格式检测" />
            <Feature icon={Sparkles} text="AI 智能补全与纠正" />
            <Feature icon={Download} text="导出 Word / BibTeX / Excel" />
          </div>
        </div>

        {/* Input section */}
        <div className="space-y-8">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ReferenceInput
                references={references}
                onReferencesChange={setReferences}
                disabled={isChecking}
              />
            </div>
            <div>
              <FormatSelector
                selectedFormat={selectedFormat}
                onFormatSelect={setSelectedFormat}
                customFormatDesc={customFormatDesc}
                onCustomFormatDescChange={setCustomFormatDesc}
                disabled={isChecking}
                providerConfig={providerConfig}
              />
            </div>
          </div>

          {/* Check button */}
          <div className="flex justify-center">
            <Button
              onClick={handleCheck}
              disabled={!canCheck || isChecking}
              className="h-11 min-w-[240px] rounded-none bg-primary font-mono text-sm font-semibold tracking-wide text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
            >
              {isChecking ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  正在检测...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  开始格式检测
                </>
              )}
            </Button>
          </div>

          {/* Notice banners */}
          {usedFallback && (
            <div className="border border-accent bg-accent/10 px-4 py-3">
              <p className="font-mono text-xs text-accent">
                AI 服务当前不可用，已自动切换为本地规则检测器。检测结果可能不如
                AI 分析全面。请在右上角"AI 引擎设置"中配置可用的 API
                密钥（推荐 DeepSeek 或 Kimi）以启用完整 AI 检测。
              </p>
            </div>
          )}
          {errorMessage && (
            <div className="border border-destructive/30 bg-destructive/5 px-4 py-3">
              <p className="font-mono text-xs text-destructive">
                {errorMessage}
              </p>
            </div>
          )}

          {/* Results section */}
          {hasChecked && checkResults.length > 0 && (
            <>
              <Separator className="bg-border" />

              <ErrorReport
                results={checkResults}
                onExportExcel={handleExportExcel}
              />

              <Separator className="bg-border" />

              <CorrectedOutput
                results={checkResults}
                completionResults={completionResults}
                onComplete={handleComplete}
                isCompleting={isCompleting}
              />
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 border-t border-border pt-6 pb-8">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
            <p className="font-mono text-xs text-muted-foreground">
              RefCheck - 学术参考文献格式检测工具
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              不存储任何数据，所有处理均为临时性
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}

function Feature({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>
  text: string
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5 text-primary" />
      <span className="font-mono text-xs text-muted-foreground">{text}</span>
    </div>
  )
}
