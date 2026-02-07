export interface AIProvider {
  id: string
  name: string
  description: string
  baseUrl: string
  defaultModel: string
  models: { id: string; name: string }[]
  requiresKey: boolean
}

export const aiProviders: AIProvider[] = [
  {
    id: 'vercel',
    name: 'Vercel AI Gateway',
    description: '默认提供商，需要 Vercel 信用卡验证',
    baseUrl: '',
    defaultModel: 'anthropic/claude-sonnet-4-20250514',
    models: [
      { id: 'anthropic/claude-sonnet-4-20250514', name: 'Claude Sonnet 4' },
      { id: 'openai/gpt-4o', name: 'GPT-4o' },
      { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini' },
    ],
    requiresKey: false,
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: '深度求索，高性价比的国产大模型',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    models: [
      { id: 'deepseek-chat', name: 'DeepSeek Chat (V3)' },
      { id: 'deepseek-reasoner', name: 'DeepSeek Reasoner (R1)' },
    ],
    requiresKey: true,
  },
  {
    id: 'doubao',
    name: '豆包 (Doubao)',
    description: '字节跳动旗下大模型，需提供 Endpoint ID',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    defaultModel: '',
    models: [
      { id: '', name: '使用自定义 Endpoint ID' },
    ],
    requiresKey: true,
  },
  {
    id: 'kimi',
    name: 'Kimi (Moonshot)',
    description: 'Moonshot AI 月之暗面，擅长长文本处理',
    baseUrl: 'https://api.moonshot.cn/v1',
    defaultModel: 'moonshot-v1-8k',
    models: [
      { id: 'moonshot-v1-8k', name: 'Moonshot V1 8K' },
      { id: 'moonshot-v1-32k', name: 'Moonshot V1 32K' },
      { id: 'moonshot-v1-128k', name: 'Moonshot V1 128K' },
    ],
    requiresKey: true,
  },
]

export function getProviderById(id: string): AIProvider | undefined {
  return aiProviders.find((p) => p.id === id)
}
