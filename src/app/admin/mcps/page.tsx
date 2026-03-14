"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Trash2, Eye, EyeOff, Star, ShieldCheck, CheckSquare, Square, CheckCircle, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface McpItem {
    id: string;
    name: string;
    slug: string;
    stars: number;
    securityLevel: string;
    isActive: boolean;
    status: string;
    categories: { category: { name: string; nameZh: string } }[];
}

export default function AdminMcpsPage() {
    const { t } = useTranslation();
    const [mcps, setMcps] = useState<McpItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [scanningId, setScanningId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetchMcps();
    }, []);

    const fetchMcps = async () => {
        setLoading(true);
        const res = await fetch('/api/admin/mcps');
        if (res.ok) setMcps(await res.json());
        setLoading(false);
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === mcps.length && mcps.length > 0) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(mcps.map(m => m.id)));
        }
    };

    const toggleSelect = (id: string) => {
        const next = new Set(selectedIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelectedIds(next);
    };

    const handleBatchAction = async (action: 'approve' | 'reject' | 'online' | 'offline') => {
        if (selectedIds.size === 0) return;
        
        let confirmMsg = '';
        switch (action) {
            case 'approve': confirmMsg = t('admin.common.batch.confirmApprove', { count: selectedIds.size }); break;
            case 'reject': confirmMsg = t('admin.common.batch.confirmReject', { count: selectedIds.size }); break;
            case 'online': confirmMsg = t('admin.common.batch.confirmOnline', { count: selectedIds.size }); break;
            case 'offline': confirmMsg = t('admin.common.batch.confirmOffline', { count: selectedIds.size }); break;
        }

        if (!confirm(confirmMsg)) return;

        try {
            const res = await fetch('/api/admin/mcps/batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: Array.from(selectedIds), action })
            });

            if (res.ok) {
                fetchMcps();
                setSelectedIds(new Set());
            } else {
                alert(t('admin.common.operationFailed'));
            }
        } catch (e) {
            alert(t('admin.common.networkError'));
        }
    };

    const deleteMcp = async (id: string, name: string) => {
        if (!confirm(t('admin.common.confirmDelete', { name }))) return;
        await fetch(`/api/admin/mcps?id=${id}`, { method: 'DELETE' });
        fetchMcps();
    };

    const handleScan = async (id: string, name: string) => {
        setScanningId(id);
        try {
            const res = await fetch(`/api/admin/crawler?url=https://github.com/${name}&type=mcp`, { method: 'POST' });
            if (res.ok) {
                alert(t('admin.common.scan') + t('admin.common.statusLabel.PUBLISHED'));
                fetchMcps();
            } else {
                alert(t('admin.common.operationFailed'));
            }
        } catch (error) {
            alert(t('admin.common.networkError'));
        } finally {
            setScanningId(null);
        }
    };

    const securityBadge = (level: string) => {
        if (level === 'GREEN') return "bg-green-100 text-green-700";
        if (level === 'RED') return "bg-red-100 text-red-700";
        return "bg-yellow-100 text-yellow-700";
    };

    const statusBadge = (s: string) => {
        if (s === 'PENDING') return "bg-purple-100 text-purple-700";
        if (s === 'PUBLISHED') return "bg-blue-100 text-blue-700";
        if (s === 'REJECTED') return "bg-gray-100 text-gray-700";
        return "bg-gray-100 text-gray-700";
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 relative">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">MCP Servers {t('admin.nav.settings')}</h1>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-500">
                        {t('admin.common.totalCount', { count: mcps.length, type: 'MCP' })}
                    </div>
                    <Link href="/admin/mcps/new" className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors">
                        {t('admin.common.newItem', { type: 'MCP' })}
                    </Link>
                </div>
            </div>

            {/* Batch Action Toolbar */}
            {selectedIds.size > 0 && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-4 rounded-2xl shadow-2xl border border-gray-800 flex items-center space-x-6 z-[60] animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center space-x-2 border-r border-gray-700 pr-6">
                        <CheckSquare className="w-5 h-5 text-indigo-400" />
                        <span className="text-sm font-medium">{t('admin.common.batch.selected', { count: selectedIds.size })}</span>
                    </div>
                    
                    <div className="flex items-center animate-out">
                        <button 
                            onClick={() => handleBatchAction('approve')}
                            className="px-4 py-2 hover:bg-emerald-500/10 text-emerald-400 rounded-lg transition-colors flex items-center space-x-2 text-sm font-medium"
                        >
                            <CheckCircle className="w-4 h-4" />
                            <span>{t('admin.common.batch.approve')}</span>
                        </button>
                        <button 
                            onClick={() => handleBatchAction('reject')}
                            className="px-4 py-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors flex items-center space-x-2 text-sm font-medium"
                        >
                            <XCircle className="w-4 h-4" />
                            <span>{t('admin.common.batch.reject')}</span>
                        </button>
                        <div className="w-px h-8 bg-gray-800 mx-2"></div>
                        <button 
                            onClick={() => handleBatchAction('online')}
                            className="px-4 py-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors flex items-center space-x-2 text-sm font-medium"
                        >
                            <Eye className="w-4 h-4" />
                            <span>{t('admin.common.batch.online')}</span>
                        </button>
                        <button 
                            onClick={() => handleBatchAction('offline')}
                            className="px-4 py-2 hover:bg-gray-500/10 text-gray-400 rounded-lg transition-colors flex items-center space-x-2 text-sm font-medium"
                        >
                            <EyeOff className="w-4 h-4" />
                            <span>{t('admin.common.batch.offline')}</span>
                        </button>
                    </div>

                    <button 
                        onClick={() => setSelectedIds(new Set())}
                        className="ml-4 p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-500"
                    >
                        <XCircle className="w-5 h-5" />
                    </button>
                </div>
            )}

            {loading ? (
                <div className="text-center py-20 text-gray-400">{t('admin.common.loading')}</div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-left w-10">
                                    <button onClick={toggleSelectAll} className="text-gray-400 hover:text-indigo-600 outline-none">
                                        {selectedIds.size === mcps.length && mcps.length > 0 ? <CheckSquare className="w-5 h-5 text-indigo-600" /> : <Square className="w-5 h-5" />}
                                    </button>
                                </th>
                                <th className="text-left px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.name')}</th>
                                <th className="text-left px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.category')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.stars')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.security')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.approvalStatus')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.onlineStatus')}</th>
                                <th className="text-right px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {mcps.map(mcp => (
                                <tr key={mcp.id} className={`hover:bg-gray-50/50 transition-colors ${selectedIds.has(mcp.id) ? 'bg-indigo-50/30' : ''}`}>
                                    <td className="px-6 py-4">
                                        <button onClick={() => toggleSelect(mcp.id)} className="text-gray-400 hover:text-indigo-600 outline-none">
                                            {selectedIds.has(mcp.id) ? <CheckSquare className="w-5 h-5 text-indigo-600" /> : <Square className="w-5 h-5" />}
                                        </button>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="font-bold text-gray-900">{mcp.name}</div>
                                        <div className="text-xs text-gray-400 font-mono mt-0.5">{mcp.slug}</div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex flex-wrap gap-1">
                                            {mcp.categories.map((c, i) => (
                                                <span key={i} className="inline-block px-2 py-0.5 bg-gray-100 rounded text-[10px] uppercase font-bold text-gray-500">
                                                    {c.category.nameZh}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className="flex items-center justify-center text-amber-500 font-medium">
                                            <Star className="w-3.5 h-3.5 fill-current mr-1" />{mcp.stars}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className={"px-2 py-1 rounded-md text-[10px] uppercase font-black " + securityBadge(mcp.securityLevel)}>
                                            {mcp.securityLevel}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                                mcp.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-600' : 
                                                mcp.status === 'REJECTED' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                                {t(`admin.common.statusLabel.${mcp.status}`)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            {mcp.isActive ? (
                                                <span className="flex items-center text-green-600 text-xs font-bold">
                                                    <Eye className="w-3.5 h-3.5 mr-1" /> {t('admin.common.statusLabel.online')}
                                                </span>
                                            ) : (
                                                <span className="flex items-center text-gray-400 text-xs font-bold">
                                                    <EyeOff className="w-3.5 h-3.5 mr-1" /> {t('admin.common.statusLabel.offline')}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-1">
                                            <button
                                                onClick={() => handleScan(mcp.id, mcp.name)}
                                                disabled={scanningId === mcp.id}
                                                className="text-blue-600 hover:text-blue-800 p-1 text-xs font-bold uppercase tracking-tighter disabled:opacity-50"
                                            >
                                                {scanningId === mcp.id ? t('admin.common.scanning') : t('admin.common.scan')}
                                            </button>
                                            <Link href={`/admin/mcps/${mcp.id}`} className="text-indigo-600 hover:text-indigo-800 p-1 text-xs font-bold uppercase tracking-tighter">
                                                {t('admin.common.edit')}
                                            </Link>
                                            <button
                                                onClick={() => deleteMcp(mcp.id, mcp.name)}
                                                className="text-red-400 hover:text-red-600 p-1 text-xs font-bold uppercase tracking-tighter"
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
