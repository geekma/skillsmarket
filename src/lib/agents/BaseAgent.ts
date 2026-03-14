import OpenAI from 'openai';
import { getAIConfig, AIConfig } from '../ai-config';

export abstract class BaseAgent<TInput, TOutput> {
    protected config: AIConfig | null = null;
    protected client: OpenAI | null = null;

    constructor() {}

    /**
     * Initializes the AI configuration and OpenAI client.
     */
    protected async init(): Promise<void> {
        if (this.config && this.client) return;

        this.config = await getAIConfig();
        if (!this.config) {
            throw new Error('AI API Key not configured. Please check your system settings.');
        }

        const { apiKey, baseUrl } = this.config;
        this.client = new OpenAI({
            apiKey: apiKey,
            baseURL: baseUrl,
        });
    }

    /**
     * Main entry point for the agent.
     * @param input Data required for the agent's task.
     * @returns The result of the agent's work.
     */
    abstract run(input: TInput): Promise<TOutput>;

    /**
     * Common helper for simple chat completions.
     */
    protected async ask(prompt: string, options: { system?: string; json?: boolean; temperature?: number; maxTokens?: number } = {}): Promise<string> {
        await this.init();
        if (!this.client || !this.config) throw new Error('Agent not initialized');

        try {
            const response = await this.client.chat.completions.create({
                model: this.config.model,
                messages: [
                    ...(options.system ? [{ role: 'system' as const, content: options.system }] : []),
                    { role: 'user' as const, content: prompt }
                ],
                response_format: options.json ? { type: 'json_object' } : undefined,
                temperature: options.temperature,
                max_tokens: options.maxTokens,
            });

            return response.choices[0].message.content || '';
        } catch (error: any) {
            // Check if it's a 400 error related to response_format
            if (options.json && error.status === 400 && error.message?.includes('json_object')) {
                console.warn('Model does not support json_object, retrying without it...');
                const retryResponse = await this.client.chat.completions.create({
                    model: this.config.model,
                    messages: [
                        ...(options.system ? [{ role: 'system' as const, content: `${options.system || ''}\nIMPORTANT: ONLY return a valid JSON object. Do not include any explanation or markdown blocks.` }] : []),
                        { role: 'user' as const, content: prompt }
                    ],
                    temperature: options.temperature,
                });

                let content = retryResponse.choices[0].message.content || '';
                // Robust extraction if model still returns markdown
                if (content.includes('```')) {
                    content = content.replace(/```json\n?|```/g, '').trim();
                }
                return content;
            }
            throw error;
        }
    }
}
