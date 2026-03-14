"use client";

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import CategoryTags from '@/components/CategoryTags';
import { useSiteSettings } from '@/components/SiteSettingsProvider';
import McpGrid from '@/components/McpGrid';
import SkillCard from '@/components/SkillCard';
import WorkflowRecipes from '@/components/WorkflowRecipes';
import { useAppStore } from '@/lib/store';
import { CategoryType, McpServerType, WorkflowRecipeType } from '@/types';
import { Sparkles, Puzzle, Layers, ArrowUpDown, TrendingUp, Flame, Shield, ArrowRight, Star, Download } from 'lucide-react';
import { Suspense } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

type SortBy = 'stars' | 'downloads' | 'views' | 'latest';
type SecurityFilter = '' | 'GREEN' | 'YELLOW' | 'RED';

function HomeContent() {
  const { searchQuery, setSearchQuery, selectedCategoryId, setSelectedCategoryId } = useAppStore();
  const { t, i18n } = useTranslation();
  const { tSite } = useSiteSettings();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [mcps, setMcps] = useState<McpServerType[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowRecipeType[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortBy>('stars');
  const [securityFilter, setSecurityFilter] = useState<SecurityFilter>('');
  const [hotSkills, setHotSkills] = useState<any[]>([]);
  const [hotMcps, setHotMcps] = useState<McpServerType[]>([]);

  const urlTab = searchParams.get('tab');
  const urlCategory = searchParams.get('category');
  const [activeTab, setActiveTab] = useState<'workflows' | 'mcp' | 'skills'>(
    (urlTab === 'skills' || urlTab === 'mcp' || urlTab === 'workflows') ? urlTab : 'mcp'
  );

  // Init category from URL
  useEffect(() => {
    if (urlCategory) setSelectedCategoryId(urlCategory);
  }, [urlCategory, setSelectedCategoryId]);

  const switchTab = useCallback((tab: 'workflows' | 'mcp' | 'skills') => {
    setActiveTab(tab);
    setSelectedCategoryId(null);
    router.replace('/?tab=' + tab, { scroll: false });
  }, [router, setSelectedCategoryId]);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'skills' || t === 'mcp' || t === 'workflows') setActiveTab(t);
  }, [searchParams]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [catRes, wfRes, hotSkillRes, hotMcpRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/workflows'),
          fetch('/api/skills?sort=downloads&limit=5'),
          fetch('/api/mcps?sort=stars&limit=5'),
        ]);
        if (catRes.ok) setCategories(await catRes.json());
        if (wfRes.ok) setWorkflows(await wfRes.json());
        if (hotSkillRes.ok) setHotSkills(await hotSkillRes.json());
        if (hotMcpRes.ok) setHotMcps(await hotMcpRes.json());
      } catch (e) { console.error(e); }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (activeTab !== 'mcp') return;
    setLoading(true);
    const fetchMcps = async () => {
      try {
        const p = new URLSearchParams();
        if (searchQuery) p.append('search', searchQuery);
        if (selectedCategoryId) p.append('categoryId', selectedCategoryId);
        p.append('sort', sortBy);
        if (securityFilter) p.append('security', securityFilter);
        const res = await fetch("/api/mcps?" + p.toString());
        if (res.ok) setMcps(await res.json());
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    const timer = setTimeout(fetchMcps, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategoryId, activeTab, sortBy, securityFilter]);

  useEffect(() => {
    if (activeTab !== 'skills') return;
    setLoading(true);
    const fetchSkills = async () => {
      try {
        const p = new URLSearchParams();
        if (searchQuery) p.append('search', searchQuery);
        if (selectedCategoryId) p.append('categoryId', selectedCategoryId);
        p.append('sort', sortBy);
        if (securityFilter) p.append('security', securityFilter);
        const res = await fetch("/api/skills?" + p.toString());
        if (res.ok) setSkills(await res.json());
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    const timer = setTimeout(fetchSkills, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategoryId, activeTab, sortBy, securityFilter]);

  const tabClass = (tab: string, active: boolean) =>
    "px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 " +
    (active
      ? (tab === 'mcp' ? 'bg-blue-600 text-white shadow-sm' : tab === 'skills' ? 'bg-violet-600 text-white shadow-sm' : 'bg-indigo-600 text-white shadow-sm')
      : 'text-gray-500 hover:bg-gray-100');

  const sortBtnClass = (s: SortBy) =>
    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all " +
    (sortBy === s ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100');

  const secBtnClass = (s: SecurityFilter) =>
    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all " +
    (securityFilter === s ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100');

  return (
    <div className="max-w-7xl mx-auto px-4">
      {/* ===== HERO: Slogan + Hot Lists merged ===== */}
      <div className="pt-8 pb-4">
        <div className="bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] rounded-3xl p-6 md:p-8 text-white overflow-hidden relative">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <div className="text-center mb-6">
              <h1 className="text-2xl md:text-3xl font-extrabold mb-2">
                {tSite('home_slogan')}{' '}
                <span className="bg-gradient-to-r from-blue-400 to-violet-400 text-transparent bg-clip-text">
                  {tSite('home_slogan_highlight')}
                </span>
              </h1>
              <p className="text-blue-200/80 text-sm">{tSite('home_slogan_sub')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Hot Skills */}
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <span className="font-bold text-sm">{mounted ? t('hero.trendingSkills') : ''}</span>
                    <span className="text-[9px] bg-orange-500/20 text-orange-300 px-1.5 py-0.5 rounded-full font-bold">HOT</span>
                  </div>
                  <Link href="/?tab=skills" className="text-[11px] text-blue-300 hover:text-white flex items-center gap-0.5">
                    {mounted ? t('hero.more') : ''} <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="space-y-2">
                  {hotSkills.map((skill: any, idx: number) => (
                    <Link key={skill.id} href={"/skill/" + skill.slug} className="flex items-center gap-2.5 group py-1">
                      <span className={"w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 " +
                        (idx === 0 ? 'bg-gradient-to-r from-orange-400 to-red-400 text-white' :
                          idx === 1 ? 'bg-orange-500/30 text-orange-300' : 'bg-white/10 text-white/60')}>
                        {idx + 1}
                      </span>
                      <span className="flex-grow text-sm text-white/90 group-hover:text-white truncate">{skill.name}</span>
                      <span className="text-[10px] text-white/40 shrink-0 flex items-center gap-0.5"><Download className="w-3 h-3" />{skill.downloads >= 1000 ? (skill.downloads / 1000).toFixed(1) + 'k' : skill.downloads}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Hot MCPs */}
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                    <span className="font-bold text-sm">{mounted ? t('hero.popularMcps') : ''}</span>
                    <span className="text-[9px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded-full font-bold">TOP</span>
                  </div>
                  <Link href="/?tab=mcp" className="text-[11px] text-blue-300 hover:text-white flex items-center gap-0.5">
                    {mounted ? t('hero.more') : ''} <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="space-y-2">
                  {hotMcps.map((mcp: any, idx: number) => (
                    <Link key={mcp.id} href={"/mcp/" + mcp.slug} className="flex items-center gap-2.5 group py-1">
                      <span className={"w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 " +
                        (idx === 0 ? 'bg-gradient-to-r from-blue-400 to-indigo-400 text-white' :
                          idx === 1 ? 'bg-blue-500/30 text-blue-300' : 'bg-white/10 text-white/60')}>
                        {idx + 1}
                      </span>
                      <span className="flex-grow text-sm text-white/90 group-hover:text-white truncate">{mcp.name}</span>
                      <span className="text-[10px] text-white/40 shrink-0 flex items-center gap-0.5"><Star className="w-3 h-3" />{mcp.stars >= 1000 ? (mcp.stars / 1000).toFixed(1) + 'k' : mcp.stars}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-center gap-2 mb-2 mt-4">
        <button onClick={() => switchTab('workflows')} className={tabClass('workflows', activeTab === 'workflows')}>
          <Layers className="w-4 h-4" /> {mounted ? t('tabs.workflows') : ''}
        </button>
        <button onClick={() => switchTab('mcp')} className={tabClass('mcp', activeTab === 'mcp')}>
          <Sparkles className="w-4 h-4" /> {mounted ? t('tabs.mcp') : ''}
        </button>
        <button onClick={() => switchTab('skills')} className={tabClass('skills', activeTab === 'skills')}>
          <Puzzle className="w-4 h-4" /> {mounted ? t('tabs.skills') : ''}
        </button>
      </div>

      {(activeTab === 'mcp' || activeTab === 'skills') && (
        <>
          <CategoryTags categories={categories} selectedId={selectedCategoryId} onSelect={setSelectedCategoryId} />
          <div className="flex flex-wrap items-center gap-2 mb-4 justify-center">
            <div className="flex items-center gap-1 mr-3">
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-400 mr-1">{mounted ? t('sort.label') : ''}:</span>
              <button onClick={() => setSortBy('latest')} className={sortBtnClass('latest')}>🕒 Latest</button>
              <button onClick={() => setSortBy('stars')} className={sortBtnClass('stars')}>⭐ Stars</button>
              <button onClick={() => setSortBy('downloads')} className={sortBtnClass('downloads')}>↓ {mounted ? t('sort.downloads') : ''}</button>
              <button onClick={() => setSortBy('views')} className={sortBtnClass('views')}>👁 {mounted ? t('sort.views') : ''}</button>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-gray-400" />
              <button onClick={() => setSecurityFilter('')} className={secBtnClass('')}>{mounted ? t('filter.all') : ''}</button>
              <button onClick={() => setSecurityFilter('GREEN')} className={secBtnClass('GREEN')}>🟢</button>
              <button onClick={() => setSecurityFilter('YELLOW')} className={secBtnClass('YELLOW')}>🟡</button>
              <button onClick={() => setSecurityFilter('RED')} className={secBtnClass('RED')}>🔴</button>
            </div>
          </div>
        </>
      )}

      <div className="pb-12">
        {activeTab === 'workflows' && <WorkflowRecipes workflows={workflows} mode="noob" />}
        {activeTab === 'mcp' && <McpGrid mcps={mcps} mode="noob" loading={loading} />}
        {activeTab === 'skills' && (
          loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse">
              {[1, 2, 3, 4].map(i => <div key={i} className="bg-white rounded-2xl h-48 border border-gray-100" />)}
            </div>
          ) : skills.length === 0 ? (
            <div className="text-center py-20">
              <h3 className="text-lg font-medium text-gray-900">{mounted ? t('common.noSkills') : ''}</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {skills.map((skill: any) => <SkillCard key={skill.id} skill={skill} mode="noob" />)}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-400">Loading...</div>}>
      <HomeContent />
    </Suspense>
  );
}
