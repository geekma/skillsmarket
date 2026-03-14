import prisma from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cookies } from 'next/headers';
import ReactMarkdown from 'react-markdown';
import { getTranslation } from '@/lib/get-translation';

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    
    // Determine language from cookies
    const cookieStore = await cookies();
    const locale = cookieStore.get('i18next')?.value || 'en';
    const t = await getTranslation(locale);
    const lang = locale === 'zh' ? 'zh' : 'en';

    const page = await prisma.sitePage.findFirst({ where: { slug } });

    if (!page) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-24 text-center">
                <h1 className="text-3xl font-bold text-gray-900">
                    {t('common.notFound')}
                </h1>
                <Link href="/" className="text-blue-600 mt-4 inline-block hover:underline">
                    {t('common.backHome')}
                </Link>
            </div>
        );
    }


    const p = page as any;
    const title = lang === 'zh' ? p.titleZh : p.title;
    const content = lang === 'zh' ? p.contentZh : p.contentEn;

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <Link href="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 mb-8 text-sm">
                <ArrowLeft className="w-4 h-4 mr-1" /> {t('common.backHome')}
            </Link>
            <article className="bg-white rounded-2xl p-8 md:p-12 border border-gray-100 shadow-sm">
                <h1 className="text-3xl font-bold text-gray-900 mb-6 border-b pb-4">{title}</h1>
                <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </article>
        </div>
    );
}
