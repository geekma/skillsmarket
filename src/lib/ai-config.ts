import prisma from './prisma';

export interface AIConfig {
    apiKey: string;
    baseUrl?: string;
    model: string;
}

/**
 * Retrieves AI settings from database and returns a sanitized config object.
 */
export async function getAIConfig(): Promise<AIConfig | null> {
    const configs = await prisma.systemConfig.findMany();
    const configMap = configs.reduce<Record<string, string>>((acc, curr) => {
        acc[curr.configKey] = curr.configVal?.trim() || '';
        return acc;
    }, {});

    const apiKey = configMap['ai_api_key'] || process.env.AI_API_KEY;
    if (!apiKey) return null;

    return {
        apiKey,
        baseUrl: normalizeBaseUrl(configMap['ai_base_url'] || process.env.AI_BASE_URL),
        model: configMap['ai_model'] || process.env.AI_MODEL || 'gpt-4o-mini',
    };
}

/**
 * Normalizes the AI base URL to a standard OpenAI-compatible format (base URL without /chat/completions).
 * Supports:
 * - Domain only: https://api.openai.com -> https://api.openai.com/v1
 * - With path: https://api.openai.com/v1
 * - Full endpoint: https://api.openai.com/v1/chat/completions -> https://api.openai.com/v1
 */
export function normalizeBaseUrl(url?: string): string | undefined {
    if (!url) return undefined;

    let baseURL = url.trim().replace(/\/+$/, '');
    
    // Remove trailing /chat/completions if present
    if (baseURL.endsWith('/chat/completions')) {
        baseURL = baseURL.replace(/\/chat\/completions$/, '');
    }

    try {
        const urlObj = new URL(baseURL);
        // If it's just a domain (no path) or empty path, append /v1 as a heuristic for OpenAI compatibility.
        // If it already has a path (like /api/v3), we leave it as is.
        if (urlObj.pathname === '/' || urlObj.pathname === '') {
            baseURL += '/v1';
        }
    } catch (e) {
        // Ignore URL parse errors, let the SDK or fetch handle it
    }

    return baseURL;
}

/**
 * Returns the full Chat Completion endpoint URL given a base URL.
 */
export function getChatCompletionUrl(baseUrl: string): string {
    const normalized = normalizeBaseUrl(baseUrl) || '';
    return `${normalized.replace(/\/+$/, '')}/chat/completions`;
}
