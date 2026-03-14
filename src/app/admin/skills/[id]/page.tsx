"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';

interface SkillFormData {
    name: string;
    slug: string;
    description: string;
    descriptionZh: string;
    summaryZh: string;
    githubUrl: string;
    downloadUrl: string;
    author: string;
    version: string;
    stars: number;
    securityLevel: string;
    securityNote: string;
    securityNoteZh: string;
    isActive: boolean;
    isFeatured: boolean;
    status: string;
    views: number;
    downloads: number;
    categories: string[];
    installTemplatesStr: string;
}

export default function SkillEditor() {
    const router = useRouter();
    const params = useParams();
    const isNew = params.id === 'new';

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<SkillFormData>({
        name: '', slug: '', description: '', descriptionZh: '', summaryZh: '',
        githubUrl: '', downloadUrl: '', author: '', version: '', stars: 0, views: 0, downloads: 0,
        securityLevel: 'GREEN', securityNote: '', securityNoteZh: '',
        isActive: true, isFeatured: false, status: 'PUBLISHED', categories: [],
        installTemplatesStr: '[]'
    });
    const [availableCategories, setAvailableCategories] = useState<{ id: string, nameZh: string }[]>([]);

    useEffect(() => {
        if (!isNew) {
            fetch(`/api/admin/skills/${params.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data && !data.error) {
                        setFormData({
                            name: data.name || '',
                            slug: data.slug || '',
                            description: data.description || '',
                            descriptionZh: data.descriptionZh || '',
                            summaryZh: data.summaryZh || '',
                            githubUrl: data.githubUrl || '',
                            downloadUrl: data.downloadUrl || '',
                            author: data.author || '',
                            version: data.version || '',
                            stars: data.stars || 0,
                            securityLevel: data.securityLevel || 'GREEN',
                            securityNote: data.securityNote || '',
                            securityNoteZh: data.securityNoteZh || '',
                            isActive: data.isActive,
                            isFeatured: data.isFeatured,
                            status: data.status || 'PUBLISHED',
                            views: data.views || 0,
                            downloads: data.downloads || 0,
                            categories: data.categories?.map((c: any) => c.categoryId) || [],
                            installTemplatesStr: JSON.stringify(data.installTemplates || [], null, 2),
                        });
                    }
                    setLoading(false);
                });
        }
        fetch('/api/admin/categories').then(res => res.json()).then(data => {
            if (Array.isArray(data)) setAvailableCategories(data);
        });
    }, [isNew, params.id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const url = isNew ? '/api/admin/skills' : `/api/admin/skills/${params.id}`;
        const method = isNew ? 'POST' : 'PUT';

        let installTemplates = [];
        try {
            installTemplates = JSON.parse(formData.installTemplatesStr);
        } catch (err) {
            alert('JSON 格式错误，请检查配置。');
            setSaving(false);
            return;
        }

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, installTemplates })
        });

        setSaving(false);
        if (res.ok) {
            router.push('/admin/skills');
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
                        <Link href="/admin/skills" className="text-gray-400 hover:text-white mr-4">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-bold text-lg">{isNew ? '新增 Agent Skill' : '编辑 Agent Skill'}</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* 基本信息 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">基本信息 (Basic Info)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">名称 (Name) *</label>
                                <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">标识 (Slug) *</label>
                                <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">GitHub URL</label>
                                <input type="url" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.githubUrl} onChange={e => setFormData({ ...formData, githubUrl: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">下载链接 (Download URL)</label>
                                <input type="url" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.downloadUrl} onChange={e => setFormData({ ...formData, downloadUrl: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">作者 (Author)</label>
                                <input type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">版本号 (Version)</label>
                                    <input type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                        value={formData.version} onChange={e => setFormData({ ...formData, version: e.target.value })} />
                                </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Stars</label>
                                    <input type="number" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                        value={formData.stars} onChange={e => setFormData({ ...formData, stars: parseInt(e.target.value) || 0 })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Views</label>
                                    <input type="number" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                        value={formData.views} onChange={e => setFormData({ ...formData, views: parseInt(e.target.value) || 0 })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Downloads</label>
                                    <input type="number" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                        value={formData.downloads} onChange={e => setFormData({ ...formData, downloads: parseInt(e.target.value) || 0 })} />
                                </div>
                            </div>
                            </div>
                        </div>
                    </div>

                    {/* 多语言描述 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">多语言描述 (Multi-language Support)</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">中文摘要 (Summary Noob) *</label>
                                <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border"
                                    value={formData.summaryZh} onChange={e => setFormData({ ...formData, summaryZh: e.target.value })} />
                                <p className="text-xs text-gray-500 mt-1">大白话版本的一句话翻译。</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">英文详细描述 (Description Geek) *</label>
                                <textarea required rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                <p className="text-xs text-gray-500 mt-1">Technical details formatted in markdown.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">中文详细描述 (Description Noob) *</label>
                                <textarea required rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.descriptionZh} onChange={e => setFormData({ ...formData, descriptionZh: e.target.value })} />
                                <p className="text-xs text-gray-500 mt-1">面向普通用户的通俗解释。</p>
                            </div>
                        </div>
                    </div>

                    {/* 安全与配置 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">安全与配置 (Security & Config)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">安全等级 (Security Level)</label>
                                <select className="w-full border-gray-300 rounded-lg p-2 border bg-white"
                                    value={formData.securityLevel} onChange={e => setFormData({ ...formData, securityLevel: e.target.value })}>
                                    <option value="GREEN">🟢 GREEN (Safe)</option>
                                    <option value="YELLOW">🟡 YELLOW (Caution)</option>
                                    <option value="RED">🔴 RED (High Risk)</option>
                                </select>
                            </div>
                            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">英文安全提示 (Security Note Geek)</label>
                                    <input type="text" className="w-full border-gray-300 rounded-lg p-2 border"
                                        value={formData.securityNote} onChange={e => setFormData({ ...formData, securityNote: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">中文安全提示 (Security Note Noob)</label>
                                    <input type="text" className="w-full border-gray-300 rounded-lg p-2 border"
                                        value={formData.securityNoteZh} onChange={e => setFormData({ ...formData, securityNoteZh: e.target.value })} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 所属分类 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">所属分类 (Categories)</h2>
                        <div className="flex flex-wrap gap-4">
                            {availableCategories.map(cat => (
                                <label key={cat.id} className="flex items-center space-x-2 cursor-pointer bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                                    <input 
                                        type="checkbox" 
                                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                        checked={formData.categories.includes(cat.id)}
                                        onChange={e => {
                                            if (e.target.checked) {
                                                setFormData({ ...formData, categories: [...formData.categories, cat.id] });
                                            } else {
                                                setFormData({ ...formData, categories: formData.categories.filter(id => id !== cat.id) });
                                            }
                                        }}
                                    />
                                    <span className="text-sm font-medium text-gray-700">{cat.nameZh}</span>
                                </label>
                            ))}
                            {availableCategories.length === 0 && <p className="text-sm text-gray-500">暂无分类，请先在分类管理中添加</p>}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">高级配置 (InstallTemplates JSON)</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">安装模板 (InstallTemplates JSON)</label>
                                <textarea rows={8} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                    value={formData.installTemplatesStr} onChange={e => setFormData({ ...formData, installTemplatesStr: e.target.value })} 
                                    placeholder='[{"clientApplicationId": "...", "installCommand": "npx -y...", "configPath": "~/.openclaw/skills/"}]' />
                            </div>
                        </div>
                    </div>

                    {/* 状态 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-8">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">审批状态 (Status)</label>
                            <select className="border-gray-300 rounded-lg p-2 border bg-white text-sm"
                                value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                <option value="PUBLISHED">🟢 PUBLISHED (已发布)</option>
                                <option value="PENDING">🟣 PENDING (待审批)</option>
                                <option value="REJECTED">⚫ REJECTED (已拒绝)</option>
                            </select>
                        </div>
                        <label className="flex items-center space-x-2 cursor-pointer mt-6">
                            <input type="checkbox" className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} />
                            <span className="font-medium text-gray-900">上架状态 (Is Active)</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer mt-6">
                            <input type="checkbox" className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                checked={formData.isFeatured} onChange={e => setFormData({ ...formData, isFeatured: e.target.checked })} />
                            <span className="font-medium text-gray-900">推荐 (Is Featured)</span>
                        </label>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button type="button" onClick={() => router.back()} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 mr-4 font-medium">
                            取消 (Cancel)
                        </button>
                        <button type="submit" disabled={saving} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium flex items-center">
                            <Save className="w-4 h-4 mr-2" /> {saving ? '保存中...' : '保存更改 (Save)'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
