"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trash2, Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface WorkflowItem {
    id: string;
    name: string;
    nameZh: string;
    descriptionZh: string;
    isFeatured: boolean;
    order: number;
    items: { 
        mcpServer?: { name: string } | null;
        skill?: { name: string } | null;
    }[];
}

export default function AdminWorkflowsPage() {
    const { t } = useTranslation();
    const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWorkflows();
    }, []);

    const fetchWorkflows = async () => {
        setLoading(true);
        const res = await fetch('/api/admin/workflows');
        if (res.ok) setWorkflows(await res.json());
        setLoading(false);
    };

    const deleteWorkflow = async (id: string, name: string) => {
        if (!confirm(t('admin.common.confirmDelete', { name }))) return;
        await fetch(`/api/admin/workflows/${id}`, { method: 'DELETE' });
        fetchWorkflows();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{t('admin.nav.workflows')} {t('admin.common.actions')}</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-sm text-gray-500">
                            {t('admin.common.totalCount', { count: workflows.length, type: 'Workflows' })}
                        </div>
                        <Link href="/admin/workflows/new" className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700">
                            {t('admin.common.newItem', { type: 'Workflow' })}
                        </Link>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-gray-400">{t('admin.common.loading')}</div>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left px-6 py-3 font-semibold text-gray-600">{t('admin.common.name')}</th>
                                    <th className="text-left px-4 py-3 font-semibold text-gray-600">MCPs</th>
                                    <th className="text-center px-4 py-3 font-semibold text-gray-600">{t('admin.common.order')}</th>
                                    <th className="text-center px-4 py-3 font-semibold text-gray-600">{t('admin.common.featured')}</th>
                                    <th className="text-right px-6 py-3 font-semibold text-gray-600">{t('admin.common.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {workflows.map(workflow => (
                                    <tr key={workflow.id} className="hover:bg-gray-50/50">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-900">{workflow.name}</div>
                                            <div className="text-xs text-gray-400">{workflow.nameZh}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            {workflow.items.map((item, i) => {
                                                const target = item.mcpServer || item.skill;
                                                if (!target) return null;
                                                return (
                                                    <span key={i} className="inline-block px-2 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs text-gray-600 mr-1 mb-1">
                                                        {target.name}
                                                    </span>
                                                );
                                            })}
                                            {workflow.items.length === 0 && <span className="text-gray-400 italic text-xs">无</span>}
                                        </td>
                                        <td className="px-4 py-4 text-center font-mono text-gray-500">
                                            {workflow.order}
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            {workflow.isFeatured ? (
                                                <span className="inline-flex items-center text-orange-600 text-xs font-medium">
                                                    ★ {t('admin.common.yes')}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center text-gray-400 text-xs font-medium">
                                                    {t('admin.common.no')}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Link href={`/admin/workflows/${workflow.id}`} className="text-blue-500 hover:text-blue-700 p-1 text-sm font-medium">
                                                {t('admin.common.edit')}
                                            </Link>
                                            <button
                                                onClick={() => deleteWorkflow(workflow.id, workflow.name)}
                                                className="text-red-400 hover:text-red-600 p-1 text-sm font-medium"
                                                title={t('admin.common.delete')}
                                            >
                                                {t('admin.common.delete')}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
        </div>
    );
}
