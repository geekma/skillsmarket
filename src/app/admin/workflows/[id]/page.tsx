"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Plus, X, Wand2, Terminal, BookOpen } from 'lucide-react';

interface WorkflowItem {
    mcpServerId: string | null;
    skillId: string | null;
    note: string;
}

interface WorkflowFormData {
    name: string;
    nameZh: string;
    description: string;
    descriptionZh: string;
    icon: string;
    badge: string;
    flowData: string;
    recommendedPrompts: string[];
    isFeatured: boolean;
    order: number;
    items: WorkflowItem[];
    installHelp?: string;
    installHelpZh?: string;
    combinedInstallCmd?: string;
}

export default function WorkflowEditor() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id as string;
    const isNew = id === 'new';

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [availableMcps, setAvailableMcps] = useState<{id: string, name: string}[]>([]);
    const [availableSkills, setAvailableSkills] = useState<{id: string, name: string}[]>([]);
    
    const [formData, setFormData] = useState<WorkflowFormData>({
        name: '', nameZh: '', description: '', descriptionZh: '',
        icon: '', badge: '', flowData: '', recommendedPrompts: [], 
        isFeatured: false, order: 0, items: [],
        installHelp: '', installHelpZh: '', combinedInstallCmd: ''
    });

    const [generating, setGenerating] = useState(false);
    const [clients, setClients] = useState<{id: string, name: string}[]>([]);
    const [selectedClient, setSelectedClient] = useState('');
    const [guidesMap, setGuidesMap] = useState<Record<string, any>>({});

    useEffect(() => {
        fetch('/api/admin/clients')
            .then(res => res.json())
            .then(data => {
                setClients(data);
                if (data.length > 0) setSelectedClient(data[0].id);
            });
    }, []);

    useEffect(() => {
        // Fetch MCPs for the picker
        fetch('/api/admin/mcps')
            .then(res => res.json())
            .then(data => setAvailableMcps(data));

        // Fetch Skills for the picker
        fetch('/api/skills')
            .then(res => res.json())
            .then(data => setAvailableSkills(data));

        if (!isNew && id) {
            fetch(`/api/admin/workflows/${id}`)
                .then(res => res.json())
                .then(data => {
                    if (data && !data.error) {
                        setFormData({
                            name: data.name || '',
                            nameZh: data.nameZh || '',
                            description: data.description || '',
                            descriptionZh: data.descriptionZh || '',
                            icon: data.icon || '',
                            badge: data.badge || '',
                            flowData: data.flowData || '',
                            recommendedPrompts: data.recommendedPrompts ? JSON.parse(data.recommendedPrompts) : [],
                            isFeatured: data.isFeatured ?? false,
                            order: data.order || 0,
                            items: (data.items || []).map((i: any) => ({
                                mcpServerId: i.mcpServerId || null,
                                skillId: i.skillId || null,
                                note: i.note || ''
                            })),
                            installHelp: data.installHelp || '',
                            installHelpZh: data.installHelpZh || '',
                            combinedInstallCmd: data.combinedInstallCmd || ''
                        });

                        // Try to parse guides map
                        try {
                            if (data.installHelp && data.installHelp.startsWith('{')) {
                                const parsed = JSON.parse(data.installHelp);
                                if (parsed.clients) {
                                    setGuidesMap(parsed.clients);
                                }
                            }
                        } catch (e) {
                            console.error('Failed to parse guides map:', e);
                        }
                    }
                    setLoading(false);
                });
        }
    }, [isNew, id]);

    const handleAddItem = () => {
        if (availableMcps.length === 0 && availableSkills.length === 0) return;
        setFormData({
            ...formData,
            items: [...formData.items, { mcpServerId: availableMcps[0]?.id || null, skillId: null, note: '' }]
        });
    };

    const handleUpdateItem = (index: number, field: keyof WorkflowItem, value: string) => {
        const newItems = [...formData.items];
        if (field === 'mcpServerId') {
            const [type, id] = value.split(':');
            if (type === 'mcp') {
                newItems[index] = { ...newItems[index], mcpServerId: id, skillId: null };
            } else if (type === 'skill') {
                newItems[index] = { ...newItems[index], mcpServerId: null, skillId: id };
            }
        } else {
            newItems[index] = { ...newItems[index], [field]: value };
        }
        setFormData({ ...formData, items: newItems });
    };

    const handleRemoveItem = (index: number) => {
        const newItems = [...formData.items];
        newItems.splice(index, 1);
        setFormData({ ...formData, items: newItems });
    };

    const handleAddPrompt = () => {
        setFormData({
            ...formData,
            recommendedPrompts: [...formData.recommendedPrompts, '']
        });
    };

    const handleUpdatePrompt = (index: number, value: string) => {
        const newPrompts = [...formData.recommendedPrompts];
        newPrompts[index] = value;
        setFormData({ ...formData, recommendedPrompts: newPrompts });
    };

    const handleRemovePrompt = (index: number) => {
        const newPrompts = [...formData.recommendedPrompts];
        newPrompts.splice(index, 1);
        setFormData({ ...formData, recommendedPrompts: newPrompts });
    };
    // Update textareas when selected client changes
    useEffect(() => {
        const clientName = clients.find(c => c.id === selectedClient)?.name;
        if (clientName && guidesMap[clientName]) {
            const guide = guidesMap[clientName];
            setFormData(prev => ({
                ...prev,
                installHelp: guide.help || '',
                installHelpZh: guide.helpZh || '',
                combinedInstallCmd: guide.cmd || ''
            }));
        }
    }, [selectedClient, clients, guidesMap]);

    const handleGenerateInstall = async () => {
        if (!id || id === 'new') {
            alert('请先保存 Workflow 再生成安装指引');
            return;
        }
        setGenerating(true);
        try {
            const res = await fetch(`/api/admin/workflows/${id}/generate-install`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            
            if (data.clients) {
                setGuidesMap(data.clients);
                // The useEffect will handle updating formData based on current selectedClient
            }
        } catch (error: any) {
            alert('生成失败: ' + error.message);
        } finally {
            setGenerating(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const url = isNew ? '/api/admin/workflows' : `/api/admin/workflows/${id}`;
        const method = isNew ? 'POST' : 'PUT';

        // Prepare data for saving - if we have multiple guides, save as JSON
        const finalData = { ...formData };
        if (Object.keys(guidesMap).length > 0) {
            const guidesJson = JSON.stringify({ clients: guidesMap });
            finalData.installHelp = guidesJson;
            // Note: installHelpZh can be empty or same as JSON, 
            // the display logic in detail page prefers JSON if found in installHelp
        }

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(finalData)
        });

        setSaving(false);
        if (res.ok) {
            router.push('/admin/workflows');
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
                        <Link href="/admin/workflows" className="text-gray-400 hover:text-white mr-4">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-bold text-lg">{isNew ? '新增 Workflow' : '编辑 Workflow'}</h1>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">中文名称 (Name Zh) *</label>
                                <input required type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.nameZh} onChange={e => setFormData({ ...formData, nameZh: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Badge (如: PRO, New)</label>
                                <input type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.badge} onChange={e => setFormData({ ...formData, badge: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Icon Name (lucide-react)</label>
                                <input type="text" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">排序 (Order)</label>
                                <input type="number" className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.order} onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} />
                            </div>
                        </div>
                    </div>

                    {/* 多语言描述 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">多语言描述 (Descriptions)</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">英文描述 (Description Geek) *</label>
                                <textarea required rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">中文描述 (Description Noob) *</label>
                                <textarea required rows={4} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                    value={formData.descriptionZh} onChange={e => setFormData({ ...formData, descriptionZh: e.target.value })} />
                            </div>
                        </div>
                    </div>

                    {/* 专家建议 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between border-b pb-2 mb-4">
                            <h2 className="text-lg font-bold text-gray-900">专家建议 (Expert Tips)</h2>
                            <button type="button" onClick={handleAddPrompt} className="flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm font-medium">
                                <Plus className="w-4 h-4 mr-1" /> 添加建议
                            </button>
                        </div>
                        <div className="space-y-3">
                            {formData.recommendedPrompts.map((prompt, index) => (
                                <div key={index} className="flex gap-2">
                                    <input 
                                        type="text" 
                                        placeholder="输入专家建议内容..."
                                        className="flex-1 border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500"
                                        value={prompt}
                                        onChange={e => handleUpdatePrompt(index, e.target.value)}
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => handleRemovePrompt(index)}
                                        className="text-red-400 hover:text-red-600 p-2"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* MCP 配置 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between border-b pb-2 mb-4">
                            <h2 className="text-lg font-bold text-gray-900">组合 MCP (Workflow Items)</h2>
                            <button type="button" onClick={handleAddItem} className="flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm font-medium">
                                <Plus className="w-4 h-4 mr-1" /> 添加 MCP
                            </button>
                        </div>
                        
                        {formData.items.length === 0 ? (
                            <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                                还没有添加 MCP，点击右上角"添加 MCP"组合工作流
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {formData.items.map((item, index) => (
                                    <div key={index} className="flex gap-4 items-start p-4 bg-gray-50 rounded-lg border border-gray-200 relative">
                                        <div className="flex-1">
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Target (MCP or Skill)</label>
                                            <select 
                                                className="w-full border-gray-300 rounded p-2 border bg-white"
                                                value={item.mcpServerId ? `mcp:${item.mcpServerId}` : (item.skillId ? `skill:${item.skillId}` : '')}
                                                onChange={e => handleUpdateItem(index, 'mcpServerId', e.target.value)}
                                            >
                                                <optgroup label="MCP Servers">
                                                    {availableMcps.map(mcp => (
                                                        <option key={mcp.id} value={`mcp:${mcp.id}`}>{mcp.name}</option>
                                                    ))}
                                                </optgroup>
                                                <optgroup label="Skills">
                                                    {availableSkills.map(skill => (
                                                        <option key={skill.id} value={`skill:${skill.id}`}>{skill.name}</option>
                                                    ))}
                                                </optgroup>
                                            </select>
                                        </div>
                                        <div className="flex-2 w-1/2">
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">SOP Note (中文说明)</label>
                                            <input 
                                                type="text" 
                                                placeholder="此项目在工作流中的作用..."
                                                className="w-full border-gray-300 rounded p-2 border"
                                                value={item.note}
                                                onChange={e => handleUpdateItem(index, 'note', e.target.value)}
                                            />
                                        </div>
                                        <button 
                                            type="button" 
                                            onClick={() => handleRemoveItem(index)}
                                            className="mt-6 text-red-400 hover:text-red-600 p-1"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 安装指引 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between border-b pb-2 mb-4">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-indigo-500" />
                                安装与设置指引 (Installation Guide)
                            </h2>
                            <div className="flex items-center gap-2">
                                <select 
                                    className="text-xs border-gray-300 rounded px-2 py-1 bg-white"
                                    value={selectedClient}
                                    onChange={e => setSelectedClient(e.target.value)}
                                >
                                    {clients.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <button 
                                    type="button" 
                                    onClick={handleGenerateInstall}
                                    disabled={generating}
                                    className="flex items-center px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm font-medium disabled:opacity-50"
                                >
                                    {generating ? <span className="animate-spin mr-1">⌛</span> : <Wand2 className="w-4 h-4 mr-1" />}
                                    AI 生成指引
                                </button>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">一键安装命令 (Combined Command)</label>
                                <div className="flex gap-2">
                                    <div className="p-2 bg-gray-900 rounded-lg flex-1 flex items-center">
                                        <Terminal className="w-4 h-4 text-green-400 mr-2 shrink-0" />
                                        <input 
                                            type="text" 
                                            className="w-full bg-transparent text-green-400 font-mono text-sm outline-none"
                                            value={formData.combinedInstallCmd}
                                            onChange={e => setFormData({ ...formData, combinedInstallCmd: e.target.value })}
                                            placeholder="npx component-a && npx component-b..."
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">详细步骤 (Guide EN)</label>
                                    <textarea rows={8} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.installHelp} onChange={e => setFormData({ ...formData, installHelp: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">详细步骤 (中文说明)</label>
                                    <textarea rows={8} className="w-full border-gray-300 rounded-lg p-2 border focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        value={formData.installHelpZh} onChange={e => setFormData({ ...formData, installHelpZh: e.target.value })} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 状态 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-8">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" className="w-5 h-5 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
                                checked={formData.isFeatured} onChange={e => setFormData({ ...formData, isFeatured: e.target.checked })} />
                            <span className="font-medium text-gray-900">推荐组合 (Is Featured)</span>
                        </label>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button type="button" onClick={() => router.back()} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 mr-4 font-medium">
                            取消 (Cancel)
                        </button>
                        <button type="submit" disabled={saving} className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 font-medium flex items-center">
                            <Save className="w-4 h-4 mr-2" /> {saving ? '保存中...' : '保存更改 (Save)'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
