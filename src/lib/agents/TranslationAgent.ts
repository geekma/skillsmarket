import { BaseAgent } from './BaseAgent';

export interface TranslationInput {
    text: string;
    targetLang: string;
    sourceLang?: string;
}

export class TranslationAgent extends BaseAgent<TranslationInput, string> {
    async run(input: TranslationInput): Promise<string> {
        const { text, targetLang, sourceLang = 'en' } = input;
        
        const systemPrompt = `You are a professional translator. Translate the following text from ${sourceLang} to ${targetLang}. Only return the translated text without any explanation.`;
        
        const result = await this.ask(text, {
            system: systemPrompt,
            temperature: 0.3
        });

        return result.trim();
    }
}
