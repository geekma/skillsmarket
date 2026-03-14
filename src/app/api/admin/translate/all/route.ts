import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import fs from 'fs';
import path from 'path';
import { getTranslationConfig, translateJSON } from '@/lib/translation-service';

export async function POST(request: Request) {
    try {
        const session = await getAdminSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { code } = await request.json();
        if (!code) {
            return NextResponse.json({ error: 'Language code is required' }, { status: 400 });
        }

        const aiConfig = await getTranslationConfig();
        if (!aiConfig) {
            return NextResponse.json({ error: 'AI not configured' }, { status: 400 });
        }

        // Load English base
        const enPath = path.join(process.cwd(), 'public/locales/en/common.json');
        if (!fs.existsSync(enPath)) {
            return NextResponse.json({ error: 'Source language file (EN) not found' }, { status: 500 });
        }

        const enContent = JSON.parse(fs.readFileSync(enPath, 'utf-8'));
        
        const localesDir = path.join(process.cwd(), 'public/locales');
        const langDir = path.join(localesDir, code);
        const langPath = path.join(langDir, 'common.json');
        
        console.log(`Manually forcing translation for ${code}...`);
        const translatedContent = await translateJSON(enContent, code, aiConfig);
        
        // Ensure directories exist
        if (!fs.existsSync(localesDir)) {
            fs.mkdirSync(localesDir, { recursive: true, mode: 0o755 });
        }
        if (!fs.existsSync(langDir)) {
            fs.mkdirSync(langDir, { recursive: true, mode: 0o755 });
        }
        
        fs.writeFileSync(langPath, JSON.stringify(translatedContent, null, 2), { mode: 0o644 });
        
        // Try to set permissions explicitly
        try {
            fs.chmodSync(langDir, 0o755);
            fs.chmodSync(langPath, 0o644);
        } catch (e) {
            // Ignore
        }

        return NextResponse.json({ success: true, message: `Successfully translated to ${code}` });
    } catch (error: any) {
        console.error('Manual translation failed:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
