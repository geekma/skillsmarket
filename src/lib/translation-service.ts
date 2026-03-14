import { getAIConfig, getChatCompletionUrl } from './ai-config';

async function fetchWithRetry(url: string, options: RequestInit, retries: number = 3, backoff: number = 1000, timeout: number = 30000): Promise<Response> {
    for (let i = 0; i < retries; i++) {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeout);
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });
            clearTimeout(id);
            if (response.ok) return response;
            
            // If it's a 4xx error (except 429), don't retry as it's likely a client issue
            if (response.status >= 400 && response.status < 500 && response.status !== 429) {
                return response;
            }
            
            console.warn(`Fetch failed with status ${response.status}, retrying (${i + 1}/${retries})...`);
        } catch (error: any) {
            clearTimeout(id);
            if (i === retries - 1) throw error;
            console.warn(`Fetch error: ${error.message}, retrying (${i + 1}/${retries})...`);
        }
        
        await new Promise(resolve => setTimeout(resolve, backoff * Math.pow(2, i))); // Exponential backoff
    }
    throw new Error(`Failed to fetch after ${retries} retries`);
}

export interface TranslationConfig {
    apiKey: string;
    baseUrl: string;
    model: string;
}

export async function getTranslationConfig(): Promise<TranslationConfig | null> {
    const aiConfig = await getAIConfig();
    if (!aiConfig) return null;

    return {
        apiKey: aiConfig.apiKey,
        baseUrl: aiConfig.baseUrl || 'https://api.openai.com/v1',
        model: aiConfig.model
    };
}

export async function translateText(text: string, targetLang: string, config: TranslationConfig, sourceLang: string = 'en'): Promise<string> {
    if (!text) return '';
    
    try {
        const response = await fetchWithRetry(getChatCompletionUrl(config.baseUrl), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`
            },
            body: JSON.stringify({
                model: config.model,
                messages: [
                    {
                        role: 'system',
                        content: `You are a professional translator. Translate the following text from ${sourceLang} to ${targetLang}. Only return the translated text without any explanation.`
                    },
                    {
                        role: 'user',
                        content: text
                    }
                ],
                temperature: 0.3
            })
        }, 3, 2000, 60000); // 3 retries, 2s start backoff, 60s timeout

        if (!response.ok) {
            const error = await response.json();
            console.error('AI Translation Error:', error);
            return text;
        }

        const data = await response.json();
        return data.choices[0]?.message?.content?.trim() || text;
    } catch (error) {
        console.error('Translation error:', error);
        return text;
    }
}

export async function translateJSON(obj: any, targetLang: string, config: TranslationConfig, sourceLang: string = 'en'): Promise<any> {
    if (!obj) return obj;
    
    // For small/medium objects, we can translate in one go to save roundtrips
    try {
        const response = await fetchWithRetry(getChatCompletionUrl(config.baseUrl), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`
            },
            body: JSON.stringify({
                model: config.model,
                messages: [
                    {
                        role: 'system',
                        content: `You are a professional translator and JSON expert. Translate all the values (not keys) in the following JSON from ${sourceLang} to ${targetLang}. 
Keep the JSON structure and keys exactly the same. ONLY return the translated JSON object. Keep variables like {{count}} as is.`
                    },
                    {
                        role: 'user',
                        content: JSON.stringify(obj, null, 2)
                    }
                ],
                temperature: 0.1,
                response_format: { type: 'json_object' }
            })
        }, 3, 2000, 120000); // 120s timeout for bulk

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Bulk Translation Failed:', response.status, errorText);
            
            // If it's a 400, it might be the response_format not supported by this specific provider
            // Let's try one more time without response_format if it was a 400
            if (response.status === 400) {
                console.log('Retrying bulk translation without response_format...');
                const retryResponse = await fetchWithRetry(getChatCompletionUrl(config.baseUrl), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${config.apiKey}`
                    },
                    body: JSON.stringify({
                        model: config.model,
                        messages: [
                            {
                                role: 'system',
                                content: `You are a professional translator and JSON expert. Translate all the values (not keys) in the following JSON from ${sourceLang} to ${targetLang}. 
Keep the JSON structure and keys exactly the same. ONLY return the translated JSON object. Keep variables like {{count}} as is. Do not include markdown blocks.`
                            },
                            {
                                role: 'user',
                                content: JSON.stringify(obj)
                            }
                        ],
                        temperature: 0.1
                    })
                }, 1, 2000, 120000);

                if (retryResponse.ok) {
                    const data = await retryResponse.json();
                    let content = data.choices[0]?.message?.content;
                    if (!content) return obj;
                    
                    // Extract JSON if it's wrapped in markdown
                    if (content.includes('```')) {
                        content = content.replace(/```json\n?|```/g, '').trim();
                    }
                    try {
                        return JSON.parse(content);
                    } catch (e) {
                        console.error('Failed to parse (retry) translated JSON:', content);
                        return obj;
                    }
                }
            }
            return obj;
        }

        const data = await response.json();
        let content = data.choices[0]?.message?.content;
        if (!content) return obj;

        if (content.includes('```')) {
            content = content.replace(/```json\n?|```/g, '').trim();
        }
        try {
            return JSON.parse(content);
        } catch (e) {
            console.error('Failed to parse translated JSON:', content);
            return obj;
        }
    } catch (error) {
        console.error('Bulk Translation Error:', error);
        // Fallback to sequential if bulk fails or is too large (though 11KB is fine)
        return await translateObject(obj, targetLang, config, sourceLang);
    }
}

export async function translateObject(obj: any, targetLang: string, config: TranslationConfig, sourceLang: string = 'en'): Promise<any> {
    if (typeof obj === 'string') {
        return await translateText(obj, targetLang, config, sourceLang);
    }
    
    if (Array.isArray(obj)) {
        const result = [];
        for (const item of obj) {
            result.push(await translateObject(item, targetLang, config, sourceLang));
            // Small delay to avoid hammering the API/network
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        return result;
    }
    
    if (typeof obj === 'object' && obj !== null) {
        const result: any = {};
        const entries = Object.entries(obj);
        
        for (const [key, value] of entries) {
            result[key] = await translateObject(value, targetLang, config, sourceLang);
            // Small delay to avoid hammering the API/network
            if (typeof value === 'string') {
                await new Promise(resolve => setTimeout(resolve, 200));
            }
        }
        return result;
    }
    
    return obj;
}
