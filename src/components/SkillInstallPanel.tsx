"use client";

import { useState, useMemo } from 'react';
import { 
    Check, Clipboard, Download, BookOpen, Code, Monitor, Apple, Terminal, 
    Zap, FolderDown, DownloadCloud, CheckCircle2, AlertCircle, Loader2
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '@/lib/store';
import ReactMarkdown from 'react-markdown';
import ClientIcon from './ClientIcon';

type OS = 'macOS' | 'Windows' | 'Linux';
type InstallStatus = 'idle' | 'selecting' | 'installing' | 'success' | 'error';

interface SkillInstallProps {
    skillName: string;
    skillSlug: string;
    skillId: string;
    downloadUrl: string | null;
    installTemplates: {
        id: string;
        installCommand: string;
        configPath: string | null;
        instructions: string | null;
        clientApplication: {
            id: string;
            name: string;
            slug: string;
            iconName: string | null;
        };
    }[];
    clients: {
        id: string;
        name: string;
        slug: string;
        iconName: string | null;
        supportsMcp: boolean;
        supportsSkills: boolean;
        mcpConfigPaths: string | null;
        skillConfigPaths: string | null;
        mcpStepsZh: string | null;
        mcpStepsEn: string | null;
        skillStepsZh: string | null;
        skillStepsEn: string | null;
    }[];
    requiredEnvs?: {
        id: string;
        envKey: string;
        label: string;
        labelZh: string;
        placeholder: string | null;
        isSecret: boolean;
        isRequired: boolean;
    }[];
}

export default function SkillInstallPanel({
    skillName, skillSlug, skillId, downloadUrl, installTemplates, clients, requiredEnvs
}: SkillInstallProps) {
    const { t, i18n } = useTranslation();
    const { viewMode, setViewMode } = useAppStore();
    const currentLang = i18n.language?.startsWith('zh') ? 'Zh' : 'En';

    const skillClients = clients.filter(c => c.supportsSkills);
    // Default to OpenClaw if available
    const openclawClient = skillClients.find(c => c.slug === 'openclaw');
    const [selectedClientId, setSelectedClientId] = useState<string>(openclawClient?.id || skillClients[0]?.id || '');
    const [copied, setCopied] = useState(false);
    const [os, setOs] = useState<OS>('macOS');
    const [installStatus, setInstallStatus] = useState<InstallStatus>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const activeTemplate = installTemplates.find(t => t.clientApplication.id === selectedClientId);
    const activeClient = clients.find(c => c.id === selectedClientId);

    const getOsConfig = (json: string | null, os: OS): any => {
        if (!json) return null;
        try {
            const data = JSON.parse(json);
            return data[os] || data['all'] || null;
        } catch (e) {
            return null;
        }
    };

    const adjustPath = (path: string): string => {
        if (activeClient) {
            const osPath = getOsConfig(activeClient.skillConfigPaths, os);
            if (osPath) return osPath;
        }
        return path;
    };

    const installCmd = useMemo(() => {
        let cmd = '';
        if (activeTemplate) {
            cmd = activeTemplate.installCommand;
        } else if (downloadUrl) {
            cmd = `curl -fsSL ${downloadUrl} -o ~/.skills/${skillSlug}`;
        } else {
            cmd = `# ${t('install.noInstallCmd')}`;
        }

        if (os === 'Windows') {
            // Convert curl to PowerShell or CMD equivalent
            if (cmd.includes('curl')) {
                cmd = cmd.replace('curl -fsSL', 'Invoke-WebRequest -Uri')
                         .replace(' -o ', ' -OutFile ')
                         .replace(' | tar xz -C ', ' ; Expand-Archive -Path ');
            }
            // Use backslashes for paths
            cmd = cmd.replace(/\//g, '\\');
        }
        return cmd;
    }, [activeTemplate, downloadUrl, skillSlug, os, t]);

    const configPath = adjustPath(activeTemplate?.configPath || `~/.skills/${skillSlug}/`);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(installCmd);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const trackAction = (type: string) => {
        fetch('/api/stats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, targetType: 'skill', targetId: skillId })
        });
    };

    const handleDownloadPackage = async () => {
        trackAction('download');
        window.location.href = `/api/skill/${skillSlug}/download`;
    };

    const handleDirectInstall = async () => {
        if (!('showDirectoryPicker' in window)) {
            setErrorMessage(t('install.browserNotSupported'));
            setInstallStatus('error');
            return;
        }

        try {
            setInstallStatus('selecting');
            // @ts-ignore
            const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
            
            setInstallStatus('installing');
            const res = await fetch(`/api/skill/${skillSlug}/files`);
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.error || 'Failed to fetch skill files');
            }
            const { files } = await res.json();

            for (const file of files) {
                const parts = file.path.split('/');
                let currentHandle = dirHandle;
                
                // Navigate/Create subdirectories
                for (let i = 0; i < parts.length - 1; i++) {
                    currentHandle = await currentHandle.getDirectoryHandle(parts[i], { create: true });
                }

                // Create and write file
                const fileHandle = await currentHandle.getFileHandle(parts[parts.length - 1], { create: true });
                const writable = await fileHandle.createWritable();
                
                // Base64 to ArrayBuffer
                const binary = atob(file.content);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) {
                    bytes[i] = binary.charCodeAt(i);
                }
                
                await writable.write(bytes);
                await writable.close();
            }

            setInstallStatus('success');
            trackAction('install');
            setTimeout(() => setInstallStatus('idle'), 5000);
        } catch (err: any) {
            console.error('Installation error:', err);
            if (err.name !== 'AbortError') {
                setErrorMessage(err.message || t('install.installError'));
                setInstallStatus('error');
            } else {
                setInstallStatus('idle');
            }
        }
    };

    const steps = activeTemplate?.instructions ? JSON.parse(activeTemplate.instructions) : null;

    // Get guide steps in correct language
    const getClientSteps = () => {
        if (!activeClient) return null;

        // Try new multi-OS fields first
        const stepsJson = (activeClient as any)[`skillSteps${currentLang}`];
        const osSteps = getOsConfig(stepsJson, os);
        if (osSteps && Array.isArray(osSteps)) return osSteps;

        return null;
    };
    const clientSteps = getClientSteps();

    const clientBtnClass = (id: string) =>
        "px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap " +
        (selectedClientId === id ? 'bg-violet-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200');

    const osBtnClass = (o: OS) =>
        "flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all " +
        (os === o ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100');

    if (clients.length === 0) return null;

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-100 space-y-3">
                <div className="flex flex-wrap gap-2">
                    {skillClients.map(client => (
                        <button key={client.id} onClick={() => setSelectedClientId(client.id)} className={clientBtnClass(client.id)}>
                            {client.name}
                        </button>
                    ))}
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                        <button onClick={() => setOs('macOS')} className={osBtnClass('macOS')}>
                            <Apple className="w-3.5 h-3.5" /> macOS
                        </button>
                        <button onClick={() => setOs('Windows')} className={osBtnClass('Windows')}>
                            <Monitor className="w-3.5 h-3.5" /> Windows
                        </button>
                        <button onClick={() => setOs('Linux')} className={osBtnClass('Linux')}>
                            <Terminal className="w-3.5 h-3.5" /> Linux
                        </button>
                    </div>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                        <button onClick={() => setViewMode('noob')} className={"flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all " + (viewMode === 'noob' ? 'bg-white text-violet-600 shadow-sm' : 'text-gray-500')}>
                            <BookOpen className="w-3.5 h-3.5" /> {t('install.guide')}
                        </button>
                        <button onClick={() => setViewMode('geek')} className={"flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all " + (viewMode === 'geek' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500')}>
                            <Code className="w-3.5 h-3.5" /> {t('install.geek')}
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-5">
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-2">
                            {viewMode === 'noob' ? t('install.installTo') : t('install.envVars')}
                        </h3>
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex items-center justify-between group/path">
                            <div className="overflow-hidden">
                                <p className="text-xs text-gray-500 mb-1">📍 {t('install.defaultPath')}</p>
                                <p className="font-mono text-[10px] text-gray-900 break-all">{configPath}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    navigator.clipboard.writeText(configPath);
                                    setCopied(true);
                                    setTimeout(() => setCopied(false), 2000);
                                }}
                                className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-md transition-all shrink-0"
                                title={t('install.copy')}
                            >
                                <Clipboard className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {viewMode === 'noob' ? (
                        <div className="space-y-4">
                            <div className="bg-violet-50 p-4 rounded-xl space-y-2 border border-violet-100 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-2 opacity-10">
                                    <Zap className="w-12 h-12 text-violet-900" />
                                </div>
                                <h3 className="font-bold text-violet-900 text-sm flex items-center gap-1.5">
                                    <Zap className="w-4 h-4" /> {t('install.directInstall')}
                                </h3>
                                <p className="text-xs text-violet-700 leading-relaxed">
                                    {t('install.directInstallDesc')}
                                </p>
                                
                                {installStatus === 'selecting' && (
                                    <div className="flex items-center gap-2 bg-blue-50 text-blue-700 p-3 rounded-xl text-xs font-medium animate-pulse border border-blue-100">
                                        <AlertCircle className="w-4 h-4" /> 
                                        {t('install.selectFolderHint')}
                                    </div>
                                )}

                                {installStatus === 'success' ? (
                                    <div className="flex items-center gap-2 bg-green-100 text-green-700 p-4 rounded-xl font-medium animate-in fade-in slide-in-from-top-2">
                                        <CheckCircle2 className="w-5 h-5" /> {t('install.installSuccess')}
                                    </div>
                                ) : (
                                    <button 
                                        onClick={handleDirectInstall}
                                        disabled={installStatus === 'installing' || installStatus === 'selecting'}
                                        className="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white rounded-xl flex justify-center items-center text-sm font-bold transition-all shadow-lg shadow-violet-200 gap-2 mt-2 group"
                                    >
                                        {installStatus === 'installing' ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" /> {t('install.installing')}
                                            </>
                                        ) : (
                                            <>
                                                <Zap className="w-4 h-4 group-hover:scale-125 transition-transform" /> {t('install.directInstall')}
                                            </>
                                        )}
                                    </button>
                                )}

                                {installStatus === 'error' && (
                                    <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2 text-xs text-red-600 animate-in shake-in">
                                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                                        <p>{errorMessage}</p>
                                    </div>
                                )}
                            </div>

                            <button 
                                onClick={handleDownloadPackage}
                                className="w-full py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-xl flex justify-center items-center text-sm font-medium transition-colors gap-2"
                            >
                                <FolderDown className="w-4 h-4" /> {t('install.downloadPackage')}
                            </button>

                            <div className="flex items-start gap-2 p-3 bg-blue-50/50 border border-blue-100/50 rounded-xl text-[10px] text-blue-600 leading-relaxed">
                                <DownloadCloud className="w-3 h-3 mt-0.5 shrink-0" />
                                <p>
                                    {t('install.githubHint')}
                                </p>
                            </div>

                            {(steps || clientSteps) && (
                                <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-100">
                                    <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-1.5">
                                        <BookOpen className="w-4 h-4" /> {t('install.installGuide')}
                                    </h3>
                                    <ol className="list-decimal list-inside space-y-1.5 text-xs text-gray-600 prose prose-sm max-w-none prose-slate prose-li:my-0">
                                        {(steps || clientSteps || []).map((step: string, idx: number) => (
                                            <li key={idx} className="leading-relaxed inline-block w-full">
                                                <span className="inline"><ReactMarkdown>{step}</ReactMarkdown></span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-gray-900 p-4 rounded-xl space-y-3 border border-gray-800">
                                <h3 className="font-bold text-gray-400 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                                    <Terminal className="w-3.5 h-3.5" /> {t('install.quickInstallTitle')}
                                </h3>
                                <div className="flex flex-col gap-2">
                                    <button 
                                        onClick={handleDownloadPackage}
                                        className="flex items-center justify-between px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg text-xs transition-colors border border-gray-700"
                                    >
                                        <span className="flex items-center gap-2"><DownloadCloud className="w-3.5 h-3.5" /> ZIP Archive</span>
                                        <span className="text-[10px] bg-gray-700 px-1.5 py-0.5 rounded uppercase">{activeClient?.slug || 'Manual'}</span>
                                    </button>
                                </div>
                            </div>

                            <div className="bg-amber-50 p-3 rounded-lg border border-amber-100 text-[11px] text-amber-700 leading-relaxed">
                                <strong>PRO TIP:</strong> {t('install.geekTip')}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex flex-col space-y-2">
                    <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                        {viewMode === 'noob' ? (
                            <><Clipboard className="w-4 h-4" /> {t('install.copyConfig')}</>
                        ) : (
                            <><Code className="w-4 h-4" /> {t('install.generatedCode')}</>
                        )}
                    </h3>
                    <div className="relative group flex-grow flex flex-col min-h-[140px]">
                        <div className="absolute top-3 right-3 z-10 flex gap-2">
                            <button onClick={copyToClipboard} className="p-2 bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white rounded-md backdrop-blur-sm transition-all shadow-lg" title={t('install.copy')}>
                                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Clipboard className="w-4 h-4" />}
                            </button>
                        </div>
                        <pre className="flex-grow bg-[#0d1117] text-[#e6edf3] p-5 rounded-xl text-xs font-mono border border-gray-800 shadow-2xl focus:ring-2 focus:ring-violet-500 transition-all outline-none whitespace-pre-wrap break-words">
                            <code>{installCmd}</code>
                        </pre>
                    </div>
                    {viewMode === 'geek' && (
                        <p className="text-[10px] text-gray-400 mt-2 italic">
                            * {t('install.commandRefNote')}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
