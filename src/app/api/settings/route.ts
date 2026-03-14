import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const configs = await prisma.systemConfig.findMany({
            where: {
                configKey: {
                    in: [
                        'site_name_en', 'site_name_zh',
                        'site_logo',
                        'site_slogan_en', 'site_slogan_zh',
                        'home_slogan_en', 'home_slogan_zh',
                        'home_slogan_highlight_en', 'home_slogan_highlight_zh',
                        'home_slogan_sub_en', 'home_slogan_sub_zh',
                        'footer_desc_en', 'footer_desc_zh',
                        'copyright_en', 'copyright_zh'
                    ]
                }
            }
        });

        const configMap = configs.reduce<Record<string, string>>((acc, curr) => {
            acc[curr.configKey] = curr.configVal;
            return acc;
        }, {});

        return NextResponse.json(configMap);
    } catch (error) {
        console.error('Failed to get public settings:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export const dynamic = 'force-dynamic';
