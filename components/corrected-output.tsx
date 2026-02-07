'use client'

import { Button } from '@/components/ui/button'
import { Copy, FileDown, FileCode2, Check } from 'lucide-react'
import { useState, useCallback } from 'react'
import type { CheckResult, CompletionResult } from '@/lib/types'

interface CorrectedOutputProps {
  results: CheckResult[]
  completionResults: CompletionResult[]
  onComplete: () => void
  isCompleting: boolean
}

export function CorrectedOutput({
  results,
  completionResults,
  onComplete,
  isCompleting,
}: CorrectedOutputProps) {
  const [copied, setCopied] = useState(false)
  const [activeView, setActiveView] = useState<'corrected' | 'completed'>(
    'corrected'
  )

  const correctedText = results
    .map((r) => r.corrected || r.original)
    .join('\n')

  const completedText = completionResults
    .map((r) => r.completed || r.original)
    .join('\n')

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [])

  const handleDownloadWord = useCallback((text: string) => {
    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>References</title></head>
      <body><div style="font-family: Times New Roman; font-size: 12pt; line-height: 1.5;">
      ${text
        .split('\n')
        .map((line) => `<p>${line}</p>`)
        .join('')}
      </div></body></html>`
    const blob = new Blob([htmlContent], { type: 'application/msword' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'references.doc'
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const handleDownloadBibTeX = useCallback(() => {
    const text = activeView === 'corrected' ? correctedText : completedText
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'references.bib'
    a.click()
    URL.revokeObjectURL(url)
  }, [activeView, correctedText, completedText])

  if (results.length === 0) return null

  const displayText =
    activeView === 'corrected' ? correctedText : completedText

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm font-semibold tracking-wide text-foreground uppercase">
          输出结果
        </h2>
        <div className="flex gap-1">
          <button
            onClick={() => setActiveView('corrected')}
            className={`px-3 py-1 font-mono text-xs transition-colors ${
              activeView === 'corrected'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-border'
            }`}
          >
            纠正结果
          </button>
          <button
            onClick={() => {
              setActiveView('completed')
              if (completionResults.length === 0) onComplete()
            }}
            className={`px-3 py-1 font-mono text-xs transition-colors ${
              activeView === 'completed'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-border'
            }`}
          >
            {isCompleting ? '补全中...' : '智能补全'}
          </button>
        </div>
      </div>

      <div className="border border-border bg-card">
        <div className="flex items-center justify-end gap-1 border-b border-border px-3 py-1.5">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 rounded-none px-2 font-mono text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
            onClick={() => handleCopy(displayText)}
          >
            {copied ? (
              <Check className="mr-1 h-3 w-3" />
            ) : (
              <Copy className="mr-1 h-3 w-3" />
            )}
            {copied ? '已复制' : '复制'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 rounded-none px-2 font-mono text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
            onClick={() => handleDownloadWord(displayText)}
          >
            <FileDown className="mr-1 h-3 w-3" />
            Word
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 rounded-none px-2 font-mono text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
            onClick={handleDownloadBibTeX}
          >
            <FileCode2 className="mr-1 h-3 w-3" />
            BibTeX
          </Button>
        </div>

        <div className="p-4">
          {activeView === 'completed' && completionResults.length > 0 ? (
            <div className="space-y-3">
              {completionResults.map((r, i) => (
                <div key={i} className="group">
                  <div className="font-mono text-xs leading-relaxed text-foreground">
                    <span className="mr-2 text-muted-foreground">
                      [{i + 1}]
                    </span>
                    {r.addedFields.length > 0 ? (
                      <span
                        dangerouslySetInnerHTML={{
                          __html: highlightCompletedFields(
                            r.completed,
                            r.addedFields.map((f) => f.value)
                          ),
                        }}
                      />
                    ) : (
                      <span>{r.completed}</span>
                    )}
                  </div>
                  {r.addedFields.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1.5 pl-6">
                      {r.addedFields.map((f, j) => (
                        <span
                          key={j}
                          className="completed-highlight font-mono text-[10px] text-primary"
                        >
                          +{f.field}: {f.value}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : activeView === 'completed' && isCompleting ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 h-6 w-6 animate-spin border-2 border-primary border-t-transparent" />
              <p className="font-mono text-xs text-muted-foreground">
                正在联网查找缺失字段信息...
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {results.map((r, i) => (
                <div
                  key={i}
                  className="font-mono text-xs leading-relaxed text-foreground"
                >
                  <span className="mr-2 text-muted-foreground">
                    [{i + 1}]
                  </span>
                  <span
                    className={
                      r.status === 'pass' ? '' : 'font-medium text-primary'
                    }
                  >
                    {r.corrected || r.original}
                  </span>
                  {r.status !== 'pass' && r.corrected && (
                    <span className="ml-2 text-[10px] text-accent">
                      (已纠正)
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function highlightCompletedFields(
  text: string,
  addedValues: string[]
): string {
  let result = text
  for (const val of addedValues) {
    if (val && result.includes(val)) {
      result = result.replace(
        val,
        `<span class="completed-highlight">${val}</span>`
      )
    }
  }
  return result
}
