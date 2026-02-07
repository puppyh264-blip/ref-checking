import type { CheckResult } from './types'

export function exportToExcel(results: CheckResult[]) {
  const headers = [
    '序号',
    '状态',
    '文献类型',
    '原始文献',
    '问题数量',
    '问题详情',
    '纠正后文献',
  ]

  const statusLabels: Record<string, string> = {
    pass: '通过',
    warning: '警告',
    error: '错误',
  }

  const rows = results.map((r) => [
    r.index.toString(),
    statusLabels[r.status] || r.status,
    r.refType,
    `"${r.original.replace(/"/g, '""')}"`,
    r.errors.length.toString(),
    `"${r.errors
      .map((e) => `[${e.type}] ${e.message} -> ${e.suggestion}`)
      .join('; ')
      .replace(/"/g, '""')}"`,
    `"${(r.corrected || r.original).replace(/"/g, '""')}"`,
  ])

  const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join(
    '\n'
  )

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `refcheck-检测报告-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
