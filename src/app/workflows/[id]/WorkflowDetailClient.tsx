"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
    Layers, 
    ShieldCheck, 
    ShieldAlert, 
    Star, 
    Clipboard as ClipboardIcon, 
    Check, 
    Zap, 
    Terminal, 
    ExternalLink, 
    Apple, 
    Monitor, 
    Sparkles,
    BookOpen,
    Code
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import WorkflowVisualizer from '@/components/WorkflowVisualizer';
import { getTranslatedContent } from '@/lib/get-translated';

type OS = 'macOS' | 'Windows' | 'Linux';

export default function WorkflowDetailClient({ workflow: wf, clients }: { workflow: any; clients: any[] }) {
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language;

    // Default to OpenClaw
    const openclawClient = clients.find((c: any) => c.slug === 'openclaw');
    const [selectedClientId, setSelectedClientId] = useState<string>(openclawClient?.id || clients[0]?.id || '');
    const [os, setOs] = useState<OS>('macOS');
    const [copied, setCopied] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'noob' | 'geek'>('noob');

    const activeClient = clients.find((c: any) => c.id === selectedClientId);

    const name = getTranslatedContent(wf.translations, currentLang, 'name', wf.nameZh || wf.name);
    const description = getTranslatedContent(wf.translations, currentLang, 'description', wf.descriptionZh || wf.description);
    const recommendedPrompts = wf.recommendedPrompts ? JSON.parse(wf.recommendedPrompts) : [];

    const copyCmd = (cmd: string, id: string) => {
        navigator.clipboard.writeText(cmd);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    // Parse multi-client guides if available
    let guides: any = null;
    try {
        if (wf.installHelp && wf.installHelp.startsWith('{')) {
            guides = JSON.parse(wf.installHelp);
        }
    } catch (e) {
        console.error('Failed to parse multi-client guides:', e);
    }

    const activeGuide = guides?.clients?.[activeClient?.name || ''] || null;

    const installHelp = activeGuide ? activeGuide.help : (wf.installHelp || '');
    const installHelpZh = activeGuide ? activeGuide.helpZh : (wf.installHelpZh || '');
    const combinedInstallCmd = activeGuide ? activeGuide.cmd : (wf.combinedInstallCmd || '');

    // Generate fallback batch install commands for all components in this workflow if combinedInstallCmd is empty
    const batchInstallCommands = combinedInstallCmd || wf.items.map((item: any) => {
        const target = item.skill || item.mcpServer;
        if (!target) return '# ' + t('install.noItem');
        
        const template = target.installTemplates?.find((t: any) => 
            (t.clientApplicationId === selectedClientId) || (t.clientApplication?.id === selectedClientId)
        );
        return template?.installCommand || '# ' + target.name + ' - ' + t('install.noInstallCmd');
    }).join('\n');

    const clientBtnClass = (id: string | undefined) =>
        "px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap " +
        (selectedClientId === id ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100');

    const osBtnClass = (o: OS) =>
        "flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all " +
        (os === o ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100');

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 text-gray-900">
            {/* Hero Header */}
            <div className="bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-800 rounded-[2.5rem] p-8 md:p-12 text-white mb-10 relative overflow-hidden shadow-2xl shadow-indigo-500/20">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/10 to-transparent pointer-events-none"></div>
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-64 h-64 bg-blue-400/10 rounded-full blur-[80px]"></div>
                
                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl">
                                <Layers className="w-10 h-10" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-3xl md:text-4xl font-black tracking-tight">{name}</h1>
                                    {wf.badge && (
                                        <span className="px-3 py-1 bg-yellow-400 text-yellow-900 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-yellow-500/20 leading-none">
                                            {wf.badge}
                                        </span>
                                    )}
                                </div>
                                <p className="text-white/70 mt-2 text-lg max-w-2xl font-medium leading-relaxed">{description}</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <div className="bg-black/20 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/10 flex items-center gap-4 text-sm">
                                <div className="flex flex-col">
                                    <span className="text-white/50 text-[10px] uppercase font-bold tracking-tighter">{t('workflow.contains', 'Included')}</span>
                                    <span className="font-bold text-white tracking-widest leading-tight">{wf.items.length} {t('workflow.components', 'Components')}</span>
                                </div>
                                <div className="w-px h-8 bg-white/10"></div>
                                <div className="flex flex-col">
                                    <span className="text-white/50 text-[10px] uppercase font-bold tracking-tighter">{t('mcp.detail.views', 'Views')}</span>
                                    <span className="font-bold text-white tracking-widest leading-tight">1.2k+</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Left Content */}
                <div className="xl:col-span-2 space-y-8">
                    {/* Visualizer section */}
                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2 px-1">
                            <span className="w-2 h-6 bg-indigo-600 rounded-full"></span>
                            {t('workflow.visualSection', 'Workflow Architecture')}
                        </h2>
                        <WorkflowVisualizer items={wf.items} flowData={wf.flowData} />
                    </section>

                    {/* Step-by-Step Details */}
                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 px-1">
                             <span className="w-2 h-6 bg-violet-600 rounded-full"></span>
                             {t('workflow.includedMcpServers', 'Detailed Components')}
                        </h2>
                        <div className="space-y-6">
                            {wf.items.map((item: any, idx: number) => {
                                const target = item.skill || item.mcpServer;
                                if (!target) return null;
                                const isSafe = target.securityLevel === 'GREEN';
                                
                                const template = target.installTemplates?.find((t: any) => 
                                    (t.clientApplicationId === selectedClientId) || (t.clientApplication?.id === selectedClientId)
                                );
                                const cmd = template?.installCommand || '';

                                return (
                                    <div key={item.id} className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 overflow-hidden">
                                        <div className="p-6 md:p-8 flex items-start gap-6">
                                            <div className="shrink-0 pt-1">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black transition-colors duration-300 ${
                                                    item.skill 
                                                    ? 'bg-purple-50 border border-purple-100 text-purple-600 group-hover:bg-purple-600 group-hover:text-white' 
                                                    : 'bg-indigo-50 border border-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'
                                                }`}>
                                                    {idx + 1}
                                                </div>
                                            </div>
                                            <div className="flex-grow min-w-0">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="min-w-0">
                                                        <Link href={(item.skill ? "/skill/" : "/mcp/") + target.slug} className="text-xl font-bold text-gray-900 hover:text-indigo-600 transition-colors flex items-center gap-2">
                                                            {target.name}
                                                            {item.skill && <Sparkles className="w-4 h-4 text-purple-400" />}
                                                            <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-indigo-300" />
                                                        </Link>
                                                        <p className="text-gray-500 mt-2 leading-relaxed">
                                                            {getTranslatedContent(item.translations, currentLang, 'note', item.note || target.summaryZh || target.descriptionZh)}
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                                        <div className={"flex items-center text-[10px] font-bold px-2.5 py-1 rounded-lg gap-1 border " +
                                                            (isSafe ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-amber-600 bg-amber-50 border-amber-100')}>
                                                            {isSafe ? <ShieldCheck className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                                                            <span className="uppercase tracking-widest">{isSafe ? t('common.safe') : t('common.review')}</span>
                                                        </div>
                                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter flex items-center gap-1">
                                                            <Star className="w-3 h-3 fill-gray-200 text-gray-200" /> {target.stars?.toLocaleString() || 0}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-2 mt-4">
                                                    <span className={`px-3 py-1 text-[10px] rounded-lg font-bold border uppercase tracking-wider ${
                                                        item.skill ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                                    }`}>
                                                        {item.skill ? 'Skill' : 'MCP'}
                                                    </span>
                                                    {target.categories?.map((c: any) => (
                                                        <span key={c.categoryId} className="px-3 py-1 bg-gray-50 text-gray-500 text-[10px] rounded-lg font-bold border border-gray-100 uppercase tracking-wider">
                                                            {getTranslatedContent(c.category?.translations, currentLang, 'name', c.category?.name)}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        {cmd && (
                                            <div className="bg-slate-900 border-t border-white/5 p-4 md:px-8 md:py-4 flex items-center gap-4">
                                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                                                    item.skill ? 'bg-purple-500/20 text-purple-400' : 'bg-indigo-500/20 text-indigo-400'
                                                }`}>
                                                    <Terminal className="w-3.5 h-3.5" />
                                                </div>
                                                <code className="text-xs font-mono truncate flex-grow text-white/70">{cmd}</code>
                                                <button onClick={() => copyCmd(cmd, item.id)}
                                                    className="p-2 text-white/40 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-xl shrink-0">
                                                    {copied === item.id ? <Check className="w-4 h-4 text-emerald-400" /> : <ClipboardIcon className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Setup Card */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden sticky top-24">
                        <div className="p-6 bg-indigo-600 text-white">
                            <h3 className="text-lg font-black flex items-center gap-2">
                                <Zap className="w-5 h-5 fill-indigo-300 text-indigo-300" />
                                {t('install.oneClickAll', 'Deployment Console')}
                            </h3>
                            <p className="text-indigo-100/70 text-xs mt-1 font-medium">{t('install.oneClickSubtitle', 'Configure and install all MCP servers at once.')}</p>
                        </div>
                        
                        <div className="p-6 space-y-6">
                            {/* Client Setup */}
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 block">{t('install.selectClient', '1. TARGET CLIENT')}</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {clients.map((client: any) => (
                                        <button key={client.id} onClick={() => setSelectedClientId(client.id)} className={clientBtnClass(client.id)}>
                                            {client.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* OS Setup */}
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 block">{t('install.selectOS', '2. OPERATING SYSTEM')}</label>
                                <div className="flex items-center gap-1 bg-gray-50 p-1 rounded-xl border border-gray-100">
                                    <button onClick={() => setOs('macOS')} className={osBtnClass('macOS')}><Apple className="w-3.5 h-3.5" /> Mac</button>
                                    <button onClick={() => setOs('Windows')} className={osBtnClass('Windows')}><Monitor className="w-3.5 h-3.5" /> Win</button>
                                    <button onClick={() => setOs('Linux')} className={osBtnClass('Linux')}><Terminal className="w-3.5 h-3.5" /> Lin</button>
                                </div>
                            </div>

                            <div className="h-px bg-gray-100"></div>

                            {/* Batch Install */}
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('install.commands', '3. INSTALLATION COMMANDS')}</label>
                                    <div className="flex bg-gray-50 p-0.5 rounded-lg border border-gray-100">
                                        <button onClick={() => setViewMode('noob')} className={"px-2 py-1 rounded-md text-[10px] font-bold transition-all " + (viewMode === 'noob' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400')}>
                                            {t('install.guide', 'GUIDE')}
                                        </button>
                                        <button onClick={() => setViewMode('geek')} className={"px-2 py-1 rounded-md text-[10px] font-bold transition-all " + (viewMode === 'geek' ? 'bg-white text-gray-700 shadow-sm' : 'text-gray-400')}>
                                            {t('install.geek', 'JSON')}
                                        </button>
                                    </div>
                                </div>

                                {viewMode === 'noob' && activeClient && (
                                    <div className="bg-indigo-50/50 p-4 rounded-2xl mb-4 border border-indigo-100/50">
                                        <div className="prose prose-sm prose-indigo whitespace-pre-wrap text-xs text-indigo-900 leading-relaxed font-medium">
                                            <ReactMarkdown>
                                                {currentLang === 'zh' 
                                                    ? (installHelpZh || installHelp) 
                                                    : (installHelp || installHelpZh)}
                                            </ReactMarkdown>
                                            
                                            {!(installHelp || installHelpZh) && (
                                                <ol className="space-y-3">
                                                    {(() => {
                                                        const hasMcp = wf.items.some((item: any) => item.mcpServerId);
                                                        const hasSkill = wf.items.some((item: any) => item.skillId);
                                                        
                                                        let steps: string[] = [];
                                                        
                                                        if (hasMcp) {
                                                            const mcpSteps = currentLang === 'zh' 
                                                                ? (activeClient.mcpStepsZh ? JSON.parse(activeClient.mcpStepsZh) : null)
                                                                : (activeClient.mcpStepsEn ? JSON.parse(activeClient.mcpStepsEn) : null);
                                                            
                                                            const osSteps = mcpSteps?.[os === 'macOS' ? 'macOS' : (os === 'Windows' ? 'Windows' : 'Linux')] || mcpSteps?.all;
                                                            if (osSteps) steps = [...steps, ...osSteps];
                                                        }
                                                        
                                                        if (hasSkill) {
                                                            const skillSteps = currentLang === 'zh'
                                                                ? (activeClient.skillStepsZh ? JSON.parse(activeClient.skillStepsZh) : null)
                                                                : (activeClient.skillStepsEn ? JSON.parse(activeClient.skillStepsEn) : null);
                                                            
                                                            const osSteps = skillSteps?.[os === 'macOS' ? 'macOS' : (os === 'Windows' ? 'Windows' : 'Linux')] || skillSteps?.all;
                                                            if (osSteps) steps = [...steps, ...osSteps];
                                                        }
                                                        
                                                        return Array.from(new Set(steps)).map((step: string, idx: number) => (
                                                            <li key={idx} className="flex gap-3">
                                                                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-black text-[10px]">{idx + 1}</span>
                                                                {step}
                                                            </li>
                                                        ));
                                                    })()}
                                                </ol>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="relative group">
                                    <pre className="bg-slate-950 text-indigo-300 p-5 rounded-2xl overflow-x-auto text-[10px] font-mono border border-white/5 shadow-inner max-h-[300px] custom-scrollbar">
                                        <code>{batchInstallCommands}</code>
                                    </pre>
                                    <button onClick={() => copyCmd(batchInstallCommands, 'batch')}
                                        className="absolute top-3 right-3 p-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl shadow-lg shadow-indigo-500/30 transition-all transform active:scale-95">
                                        {copied === 'batch' ? <Check className="w-4 h-4" /> : <ClipboardIcon className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recommended Prompts */}
                    {recommendedPrompts.length > 0 && (
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 p-6">
                            <h3 className="text-sm font-black text-gray-900 mb-4 flex items-center gap-2 uppercase tracking-widest">
                                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                                {t('workflow.promptsTitle', 'Expert Tips')}
                            </h3>
                            <div className="space-y-3">
                                {recommendedPrompts.map((p: any, idx: number) => (
                                    <div key={idx} className="p-3 bg-amber-50/50 rounded-2xl border border-amber-100 text-xs text-amber-900 font-medium leading-relaxed">
                                        {p}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
