"use client";

import Link from 'next/link';
import { ArrowLeft, Download, Github, Star, Package, User, Tag, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import SecurityXRay from '@/components/SecurityXRay';
import SkillInstallPanel from '@/components/SkillInstallPanel';
import ViewTracker from '@/components/ViewTracker';
import { useTranslation } from 'react-i18next';
import { getTranslatedContent } from '@/lib/get-translated';

import { useAppStore } from '@/lib/store';

export default function SkillDetailClient({ skill, clients }: { skill: any; clients: any[] }) {
    const { t, i18n } = useTranslation();
    const { viewMode } = useAppStore();
    const currentLang = i18n.language;

    const name = skill.name;
    const description = getTranslatedContent(skill.translations, currentLang, 'description', skill.description);

    const capabilities = skill.capabilities ? JSON.parse(skill.capabilities) : [];
    const translatedCapabilities = getTranslatedContent(skill.translations, currentLang, 'capabilities', capabilities);
    
    const tools = skill.tools ? JSON.parse(skill.tools) : [];
    const resources = skill.resources ? JSON.parse(skill.resources) : [];
    const prompts = skill.prompts ? JSON.parse(skill.prompts) : [];
    const dependencies = skill.dependencies ? JSON.parse(skill.dependencies) : [];

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: name,
        description: description,
        applicationCategory: 'AIApplication',
        softwareVersion: skill.version,
        downloadUrl: skill.downloadUrl,
        author: { '@type': 'Organization', name: skill.author },
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <ViewTracker targetType="skill" targetId={skill.id} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-6">
                    {/* Header */}
                    <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm">
                        <div className="flex flex-col md:flex-row md:items-start gap-6">
                            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-3xl shrink-0">
                                {name.charAt(0)}
                            </div>
                            <div className="flex-grow">
                                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-3">
                                    <div>
                                        <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
                                        <p className="text-sm font-mono text-gray-400 mt-1">{skill.slug}</p>
                                    </div>
                                    {skill.githubUrl && (
                                        <a href={skill.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors shrink-0">
                                            <Github className="w-4 h-4 mr-2" /> {t('mcp.detail.source', 'Source')}
                                        </a>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2 mt-4">
                                    {skill.categories.map((c: any) => (
                                        <span key={c.categoryId} className="px-3 py-1 bg-violet-50 text-violet-600 rounded-lg text-xs font-semibold">
                                            {getTranslatedContent(c.category.translations, currentLang, 'name', c.category.name)}
                                        </span>
                                    ))}
                                    <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-xs font-bold flex items-center">
                                        <Star className="w-3.5 h-3.5 mr-1 fill-current" />{skill.stars.toLocaleString()}
                                    </span>
                                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold flex items-center">
                                        <Download className="w-3.5 h-3.5 mr-1" />{skill.downloads.toLocaleString()} {t('mcp.detail.downloads', 'downloads')}
                                    </span>
                                    <span className="px-3 py-1 bg-gray-50 text-gray-500 rounded-lg text-xs font-bold flex items-center">
                                        <Eye className="w-3.5 h-3.5 mr-1" />{skill.views.toLocaleString()} {t('mcp.detail.views', 'views')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Install Panel */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 px-1">🚀 {t('mcp.detail.installTitle', 'Quick Install')}</h2>
                        <SkillInstallPanel
                            skillName={name}
                            skillSlug={skill.slug}
                            skillId={skill.id}
                            downloadUrl={skill.downloadUrl}
                            installTemplates={skill.installTemplates}
                            clients={clients}
                            requiredEnvs={skill.requiredEnvs}
                        />
                    </div>

                    {/* Project Insights */}
                    <div className="space-y-6">
                        {(tools.length > 0 || resources.length > 0 || prompts.length > 0) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                    <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Package className="w-5 h-5" /></span>
                                    {t('skill.detail.features', 'Skill Features & APIs')}
                                </h2>
                                
                                <div className="space-y-8">
                                    {tools.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                                🛠️ {t('skill.detail.tools', 'Available Tools')}
                                                <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px]">{tools.length}</span>
                                            </h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {tools.map((tool: any, idx: number) => (
                                                    <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-indigo-200 transition-colors group">
                                                        <div className="font-mono text-sm text-indigo-600 font-bold mb-1 group-hover:text-indigo-700">{tool.name}</div>
                                                        <div className="text-gray-600 text-xs leading-relaxed">{tool.description}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {resources.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                                📦 {t('skill.detail.resources', 'Exposed Resources')}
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
                                                💬 {t('skill.detail.prompts', 'Predefined Prompts')}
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
                                    {t('skill.detail.dependencies', 'Skill Prerequisites')}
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

                        {(capabilities.length > 0 || translatedCapabilities.length > 0) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-violet-50 text-violet-600 rounded-lg"><Tag className="w-5 h-5" /></span>
                                    {t('mcp.detail.capabilities', 'Core Capabilities')}
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {(Array.isArray(translatedCapabilities) ? translatedCapabilities : capabilities).map((cap: string, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100/50">
                                            <div className="w-2 h-2 bg-violet-400 rounded-full shadow-[0_0_8px_rgba(167,139,250,0.5)]"></div>
                                            <span className="text-gray-700 text-sm font-medium">{cap}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {(skill.architecture || skill.architectureZh) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Package className="w-5 h-5" /></span>
                                    {t('mcp.detail.architecture', 'Technical Architecture')}
                                </h2>
                                <div className="text-gray-700 leading-relaxed text-sm border-l-4 border-blue-100 pl-4 py-1 prose prose-sm max-w-none prose-slate">
                                    <ReactMarkdown>{getTranslatedContent(skill.translations, currentLang, 'architecture', skill.architectureZh || skill.architecture)}</ReactMarkdown>
                                </div>
                            </div>
                        )}

                        {(skill.folderStructure || skill.folderStructureZh) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Eye className="w-5 h-5" /></span>
                                    {t('mcp.detail.folderStructure', 'Folder Structure')}
                                </h2>
                                <div className="text-gray-700 leading-relaxed whitespace-pre text-sm font-mono bg-gray-900 text-gray-100 p-6 rounded-xl border border-gray-800 shadow-inner overflow-x-auto custom-scrollbar">
                                    {getTranslatedContent(skill.translations, currentLang, 'folderStructure', skill.folderStructureZh || skill.folderStructure)}
                                </div>
                            </div>
                        )}

                        {(skill.keyFiles || skill.keyFilesZh) && (
                            <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Tag className="w-5 h-5" /></span>
                                    {t('mcp.detail.keyFiles', 'Key Files')}
                                </h2>
                                <div className="space-y-3">
                                    {getTranslatedContent(skill.translations, currentLang, 'keyFiles', skill.keyFilesZh || skill.keyFiles)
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

                    {/* Description */}
                    <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">
                            {t('skill.detail.aboutTitle', 'About this Skill')}
                        </h2>
                        <div className="text-gray-700 leading-relaxed mb-6 text-sm prose prose-sm max-w-none prose-slate">
                            <ReactMarkdown>
                                {viewMode === 'noob' ? (skill.noobInstallHelp || skill.descriptionZh || description) : (skill.geekInstallHelp || skill.description || description)}
                            </ReactMarkdown>
                        </div>
                        {currentLang !== 'en' && viewMode === 'geek' && (
                            <>
                                <h2 className="text-xl font-bold text-gray-900 mb-4">{t('mcp.detail.techDesc', 'Technical Description (Original)')}</h2>
                                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                                    <p className="text-gray-600 leading-relaxed text-sm font-mono whitespace-pre-wrap break-words">{skill.description}</p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Security */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-4 flex justify-between items-center">
                            {t('mcp.detail.securityTitle', 'Security Check')}{' '}
                            <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">X-Ray</span>
                        </h3>
                        <SecurityXRay 
                            level={skill.securityLevel as 'GREEN' | 'YELLOW' | 'RED'} 
                            note={skill.securityNote || ''} 
                            noteZh={skill.securityNoteZh || ''} 
                            mode={viewMode as 'noob' | 'geek'} 
                        />
                    </div>

                    {/* Info */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-4">{t('mcp.detail.packageInfo', 'Skill Info')}</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><Package className="w-3.5 h-3.5" /> {t('mcp.detail.version', 'Version')}</span>
                                <span className="text-gray-900 font-mono bg-gray-100 px-2 py-0.5 rounded">{skill.version || '-'}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {t('mcp.detail.author', 'Author')}</span>
                                <span className="text-gray-900">{skill.author || 'Unknown'}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> {t('mcp.detail.stars', 'Stars')}</span>
                                <span className="text-gray-900">{skill.stars.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> {t('mcp.detail.downloads', 'Downloads')}</span>
                                <span className="text-gray-900">{skill.downloads.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> {t('mcp.detail.views', 'Views')}</span>
                                <span className="text-gray-900">{skill.views.toLocaleString()}</span>
                            </div>
                            <div className="pt-3 border-t border-gray-100">
                                <span className="text-gray-500 text-sm flex items-center gap-1.5 mb-2"><Tag className="w-3.5 h-3.5" /> {t('mcp.detail.categories', 'Categories')}</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {skill.categories.map((c: any) => (
                                        <span key={c.categoryId} className="px-2.5 py-1 bg-violet-50 text-violet-600 rounded-md text-xs font-medium">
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
