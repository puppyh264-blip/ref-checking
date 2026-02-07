'use client'

import React from 'react'
import { useState, useCallback, type DragEvent } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  ClipboardPaste,
  Upload,
  FileCode2,
  X,
  FileText,
} from 'lucide-react'
import type { InputMode } from '@/lib/types'

interface ReferenceInputProps {
  references: string
  onReferencesChange: (refs: string) => void
  disabled?: boolean
}

export function ReferenceInput({
  references,
  onReferencesChange,
  disabled,
}: ReferenceInputProps) {
  const [mode, setMode] = useState<InputMode>('paste')
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFileRead = useCallback(
    (file: File) => {
      setFileName(file.name)
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        onReferencesChange(text)
      }
      reader.readAsText(file)
    },
    [onReferencesChange]
  )

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFileRead(file)
    },
    [handleFileRead]
  )

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFileRead(file)
    },
    [handleFileRead]
  )

  const clearInput = useCallback(() => {
    onReferencesChange('')
    setFileName(null)
  }, [onReferencesChange])

  const refCount = references
    .split('\n')
    .filter((line) => line.trim().length > 0).length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm font-semibold tracking-wide text-foreground uppercase">
          输入参考文献
        </h2>
        {references && (
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-muted-foreground">
              检测到 {refCount} 条文献
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearInput}
              className="h-6 px-2 font-mono text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={disabled}
            >
              <X className="mr-1 h-3 w-3" />
              清空
            </Button>
          </div>
        )}
      </div>

      <Tabs
        value={mode}
        onValueChange={(v) => setMode(v as InputMode)}
        className="w-full"
      >
        <TabsList className="h-9 w-full justify-start gap-0 rounded-none border border-border bg-secondary p-0">
          <TabsTrigger
            value="paste"
            className="h-full rounded-none border-r border-border px-4 font-mono text-xs data-[state=active]:bg-card data-[state=active]:text-foreground"
            disabled={disabled}
          >
            <ClipboardPaste className="mr-1.5 h-3 w-3" />
            粘贴
          </TabsTrigger>
          <TabsTrigger
            value="upload"
            className="h-full rounded-none border-r border-border px-4 font-mono text-xs data-[state=active]:bg-card data-[state=active]:text-foreground"
            disabled={disabled}
          >
            <Upload className="mr-1.5 h-3 w-3" />
            上传
          </TabsTrigger>
          <TabsTrigger
            value="bibtex"
            className="h-full rounded-none px-4 font-mono text-xs data-[state=active]:bg-card data-[state=active]:text-foreground"
            disabled={disabled}
          >
            <FileCode2 className="mr-1.5 h-3 w-3" />
            BibTeX
          </TabsTrigger>
        </TabsList>

        <TabsContent value="paste" className="mt-0">
          <Textarea
            placeholder={'在此粘贴参考文献列表，每行一条...\n\n示例:\n[1] Smith, J. D., & Johnson, M. R. (2020). The effects of cognitive load on memory retention. Journal of Experimental Psychology, 149(3), 234-251.\n[2] Brown, A. L. (2019). Machine learning in education. Nature, 573, 25-30.'}
            className="min-h-[200px] rounded-none border border-t-0 border-border bg-card font-mono text-sm leading-relaxed placeholder:text-muted-foreground/50"
            value={references}
            onChange={(e) => onReferencesChange(e.target.value)}
            disabled={disabled}
          />
        </TabsContent>

        <TabsContent value="upload" className="mt-0">
          <div
            className={`flex min-h-[200px] flex-col items-center justify-center border border-t-0 border-border bg-card transition-colors ${
              isDragging ? 'border-primary bg-primary/5' : 'border-dashed'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {fileName ? (
              <div className="flex flex-col items-center gap-2 text-center">
                <FileText className="h-8 w-8 text-primary" />
                <p className="font-mono text-sm text-foreground">{fileName}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  已加载 {refCount} 条文献
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <Upload className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-mono text-sm text-foreground">
                    拖放文件到此处
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    支持 .txt, .doc, .docx, .bib, .ris 格式
                  </p>
                </div>
                <label htmlFor="file-upload">
                  <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept=".txt,.doc,.docx,.bib,.ris,.csv"
                    onChange={handleFileInput}
                    disabled={disabled}
                  />
                  <span className="cursor-pointer border border-border bg-secondary px-4 py-1.5 font-mono text-xs text-secondary-foreground transition-colors hover:bg-border">
                    浏览文件
                  </span>
                </label>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="bibtex" className="mt-0">
          <Textarea
            placeholder={'在此粘贴 BibTeX 条目...\n\n@article{smith2020effects,\n  author = {Smith, John D. and Johnson, Mary R.},\n  title = {The effects of cognitive load on memory retention},\n  journal = {Journal of Experimental Psychology},\n  year = {2020},\n  volume = {149},\n  number = {3},\n  pages = {234--251}\n}'}
            className="min-h-[200px] rounded-none border border-t-0 border-border bg-card font-mono text-sm leading-relaxed placeholder:text-muted-foreground/50"
            value={references}
            onChange={(e) => onReferencesChange(e.target.value)}
            disabled={disabled}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
