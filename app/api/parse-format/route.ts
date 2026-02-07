import { generateText, Output } from 'ai'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { z } from 'zod'

const ParsedFormatSchema = z.object({
  formatName: z.string(),
  description: z.string(),
  example: z.string(),
  rules: z.object({
    authorFormat: z.string(),
    yearPlacement: z.string(),
    titleStyle: z.string(),
    journalStyle: z.string(),
    volumeIssuePages: z.string(),
    punctuation: z.string(),
    doiFormat: z.string(),
    otherRules: z.string(),
  }),
})

function getModel(
  providerId: string,
  apiKey: string,
  modelId: string
) {
  if (providerId === 'vercel' || !apiKey) {
    return modelId || 'anthropic/claude-sonnet-4-20250514'
  }

  const providerConfigs: Record<string, { name: string; baseURL: string }> = {
    deepseek: {
      name: 'deepseek',
      baseURL: 'https://api.deepseek.com/v1',
    },
    doubao: {
      name: 'doubao',
      baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    },
    kimi: {
      name: 'kimi',
      baseURL: 'https://api.moonshot.cn/v1',
    },
  }

  const cfg = providerConfigs[providerId]
  if (!cfg) return modelId || 'anthropic/claude-sonnet-4-20250514'

  const provider = createOpenAICompatible({
    name: cfg.name,
    baseURL: cfg.baseURL,
    apiKey,
  })

  return provider.chatModel(modelId)
}

export async function POST(req: Request) {
  try {
    const {
      examples,
      providerId = 'vercel',
      apiKey = '',
      modelId = '',
    } = await req.json()

    const model = getModel(providerId, apiKey, modelId)

    const result = await generateText({
      model,
      output: Output.object({ schema: ParsedFormatSchema }),
      prompt: `你是一名学术参考文献格式分析专家。请分析以下参考文献样例，精确推断出它们遵循的引用格式规则。

参考文献样例:
${examples}

请仔细分析并输出:
1. formatName: 推断出的格式名称（如 "APA 7th"、"IEEE"、"自定义格式" 等）
2. description: 对该格式的完整描述，包含各元素的排列模板
3. example: 基于分析结果生成的标准样例
4. rules: 详细的格式规则:
   - authorFormat: 作者名格式（姓在前/名在前、缩写方式、多作者分隔符、et al.规则）
   - yearPlacement: 年份位置（括号内、句末、紧跟作者等）
   - titleStyle: 标题样式（sentence case/title case、是否加引号、是否斜体）
   - journalStyle: 期刊名样式（全称/缩写、是否斜体）
   - volumeIssuePages: 卷期页格式（使用什么分隔符和缩写）
   - punctuation: 标点规则（各元素之间用什么标点分隔）
   - doiFormat: DOI/URL格式（如有）
   - otherRules: 其他特殊规则

请用中文回复所有描述和规则说明。`,
    })

    return Response.json(result.output)
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error'
    console.error('[v0] Format parse failed:', errorMessage)
    return Response.json(
      {
        error: 'ai_unavailable',
        message: errorMessage,
      },
      { status: 503 }
    )
  }
}
