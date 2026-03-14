"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';

interface McpFormData {
    name: string;
    slug: string;
    description: string;
    descriptionZh: string;
    summary: string;
    summaryZh: string;
    githubUrl: string;
    npmPackage: string;
    author: string;
    stars: number;
    securityLevel: string;
    securityNote: string;
    securityNoteZh: string;
    installMethod: string;
    isActive: boolean;
    isFeatured: boolean;
    status: string;
    views: number;
    categories: string[];
    requiredEnvsStr: string;
    installTemplatesStr: string;
    parameters: string;
    noobInstallHelp: string;
    noobInstallHelpEn: string;
    geekInstallHelp: string;
    geekInstallHelpEn: string;
}

export default function McpEditor() {
    const router = useRouter();
    const params = useParams();
    const isNew = params.id === 'new';

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<McpFormData>({
        name: '', slug: '', description: '', descriptionZh: '', summary: '', summaryZh: '',
        githubUrl: '', npmPackage: '', author: '', stars: 0, views: 0,
        securityLevel: 'GREEN', securityNote: '', securityNoteZh: '',
        installMethod: 'npx', isActive: true, isFeatured: false, status: 'PUBLISHED', categories: [],
        requiredEnvsStr: '[]', installTemplatesStr: '[]',
        parameters: '[]', noobInstallHelp: '', noobInstallHelpEn: '', geekInstallHelp: '', geekInstallHelpEn: ''
    });
    const [availableCategories, setAvailableCategories] = useState<{ id: string, nameZh: string }[]>([]);

    useEffect(() => {
        if (!isNew) {
            fetch(`/api/admin/mcps/${params.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data && !data.error) {
                        setFormData({
                            name: data.name || '',
                            slug: data.slug || '',
                            description: data.description || '',
                            descriptionZh: data.descriptionZh || '',
                            summary: data.summary || '',
                            summaryZh: data.summaryZh || '',
                            githubUrl: data.githubUrl || '',
                            npmPackage: data.npmPackage || '',
                            author: data.author || '',
                            stars: data.stars || 0,
                            securityLevel: data.securityLevel || 'GREEN',
                            securityNote: data.securityNote || '',
                            securityNoteZh: data.securityNoteZh || '',
                            installMethod: data.installMethod || 'npx',
                            isActive: data.isActive,
                            isFeatured: data.isFeatured,
                            status: data.status || 'PUBLISHED',
                            views: data.views || 0,
                            categories: data.categories?.map((c: any) => c.categoryId) || [],
                            requiredEnvsStr: JSON.stringify(data.requiredEnvs || [], null, 2),
                            installTemplatesStr: JSON.stringify(data.installTemplates || [], null, 2),
                            parameters: data.parameters || '[]',
                            noobInstallHelp: data.noobInstallHelp || '',
                            noobInstallHelpEn: data.noobInstallHelpEn || '',
                            geekInstallHelp: data.geekInstallHelp || '',
                            geekInstallHelpEn: data.geekInstallHelpEn || '',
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
        const url = isNew ? '/api/admin/mcps' : `/api/admin/mcps/${params.id}`;
        const method = isNew ? 'POST' : 'PUT';
        
        // Parse JSON strings back to objects
        let requiredEnvs = [];
        let installTemplates = [];
        try {
            requiredEnvs = JSON.parse(formData.requiredEnvsStr);
            installTemplates = JSON.parse(formData.installTemplatesStr);
            // clean up IDs for safety if new items or copying
        } catch (err) {
            alert('JSON 格式错误，请检查配置。');
            setSaving(false);
            return;
        }

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, requiredEnvs, installTemplates })
        });

        setSaving(false);
        if (res.ok) {
            router.push('/admin/mcps');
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
                        <Link href="/admin/mcps" className="text-gray-400 hover:text-white mr-4">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-bold text-lg">{isNew ? '新增 MCP Server' : '编辑 MCP Server'}</h1>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">作者 (Author)</label>
                                <input type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">安装方式 (Install Method) *</label>
                                <select className="w-full border-gray-300 rounded-lg p-2 border bg-white focus:ring-2 focus:ring-blue-500"
                                    value={formData.installMethod} onChange={e => setFormData({ ...formData, installMethod: e.target.value })}>
                                    <option value="npx">npx (Node.js)</option>
                                    <option value="uvx">uvx (Python/uv)</option>
                                    <option value="pip">pip (Python)</option>
                                    <option value="docker">docker</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">NPM/Python Package (Optional)</label>
                                <input type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.npmPackage} onChange={e => setFormData({ ...formData, npmPackage: e.target.value })} />
                            </div>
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

                    {/* 多语言描述 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">多语言描述 (Multi-language Support)</h2>
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">英文摘要 (Summary Geek) *</label>
                                    <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border"
                                        value={formData.summary} onChange={e => setFormData({ ...formData, summary: e.target.value })} />
                                    <p className="text-xs text-gray-500 mt-1">One sentence technical summary.</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">中文摘要 (Summary Noob) *</label>
                                    <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border"
                                        value={formData.summaryZh} onChange={e => setFormData({ ...formData, summaryZh: e.target.value })} />
                                    <p className="text-xs text-gray-500 mt-1">大白话版本的一句话翻译。</p>
                                </div>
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

                    {/* 参数列表 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">参数列表 (Parameters JSON)</h2>
                        <textarea rows={5} className="w-full border-gray-300 rounded-lg p-3 border font-mono text-xs focus:ring-2 focus:ring-blue-500"
                            value={formData.parameters} onChange={e => setFormData({ ...formData, parameters: e.target.value })} />
                        <p className="text-xs text-gray-500 mt-2">Format: {`[{"name": "--path", "description": "Local directory"}]`}</p>
                    </div>

                    {/* 安装指引 (安装后显示) */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">安装与上手指引 (Installation & Guide)</h2>
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">小白模式上手指引 (CN)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border text-sm"
                                        value={formData.noobInstallHelp} onChange={e => setFormData({ ...formData, noobInstallHelp: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Beginner Guide (EN)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border text-sm"
                                        value={formData.noobInstallHelpEn} onChange={e => setFormData({ ...formData, noobInstallHelpEn: e.target.value })} />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">极客模式技术说明 (CN)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border text-sm"
                                        value={formData.geekInstallHelp} onChange={e => setFormData({ ...formData, geekInstallHelp: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Geek Technical Notes (EN)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border text-sm"
                                        value={formData.geekInstallHelpEn} onChange={e => setFormData({ ...formData, geekInstallHelpEn: e.target.value })} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 配置 JSON */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">底层配置 JSON (Advanced JSON)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">环境变量列表 (Required Envs)</label>
                                <textarea rows={6} className="w-full border-gray-300 rounded-lg p-3 border font-mono text-xs focus:ring-2 focus:ring-blue-500"
                                    value={formData.requiredEnvsStr} onChange={e => setFormData({ ...formData, requiredEnvsStr: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">安装模板列表 (Install Templates)</label>
                                <textarea rows={6} className="w-full border-gray-300 rounded-lg p-3 border font-mono text-xs focus:ring-2 focus:ring-blue-500"
                                    value={formData.installTemplatesStr} onChange={e => setFormData({ ...formData, installTemplatesStr: e.target.value })} />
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
                        <button type="submit" disabled={saving} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium flex items-center">
                            <Save className="w-4 h-4 mr-2" /> {saving ? '保存中...' : '保存更改 (Save)'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
