"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, MonitorSmartphone, LayoutGrid, Database, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function AdminDashboard() {
    const { t } = useTranslation();
    const [stats, setStats] = useState({ mcps: 0, skills: 0, clients: 0, categories: 0, workflows: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch stats
        Promise.all([
            fetch('/api/admin/mcps').then(r => r.json()),
            fetch('/api/admin/skills').then(r => r.json()),
            fetch('/api/admin/clients').then(r => r.json()),
            fetch('/api/admin/categories').then(r => r.json()),
            fetch('/api/admin/workflows').then(r => r.json()),
        ]).then(([mcps, skills, clients, cats, wfs]) => {
            setStats({
                mcps: Array.isArray(mcps) ? mcps.length : 0,
                skills: Array.isArray(skills) ? skills.length : 0,
                clients: Array.isArray(clients) ? clients.length : 0,
                categories: Array.isArray(cats) ? cats.length : 0,
                workflows: Array.isArray(wfs) ? wfs.length : 0,
            });
            setLoading(false);
        }).catch(err => {
            console.error('Failed to fetch stats:', err);
            setLoading(false);
        });
    }, []);

    const statCards = [
        { label: t('admin.dashboard.stats.mcps'), value: stats.mcps, icon: Package, color: 'from-blue-500 to-blue-600', href: '/admin/mcps' },
        { label: t('admin.dashboard.stats.skills'), value: stats.skills, icon: Package, color: 'from-indigo-500 to-indigo-600', href: '/admin/skills' },
        { label: t('admin.dashboard.stats.clients'), value: stats.clients, icon: MonitorSmartphone, color: 'from-emerald-500 to-emerald-600', href: '/admin/clients' },
        { label: t('admin.dashboard.stats.categories'), value: stats.categories, icon: LayoutGrid, color: 'from-purple-500 to-purple-600', href: '/admin/categories' },
        { label: t('admin.dashboard.stats.workflows'), value: stats.workflows, icon: Database, color: 'from-orange-500 to-orange-600', href: '/admin/workflows' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('admin.dashboard.title')}</h1>
            <p className="text-gray-500 mb-8">{t('admin.dashboard.subtitle')}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
                {statCards.map(card => {
                    const Icon = card.icon;
                    return (
                        <Link key={card.label} href={card.href} className="block group">
                            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm group-hover:shadow-md transition-all group-hover:-translate-y-1">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={"w-12 h-12 rounded-xl bg-gradient-to-br " + card.color + " flex items-center justify-center shadow-lg"}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <span className="text-3xl font-bold text-gray-900">
                                        {loading ? '—' : card.value}
                                    </span>
                                </div>
                                <p className="text-gray-500 text-sm font-medium">{card.label}</p>
                            </div>
                        </Link>
                    );
                })}
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-6">{t('admin.dashboard.quickActions')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Link href="/admin/mcps" className="p-5 bg-blue-50 rounded-2xl hover:bg-blue-100 transition-colors border border-blue-100 group">
                        <Package className="w-10 h-10 text-blue-600 mb-4 group-hover:scale-110 transition-transform" />
                        <p className="font-bold text-gray-900 text-lg">{t('admin.dashboard.manageMcps')}</p>
                        <p className="text-sm text-gray-500 mt-2">{t('admin.dashboard.manageMcpsDesc')}</p>
                    </Link>
                    <Link href="/admin/skills" className="p-5 bg-indigo-50 rounded-2xl hover:bg-indigo-100 transition-colors border border-indigo-100 group">
                        <Package className="w-10 h-10 text-indigo-600 mb-4 group-hover:scale-110 transition-transform" />
                        <p className="font-bold text-gray-900 text-lg">{t('admin.dashboard.manageSkills')}</p>
                        <p className="text-sm text-gray-500 mt-2">{t('admin.dashboard.manageSkillsDesc')}</p>
                    </Link>
                    <Link href="/admin/crawler" className="p-5 bg-purple-50 rounded-2xl hover:bg-purple-100 transition-colors border border-purple-100 group">
                        <Search className="w-10 h-10 text-purple-600 mb-4 group-hover:scale-110 transition-transform" />
                        <p className="font-bold text-gray-900 text-lg">{t('admin.dashboard.crawlerTool')}</p>
                        <p className="text-sm text-gray-500 mt-2">{t('admin.dashboard.crawlerToolDesc')}</p>
                    </Link>
                    <Link href="/admin/settings" className="p-5 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors border border-gray-200 group">
                        <LayoutGrid className="w-10 h-10 text-gray-600 mb-4 group-hover:scale-110 transition-transform" />
                        <p className="font-bold text-gray-900 text-lg">{t('admin.dashboard.systemSettings')}</p>
                        <p className="text-sm text-gray-500 mt-2">{t('admin.dashboard.systemSettingsDesc')}</p>
                    </Link>
                </div>
            </div>
        </div>
    );
}
