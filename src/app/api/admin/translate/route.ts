import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { TranslationAgent } from '@/lib/agents';

export async function POST(request: Request) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { text, targetLang, sourceLang = 'en' } = await request.json();
        if (!text || !targetLang) {
            return NextResponse.json({ error: 'Missing text or targetLang' }, { status: 400 });
        }

        const agent = new TranslationAgent();
        const translatedText = await agent.run({ text, targetLang, sourceLang });

        return NextResponse.json({ translatedText });
    } catch (error: any) {
        console.error('Translation error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
