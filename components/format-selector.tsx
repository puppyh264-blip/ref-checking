'use client'

import React from 'react'
import { useState, useMemo, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import {
  Search,
  ChevronDown,
  Upload,
  Sparkles,
  Check,
  BookOpenCheck,
  Loader2,
} from 'lucide-react'
import {
  journalFormats,
  formatCategories,
  type FormatCategory,
} from '@/lib/journal-database'
import type { JournalFormat } from '@/lib/types'
import type { ProviderConfig } from '@/components/provider-selector'

const categoryLabels: Record<string, string> = {
  All: '全部',
  General: '通用',
  Medical: '医学',
  Multidisciplinary: '综合',
  'Life Sciences': '生命科学',
  Engineering: '工程',
  'Computer Science': '计算机',
  Chemistry: '化学',
  Physics: '物理',
  Publisher: '出版社',
  'Chinese Standard': '中国标准',
}

interface FormatSelectorProps {
  selectedFormat: JournalFormat | null
  onFormatSelect: (format: JournalFormat) => void
  customFormatDesc: string
  onCustomFormatDescChange: (desc: string) => void
  disabled?: boolean
  providerConfig: ProviderConfig
}

export function FormatSelector({
  selectedFormat,
  onFormatSelect,
  customFormatDesc,
  onCustomFormatDescChange,
  disabled,
  providerConfig,
}: FormatSelectorProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<FormatCategory>('All')
  const [showCustom, setShowCustom] = useState(false)
  const [showExampleParse, setShowExampleParse] = useState(false)
  const [exampleText, setExampleText] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [parsedResult, setParsedResult] = useState<{
    formatName: string
    description: string
    example: string
    rules: Record<string, string>
  } | null>(null)

  const filteredFormats = useMemo(() => {
    return journalFormats.filter((f) => {
      const matchCategory = category === 'All' || f.category === category
      const matchSearch =
        !search ||
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.publisher.toLowerCase().includes(search.toLowerCase()) ||
        f.id.toLowerCase().includes(search.toLowerCase())
      return matchCategory && matchSearch
    })
  }, [search, category])

  const handleSelect = useCallback(
    (format: JournalFormat) => {
      onFormatSelect(format)
      setOpen(false)
      setShowCustom(false)
      setShowExampleParse(false)
      setParsedResult(null)
    },
    [onFormatSelect]
  )

  const handleCSLUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (ev) => {
          const content = ev.target?.result as string
          const customFormat: JournalFormat = {
            id: `custom-csl-${Date.now()}`,
            name: file.name.replace('.csl', ''),
            publisher: '自定义 CSL',
            category: 'General',
            description: '从 CSL 文件加载的自定义格式',
            example: content.substring(0, 200),
          }
          onFormatSelect(customFormat)
          setOpen(false)
        }
        reader.readAsText(file)
      }
    },
    [onFormatSelect]
  )

  const handleParseExamples = useCallback(async () => {
    if (!exampleText.trim()) return
    setIsParsing(true)
    setParsedResult(null)

    try {
      const res = await fetch('/api/parse-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examples: exampleText.trim(),
          providerId: providerConfig.providerId,
          apiKey: providerConfig.apiKey,
          modelId: providerConfig.modelId,
        }),
      })
      const data = await res.json()
      if (data?.error) {
        setParsedResult(null)
      } else {
        setParsedResult(data)
      }
    } catch {
      setParsedResult(null)
    } finally {
      setIsParsing(false)
    }
  }, [exampleText, providerConfig])

  const handleApplyParsed = useCallback(() => {
    if (!parsedResult) return
    const customFormat: JournalFormat = {
      id: `parsed-${Date.now()}`,
      name: parsedResult.formatName || '样例解析格式',
      publisher: 'AI 解析',
      category: 'General',
      description: parsedResult.description,
      example: parsedResult.example,
    }
    onFormatSelect(customFormat)
    setOpen(false)
    setShowExampleParse(false)
    setParsedResult(null)
  }, [parsedResult, onFormatSelect])

  const ruleLabels: Record<string, string> = {
    authorFormat: '作者格式',
    yearPlacement: '年份位置',
    titleStyle: '标题样式',
    journalStyle: '期刊名样式',
    volumeIssuePages: '卷期页格式',
    punctuation: '标点规则',
    doiFormat: 'DOI 格式',
    otherRules: '其他规则',
  }

  return (
    <div className="space-y-3">
      <h2 className="font-mono text-sm font-semibold tracking-wide text-foreground uppercase">
        目标格式
      </h2>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="h-auto w-full justify-between rounded-none border border-border bg-card px-4 py-3 font-mono text-sm hover:bg-secondary"
            disabled={disabled}
          >
            <div className="flex flex-col items-start gap-0.5 text-left">
              {selectedFormat ? (
                <>
                  <span className="font-medium text-foreground">
                    {selectedFormat.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {selectedFormat.publisher}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-muted-foreground">
                    选择期刊格式...
                  </span>
                  <span className="text-xs text-muted-foreground">
                    内置 {journalFormats.length}+ 种格式
                  </span>
                </>
              )}
            </div>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </Button>
        </DialogTrigger>

        <DialogContent
          aria-describedby={undefined}
          className="max-h-[85vh] max-w-2xl rounded-none border border-border bg-card p-0"
        >
          <DialogHeader className="border-b border-border px-4 py-3">
            <DialogTitle className="font-mono text-sm font-semibold tracking-wide uppercase">
              选择期刊格式
            </DialogTitle>
          </DialogHeader>

          <div className="border-b border-border px-4 py-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="搜索期刊名称或出版社..."
                className="h-8 rounded-none border-border bg-background pl-8 font-mono text-xs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="border-b border-border px-4 py-2">
            <div className="flex flex-wrap gap-1">
              {formatCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 font-mono text-xs transition-colors ${
                    category === cat
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground hover:bg-border'
                  }`}
                >
                  {categoryLabels[cat] || cat}
                </button>
              ))}
            </div>
          </div>

          <ScrollArea className="max-h-[35vh]">
            <div className="divide-y divide-border">
              {filteredFormats.map((format) => (
                <button
                  key={format.id}
                  onClick={() => handleSelect(format)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary"
                >
                  <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border border-border">
                    {selectedFormat?.id === format.id && (
                      <Check className="h-3 w-3 text-primary" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-sm font-medium text-foreground">
                        {format.name}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {format.publisher}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs leading-relaxed text-muted-foreground">
                      {format.description}
                    </p>
                  </div>
                </button>
              ))}
              {filteredFormats.length === 0 && (
                <div className="px-4 py-8 text-center">
                  <p className="font-mono text-sm text-muted-foreground">
                    未找到匹配的格式
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="border-t border-border px-4 py-3">
            <div className="flex gap-2">
              <label htmlFor="csl-upload" className="flex-1">
                <input
                  id="csl-upload"
                  type="file"
                  className="hidden"
                  accept=".csl,.xml"
                  onChange={handleCSLUpload}
                />
                <span className="flex h-8 cursor-pointer items-center justify-center gap-1.5 border border-border bg-secondary font-mono text-xs text-secondary-foreground transition-colors hover:bg-border">
                  <Upload className="h-3 w-3" />
                  上传 CSL 文件
                </span>
              </label>
              <Button
                variant="outline"
                className="h-8 flex-1 rounded-none font-mono text-xs bg-transparent"
                onClick={() => {
                  setShowCustom(!showCustom)
                  setShowExampleParse(false)
                }}
              >
                <Sparkles className="mr-1.5 h-3 w-3" />
                自定义描述
              </Button>
              <Button
                variant="outline"
                className="h-8 flex-1 rounded-none font-mono text-xs bg-transparent"
                onClick={() => {
                  setShowExampleParse(!showExampleParse)
                  setShowCustom(false)
                }}
              >
                <BookOpenCheck className="mr-1.5 h-3 w-3" />
                样例解析
              </Button>
            </div>

            {/* Custom description input */}
            {showCustom && (
              <div className="mt-3 space-y-2">
                <Textarea
                  className="min-h-[80px] w-full rounded-none border border-border bg-background p-2 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50"
                  placeholder={'用自然语言描述所需格式，例如:\n作者（姓在前，名缩写），括号内年份，文章标题斜体，期刊名缩写，卷号加粗，页码范围。'}
                  value={customFormatDesc}
                  onChange={(e) => onCustomFormatDescChange(e.target.value)}
                />
                <Button
                  className="h-7 w-full rounded-none bg-primary font-mono text-xs text-primary-foreground hover:bg-primary/90"
                  onClick={() => {
                    if (customFormatDesc.trim()) {
                      const customFormat: JournalFormat = {
                        id: `custom-ai-${Date.now()}`,
                        name: '自定义 AI 格式',
                        publisher: 'AI 解析',
                        category: 'General',
                        description: customFormatDesc,
                        example: '',
                      }
                      onFormatSelect(customFormat)
                      setOpen(false)
                    }
                  }}
                >
                  应用自定义格式
                </Button>
              </div>
            )}

            {/* Example-based parsing */}
            {showExampleParse && (
              <div className="mt-3 space-y-3">
                <div className="space-y-1">
                  <p className="font-mono text-[10px] text-muted-foreground">
                    粘贴 2-5 条已正确格式化的参考文献样例，AI 将自动解析出格式规则
                  </p>
                  <Textarea
                    className="min-h-[100px] w-full rounded-none border border-border bg-background p-2 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/50"
                    placeholder={'粘贴已格式化的参考文献样例（每行一条）:\n\nSmith, J. D. & Johnson, M. R. The effects of cognitive load. J. Exp. Psychol. 149, 234-251 (2020).\nBrown, A. L. Machine learning in education. Nature 573, 25-30 (2019).'}
                    value={exampleText}
                    onChange={(e) => setExampleText(e.target.value)}
                  />
                </div>

                <Button
                  className="h-7 w-full rounded-none bg-primary font-mono text-xs text-primary-foreground hover:bg-primary/90"
                  onClick={handleParseExamples}
                  disabled={!exampleText.trim() || isParsing}
                >
                  {isParsing ? (
                    <>
                      <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                      正在解析格式规则...
                    </>
                  ) : (
                    <>
                      <BookOpenCheck className="mr-1.5 h-3 w-3" />
                      智能解析格式
                    </>
                  )}
                </Button>

                {/* Parsed result display */}
                {parsedResult && (
                  <div className="space-y-2 border border-primary/30 bg-primary/5 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-primary">
                        解析结果: {parsedResult.formatName}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] leading-relaxed text-foreground">
                      {parsedResult.description}
                    </p>
                    {parsedResult.example && (
                      <p className="border-l-2 border-primary/30 pl-2 font-mono text-[10px] leading-relaxed text-muted-foreground italic">
                        {parsedResult.example}
                      </p>
                    )}
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] font-semibold text-foreground">
                        格式规则:
                      </p>
                      {parsedResult.rules &&
                        Object.entries(parsedResult.rules).map(
                          ([key, value]) =>
                            value && (
                              <div key={key} className="flex gap-2">
                                <span className="shrink-0 font-mono text-[10px] font-medium text-primary">
                                  {ruleLabels[key] || key}:
                                </span>
                                <span className="font-mono text-[10px] text-muted-foreground">
                                  {value}
                                </span>
                              </div>
                            )
                        )}
                    </div>
                    <Button
                      className="h-7 w-full rounded-none bg-primary font-mono text-xs text-primary-foreground hover:bg-primary/90"
                      onClick={handleApplyParsed}
                    >
                      应用此格式
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {selectedFormat && (
        <div className="border border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-medium text-primary">
              {selectedFormat.name}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {'//'}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {selectedFormat.publisher}
            </span>
          </div>
          {selectedFormat.example && (
            <p className="mt-2 border-l-2 border-primary/30 pl-3 font-mono text-xs leading-relaxed text-muted-foreground italic">
              {selectedFormat.example}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
