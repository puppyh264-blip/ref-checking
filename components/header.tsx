'use client'

import { BookOpen } from 'lucide-react'
import {
  ProviderSelector,
  type ProviderConfig,
} from '@/components/provider-selector'

interface HeaderProps {
  providerConfig: ProviderConfig
  onProviderConfigChange: (config: ProviderConfig) => void
}

export function Header({
  providerConfig,
  onProviderConfigChange,
}: HeaderProps) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto max-w-5xl px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border-2 border-primary">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-mono text-xl font-bold tracking-tight text-foreground">
                RefCheck
              </h1>
              <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                学术文献格式检测
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-xs text-muted-foreground sm:block">
              {'无需登录 / 即用即走'}
            </span>
            <ProviderSelector
              config={providerConfig}
              onConfigChange={onProviderConfigChange}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
