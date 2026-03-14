"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Search, CheckCircle2, AlertCircle, Terminal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function CrawlerPage() {
    const { t } = useTranslation();
    const [url, setUrl] = useState('');
    const [type, setType] = useState('mcp');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ success?: boolean, msg?: string } | null>(null);
    const [logs, setLogs] = useState<{msg: string, level: string}[]>([]);
    
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll logs
    useEffect(() => {
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    const handleCrawl = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);
        setLogs([]);

        try {
            const res = await fetch('/api/admin/crawler', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, type })
            });

            if (!res.ok) {
                try {
                    const errorData = await res.json();
                    setResult({ success: false, msg: errorData.error || t('admin.crawler.crawlFailed') });
                } catch {
                    setResult({ success: false, msg: `HTTP Error: ${res.status}` });
                }
                setLoading(false);
                return;
            }

            const reader = res.body?.getReader();
            const decoder = new TextDecoder();
            if (!reader) throw new Error("No ReadableStream");

            let buffer = '';

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.substring(6));
                            if (data.msg === 'DONE' && data.level === 'DONE') {
                                if (data.status === 'SUCCESS') {
                                    setResult({ success: true, msg: t('admin.crawler.crawlSuccess') });
                                    setUrl('');
                                } else {
                                    setResult({ success: false, msg: t('admin.crawler.crawlPartialFailed') });
                                }
                                break;
                            } else {
                                setLogs(prev => [...prev, data]);
                            }
                        } catch (e) {
                            console.error("Failed to parse SSE data chunk", line);
                        }
                    }
                }
            }
        } catch (error: any) {
            setResult({ success: false, msg: t('admin.crawler.networkError') });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pb-20">
            <main className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                
                {/* Left Form Panel */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{t('admin.crawler.submitRepo')}</h2>
                    <p className="text-gray-500 mb-8 text-sm">
                        {t('admin.crawler.submitRepoDesc')}
                    </p>

                    <form onSubmit={handleCrawl} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">{t('admin.crawler.entityType')}</label>
                            <div className="flex space-x-6">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" value="mcp" checked={type === 'mcp'} onChange={e => setType(e.target.value)}
                                           className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                                    <span className="text-gray-900 font-medium">MCP Server</span>
                                </label>
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" value="skill" checked={type === 'skill'} onChange={e => setType(e.target.value)}
                                           className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                                    <span className="text-gray-900 font-medium">{t('admin.crawler.agentSkill')}</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('admin.crawler.repoUrl')}</label>
                            <input
                                type="url" required
                                placeholder="https://github.com/owner/repo"
                                className="w-full border-gray-300 rounded-lg p-3 border focus:ring-2 focus:ring-indigo-500"
                                value={url} onChange={e => setUrl(e.target.value)}
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit" disabled={loading}
                                className="w-full px-8 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center transition-colors shadow-sm"
                            >
                                <Search className="w-5 h-5 mr-2" />
                                {loading ? t('admin.crawler.processing') : t('admin.crawler.startCrawl')}
                            </button>
                        </div>
                    </form>

                    {result && (
                        <div className={`mt-8 p-4 rounded-lg flex items-start space-x-3 ${result.success ? 'bg-green-50' : 'bg-red-50'}`}>
                            {result.success ? <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" /> : <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />}
                            <div>
                                <h3 className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                                    {result.success ? t('admin.crawler.statusLabel.SUCCESS') : t('admin.crawler.statusLabel.ERROR')}
                                </h3>
                                <p className={`text-sm mt-1 ${result.success ? 'text-green-700' : 'text-red-700'}`}>{result.msg}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Console Log Panel */}
                <div className="bg-gray-900 rounded-2xl shadow-xl border border-gray-800 overflow-hidden flex flex-col" style={{ height: '600px' }}>
                    <div className="bg-gray-950 px-4 py-3 border-b border-gray-800 flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-gray-400">
                            <Terminal className="w-4 h-4" />
                            <span className="text-sm font-mono tracking-wide">Crawler Audit Log</span>
                        </div>
                        {loading && (
                            <span className="flex items-center text-xs font-mono text-indigo-400">
                                <span className="relative flex h-2 w-2 mr-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                </span>
                                Streaming...
                            </span>
                        )}
                    </div>
                    
                    <div className="p-4 flex-1 overflow-y-auto font-mono text-sm space-y-2">
                        {logs.length === 0 && !loading && (
                            <div className="text-gray-600 italic mt-4 text-center">{t('admin.crawler.waitingTask')}</div>
                        )}
                        
                        {logs.map((log, index) => {
                            let colorClass = "text-gray-300";
                            if (log.level === "ERROR") colorClass = "text-red-400 font-bold";
                            if (log.level === "WARN") colorClass = "text-yellow-400";
                            if (log.level === "SUCCESS") colorClass = "text-green-400 font-bold";
                            
                            return (
                                <div key={index} className={`leading-relaxed break-all ${colorClass}`}>
                                    <span className="text-gray-600 text-xs mr-3">[{new Date().toLocaleTimeString()}]</span>
                                    {log.msg}
                                </div>
                            );
                        })}
                        
                        <div ref={logsEndRef} />
                    </div>
                </div>

            </main>
        </div>
    );
}
