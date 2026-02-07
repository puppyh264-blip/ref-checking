'use client'

import { useState, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Settings2, Check, Eye, EyeOff, Zap } from 'lucide-react'
import { aiProviders, type AIProvider } from '@/lib/ai-providers'

export interface ProviderConfig {
  providerId: string
  apiKey: string
  modelId: string
  endpointId: string
}

interface ProviderSelectorProps {
  config: ProviderConfig
  onConfigChange: (config: ProviderConfig) => void
}

export function ProviderSelector({
  config,
  onConfigChange,
}: ProviderSelectorProps) {
  const [open, setOpen] = useState(false)
  const [showKey, setShowKey] = useState(false)

  const currentProvider = aiProviders.find((p) => p.id === config.providerId)

  const handleProviderChange = useCallback(
    (provider: AIProvider) => {
      onConfigChange({
        providerId: provider.id,
        apiKey: config.apiKey,
        modelId: provider.defaultModel,
        endpointId: '',
      })
    },
    [config.apiKey, onConfigChange]
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="h-8 gap-1.5 rounded-none border-border bg-transparent px-3 font-mono text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <Zap className="h-3 w-3" />
          <span className="hidden sm:inline">
            {currentProvider?.name || 'AI 引擎'}
          </span>
          <Settings2 className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 rounded-none border-border bg-card p-0"
      >
        <div className="border-b border-border px-4 py-2.5">
          <p className="font-mono text-xs font-semibold text-foreground">
            AI 引擎设置
          </p>
          <p className="font-mono text-[10px] text-muted-foreground">
            选择AI提供商并配置API密钥
          </p>
        </div>

        {/* Provider list */}
        <div className="border-b border-border">
          {aiProviders.map((provider) => (
            <button
              key={provider.id}
              onClick={() => handleProviderChange(provider)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-secondary ${
                config.providerId === provider.id ? 'bg-secondary' : ''
              }`}
            >
              <div className="flex h-4 w-4 shrink-0 items-center justify-center border border-border">
                {config.providerId === provider.id && (
                  <Check className="h-3 w-3 text-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="block font-mono text-xs font-medium text-foreground">
                  {provider.name}
                </span>
                <span className="block font-mono text-[10px] text-muted-foreground">
                  {provider.description}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Config section */}
        {currentProvider && (
          <div className="space-y-3 px-4 py-3">
            {/* Model selector */}
            {currentProvider.models.length > 1 && (
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-muted-foreground">
                  模型
                </label>
                <div className="flex flex-wrap gap-1">
                  {currentProvider.models.map((model) => (
                    <button
                      key={model.id}
                      onClick={() =>
                        onConfigChange({ ...config, modelId: model.id })
                      }
                      className={`px-2 py-0.5 font-mono text-[10px] transition-colors ${
                        config.modelId === model.id
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-secondary-foreground hover:bg-border'
                      }`}
                    >
                      {model.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* API Key */}
            {currentProvider.requiresKey && (
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-muted-foreground">
                  API 密钥
                </label>
                <div className="relative">
                  <Input
                    type={showKey ? 'text' : 'password'}
                    placeholder="sk-..."
                    className="h-7 rounded-none border-border bg-background pr-8 font-mono text-xs"
                    value={config.apiKey}
                    onChange={(e) =>
                      onConfigChange({ ...config, apiKey: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showKey ? (
                      <EyeOff className="h-3 w-3" />
                    ) : (
                      <Eye className="h-3 w-3" />
                    )}
                  </button>
                </div>
                <p className="font-mono text-[10px] text-muted-foreground">
                  密钥仅在当前会话中使用，不会被存储
                </p>
              </div>
            )}

            {/* Doubao endpoint ID */}
            {currentProvider.id === 'doubao' && (
              <div className="space-y-1">
                <label className="font-mono text-[10px] text-muted-foreground">
                  Endpoint ID
                </label>
                <Input
                  placeholder="ep-20240101..."
                  className="h-7 rounded-none border-border bg-background font-mono text-xs"
                  value={config.endpointId}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      endpointId: e.target.value,
                      modelId: e.target.value,
                    })
                  }
                />
              </div>
            )}
          </div>
        )}

        <div className="border-t border-border px-4 py-2">
          <Button
            className="h-7 w-full rounded-none bg-primary font-mono text-xs text-primary-foreground hover:bg-primary/90"
            onClick={() => setOpen(false)}
          >
            确认
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
