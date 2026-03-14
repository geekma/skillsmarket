"use client";

import { WorkflowRecipeType } from '@/types';
import { ArrowRight, Layers } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

interface WorkflowRecipesProps {
    workflows: WorkflowRecipeType[];
    mode: 'geek' | 'noob';
}

export default function WorkflowRecipes({ workflows, mode }: WorkflowRecipesProps) {
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language?.startsWith('zh') ? 'Zh' : '';

    if (workflows.length === 0) return null;

    return (
        <div className="my-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 text-transparent bg-clip-text">
                        {t('workflow.title')}
                    </h2>
                    <p className="text-gray-500 mt-1">{t('workflow.subtitle')}</p>
                </div>
                <Link href="/workflows" className="text-blue-600 flex items-center hover:text-blue-700 font-medium">
                    {t('workflow.viewAll')} <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {workflows.map(workflow => (
                    <div key={workflow.id} className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-6 border border-indigo-100 hover:shadow-lg transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-white rounded-xl shadow-sm">
                                <Layers className="w-6 h-6 text-indigo-600" />
                            </div>
                            {workflow.isFeatured && (
                                <span className="px-3 py-1 bg-gradient-to-r from-orange-400 to-red-400 text-white text-xs font-bold rounded-full shadow-sm">
                                    {t('common.featured')}
                                </span>
                            )}
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {workflow[`name${currentLang}`] || workflow.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-6 line-clamp-2">
                            {workflow[`description${currentLang}`] || workflow.description}
                        </p>

                        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white space-y-3">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                                {t('workflow.includedMcps')}
                            </h4>
                            {workflow.items.map((item, idx) => {
                                const target = item.mcpServer || item.skill;
                                if (!target) return null;
                                return (
                                    <div key={target.id} className="flex items-start">
                                        <div className="flex flex-col items-center mr-3 mt-1">
                                            <div className="w-6 h-6 rounded-full bg-white border-2 border-indigo-200 flex items-center justify-center text-[10px] font-bold text-indigo-600">
                                                {idx + 1}
                                            </div>
                                            {idx < workflow.items.length - 1 && (
                                                <div className="w-0.5 h-6 bg-indigo-100 my-0.5"></div>
                                            )}
                                        </div>
                                        <div>
                                            <h5 className="text-sm font-semibold text-gray-900">{target.name}</h5>
                                            <p className="text-xs text-gray-500 line-clamp-1">
                                                {(item as any)[`note${currentLang}`] || item.note || (target as any)[`summary${currentLang}`] || (target as any).summary || target.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                            <div className="pt-3 mt-3 border-t border-indigo-100/50">
                                <Link href={"/workflows/" + workflow.id} className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex justify-center items-center text-sm font-medium transition-colors">
                                    {t('install.setupEnv')}
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
