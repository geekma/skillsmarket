import { BaseAgent } from './BaseAgent';

export interface SearchInput {
    query: string;
    context: {
        mcps: { slug: string; name: string; descriptionZh: string }[];
        skills: { slug: string; name: string; descriptionZh: string }[];
    };
}

export interface SearchResult {
    mcp_slugs: string[];
    skill_slugs: string[];
}

export class SearchAgent extends BaseAgent<SearchInput, SearchResult> {
    async run(input: SearchInput): Promise<SearchResult> {
        const { query, context } = input;

        const prompt = `You are an AI assistant for an MCP and Agent Skill marketplace.
User's natural language search query: "${query}"

Here is the list of available MCP servers:
${JSON.stringify(context.mcps, null, 2)}

Here is the list of available Agent Skills:
${JSON.stringify(context.skills, null, 2)}

Analyze the user's intent and select the most relevant MCP servers and Agent Skills that could fulfill their needs.
If none are relevant, return empty arrays.

Output your response strictly as JSON:
{
    "mcp_slugs": ["slug1", "slug2"],
    "skill_slugs": ["slug3", "slug4"]
}
`;

        const result = await this.ask(prompt, { json: true });
        const parsed = JSON.parse(result);

        return {
            mcp_slugs: parsed.mcp_slugs || [],
            skill_slugs: parsed.skill_slugs || []
        };
    }
}
