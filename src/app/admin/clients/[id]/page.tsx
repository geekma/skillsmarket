"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import ClientIcon from '@/components/ClientIcon';

interface ClientFormData {
    name: string;
    slug: string;
    logoUrl: string;
    configFormat: string;
    isActive: boolean;
    order: number;
    iconName: string;
    // 新增字段
    supportsMcp: boolean;
    supportsSkills: boolean;
    mcpConfigPaths: string;
    skillConfigPaths: string;
    mcpStepsZh: string;
    mcpStepsEn: string;
    skillStepsZh: string;
    skillStepsEn: string;
}

export default function ClientEditor() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const isNew = id === 'new';

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    
    const [formData, setFormData] = useState<ClientFormData>({
        name: '', slug: '', logoUrl: '', configFormat: 'json',
        isActive: true, order: 0, iconName: '',
        supportsMcp: true, supportsSkills: true,
        mcpConfigPaths: '', skillConfigPaths: '',
        mcpStepsZh: '', mcpStepsEn: '',
        skillStepsZh: '', skillStepsEn: ''
    });

    useEffect(() => {
        if (!isNew) {
            fetch(`/api/admin/clients/${id}`)
                .then(res => res.json())
                .then(data => {
                    if (data && !data.error) {
                        setFormData({
                            name: data.name || '',
                            slug: data.slug || '',
                            logoUrl: data.logoUrl || '',
                            configFormat: data.configFormat || 'json',
                            isActive: data.isActive ?? true,
                            order: data.order || 0,
                            iconName: data.iconName || '',
                            supportsMcp: data.supportsMcp ?? true,
                            supportsSkills: data.supportsSkills ?? true,
                            mcpConfigPaths: data.mcpConfigPaths || '',
                            skillConfigPaths: data.skillConfigPaths || '',
                            mcpStepsZh: data.mcpStepsZh || '',
                            mcpStepsEn: data.mcpStepsEn || '',
                            skillStepsZh: data.skillStepsZh || '',
                            skillStepsEn: data.skillStepsEn || ''
                        });
                    }
                    setLoading(false);
                });
        }
    }, [isNew, id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const url = isNew ? '/api/admin/clients' : `/api/admin/clients/${id}`;
        const method = isNew ? 'POST' : 'PUT';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        setSaving(false);
        if (res.ok) {
            router.push('/admin/clients');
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
                        <Link href="/admin/clients" className="text-gray-400 hover:text-white mr-4">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-bold text-lg">{isNew ? '新增客户端平台' : '编辑客户端平台'}</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* 图标配置 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">图标配置 (Icon Config)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Lobe Icon 名称 (Refer to @lobehub/icons)
                                </label>
                                <input 
                                    type="text" 
                                    className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono"
                                    value={formData.iconName} 
                                    onChange={e => setFormData({ ...formData, iconName: e.target.value })} 
                                    placeholder="e.g. Claude, Gemini, Cursor..."
                                />
                                <p className="text-xs text-gray-400 mt-1">支持 lobe-icons 包内的所有 AI 品牌图标名称</p>
                            </div>
                            <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <span className="text-xs text-gray-400 mb-2">预览 (Preview)</span>
                                <ClientIcon iconName={formData.iconName} size={48} />
                            </div>
                        </div>
                    </div>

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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
                                <input type="url" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.logoUrl} onChange={e => setFormData({ ...formData, logoUrl: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">排序 (Order)</label>
                                <input type="number" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.order} onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} />
                            </div>
                        </div>
                    </div>

                    {/* 能力选择 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">支持能力 (Capabilities)</h2>
                        <div className="flex space-x-8">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                                    checked={formData.supportsMcp} onChange={e => setFormData({ ...formData, supportsMcp: e.target.checked })} />
                                <span className="font-medium text-gray-700">支持 MCP (Supports MCP)</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                                    checked={formData.supportsSkills} onChange={e => setFormData({ ...formData, supportsSkills: e.target.checked })} />
                                <span className="font-medium text-gray-700">支持 Skills (Supports Skills)</span>
                            </label>
                        </div>
                    </div>

                    {/* 配置格式 (共享) */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">配置格式 (Config Format)</h2>
                        <div className="max-w-xs">
                            <label className="block text-sm font-medium text-gray-700 mb-1">配置格式 (Format)</label>
                            <select className="w-full border-gray-300 rounded-lg p-2 border bg-white"
                                value={formData.configFormat} onChange={e => setFormData({ ...formData, configFormat: e.target.value })}>
                                <option value="json">JSON</option>
                                <option value="yaml">YAML</option>
                                <option value="cli">CLI Commands</option>
                                <option value="env">ENV Variables</option>
                            </select>
                        </div>
                    </div>

                    {/* 多 OS 配置 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">多 OS 详细配置 (OS-Specific Config)</h2>
                        <p className="text-xs text-gray-400 mb-4">请使用 JSON 对象格式: {"{ \"macOS\": \"...\", \"Windows\": \"...\", \"Linux\": \"...\" }"}</p>
                        
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">MCP 配置路径 (MCP Config Paths)</label>
                                    <textarea rows={3} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.mcpConfigPaths} onChange={e => setFormData({ ...formData, mcpConfigPaths: e.target.value })} 
                                        placeholder='{"macOS": "~/Library/...", "Windows": "%APPDATA%\\..."}' />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Skill 安装路径 (Skill Install Paths)</label>
                                    <textarea rows={3} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.skillConfigPaths} onChange={e => setFormData({ ...formData, skillConfigPaths: e.target.value })} 
                                        placeholder='{"macOS": "~/.skills/", "Windows": "%USERPROFILE%\\.skills\\"}' />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">MCP 引导步骤 (ZH)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.mcpStepsZh} onChange={e => setFormData({ ...formData, mcpStepsZh: e.target.value })} 
                                        placeholder='{"all": ["打开设置", "添加服务器"]}' />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">MCP 引导步骤 (EN)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.mcpStepsEn} onChange={e => setFormData({ ...formData, mcpStepsEn: e.target.value })} 
                                        placeholder='{"all": ["Open Settings", "Add Server"]}' />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Skill 引导步骤 (ZH)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.skillStepsZh} onChange={e => setFormData({ ...formData, skillStepsZh: e.target.value })} 
                                        placeholder='{"all": ["运行安装命令", "重启客户端"]}' />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Skill 引导步骤 (EN)</label>
                                    <textarea rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.skillStepsEn} onChange={e => setFormData({ ...formData, skillStepsEn: e.target.value })} 
                                        placeholder='{"all": ["Run install cmd", "Restart client"]}' />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                                checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} />
                            <span className="font-medium text-gray-900">上架状态 (Is Active)</span>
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
