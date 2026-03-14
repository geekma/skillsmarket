"use client";

import { useAppStore } from '@/lib/store';
import { ClientApplicationType, InstallTemplateType, RequiredEnvType, McpServerType } from '@/types';
import { Check, Clipboard, Code, BookOpen, Apple, Monitor, Terminal } from 'lucide-react';
import ClientIcon from './ClientIcon';
import { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

type OS = 'macOS' | 'Windows' | 'Linux';

interface SmartClipboardProps {
    clients: ClientApplicationType[];
    templates: InstallTemplateType[];
    requiredEnvs: RequiredEnvType[];
    mcp?: Partial<McpServerType>;
}

export default function SmartClipboard({
    clients,
    templates,
    requiredEnvs,
    mcp,
}: SmartClipboardProps) {
    const { viewMode, setViewMode, selectedClientId, setSelectedClientId, envValues, setEnvValue } = useAppStore();
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language?.startsWith('zh') ? 'Zh' : 'En';
    const [copied, setCopied] = useState(false);
    const [os, setOs] = useState<OS>('macOS');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

    const activeTemplates = useMemo(() => 
        templates.filter(t => t.clientApplicationId === selectedClientId),
    [templates, selectedClientId]);

    // Default to OpenClaw if available, and select first template
    useEffect(() => {
        if (!selectedClientId && clients.length > 0) {
            const oc = clients.find(c => c.slug === 'openclaw');
            setSelectedClientId(oc?.id || clients[0].id);
        }
    }, [selectedClientId, clients, setSelectedClientId]);

    useEffect(() => {
        if (activeTemplates.length > 0 && (!selectedTemplateId || !activeTemplates.find(t => t.id === selectedTemplateId))) {
            setSelectedTemplateId(activeTemplates[0].id);
        }
    }, [activeTemplates, selectedTemplateId]);

    const activeClient = clients.find(c => c.id === selectedClientId);
    const activeTemplate = activeTemplates.find(t => t.id === selectedTemplateId);

    const getOsConfig = (json: string | null, os: OS): any => {
        if (!json) return null;
        try {
            const data = JSON.parse(json);
            return data[os] || data['all'] || null;
        } catch (e) {
            return null;
        }
    };

    const configPath = useMemo(() => {
        if (!activeClient) return '';
        return getOsConfig(activeClient.mcpConfigPaths, os) || '';
    }, [activeClient, os]);

    const adjustPath = (path: string): string => {
        // This is now mostly for backward compatibility or display if needed
        return path;
    };

    const finalCode = useMemo(() => {
        if (!activeTemplate) return t('install.noInstallConfig');
        let code = activeTemplate.templateCode;

        // Replace environment variables FIRST
        requiredEnvs.forEach(env => {
            const value = envValues[env.envKey] || "<" + env.envKey + ">";
            code = code.replaceAll("{{" + env.envKey + "}}", value);
        });

        // Apply OS-specific command wrapping
        if (os === 'Windows') {
            // Case 1: JSON configuration (for Claude Desktop, etc.)
            if (activeTemplate.templateType === 'json') {
                try {
                    const parsed = JSON.parse(code);
                    Object.keys(parsed.mcpServers || {}).forEach(key => {
                        const server = parsed.mcpServers[key];
                        // Windows npx usage often benefits from cmd /c
                        if (server.command === 'npx' || server.command === 'uvx') {
                            server.args = ['/c', server.command, ...server.args];
                            server.command = 'cmd';
                        }
                        // Ensure arguments use forward slashes for paths if they look like paths or convert to double backslash
                        if (Array.isArray(server.args)) {
                            server.args = server.args.map((arg: string) => 
                                (arg.includes('/') || arg.includes('\\')) ? arg.replace(/\\/g, '/') : arg
                            );
                        }
                        // Handle environment variables in the JSON structure if they are in 'env' object
                        if (server.env) {
                            Object.keys(server.env).forEach(envKey => {
                                const val = server.env[envKey];
                                if (typeof val === 'string' && val.startsWith('<') && val.endsWith('>')) {
                                    const cleanKey = val.slice(1, -1);
                                    if (envValues[cleanKey]) server.env[envKey] = envValues[cleanKey];
                                }
                            });
                        }
                    });
                    code = JSON.stringify(parsed, null, 2);
                } catch (e) {
                    // Fallback to string replacement if partially valid JSON
                    code = code.replace('"command": "npx"', '"command": "cmd",\n      "args": ["/c", "npx", ...]');
                }
            } else {
                // Case 2: CLI commands
                if (code.startsWith('npx ') || code.startsWith('uvx ')) {
                    code = 'cmd /c ' + code;
                }
                // Convert paths in CLI if they look like Unix paths
                if (code.includes('/')) {
                    // Very naive path conversion for CLI strings
                    // Only apply if it looks like a path argument
                    code = code.replace(/(\s)\/([a-zA-Z0-9])/g, '$1C:/$2'); // Extremely basic
                }
            }
        }

        return code;
    }, [activeTemplate, requiredEnvs, envValues, t, os]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(finalCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!activeClient) return null;

    const clientBtnClass = (id: string) =>
        "px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap " +
        (selectedClientId === id ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200');

    const osBtnClass = (o: OS) =>
        "flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all " +
        (os === o ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100');

    // Determine steps based on language and OS
    const getSteps = () => {
        if (!activeClient) return null;
        
        // Try new multi-OS fields first
        const stepsJson = (activeClient as any)[`mcpSteps${currentLang}`];
        const osSteps = getOsConfig(stepsJson, os);
        if (osSteps && Array.isArray(osSteps)) return osSteps;

        return null;
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-100 space-y-3">
                <div className="flex space-x-2 overflow-x-auto pb-1 w-full">
                    {clients.filter(c => c.supportsMcp).map(client => (
                        <button key={client.id} onClick={() => setSelectedClientId(client.id)} className={clientBtnClass(client.id)}>
                            <div className="flex items-center gap-2">
                                <ClientIcon iconName={client.iconName} size={14} />
                                <span>{client.name}</span>
                            </div>
                        </button>
                    ))}
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                            <button onClick={() => setOs('macOS')} className={osBtnClass('macOS')}><Apple className="w-3.5 h-3.5" /> macOS</button>
                            <button onClick={() => setOs('Windows')} className={osBtnClass('Windows')}><Monitor className="w-3.5 h-3.5" /> Windows</button>
                            <button onClick={() => setOs('Linux')} className={osBtnClass('Linux')}><Terminal className="w-3.5 h-3.5" /> Linux</button>
                        </div>
                        {activeTemplates.length > 1 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-400 font-medium whitespace-nowrap">{t('install.method')}</span>
                                <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200 shadow-sm">
                                    {activeTemplates.map(tpl => (
                                        <button 
                                            key={tpl.id} 
                                            onClick={() => setSelectedTemplateId(tpl.id)}
                                            className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold transition-all ${selectedTemplateId === tpl.id ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                        >
                                            {tpl.templateType}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="flex bg-gray-200 p-1 rounded-lg">
                        <button onClick={() => setViewMode('noob')} className={"flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all " + (viewMode === 'noob' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500')}>
                            <BookOpen className="w-4 h-4" />
                            <span>{t('install.guide')}</span>
                        </button>
                        <button onClick={() => setViewMode('geek')} className={"flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all " + (viewMode === 'geek' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500')}>
                            <Code className="w-4 h-4" />
                            <span>{t('install.geek')}</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    {/* Environment Variables */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 flex items-center justify-between">
                            {viewMode === 'noob' ? t('install.fillConfig') : t('install.envVars')}
                            <span className="text-xs font-normal px-2 py-1 bg-gray-100 text-gray-500 rounded-md">
                                {requiredEnvs.length} {t('install.required')}
                            </span>
                        </h3>

                        {requiredEnvs.length === 0 ? (
                            <p className="text-gray-500 italic text-sm">{t('install.noConfig')}</p>
                        ) : (
                            requiredEnvs.map(env => (
                                <div key={env.id} className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        {(env as any)[`label${currentLang === 'Zh' ? 'Zh' : ''}`]}
                                        {env.isRequired && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <input
                                        type={env.isSecret && viewMode === 'noob' ? 'password' : 'text'}
                                        value={envValues[env.envKey] || ''}
                                        onChange={(e) => setEnvValue(env.envKey, e.target.value)}
                                        placeholder={env.placeholder || ''}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-mono text-sm"
                                    />
                                    {viewMode === 'geek' && (
                                        <p className="text-xs text-gray-400 font-mono">KEY: {env.envKey}</p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Parameters if Geek mode */}
                    {viewMode === 'geek' && mcp?.parameters && (() => {
                        try {
                            const params = JSON.parse(mcp.parameters);
                            if (params.length > 0) {
                                return (
                                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3">
                                        <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider">{t('install.availableParams')}</h4>
                                        <div className="space-y-2">
                                            {params.map((p: any, i: number) => (
                                                <div key={i} className="flex gap-2 text-xs">
                                                    <code className="text-blue-600 font-bold whitespace-nowrap">{p.name}</code>
                                                    <span className="text-gray-500">{p.description}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }
                        } catch (e) {}
                        return null;
                    })()}

                    {/* Installation Guide Text */}
                    {(viewMode === 'noob' ? (mcp as any)[`noobInstallHelp${currentLang === 'Zh' ? '' : 'En'}`] : (mcp as any)[`geekInstallHelp${currentLang === 'Zh' ? '' : 'En'}`]) && (
                        <div className={`p-4 rounded-xl space-y-3 border ${viewMode === 'noob' ? 'bg-blue-50 border-blue-100 text-blue-900' : 'bg-gray-900 border-gray-800 text-gray-300'}`}>
                            <h3 className={`font-semibold ${viewMode === 'noob' ? 'text-blue-900' : 'text-white'}`}>
                                {viewMode === 'noob' ? t('install.installGuide') : t('install.techDetails')}
                            </h3>
                            <div className={`text-sm leading-relaxed whitespace-pre-wrap ${viewMode === 'noob' ? 'text-blue-800' : 'text-gray-400'}`}>
                                {viewMode === 'noob' ? (mcp as any)[`noobInstallHelp${currentLang === 'Zh' ? '' : 'En'}`] : (mcp as any)[`geekInstallHelp${currentLang === 'Zh' ? '' : 'En'}`]}
                            </div>
                        </div>
                    )}

                    {viewMode === 'noob' && !mcp?.noobInstallHelp && (() => {
                        const steps = getSteps();
                        return steps ? (
                            <div className="bg-blue-50 p-4 rounded-xl space-y-3 border border-blue-100">
                                <h3 className="font-semibold text-blue-900">{t('install.installGuide')}</h3>
                                <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
                                    {steps.map((step: string, idx: number) => (
                                        <li key={idx} className="leading-relaxed">{step}</li>
                                    ))}
                                </ol>
                            </div>
                        ) : null;
                    })()}
                </div>

                <div className="flex flex-col space-y-3">
                    <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 flex items-center justify-between">
                        {viewMode === 'noob' ? t('install.copyConfig') : t('install.generatedCode')}
                        {configPath && (
                            <span className="text-xs font-normal text-gray-500 truncate max-w-[200px]" title={configPath}>
                                📍 {configPath}
                            </span>
                        )}
                    </h3>

                    <div className="relative group flex-grow flex flex-col">
                        <div className="absolute top-3 right-3 z-10 flex gap-2">
                             <div className="px-2 py-1 bg-gray-800 rounded text-[10px] text-gray-400 font-mono uppercase">
                                {activeTemplate?.templateType}
                             </div>
                            <button onClick={copyToClipboard} className="p-2 bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white rounded-md backdrop-blur-sm transition-all shadow-sm" title={t('install.copy')}>
                                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Clipboard className="w-4 h-4" />}
                            </button>
                        </div>
                        <pre className="flex-grow bg-[#0d1117] text-[#e6edf3] p-5 rounded-xl text-xs font-mono border border-gray-800 shadow-2xl focus:ring-2 focus:ring-violet-500 transition-all outline-none whitespace-pre-wrap break-words">
                            <code>{finalCode}</code>
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
}
