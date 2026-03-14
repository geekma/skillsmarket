"use client";

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Search, Bot } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import McpGrid from '@/components/McpGrid';
import SkillCard from '@/components/SkillCard';
import { McpServerType } from '@/types';

function SearchContent() {
    const { t, i18n } = useTranslation();
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';

    const [mcps, setMcps] = useState<McpServerType[]>([]);
    const [skills, setSkills] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiSearched, setAiSearched] = useState(false);
    const [aiError, setAiError] = useState('');

    useEffect(() => {
        if (!query) { setLoading(false); return; }
        setLoading(true);
        setAiSearched(false);
        setAiError('');
        Promise.all([
            fetch('/api/mcps?search=' + encodeURIComponent(query)).then(r => r.ok ? r.json() : []),
            fetch('/api/skills?search=' + encodeURIComponent(query)).then(r => r.ok ? r.json() : []),
        ]).then(([m, s]) => {
            setMcps(m); setSkills(s);
        }).finally(() => setLoading(false));
    }, [query]);

    const handleAiSearch = async () => {
        if (!query) return;
        setAiLoading(true);
        setAiError('');
        setAiSearched(false);
        try {
            const res = await fetch('/api/ai/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query })
            });
            const data = await res.json();
            if (res.ok) {
                setMcps(data.mcps || []);
                setSkills(data.skills || []);
                setAiSearched(true);
            } else {
                setAiError(data.error || t('search.aiFailed'));
            }
        } catch (e) {
            setAiError(t('common.networkError'));
        } finally {
            setAiLoading(false);
        }
    };

    const total = mcps.length + skills.length;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <Link href="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 mb-6 text-sm">
                <ArrowLeft className="w-4 h-4 mr-1" /> {t('common.backHome')}
            </Link>

            <div className="flex items-center gap-3 mb-8">
                <Search className="w-6 h-6 text-gray-400" />
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {t('search.results')}: &quot;{query}&quot;
                        {aiSearched && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800">{t('search.aiEnhanced')}</span>}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        {loading || aiLoading ? t('search.finding') : t('search.foundResults', { count: total })}
                    </p>
                </div>
            </div>

            {!loading && (
                <>
                    {mcps.length > 0 && (
                        <div className="mb-10">
                            <h2 className="text-lg font-bold text-gray-900 mb-4">MCP ({mcps.length})</h2>
                            <McpGrid mcps={mcps} mode="noob" loading={false} />
                        </div>
                    )}
                    {skills.length > 0 && (
                        <div className="mb-10">
                            <h2 className="text-lg font-bold text-gray-900 mb-4">Skills ({skills.length})</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {skills.map((skill: any) => <SkillCard key={skill.id} skill={skill} mode="noob" />)}
                            </div>
                        </div>
                    )}
                    {total === 0 && (
                        <div className="text-center py-20">
                            <div className="text-5xl mb-4">🔍</div>
                            <h3 className="text-lg font-medium text-gray-900">
                                {t('search.noResultsFound')}
                            </h3>
                            <p className="text-gray-500 mt-2">{t('search.tryAi')}</p>
                            
                            {!aiSearched && (
                                <button
                                    onClick={handleAiSearch}
                                    disabled={aiLoading}
                                    className="mt-6 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
                                >
                                    <Bot className="w-5 h-5 mr-2" />
                                    {aiLoading ? t('search.aiThinking') : t('search.askAi')}
                                </button>
                            )}
                            {aiError && <p className="mt-4 text-sm text-red-500">{aiError}</p>}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-400">Loading...</div>}>
            <SearchContent />
        </Suspense>
    );
}
