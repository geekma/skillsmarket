"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';

interface PageFormData {
    slug: string;
    title: string;
    titleZh: string;
    content: string;
    isActive: boolean;
}

export default function PageEditor() {
    const router = useRouter();
    const params = useParams();
    const isNew = params.id === 'new';

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    
    const [formData, setFormData] = useState<PageFormData>({
        slug: '', title: '', titleZh: '', content: '', isActive: true
    });

    useEffect(() => {
        if (!isNew) {
            fetch(`/api/admin/pages/${params.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data && !data.error) {
                        setFormData({
                            slug: data.slug || '',
                            title: data.title || '',
                            titleZh: data.titleZh || '',
                            content: data.content || '',
                            isActive: data.isActive ?? true,
                        });
                    }
                    setLoading(false);
                });
        }
    }, [isNew, params.id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const url = isNew ? '/api/admin/pages' : `/api/admin/pages/${params.id}`;
        const method = isNew ? 'POST' : 'PUT';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        setSaving(false);
        if (res.ok) {
            router.push('/admin/pages');
        } else {
            alert('保存失败');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">加载中...</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <header className="bg-gray-900 text-white shadow-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center">
                        <Link href="/admin/pages" className="text-gray-400 hover:text-white mr-4">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-bold text-lg">{isNew ? '新增内容页' : '编辑内容页'}</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* 基本信息 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Page Basic Info</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">英文标题 (Title) *</label>
                                <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">中文标题 (TitleZh) *</label>
                                <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.titleZh} onChange={e => setFormData({ ...formData, titleZh: e.target.value })} />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">路由标识 (Slug) *</label>
                                <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} />
                                <p className="text-xs text-gray-500">页面访问路径将是 /page/[slug] (例如: privacy-policy)</p>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Markdown 内容 (Content) *</label>
                            <textarea required rows={20} className="w-full border-gray-300 rounded-lg p-4 border focus:ring-2 focus:ring-purple-500 font-mono text-sm leading-relaxed"
                                value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} 
                                placeholder="# Title Here\n\nWrite your markdown content here..." />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" className="w-5 h-5 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
                                checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} />
                            <span className="font-medium text-gray-900">公开可见 (Is Active)</span>
                        </label>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button type="button" onClick={() => router.back()} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 mr-4 font-medium">
                            取消 (Cancel)
                        </button>
                        <button type="submit" disabled={saving} className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium flex items-center">
                            <Save className="w-4 h-4 mr-2" /> {saving ? '保存中...' : '保存更改 (Save)'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
