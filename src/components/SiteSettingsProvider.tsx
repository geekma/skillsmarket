"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export interface Language {
    code: string;
    name: string;
    flag: string;
}

interface SiteSettings {
    [key: string]: string; // Allow dynamic keys like site_name_ja, site_name_fr
}

interface SiteSettingsContextType {
    settings: SiteSettings;
    tSite: (key: string) => string;
    loading: boolean;
    languages: Language[];
}

const defaultLanguages: Language[] = [
    { code: 'en', name: 'English', flag: 'us' },
    { code: 'zh', name: '简体中文', flag: 'cn' }
];

const defaultSettings: any = {
    site_name_en: 'AI Superpower Market',
    site_name_zh: 'AI 超能力市场',
    site_logo: '⚡',
    site_slogan_en: 'The AI Superpower Market for everyone.',
    site_slogan_zh: '属于每个人的 AI 超能力市场。',
    home_slogan_en: 'The',
    home_slogan_zh: '属于',
    home_slogan_highlight_en: 'AI Superpower Market',
    home_slogan_highlight_zh: '每个人的 AI 超能力市场',
    home_slogan_sub_en: 'MCP Servers + Agent Skills + SOP Workflows. Superpower your AI in one place.',
    home_slogan_sub_zh: 'MCP + Skills + 工作流，一站式为你的 AI 赋能。',
    footer_desc_en: 'The AI Superpower Marketplace. MCP + Skills + Workflows in one place.',
    footer_desc_zh: '属于每个人的 AI 超能力市场。MCP + Skills + 工作流，一站式为你的 AI 赋能。',
    copyright_en: '© 2026 AI Superpower Market — Built for every AI user.',
    copyright_zh: '© 2026 AI 超能力市场 — Built for every AI user.'
};

const SiteSettingsContext = createContext<SiteSettingsContextType>({
    settings: defaultSettings,
    tSite: () => '',
    loading: true,
    languages: defaultLanguages
});

export const useSiteSettings = () => useContext(SiteSettingsContext);

export default function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
    const [languages, setLanguages] = useState<Language[]>(defaultLanguages);
    const [loading, setLoading] = useState(true);
    const { i18n } = useTranslation();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [settingsRes, langsRes] = await Promise.all([
                    fetch('/api/settings'),
                    fetch('/api/languages')
                ]);

                if (settingsRes.ok) {
                    const data = await settingsRes.json();
                    setSettings(prev => ({ ...prev, ...data }));
                }

                if (langsRes.ok) {
                    const data = await langsRes.json();
                    setLanguages(data);
                }
            } catch (error) {
                console.error('Failed to fetch site data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const tSite = (key: string) => {
        const lang = i18n.language || 'en';
        // Map abstract keys to specific language keys if needed
        const baseKey = key.replace('_en', '').replace('_zh', '');
        
        // Try specific language first, then fallback to en
        return settings[`${baseKey}_${lang}`] || settings[`${baseKey}_en`] || settings[key] || '';
    };

    return (
        <SiteSettingsContext.Provider value={{ settings, tSite, loading, languages }}>
            {children}
        </SiteSettingsContext.Provider>
    );
}
