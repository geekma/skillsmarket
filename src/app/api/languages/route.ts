import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const DEFAULT_LANGUAGES = [
    { code: 'en', name: 'English', flag: 'us' },
    { code: 'zh', name: '简体中文', flag: 'cn' }
];

export async function getSupportedLanguages() {
    const config = await prisma.systemConfig.findUnique({
        where: { configKey: 'supported_languages' }
    });

    if (!config) return DEFAULT_LANGUAGES;
    
    try {
        return JSON.parse(config.configVal);
    } catch (e) {
        return DEFAULT_LANGUAGES;
    }
}

export async function GET() {
    try {
        const languages = await getSupportedLanguages();
        return NextResponse.json(languages);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
