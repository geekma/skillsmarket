"use client";

import { McpServerType } from '@/types';
import McpCard from './McpCard';
import { useTranslation } from 'react-i18next';

interface McpGridProps {
    mcps: McpServerType[];
    mode: 'geek' | 'noob';
    loading?: boolean;
}

export default function McpGrid({ mcps, mode, loading }: McpGridProps) {
    const { t } = useTranslation();

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                    <div key={i} className="bg-white rounded-2xl h-48 border border-gray-100 bg-gray-50"></div>
                ))}
            </div>
        );
    }

    if (mcps.length === 0) {
        return (
            <div className="text-center py-20">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <span className="text-2xl">🔍</span>
                </div>
                <h3 className="text-lg font-medium text-gray-900">{t('common.noMcps')}</h3>
                <p className="text-gray-500 mt-2">{t('common.noMcpsSub')}</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mcps.map((mcp) => (
                <McpCard key={mcp.id} mcp={mcp} mode={mode} />
            ))}
        </div>
    );
}
