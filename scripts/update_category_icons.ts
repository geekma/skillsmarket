
import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';

const prisma = new PrismaClient();

async function main() {
  const configs = await prisma.systemConfig.findMany();
  const configMap = configs.reduce<Record<string, string>>((acc, curr) => {
    acc[curr.configKey] = curr.configVal.trim();
    return acc;
  }, {});

  const apiKey = configMap['ai_api_key'];
  let baseURL = configMap['ai_base_url'];
  const model = configMap['ai_model'] || 'gpt-3.5-turbo';

  if (!apiKey) {
    console.error('AI API Key not configured');
    process.exit(1);
  }

  const llmClient = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL,
  });

  const categories = await prisma.category.findMany();

  for (const cat of categories) {
    console.log(`Processing category: ${cat.name} (${cat.nameZh})...`);
    
    const prompt = `
你是一个专业的 UI/UX 设计师。请为以下分类建议一个最合适的 Lucide 图标名称或一个相应的 Emoji。
分类名称（英文）: ${cat.name}
分类名称（中文）: ${cat.nameZh}
分类描述: ${cat.description || '无'}

请只返回图标名称或 Emoji，不要有任何其他文字。优先返回 Lucide 图标名（PascalCase 或 kebab-case，例如 Sparkles, FileChartColumnIncreasing）。
    `.trim();

    try {
      const completion = await llmClient.chat.completions.create({
        model: model,
        messages: [{ role: 'user', content: prompt }],
      });

      const suggestedIcon = completion.choices[0].message.content?.trim();
      
      if (suggestedIcon) {
        console.log(` - Suggested icon: ${suggestedIcon}`);
        await prisma.category.update({
          where: { id: cat.id },
          data: { icon: suggestedIcon },
        });
      }
    } catch (e) {
      console.error(` - Failed to get icon for ${cat.name}:`, e);
    }
  }

  console.log('Finished updating category icons.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
