import { BaseAgent } from './BaseAgent';

export interface SecurityScanInput {
    title: string;
    url: string;
    description: string;
}

export interface SecurityScanResult {
    level: 'GREEN' | 'YELLOW' | 'RED';
    reasoningEn: string;
    reasoningZh: string;
}

export class SecurityAgent extends BaseAgent<SecurityScanInput, SecurityScanResult> {
    async run(input: SecurityScanInput): Promise<SecurityScanResult> {
        const { title, url, description } = input;

        const prompt = `You are a cybersecurity expert analyzing an integration component (MCP Server or Agent Skill) for potential risks.
Component Name: ${title}
Source URL: ${url}
Description: ${description}

Based on typical security risks for AI integrations (e.g. arbitrary code execution, file system access, unauthorized network requests, credential leaks), evaluate the security level of this component.

Output your evaluation strictly in the following JSON format:
{
  "level": "GREEN" | "YELLOW" | "RED",
  "reasoningEn": "Short explanation of the risk in English",
  "reasoningZh": "Short explanation of the risk in Chinese"
}
GREEN: Safe, minimal risk (reads data, well-known APIs, no system write access).
YELLOW: Moderate risk (modifies some state, handles user data, unknown third party interactions).
RED: High risk (evaluates code, executes terminal commands, full file system access without constraints).
`;

        const result = await this.ask(prompt, { json: true });
        const parsed = JSON.parse(result);

        return {
            level: parsed.level || 'GREEN',
            reasoningEn: parsed.reasoningEn || '',
            reasoningZh: parsed.reasoningZh || ''
        };
    }
}
