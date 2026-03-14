"use client";

import Link from 'next/link';
import { ArrowLeft, Github, Star, Package, User, Tag, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import SmartClipboard from '@/components/SmartClipboard';
import SecurityXRay from '@/components/SecurityXRay';
import ViewTracker from '@/components/ViewTracker';
import { useTranslation } from 'react-i18next';
import { getTranslatedContent } from '@/lib/get-translated';

import { useAppStore } from '@/lib/store';

export default function McpDetailClient({ mcp, clients }: { mcp: any; clients: any[] }) {
    const { t, i18n } = useTranslation();
    const { viewMode } = useAppStore();
    const currentLang = i18n.language;

    const name = mcp.name;
    const description = getTranslatedContent(mcp.translations, currentLang, 'description', mcp.description);
    const summary = getTranslatedContent(mcp.translations, currentLang, 'summary', mcp.summaryZh || mcp.summary || '');
    
    // Parse capabilities if they exist in a hidden field or extracted later
    // For now, let's assume they might be in the translations JSON or a new field
    // Since I haven't updated schema, I'll just check if they are in the mcp object
    // (I'll need to update schema if I want them persisted properly, but I can check for now)
    const capabilities = mcp.capabilities ? JSON.parse(mcp.capabilities) : [];
    const translatedCapabilities = getTranslatedContent(mcp.translations, currentLang, 'capabilities', capabilities);
    
    const tools = mcp.tools ? JSON.parse(mcp.tools) : [];
    const resources = mcp.resources ? JSON.parse(mcp.resources) : [];
    const prompts = mcp.prompts ? JSON.parse(mcp.prompts) : [];
    const dependencies = mcp.dependencies ? JSON.parse(mcp.dependencies) : [];

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': ['SoftwareApplication', 'HowTo'],
        name: name,
        description: description,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Windows, macOS, Linux',
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ViewTracker targetType="mcp" targetId={mcp.id} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-6">
                    {/* Header */}
                    <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm">
                        <div className="flex flex-col md:flex-row md:items-start gap-6">
                            <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-100 p-3 flex items-center justify-center shrink-0">
                                {mcp.logoUrl ? (
                                    <img src={mcp.logoUrl} alt={name} className="w-full h-full object-contain" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-3xl">
                                        {name.charAt(0)}
                                    </div>
                                )}
                            </div>
                            <div className="flex-grow">
                                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-3">
                                    <div>
                                        <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
                                        <p className="text-sm font-mono text-gray-400 mt-1">{mcp.npmPackage || mcp.slug}</p>
                                    </div>
                                    {mcp.githubUrl && (
                                        <a href={mcp.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors shrink-0">
                                            <Github className="w-4 h-4 mr-2" /> {t('mcp.detail.source', 'Source Code')}
                                        </a>
                                    )}
                                </div>
                                
                                {summary && (
                                    <p className="text-gray-600 mb-4 font-medium italic">
                                        "{summary}"
                                    </p>
                                )}

                                <div className="flex flex-wrap gap-2 mt-4">
                                    {mcp.categories.map((c: any) => (
                                        <span key={c.categoryId} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold">
                                            {getTranslatedContent(c.category.translations, currentLang, 'name', c.category.name)}
                                        </span>
                                    ))}
                                    <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-xs font-bold flex items-center">
                                        <Star className="w-3.5 h-3.5 mr-1 fill-current" />{mcp.stars.toLocaleString()}
                                    </span>
                                    <span className="px-3 py-1 bg-gray-50 text-gray-500 rounded-lg text-xs font-bold flex items-center">
                                        <Eye className="w-3.5 h-3.5 mr-1" />{mcp.views.toLocaleString()} {t('mcp.detail.views', 'views')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SmartClipboard */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 px-1">🚀 {t('mcp.detail.installTitle', 'Quick Install')}</h2>
                        <SmartClipboard
                            clients={clients}
                            templates={mcp.installTemplates}
                            requiredEnvs={mcp.requiredEnvs}
                            mcp={mcp}
                        />
                    </div>

                    {/* Project Insights */}
                    <div className="space-y-6">
                        {(capabilities.length > 0 || translatedCapabilities.length > 0) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Tag className="w-5 h-5" /></span>
                                    {t('mcp.detail.capabilities', 'Core Capabilities & Tools')}
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {(Array.isArray(translatedCapabilities) ? translatedCapabilities : capabilities).map((cap: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100/50">
                                            <div className="w-2 h-2 bg-indigo-400 rounded-full shadow-[0_0_8px_rgba(129,140,248,0.5)]"></div>
                                            <span className="text-gray-700 text-sm font-medium">{cap}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {(tools.length > 0 || resources.length > 0 || prompts.length > 0) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <span className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Package className="w-5 h-5" /></span>
                                    {t('mcp.detail.features', 'Server Features & APIs')}
                                </h2>
                                
                                <div className="space-y-8">
                                    {tools.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                                🛠️ {t('mcp.detail.tools', 'Available Tools')}
                                                <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px]">{tools.length}</span>
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {tools.map((tool: any, idx: number) => (
                                                    <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 transition-colors group">
                                                        <div className="font-mono text-sm text-blue-600 font-bold mb-1 group-hover:text-blue-700">{tool.name}</div>
                                                        <div className="text-gray-600 text-xs leading-relaxed">{tool.description}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {resources.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                                📦 {t('mcp.detail.resources', 'Exposed Resources')}
                                                <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px]">{resources.length}</span>
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {resources.map((res: any, idx: number) => (
                                                    <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-amber-200 transition-colors group">
                                                        <div className="font-mono text-sm text-amber-600 font-bold mb-1 group-hover:text-amber-700">{res.name}</div>
                                                        <div className="text-gray-600 text-xs leading-relaxed">{res.description}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {prompts.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                                💬 {t('mcp.detail.prompts', 'Predefined Prompts')}
                                                <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px]">{prompts.length}</span>
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {prompts.map((p: any, idx: number) => (
                                                    <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-emerald-200 transition-colors group">
                                                        <div className="font-mono text-sm text-emerald-600 font-bold mb-1 group-hover:text-emerald-700">{p.name}</div>
                                                        <div className="text-gray-600 text-xs leading-relaxed">{p.description}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {dependencies.length > 0 && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-red-50 text-red-600 rounded-lg"><Package className="w-5 h-5" /></span>
                                    {t('mcp.detail.dependencies', 'System Prerequisites')}
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {dependencies.map((dep: string, idx: number) => (
                                        <span key={idx} className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-100 rounded-lg text-xs font-bold font-mono">
                                            {dep}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(mcp.architecture || mcp.architectureZh) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Package className="w-5 h-5" /></span>
                                    {t('mcp.detail.architecture', 'Project Architecture')}
                                </h2>
                                <div className="text-gray-700 leading-relaxed text-sm border-l-4 border-blue-100 pl-4 py-1 prose prose-sm max-w-none prose-slate">
                                    <ReactMarkdown>{getTranslatedContent(mcp.translations, currentLang, 'architecture', mcp.architectureZh || mcp.architecture)}</ReactMarkdown>
                                </div>
                            </div>
                        )}

                        {(mcp.folderStructure || mcp.folderStructureZh) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Eye className="w-5 h-5" /></span>
                                    {t('mcp.detail.folderStructure', 'Folder Structure')}
                                </h2>
                                <div className="text-gray-700 leading-relaxed whitespace-pre text-sm font-mono bg-gray-900 text-gray-100 p-6 rounded-xl border border-gray-800 shadow-inner overflow-x-auto custom-scrollbar">
                                    {getTranslatedContent(mcp.translations, currentLang, 'folderStructure', mcp.folderStructureZh || mcp.folderStructure)}
                                </div>
                            </div>
                        )}

                        {(mcp.keyFiles || mcp.keyFilesZh) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Tag className="w-5 h-5" /></span>
                                    {t('mcp.detail.keyFiles', 'Key Files')}
                                </h2>
                                <div className="space-y-3">
                                    {getTranslatedContent(mcp.translations, currentLang, 'keyFiles', mcp.keyFilesZh || mcp.keyFiles)
                                        .split('\n')
                                        .filter(line => line.trim())
                                        .map((line, idx) => {
                                            const trimmed = line.trim().replace(/^- /, '');
                                            const [file, ...descParts] = trimmed.split(':');
                                            const desc = descParts.join(':').trim();
                                            return (
                                                <div key={idx} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                                    <code className="text-blue-600 font-mono text-xs bg-blue-50 px-2 py-0.5 rounded shrink-0">{file}</code>
                                                    {desc && <span className="text-gray-600 text-sm">{desc}</span>}
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Description */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-3 border-b pb-2">
                            {t('mcp.detail.aboutTitle', 'About this MCP')}
                        </h3>
                        <div className="text-gray-700 leading-relaxed text-sm prose prose-sm max-w-none prose-slate">
                            <ReactMarkdown>
                                {viewMode === 'noob' ? (mcp.descriptionZh || description) : (mcp.description || description)}
                            </ReactMarkdown>
                        </div>
                        {currentLang !== 'en' && viewMode === 'geek' && (
                            <>
                                <h3 className="font-bold text-gray-900 mt-6 mb-3 border-b pb-2">{t('mcp.detail.techDesc', 'Technical Description (Original)')}</h3>
                                <p className="text-gray-600 leading-relaxed text-sm font-mono bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap break-words">
                                    {mcp.description}
                                </p>
                            </>
                        )}
                    </div>

                    {/* Security */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-4 flex justify-between items-center">
                            {t('mcp.detail.securityTitle', 'Security Check')}
                            <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">X-Ray</span>
                        </h3>
                        <SecurityXRay
                            level={mcp.securityLevel as 'GREEN' | 'YELLOW' | 'RED'}
                            note={mcp.securityNote || ''}
                            noteZh={mcp.securityNoteZh || ''}
                            mode={viewMode as 'noob' | 'geek'}
                        />
                    </div>

                    {/* Package Info */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-4">{t('mcp.detail.packageInfo', 'Package Info')}</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><Package className="w-3.5 h-3.5" /> {t('mcp.detail.packageName', 'NPM Package')}</span>
                                <span className="font-mono text-gray-900 text-xs bg-gray-100 px-2 py-0.5 rounded">{mcp.npmPackage || 'N/A'}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {t('mcp.detail.author', 'Author')}</span>
                                <span className="text-gray-900">{mcp.author || 'Unknown'}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> {t('mcp.detail.stars', 'Stars')}</span>
                                <span className="text-gray-900">{mcp.stars.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" /> {t('mcp.detail.installMethod', 'Install Method')}</span>
                                <span className="text-gray-900 font-mono bg-gray-100 px-2 py-0.5 rounded">{mcp.installMethod}</span>
                            </div>
                            <div className="pt-3 border-t border-gray-100">
                                <span className="text-gray-500 text-sm flex items-center gap-1.5 mb-2"><Tag className="w-3.5 h-3.5" /> {t('mcp.detail.categories', 'Categories')}</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {mcp.categories.map((c: any) => (
                                        <span key={c.categoryId} className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-md text-xs font-medium">
                                            {getTranslatedContent(c.category.translations, currentLang, 'name', c.category.name)}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
