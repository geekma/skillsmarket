"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trash2, Eye, EyeOff, Star, Download, ShieldCheck, CheckSquare, Square, CheckCircle, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation'; // Assuming useRouter is needed for navigation, though not explicitly used in the provided snippet

interface SkillItem {
    id: string;
    name: string;
    slug: string;
    author: string;
    stars: number;
    downloads: number;
    securityLevel: string;
    isActive: boolean;
    isFeatured: boolean;
    status: string;
    categories: { category: { name: string; nameZh: string } }[];
}

export default function AdminSkillsPage() {
    const { t } = useTranslation();
    const router = useRouter();
    const [skills, setSkills] = useState<SkillItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [scanningId, setScanningId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetchSkills();
    }, []);

    const fetchSkills = async () => {
        setLoading(true);
        const res = await fetch('/api/admin/skills');
        if (res.ok) setSkills(await res.json());
        setLoading(false);
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === skills.length && skills.length > 0) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(skills.map(s => s.id)));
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
            const res = await fetch('/api/admin/skills/batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: Array.from(selectedIds), action })
            });

            if (res.ok) {
                fetchSkills();
                setSelectedIds(new Set());
            } else {
                alert(t('admin.common.operationFailed'));
            }
        } catch (e) {
            alert(t('admin.common.networkError'));
        }
    };

    const deleteSkill = async (id: string, name: string) => {
        if (!confirm(t('admin.common.confirmDelete', { name }))) return;
        await fetch(`/api/admin/skills/${id}`, { method: 'DELETE' });
        fetchSkills();
    };

    const handleScan = async (id: string, name: string) => {
        setScanningId(id);
        try {
            const res = await fetch('/api/admin/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'skill', id })
            });
            const data = await res.json();
            if (res.ok) {
                alert(t('admin.common.scan') + t('admin.common.statusLabel.PUBLISHED'));
                fetchSkills();
            } else {
                alert(t('admin.common.operationFailed') + ': ' + data.error);
            }
        } catch (e) {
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
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Agent Skills {t('admin.common.actions')}</h1>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-500">
                        {t('admin.common.totalCount', { count: skills.length, type: 'Skills' })}
                    </div>
                    <Link href="/admin/skills/new" className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                        {t('admin.common.newItem', { type: 'Skill' })}
                    </Link>
                </div>
            </div>

            {/* Batch Action Toolbar */}
            {selectedIds.size > 0 && (
                <div className="mb-4 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center space-x-2 border-r border-gray-700 pr-6 text-white">
                        <CheckSquare className="w-5 h-5 text-indigo-400" />
                        <span className="text-sm font-medium">{t('admin.common.batch.selected', { count: selectedIds.size })}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <button 
                            onClick={() => handleBatchAction('approve')}
                            className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 flex items-center"
                        >
                            <CheckCircle className="w-3.5 h-3.5 mr-1" /> {t('admin.common.batch.approve')}
                        </button>
                        <button 
                            onClick={() => handleBatchAction('reject')}
                            className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 flex items-center"
                        >
                            <XCircle className="w-3.5 h-3.5 mr-1" /> {t('admin.common.batch.reject')}
                        </button>
                        <div className="w-px h-4 bg-indigo-200 mx-2"></div>
                        <button 
                            onClick={() => handleBatchAction('online')}
                            className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 flex items-center"
                        >
                            <Eye className="w-3.5 h-3.5 mr-1" /> {t('admin.common.batch.online')}
                        </button>
                        <button 
                            onClick={() => handleBatchAction('offline')}
                            className="px-3 py-1.5 bg-gray-600 text-white text-xs font-bold rounded-lg hover:bg-gray-700 flex items-center"
                        >
                            <EyeOff className="w-3.5 h-3.5 mr-1" /> {t('admin.common.batch.offline')}
                        </button>
                    </div>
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
                                        {selectedIds.size === skills.length && skills.length > 0 ? <CheckSquare className="w-5 h-5 text-indigo-600" /> : <Square className="w-5 h-5" />}
                                    </button>
                                </th>
                                <th className="text-left px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.name')}</th>
                                <th className="text-left px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.categories')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.stars')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.downloads')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.security')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.status')}</th>
                                <th className="text-center px-4 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.isActive')}</th>
                                <th className="text-right px-6 py-4 font-bold text-gray-600 uppercase tracking-wider text-xs">{t('admin.common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {skills.map(skill => (
                                <tr key={skill.id} className={`hover:bg-gray-50/50 transition-colors ${selectedIds.has(skill.id) ? 'bg-indigo-50/30' : ''}`}>
                                    <td className="px-6 py-4">
                                        <button onClick={() => toggleSelect(skill.id)} className="text-gray-400 hover:text-indigo-600 outline-none">
                                            {selectedIds.has(skill.id) ? <CheckSquare className="w-5 h-5 text-indigo-600" /> : <Square className="w-5 h-5" />}
                                        </button>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="font-bold text-gray-900">{skill.name}</div>
                                        <div className="text-xs text-gray-400 font-mono mt-0.5">{skill.slug}</div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex flex-wrap gap-1">
                                            {skill.categories.map((c, i) => (
                                                <span key={i} className="inline-block px-2 py-0.5 bg-gray-100 rounded text-[10px] uppercase font-bold text-gray-500">
                                                    {c.category.nameZh}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className="flex items-center justify-center text-amber-500 font-medium">
                                            <Star className="w-3.5 h-3.5 fill-current mr-1" />{skill.stars}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className="flex items-center justify-center text-indigo-500 font-medium">
                                            <Download className="w-3.5 h-3.5 mr-1" />{skill.downloads}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className={"px-2 py-1 rounded-md text-[10px] uppercase font-black " + securityBadge(skill.securityLevel)}>
                                            {skill.securityLevel}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className={"px-2 py-1 rounded-md text-[10px] uppercase font-black " + statusBadge(skill.status)}>
                                            {t(`admin.common.statusLabel.${skill.status}`)}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        {skill.isActive ? (
                                            <span className="inline-flex items-center text-green-600 text-xs font-bold">
                                                <Eye className="w-3.5 h-3.5 mr-1" /> {t('admin.common.statusLabel.online')}
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center text-gray-400 text-xs font-bold">
                                                <EyeOff className="w-3.5 h-3.5 mr-1" /> {t('admin.common.statusLabel.offline')}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-1">
                                        <button
                                            onClick={() => handleScan(skill.id, skill.name)}
                                            disabled={scanningId === skill.id}
                                            className="text-indigo-500 hover:text-indigo-700 p-1 text-sm font-bold uppercase tracking-tighter disabled:opacity-50"
                                        >
                                            {scanningId === skill.id ? t('admin.common.scanning') : t('admin.common.scan')}
                                        </button>
                                        <Link href={`/admin/skills/${skill.id}`} className="text-blue-500 hover:text-blue-700 p-1 text-sm font-bold uppercase tracking-tighter">
                                            {t('admin.common.edit')}
                                        </Link>
                                        <button
                                            onClick={() => deleteSkill(skill.id, skill.name)}
                                            className="text-red-400 hover:text-red-600 p-1 text-sm font-bold uppercase tracking-tighter"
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
