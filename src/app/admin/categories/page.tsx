"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LucideIcon from '@/components/LucideIcon';

interface CategoryItem {
    id: string;
    name: string;
    nameZh: string;
    icon: string;
    order: number;
}

export default function AdminCategoriesPage() {
    const { t } = useTranslation();
    const [categories, setCategories] = useState<CategoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);
    const fetchCategories = async () => {
        setLoading(true);
        const res = await fetch('/api/admin/categories');
        if (res.ok) setCategories(await res.json());
        setLoading(false);
    };

    const deleteCategory = async (id: string, name: string) => {
        if (!confirm(t('admin.common.confirmDelete', { name }))) return;
        await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
        fetchCategories();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{t('admin.nav.categories')} {t('admin.common.actions')}</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-sm text-gray-500">
                            {t('admin.common.totalCount', { count: categories.length, type: 'Categories' })}
                        </div>
                        <Link href="/admin/categories/new" className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700">
                            {t('admin.common.newItem', { type: 'Category' })}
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
                                    <th className="text-left px-6 py-3 font-semibold text-gray-600">ID</th>
                                    <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.common.name')} (Name)</th>
                                    <th className="text-left px-4 py-3 font-semibold text-gray-600">{t('admin.common.nameZh')} (NameZh)</th>
                                    <th className="text-center px-4 py-3 font-semibold text-gray-600">Icon</th>
                                    <th className="text-center px-4 py-3 font-semibold text-gray-600">{t('admin.common.order')}</th>
                                    <th className="text-right px-6 py-3 font-semibold text-gray-600">{t('admin.common.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {categories.map(cat => (
                                    <tr key={cat.id} className="hover:bg-gray-50/50">
                                        <td className="px-6 py-4 font-mono text-xs text-gray-400">
                                            {cat.id}
                                        </td>
                                        <td className="px-4 py-4 font-semibold text-gray-900">
                                            {cat.name}
                                        </td>
                                        <td className="px-4 py-4 font-medium text-gray-700">
                                            {cat.nameZh}
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <div className="flex items-center justify-center">
                                                <LucideIcon name={cat.icon} className="w-5 h-5 text-gray-600" />
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-center font-mono text-gray-500">
                                            {cat.order}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Link href={`/admin/categories/${cat.id}`} className="text-blue-500 hover:text-blue-700 p-1 text-sm font-medium">
                                                {t('admin.common.edit')}
                                            </Link>
                                            <button
                                                onClick={() => deleteCategory(cat.id, cat.name)}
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
