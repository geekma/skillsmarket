"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Trash2 } from 'lucide-react';

interface PageItem {
    id: string;
    slug: string;
    title: string;
    titleZh: string;
    isActive: boolean;
}

export default function AdminPagesPage() {
    const router = useRouter();
    const [pages, setPages] = useState<PageItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/admin/session').then(res => res.json()).then(data => {
            if (!data.authenticated) {
                router.push('/admin/login');
            } else if (data.requiresPasswordChange) {
                router.push('/admin/reset-password');
            }
        }).catch(() => {
            router.push('/admin/login');
        });
        fetchPages();
    }, [router]);

    const fetchPages = async () => {
        setLoading(true);
        const res = await fetch('/api/admin/pages');
        if (res.ok) setPages(await res.json());
        setLoading(false);
    };

    const deletePage = async (id: string, title: string) => {
        if (!confirm("确定删除 " + title + " 吗？此操作不可恢复。")) return;
        await fetch(`/api/admin/pages/${id}`, { method: 'DELETE' });
        fetchPages();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link href="/admin" className="font-bold text-lg">MCP Admin</Link>
                        <nav className="hidden md:flex items-center space-x-4 ml-8">
                            <Link href="/admin/mcps" className="text-gray-300 hover:text-white text-sm">MCPs</Link>
                            <Link href="/admin/skills" className="text-gray-300 hover:text-white text-sm">Skills</Link>
                            <Link href="/admin/workflows" className="text-gray-300 hover:text-white text-sm">Workflows</Link>
                            <Link href="/admin/clients" className="text-gray-300 hover:text-white text-sm">Clients</Link>
                            <Link href="/admin/categories" className="text-gray-300 hover:text-white text-sm">Categories</Link>
                            <Link href="/admin/pages" className="text-white text-sm font-semibold">Pages</Link>
                        </nav>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <Link href="/admin" className="text-gray-500 hover:text-gray-900 text-sm flex items-center mb-2">
                            <ArrowLeft className="w-4 h-4 mr-1" /> 返回 Dashboard
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">内容页 (Pages) 管理</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-sm text-gray-500">
                            共 {pages.length} 个页面
                        </div>
                        <Link href="/admin/pages/new" className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700">
                            新增页面
                        </Link>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-gray-400">加载中...</div>
                ) : (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-left px-6 py-3 font-semibold text-gray-600">中文标题 (TitleZh)</th>
                                    <th className="text-left px-4 py-3 font-semibold text-gray-600">英文标识 (Title/Slug)</th>
                                    <th className="text-center px-4 py-3 font-semibold text-gray-600">URL 预览</th>
                                    <th className="text-right px-6 py-3 font-semibold text-gray-600">操作</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {pages.map(page => (
                                    <tr key={page.id} className="hover:bg-gray-50/50">
                                        <td className="px-6 py-4 font-semibold text-gray-900">
                                            {page.titleZh}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-gray-900 font-medium">{page.title}</div>
                                            <div className="text-xs text-gray-400 font-mono text-xs">/{page.slug}</div>
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <Link href={"/page/" + page.slug} target="_blank" className="text-blue-500 hover:underline">
                                                /page/{page.slug}
                                            </Link>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Link href={`/admin/pages/${page.id}`} className="text-blue-500 hover:text-blue-700 p-1 text-sm font-medium">
                                                编辑
                                            </Link>
                                            <button
                                                onClick={() => deletePage(page.id, page.titleZh)}
                                                className="text-red-400 hover:text-red-600 p-1 text-sm font-medium"
                                                title="删除"
                                            >
                                                删除
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
