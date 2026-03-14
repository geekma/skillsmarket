"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LogOut, Home, KeyRound, LayoutDashboard, Package, MonitorSmartphone, LayoutGrid, Database, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSiteSettings } from '@/components/SiteSettingsProvider';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { t, i18n } = useTranslation();
    const router = useRouter();
    const pathname = usePathname();
    const { languages } = useSiteSettings();
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        if (pathname === '/admin/login') {
            setLoading(false);
            return;
        }

        fetch('/api/admin/session')
            .then(res => res.json())
            .then(data => {
                if (!data.authenticated) {
                    router.push('/admin/login');
                } else if (data.requiresPasswordChange && pathname !== '/admin/reset-password') {
                    router.push('/admin/reset-password');
                } else {
                    setUser(data);
                    setLoading(false);
                }
            })
            .catch(() => {
                router.push('/admin/login');
            });
    }, [router, pathname]);

    const handleLogout = async () => {
        await fetch('/api/admin/logout', { method: 'POST' });
        router.push('/admin/login');
    };

    if (loading && pathname !== '/admin/login') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-gray-400 animate-pulse">{t('admin.layout.verifyingSession')}</div>
            </div>
        );
    }

    if (pathname === '/admin/login') {
        return <>{children}</>;
    }

    const navItems = [
        { label: t('admin.nav.dashboard'), href: '/admin', icon: LayoutDashboard },
        { label: t('admin.nav.mcps'), href: '/admin/mcps', icon: Package },
        { label: t('admin.nav.skills'), href: '/admin/skills', icon: Package },
        { label: t('admin.nav.workflows'), href: '/admin/workflows', icon: Database },
        { label: t('admin.nav.clients'), href: '/admin/clients', icon: MonitorSmartphone },
        { label: t('admin.nav.categories'), href: '/admin/categories', icon: LayoutGrid },
        { label: t('admin.nav.crawler'), href: '/admin/crawler', icon: Search },
        { label: t('admin.nav.settings'), href: '/admin/settings', icon: LayoutGrid },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-gray-900 text-white sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                        <Link href="/admin" className="font-bold text-lg flex items-center">
                            <ShieldIcon className="w-5 h-5 mr-2 text-indigo-400" />
                            {t('admin.layout.adminPanel')}
                        </Link>
                        <nav className="hidden lg:flex items-center space-x-1">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`px-3 py-1.5 rounded-md text-sm transition-colors flex items-center gap-2 ${
                                            isActive 
                                            ? 'bg-gray-800 text-white' 
                                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                        <LanguageSwitcher variant="dark" />
                        <Link href="/" className="text-gray-400 hover:text-white text-sm flex items-center transition-colors">
                            <Home className="w-4 h-4 mr-1" /> {t('admin.layout.backToFrontend')}
                        </Link>
                        <div className="h-4 w-px bg-gray-700 hidden sm:block"></div>
                        <Link href="/admin/reset-password" title={t('admin.layout.changePassword')} className="text-gray-400 hover:text-white transition-colors">
                            <KeyRound className="w-4 h-4" />
                        </Link>
                        <button 
                            onClick={handleLogout} 
                            className="text-gray-400 hover:text-red-400 text-sm flex items-center transition-colors"
                        >
                            <LogOut className="w-4 h-4 mr-1" /> {t('admin.layout.logout')}
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1">
                {children}
            </main>
        </div>
    );
}

function ShieldIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        </svg>
    );
}
