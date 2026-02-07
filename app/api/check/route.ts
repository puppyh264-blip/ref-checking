import { generateText, Output } from 'ai'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { z } from 'zod'

const CheckErrorSchema = z.object({
  field: z.string(),
  type: z.enum([
    'missing',
    'format',
    'order',
    'punctuation',
    'style',
    'abbreviation',
    'capitalization',
    'italic',
    'doi',
  ]),
  message: z.string(),
  suggestion: z.string(),
})

const CheckResultSchema = z.object({
  results: z.array(
    z.object({
      index: z.number(),
      original: z.string(),
      refType: z.string(),
      status: z.enum(['pass', 'warning', 'error']),
      errors: z.array(CheckErrorSchema),
      corrected: z.string(),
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
      formatExample,
      customFormatDesc,
      providerId = 'vercel',
      apiKey = '',
      modelId = '',
    } = await req.json()

    const formatInfo = customFormatDesc
      ? `用户自定义格式描述: "${customFormatDesc}"`
      : `目标格式: ${formatName}
格式描述: ${formatDescription}
格式样例: ${formatExample}`

    const model = getModel(providerId, apiKey, modelId)

    const result = await generateText({
      model,
      output: Output.object({ schema: CheckResultSchema }),
      prompt: `你是一名学术参考文献格式检测专家。你的任务是严格检查每条参考文献是否符合指定的格式要求，并提供修正建议。

${formatInfo}

需要检查的参考文献（每行一条）:
${references}

对每条参考文献:
1. 识别文献类型（期刊论文 journal、书籍 book、会议论文 conference、学位论文 thesis、网页 webpage 等）
2. 以 100% 严格标准检查所有方面:
   - 作者姓名格式（缩写、顺序、分隔符、"et al."规则）
   - 年份位置和格式
   - 标题大小写（sentence case vs title case）
   - 期刊名称（缩写 vs 全称、斜体 vs 正体）
   - 卷号、期号、页码格式
   - 标点符号（句号、逗号、冒号、分号）
   - DOI/URL 格式
   - 各元素的排列顺序
   - 斜体/粗体的使用
   - 元素之间的空格
3. 报告状态:
   - "pass" 表示 100% 正确
   - "warning" 表示有轻微问题（空格、可选字段）
   - "error" 表示有格式偏差
4. 提供修正后的完整参考文献
5. 错误消息和建议请用中文回复

重要: 每条错误消息应具体且可操作。修正版本必须是完整的、正确格式化的参考文献。`,
    })

    return Response.json(result.output)
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error'
    console.error('[v0] AI check failed:', errorMessage)
    return Response.json(
      {
        error: 'ai_unavailable',
        message: errorMessage,
      },
      { status: 503 }
    )
  }
}
