"use client";

import { Download, Star, ShieldCheck, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { getTranslatedContent } from '@/lib/get-translated';

interface SkillItem {
    id: string;
    name: string;
    slug: string;
    description: string;
    descriptionZh: string;
    summaryZh: string | null;
    githubUrl: string | null;
    downloadUrl: string | null;
    author: string | null;
    version: string | null;
    stars: number;
    downloads: number;
    securityLevel: string;
    translations?: string | null;
    categories: { category: { id?: string; name: string; nameZh: string; translations?: string | null } }[];
}

interface SkillCardProps {
    skill: SkillItem;
    mode: 'geek' | 'noob';
}

export default function SkillCard({ skill, mode }: SkillCardProps) {
    const router = useRouter();
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language;
    const isSafe = skill.securityLevel === 'GREEN';

    const name = skill.name;
    const description = getTranslatedContent(skill.translations, currentLang, 'description', skill.description);

    return (
        <div 
            onClick={() => router.push("/skill/" + skill.slug)} 
            className="group block cursor-pointer transition-all duration-300"
        >
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                            {name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 text-sm leading-tight group-hover:text-violet-600 transition-colors">{name}</h3>
                            <p className="text-xs text-gray-400">{skill.author || 'Community'}</p>
                        </div>
                    </div>
                    {isSafe
                        ? <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                        : <ShieldAlert className="w-4 h-4 text-yellow-500 shrink-0" />
                    }
                </div>
                <p className="text-gray-600 text-xs leading-relaxed line-clamp-2 flex-grow mb-4">
                    {description}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                    <div className="flex items-center space-x-3 text-xs text-gray-400">
                        {skill.version && <span className="font-mono">v{skill.version}</span>}
                        <span className="flex items-center"><Star className="w-3 h-3 mr-0.5 fill-amber-400 text-amber-400" />{skill.stars}</span>
                        <span className="flex items-center"><Download className="w-3 h-3 mr-0.5" />{skill.downloads}</span>
                    </div>
                    <span className="inline-flex items-center px-3 py-1.5 bg-violet-600 text-white text-xs font-semibold rounded-lg">
                        {t('common.details')}
                    </span>
                </div>
            </div>
        </div>
    );
}
