"use client";

import { McpServerType } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Star, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getTranslatedContent } from '@/lib/get-translated';

interface McpCardProps {
  mcp: McpServerType;
  mode: 'geek' | 'noob';
}

export default function McpCard({ mcp, mode }: McpCardProps) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const isSafe = mcp.securityLevel === 'GREEN';
  const starsDisplay = mcp.stars >= 1000 ? (mcp.stars / 1000).toFixed(1) + "k" : String(mcp.stars);

  const securityBadgeClass = "flex items-center space-x-1 text-xs font-medium px-2 py-1 rounded-md " +
    (isSafe ? 'text-green-600 bg-green-50' : mcp.securityLevel === 'RED' ? 'text-red-600 bg-red-50' : 'text-yellow-600 bg-yellow-50');

  const name = mcp.name;
  const description = getTranslatedContent(mcp.translations, currentLang, 'description', mcp.description);

  return (
    <div 
      onClick={() => router.push("/mcp/" + mcp.slug)} 
      className="group block cursor-pointer transition-all duration-300"
    >
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center shrink-0">
              {mcp.logoUrl ? (
                <img src={mcp.logoUrl} alt={name} className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                  {name.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">{name}</h3>
              <p className="text-xs text-gray-400 font-mono mt-0.5">{mcp.author}</p>
            </div>
          </div>
          <div className="flex items-center space-x-1 text-amber-500 bg-amber-50 px-2 py-1 rounded-full text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{starsDisplay}</span>
          </div>
        </div>
        <div className="flex-grow">
          <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
            {description}
          </p>
        </div>
        <div className="mt-5 pt-4 border-t border-gray-50 flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {mcp.categories.map((c, idx) => (
              <Link key={idx} href={"/?tab=mcp&category=" + c.category.id}
                className="inline-block px-2 py-1 bg-blue-50 text-blue-600 text-[10px] rounded font-semibold hover:bg-blue-100 transition-colors"
                onClick={(e) => e.stopPropagation()}>
                {getTranslatedContent(c.category.translations, currentLang, 'name', c.category.name)}
              </Link>
            ))}
          </div>
          <div className={securityBadgeClass} title={getTranslatedContent(mcp.translations, currentLang, 'securityNote', mcp.securityNote || '')}>
            {isSafe ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
            <span>{isSafe ? t('common.safe') : t('common.review')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
