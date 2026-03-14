"use client";

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import HeaderSearch from './HeaderSearch';
import { Sparkles, Puzzle, Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSiteSettings } from './SiteSettingsProvider';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { t } = useTranslation();
    const { settings, tSite } = useSiteSettings();

    if (pathname?.startsWith('/admin')) return null;

    const navClass = (path: string, tab: string) => {
        const currentTab = searchParams.get('tab') || (pathname === '/' ? 'mcp' : '');
        const isActive = (pathname === '/' && currentTab === tab) || pathname.startsWith(path);
            
        return "flex items-center gap-1 transition-colors " + 
            (isActive ? "text-blue-600 font-bold" : "text-gray-600 hover:text-blue-600");
    };

    return (
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-1.5 font-extrabold text-lg">
                        {settings.site_logo && settings.site_logo.startsWith('http') ? (
                            <img src={settings.site_logo} alt="Site Logo" className="w-6 h-6 object-contain" />
                        ) : (
                            <span className="text-xl">{settings.site_logo || '⚡'}</span>
                        )}
                        <span className="bg-gradient-to-r from-blue-600 to-violet-600 text-transparent bg-clip-text">
                            {tSite('site_name')}
                        </span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-4 text-sm font-medium text-gray-400">
                        <Link href="/?tab=mcp" className={navClass('/mcp', 'mcp')}>
                            <Sparkles className="w-3.5 h-3.5" /> {t('nav.mcp')}
                        </Link>
                        <Link href="/?tab=skills" className={navClass('/skill', 'skills')}>
                            <Puzzle className="w-3.5 h-3.5" /> {t('nav.skills')}
                        </Link>
                        <Link href="/?tab=workflows" className={navClass('/workflows', 'workflows')}>
                            <Layers className="w-3.5 h-3.5" /> {t('nav.workflows')}
                        </Link>
                    </nav>
                </div>
                <div className="flex items-center gap-3">
                    <HeaderSearch />
                    <LanguageSwitcher variant="light" />
                </div>
            </div>
        </header>
    );
}
