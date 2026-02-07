'use client'

import { useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Download, CheckCircle, AlertTriangle, XCircle } from 'lucide-react'
import type { CheckResult } from '@/lib/types'

interface ErrorReportProps {
  results: CheckResult[]
  onExportExcel: () => void
}

const statusConfig = {
  pass: {
    icon: CheckCircle,
    label: '通过',
    className: 'bg-primary/10 text-primary border-primary/20',
  },
  warning: {
    icon: AlertTriangle,
    label: '警告',
    className: 'bg-accent/10 text-accent border-accent/20',
  },
  error: {
    icon: XCircle,
    label: '错误',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
  },
}

const errorTypeLabels: Record<string, string> = {
  missing: '缺失字段',
  format: '格式错误',
  order: '顺序错误',
  punctuation: '标点错误',
  style: '样式错误',
  abbreviation: '缩写错误',
  capitalization: '大小写',
  italic: '斜体/字体',
  doi: 'DOI 错误',
}

export function ErrorReport({ results, onExportExcel }: ErrorReportProps) {
  const summary = useMemo(() => {
    const pass = results.filter((r) => r.status === 'pass').length
    const warning = results.filter((r) => r.status === 'warning').length
    const error = results.filter((r) => r.status === 'error').length
    return { pass, warning, error, total: results.length }
  }, [results])

  if (results.length === 0) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm font-semibold tracking-wide text-foreground uppercase">
          检测报告
        </h2>
        <Button
          variant="outline"
          size="sm"
          className="h-7 rounded-none border-border font-mono text-xs hover:bg-secondary bg-transparent"
          onClick={onExportExcel}
        >
          <Download className="mr-1.5 h-3 w-3" />
          导出 Excel
        </Button>
      </div>

      {/* Summary bar */}
      <div className="flex gap-4 border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs text-muted-foreground">
            总计:
          </span>
          <span className="font-mono text-sm font-bold text-foreground">
            {summary.total}
          </span>
        </div>
        <div className="h-5 w-px bg-border" />
        <div className="flex items-center gap-1.5">
          <CheckCircle className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono text-xs text-primary">
            通过 {summary.pass}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="h-3.5 w-3.5 text-accent" />
          <span className="font-mono text-xs text-accent">
            警告 {summary.warning}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <XCircle className="h-3.5 w-3.5 text-destructive" />
          <span className="font-mono text-xs text-destructive">
            错误 {summary.error}
          </span>
        </div>
      </div>

      {/* Error table */}
      <div className="overflow-x-auto border border-border">
        <Table>
          <TableHeader>
            <TableRow className="border-border bg-secondary hover:bg-secondary">
              <TableHead className="w-12 font-mono text-xs font-semibold text-secondary-foreground">
                #
              </TableHead>
              <TableHead className="font-mono text-xs font-semibold text-secondary-foreground">
                状态
              </TableHead>
              <TableHead className="font-mono text-xs font-semibold text-secondary-foreground">
                类型
              </TableHead>
              <TableHead className="min-w-[200px] font-mono text-xs font-semibold text-secondary-foreground">
                原始文献
              </TableHead>
              <TableHead className="font-mono text-xs font-semibold text-secondary-foreground">
                问题详情
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result) => {
              const config = statusConfig[result.status]
              const StatusIcon = config.icon
              return (
                <TableRow
                  key={result.index}
                  className={`border-border ${
                    result.status === 'error'
                      ? 'bg-destructive/5'
                      : result.status === 'warning'
                        ? 'bg-accent/5'
                        : ''
                  }`}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {result.index}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <StatusIcon className="h-3.5 w-3.5" />
                      <Badge
                        variant="outline"
                        className={`rounded-none px-1.5 py-0 font-mono text-xs ${config.className}`}
                      >
                        {config.label}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {result.refType}
                  </TableCell>
                  <TableCell className="max-w-[300px]">
                    <p className="truncate font-mono text-xs leading-relaxed text-foreground">
                      {result.original}
                    </p>
                  </TableCell>
                  <TableCell>
                    {result.errors.length === 0 ? (
                      <span className="font-mono text-xs text-primary">
                        无问题
                      </span>
                    ) : (
                      <div className="space-y-1">
                        {result.errors.map((err, i) => (
                          <div
                            key={`${result.index}-${i}`}
                            className="flex items-start gap-1.5"
                          >
                            <Badge
                              variant="outline"
                              className="mt-0.5 shrink-0 rounded-none border-destructive/30 bg-destructive/10 px-1 py-0 font-mono text-[10px] text-destructive"
                            >
                              {errorTypeLabels[err.type] || err.type}
                            </Badge>
                            <span className="font-mono text-xs leading-relaxed text-foreground">
                              {err.message}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
