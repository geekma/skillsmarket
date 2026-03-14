import { BaseAgent } from './BaseAgent';

interface WorkflowComponent {
    name: string;
    type: 'MCP' | 'Skill';
    installCommand?: string;
    description?: string;
}

interface WorkflowInput {
    name: string;
    components: WorkflowComponent[];
    clients: string[];
}

interface ClientGuide {
    help: string;
    helpZh: string;
    cmd: string;
}

interface WorkflowOutput {
    clients: Record<string, ClientGuide>;
}

export class WorkflowAgent extends BaseAgent<WorkflowInput, WorkflowOutput> {
    constructor() {
        super();
    }

    async run(input: WorkflowInput): Promise<WorkflowOutput> {
        const systemPrompt = `You are an expert AI workflow architect. Generate concise installation guides for a multi-component AI workflow.

Target Clients: ${input.clients.join(', ')}

Output MUST be a JSON object:
{
  "clients": {
    "[Client Name]": {
      "help": "Concise Markdown guide (EN)",
      "helpZh": "Concise Markdown guide (ZH)",
      "cmd": "Single command to install all components"
    }
  }
}

CONSTRAINTS:
- Be extremely brief but accurate.
- Use current best practices for each client.
- No explanations outside the JSON.`;

        const userPrompt = `Workflow: ${input.name}
Components:
${input.components.map(c => `- ${c.name} (${c.type}): ${c.installCommand}`).join('\n')}

Generate guides for: ${input.clients.join(', ')}`;

        const result = await this.ask(userPrompt, {
            system: systemPrompt,
            json: true,
            temperature: 0.1,
            maxTokens: 2000
        });

        try {
            // Robust extraction: find the first '{' and last '}'
            const start = result.indexOf('{');
            const end = result.lastIndexOf('}');
            if (start === -1 || end === -1) {
                throw new Error('No JSON object found in response');
            }
            const jsonPart = result.substring(start, end + 1);
            return JSON.parse(jsonPart) as WorkflowOutput;
        } catch (e) {
            console.error('WorkflowAgent JSON Parse Error:', e);
            console.error('Raw result:', result);
            throw new Error('Failed to parse installation guide. The response may have been truncated or malformed.');
        }
    }
}
