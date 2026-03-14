"use client";

import Link from 'next/link';
import { ArrowLeft, Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function WorkflowsListClient({ workflows }: { workflows: any[] }) {
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language?.startsWith('zh') ? 'Zh' : '';

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <Link href="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 mb-6 text-sm">
                <ArrowLeft className="w-4 h-4 mr-1" /> {t('common.backHome')}
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('workflow.title')}</h1>
            <p className="text-gray-500 mb-8">{t('workflow.subtitle')}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {workflows.map((wf: any) => (
                    <Link key={wf.id} href={"/workflows/" + wf.id} className="group">
                        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-6 border border-indigo-100 hover:shadow-lg transition-all h-full">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-white rounded-xl shadow-sm">
                                    <Layers className="w-6 h-6 text-indigo-600" />
                                </div>
                                {wf.isFeatured && (
                                    <span className="px-3 py-1 bg-gradient-to-r from-orange-400 to-red-400 text-white text-xs font-bold rounded-full">HOT</span>
                                )}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                                {wf[`name${currentLang}`] || wf.name}
                            </h3>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                {wf[`description${currentLang}`] || wf.description}
                            </p>
                            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-3 border border-white space-y-2">
                                <span className="text-xs font-bold text-gray-500 uppercase">
                                    {t('workflow.mcpsIncluded', { count: wf.items.length })}
                                </span>
                                {wf.items.slice(0, 3).map((item: any) => (
                                    <p key={item.id} className="text-xs text-gray-600">• {item.mcpServer.name}</p>
                                ))}
                                {wf.items.length > 3 && <p className="text-xs text-gray-400">+{wf.items.length - 3} {t('common.more')}</p>}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
