"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Trash2, Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ClientAppItem {
    id: string;
    name: string;
    slug: string;
    configFormat: string;
    isActive: boolean;
    order: number;
}

export default function AdminClientsPage() {
    const { t } = useTranslation();
    const [clients, setClients] = useState<ClientAppItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        setLoading(true);
        const res = await fetch('/api/admin/clients');
        if (res.ok) setClients(await res.json());
        setLoading(false);
    };

    const deleteClient = async (id: string, name: string) => {
        if (!confirm(t('admin.common.confirmDelete', { name }))) return;
        await fetch(`/api/admin/clients/${id}`, { method: 'DELETE' });
        fetchClients();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{t('admin.nav.clients')} {t('admin.common.actions')}</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-sm text-gray-500">
                            {t('admin.common.totalCount', { count: clients.length, type: 'Clients' })}
                        </div>
                        <Link href="/admin/clients/new" className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                            {t('admin.common.newItem', { type: 'Client' })}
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
                                    <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.common.configFormat')}</th>
                                    <th className="text-center px-4 py-3 font-semibold text-gray-600">{t('admin.common.order')}</th>
                                    <th className="text-center px-4 py-3 font-semibold text-gray-600">{t('admin.common.status')}</th>
                                    <th className="text-right px-6 py-3 font-semibold text-gray-600">{t('admin.common.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {clients.map(client => (
                                    <tr key={client.id} className="hover:bg-gray-50/50">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-900">{client.name}</div>
                                            <div className="text-xs text-gray-400 font-mono">{client.slug}</div>
                                        </td>
                                        <td className="px-4 py-4 text-gray-600 font-mono text-xs">
                                            {client.configFormat}
                                        </td>
                                        <td className="px-4 py-4 text-center font-mono text-gray-500">
                                            {client.order}
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            {client.isActive ? (
                                                <span className="inline-flex items-center text-green-600 text-xs font-bold">
                                                    <Eye className="w-3.5 h-3.5 mr-1" /> {t('admin.common.statusLabel.online')}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center text-gray-400 text-xs font-bold">
                                                    <EyeOff className="w-3.5 h-3.5 mr-1" /> {t('admin.common.statusLabel.offline')}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Link href={`/admin/clients/${client.id}`} className="text-blue-500 hover:text-blue-700 p-1 text-sm font-medium">
                                                {t('admin.common.edit')}
                                            </Link>
                                            <button
                                                onClick={() => deleteClient(client.id, client.name)}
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
