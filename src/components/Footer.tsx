"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useSiteSettings } from './SiteSettingsProvider';
import ReactMarkdown from 'react-markdown';

export default function Footer() {
    const pathname = usePathname();
    const { t } = useTranslation();
    const { tSite } = useSiteSettings();

    if (pathname?.startsWith('/admin')) return null;

    return (
        <footer className="bg-gray-900 text-gray-400 mt-16">
            <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
                <div>
                    <div className="flex items-center gap-1 mb-4">
                        <span className="text-xl">⚡</span>
                        <span className="text-white font-bold text-lg">{tSite('site_name')}</span>
                    </div>
                    <div className="text-sm leading-relaxed prose prose-invert max-w-none opacity-80 whitespace-pre-wrap">
                        <ReactMarkdown>{tSite('footer_desc').replace(/\n/g, '  \n')}</ReactMarkdown>
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold text-white mb-3">{t('footer.mcpServers')}</h3>
                    <nav className="space-y-2 text-sm">
                        <Link href="/?tab=mcp" className="block hover:text-white transition-colors">{t('footer.browseAll')}</Link>
                        <Link href="/?tab=mcp&sort=stars" className="block hover:text-white transition-colors">{t('footer.popular')}</Link>
                    </nav>
                </div>
                <div>
                    <h3 className="font-semibold text-white mb-3">Agent Skills</h3>
                    <nav className="space-y-2 text-sm">
                        <Link href="/?tab=skills" className="block hover:text-white transition-colors">{t('footer.browseAll')}</Link>
                        <Link href="/?tab=skills&sort=downloads" className="block hover:text-white transition-colors">{t('footer.topDownloads')}</Link>
                    </nav>
                </div>
                <div>
                    <h3 className="font-semibold text-white mb-3">{t('footer.about')}</h3>
                    <nav className="space-y-2 text-sm">
                        <Link href="/page/privacy-policy" className="block hover:text-white transition-colors">{t('footer.privacyPolicy')}</Link>
                        <Link href="/page/terms-of-service" className="block hover:text-white transition-colors">{t('footer.termsOfService')}</Link>
                        <Link href="/page/contact-us" className="block hover:text-white transition-colors">{t('footer.contactUs')}</Link>
                    </nav>
                </div>
            </div>
            <div className="border-t border-gray-800 py-6">
                <p className="text-center text-xs text-gray-500">{tSite('copyright')}</p>
            </div>
        </footer>
    );
}
