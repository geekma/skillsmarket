import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import fs from 'fs';
import path from 'path';
import { getTranslationConfig, translateJSON } from '@/lib/translation-service';

export async function GET() {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const configs = await prisma.systemConfig.findMany();
        const configMap = configs.reduce<Record<string, string>>((acc: Record<string, string>, curr: any) => {
            acc[curr.configKey] = curr.configVal;
            return acc;
        }, {});

        return NextResponse.json(configMap);
    } catch (error) {
        console.error('Failed to get settings:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        
        // Handle new languages if supported_languages is provided
        if (body.supported_languages) {
            try {
                const newLangs = JSON.parse(body.supported_languages);
                const currentLangsConfig = await prisma.systemConfig.findUnique({
                    where: { configKey: 'supported_languages' }
                });
                const currentLangs = currentLangsConfig ? JSON.parse(currentLangsConfig.configVal) : [];
                
                const currentCodes = new Set(currentLangs.map((l: any) => l.code));
                const addedLangs = newLangs.filter((l: any) => l.code && !currentCodes.has(l.code));
                
                if (addedLangs.length > 0) {
                    const aiConfig = await getTranslationConfig();
                    if (aiConfig) {
                        // Load English base
                        const enPath = path.join(process.cwd(), 'public/locales/en/common.json');
                        if (fs.existsSync(enPath)) {
                            const enContent = JSON.parse(fs.readFileSync(enPath, 'utf-8'));
                            
                            for (const lang of addedLangs) {
                                const localesDir = path.join(process.cwd(), 'public/locales');
                                const langDir = path.join(localesDir, lang.code);
                                const langPath = path.join(langDir, 'common.json');
                                
                                if (!fs.existsSync(langPath)) {
                                    console.log(`Generating translation for ${lang.code}...`);
                                    const translatedContent = await translateJSON(enContent, lang.code, aiConfig);
                                    
                                    // Ensure parent locales directory exists and is writable
                                    if (!fs.existsSync(localesDir)) {
                                        fs.mkdirSync(localesDir, { recursive: true, mode: 0o755 });
                                    }
                                    
                                    if (!fs.existsSync(langDir)) {
                                        fs.mkdirSync(langDir, { recursive: true, mode: 0o755 });
                                    }
                                    
                                    fs.writeFileSync(langPath, JSON.stringify(translatedContent, null, 2), { mode: 0o644 });
                                    
                                    // Try to set permissions explicitly if on Unix
                                    try {
                                        fs.chmodSync(langDir, 0o755);
                                        fs.chmodSync(langPath, 0o644);
                                    } catch (e) {
                                        // Ignore permission errors if not on a supported FS
                                    }
                                }
                            }
                        }
                    }
                }
            } catch (e) {
                console.error('Failed to handle language generation:', e);
            }
        }

        // Use a transaction to upsert multiple keys
        const promises = Object.entries(body).map(([key, value]) => {
            if (typeof value !== 'string') return Promise.resolve();
            return prisma.systemConfig.upsert({
                where: { configKey: key },
                update: { configVal: value },
                create: { configKey: key, configVal: value }
            });
        });

        await Promise.all(promises);

        return NextResponse.json({ success: true, message: 'Settings saved successfully' });
    } catch (error) {
        console.error('Failed to save settings:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
