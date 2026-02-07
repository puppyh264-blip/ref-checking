import { generateText, Output } from 'ai'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { z } from 'zod'

const CompletionResultSchema = z.object({
  results: z.array(
    z.object({
      index: z.number(),
      original: z.string(),
      completed: z.string(),
      addedFields: z.array(
        z.object({
          field: z.string(),
          value: z.string(),
        })
      ),
    })
  ),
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
      references,
      formatName,
      formatDescription,
      providerId = 'vercel',
      apiKey = '',
      modelId = '',
    } = await req.json()

    const model = getModel(providerId, apiKey, modelId)

    const result = await generateText({
      model,
      output: Output.object({ schema: CompletionResultSchema }),
      prompt: `你是一名学术文献信息补全专家。给定一组可能不完整的参考文献，请补全缺失的字段。

目标格式: ${formatName}
格式说明: ${formatDescription}

需要补全的参考文献:
${references}

对每条参考文献:
1. 识别缺失的字段（DOI、卷号、期号、页码、出版社等）
2. 利用你的学术文献知识，尝试填补缺失信息
3. 按目标格式输出补全后的参考文献
4. 列出你添加的每个字段及其值

重要:
- 只添加你有合理把握的字段
- 如果无法确定某字段，不要猜测——保持原样
- "addedFields" 数组只列出你实际添加或修正的字段
- "completed" 字段应是包含所有字段、正确格式化的完整参考文献
- 字段名称和说明请用中文回复`,
    })

    return Response.json(result.output)
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error'
    console.error('[v0] AI complete failed:', errorMessage)
    return Response.json(
      {
        error: 'ai_unavailable',
        message: errorMessage,
      },
      { status: 503 }
    )
  }
}
