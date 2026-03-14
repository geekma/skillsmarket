"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Settings, Save, AlertCircle, CheckCircle2, Bot, Globe,
    Megaphone, Info, Copyright, FileText, Edit, Home,
    Layout, MessageSquare, Languages, Plus, Trash2, Wand2,
    ChevronDown, ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

type TabType = 'general' | 'languages' | 'ai' | 'pages' | 'footer';

interface Language {
    code: string;
    name: string;
    flag: string;
}

export default function AdminSettings() {
    const { t, i18n } = useTranslation();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [activeTab, setActiveTab] = useState<TabType>('general');

    const [languages, setLanguages] = useState<Language[]>([]);
    const [formData, setFormData] = useState<any>({});
    const [sitePages, setSitePages] = useState<any[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [settingsRes, pagesRes] = await Promise.all([
                fetch('/api/admin/settings'),
                fetch('/api/admin/pages')
            ]);

            if (settingsRes.ok) {
                const data = await settingsRes.json();
                setFormData(data);

                if (data.supported_languages) {
                    try {
                        setLanguages(JSON.parse(data.supported_languages));
                    } catch (e) {
                        setLanguages([{ code: 'en', name: 'English', flag: 'us' }, { code: 'zh', name: '简体中文', flag: 'cn' }]);
                    }
                } else {
                    setLanguages([{ code: 'en', name: 'English', flag: 'us' }, { code: 'zh', name: '简体中文', flag: 'cn' }]);
                }
            }

            if (pagesRes.ok) {
                const data = await pagesRes.json();
                // Parse translations if they are stringified
                const parsedPages = data.map((p: any) => ({
                    ...p,
                    translations: typeof p.translations === 'string' ? JSON.parse(p.translations || '{}') : (p.translations || {})
                }));
                setSitePages(parsedPages);
            }
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTranslate = async (text: string, targetLang: string, field: string, index?: number, isPage: boolean = false) => {
        if (!text) return;
        try {
            const res = await fetch('/api/admin/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, targetLang })
            });
            if (res.ok) {
                const data = await res.json();
                if (isPage && index !== undefined) {
                    const newPages = [...sitePages];
                    const page = newPages[index];
                    if (!page.translations) page.translations = {};
                    if (!page.translations[targetLang]) page.translations[targetLang] = {};
                    page.translations[targetLang][field] = data.translatedText;
                    setSitePages(newPages);
                } else {
                    setFormData({ ...formData, [`${field}_${targetLang}`]: data.translatedText });
                }
            }
        } catch (error) {
            console.error('Translation failed:', error);
        }
    };

    const addLanguage = () => {
        setLanguages([...languages, { code: '', name: '', flag: '' }]);
    };

    const updateLanguage = (index: number, field: keyof Language, value: string) => {
        const newLangs = [...languages];
        newLangs[index][field] = value;
        setLanguages(newLangs);
    };

    const [translatingLangs, setTranslatingLangs] = useState<Record<string, boolean>>({});

    const handleForceTranslate = async (langCode: string) => {
        if (!langCode) return;
        setTranslatingLangs({ ...translatingLangs, [langCode]: true });
        setMessage({ type: '', text: '' });

        try {
            const res = await fetch('/api/admin/translate/all', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: langCode })
            });

            if (res.ok) {
                setMessage({ type: 'success', text: `Successfully generated translation for ${langCode}` });
            } else {
                const data = await res.json();
                throw new Error(data.error || 'Translation failed');
            }
        } catch (error: any) {
            console.error('Manual translation failed:', error);
            setMessage({ type: 'error', text: `Translation failed: ${error.message}` });
        } finally {
            setTranslatingLangs({ ...translatingLangs, [langCode]: false });
            setTimeout(() => setMessage({ type: '', text: '' }), 5000);
        }
    };

    const removeLanguage = (index: number) => {
        setLanguages(languages.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            // Save settings
            const settingsToSave = {
                ...formData,
                supported_languages: JSON.stringify(languages)
            };

            const settingsRes = await fetch('/api/admin/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settingsToSave)
            });

            if (!settingsRes.ok) throw new Error('Settings save failed');

            // Save each site page
            const pagePromises = sitePages.map(page =>
                fetch(`/api/admin/pages/${page.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...page,
                        translations: JSON.stringify(page.translations)
                    })
                })
            );

            const pageResults = await Promise.all(pagePromises);
            if (pageResults.some(res => !res.ok)) throw new Error('Some pages failed to save');

            setMessage({ type: 'success', text: t('admin.settings.saveSuccess', 'Settings saved successfully') });
        } catch (error) {
            console.error('Save failed:', error);
            setMessage({ type: 'error', text: t('admin.settings.saveError', 'Failed to save settings') });
        } finally {
            setSaving(false);
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">{t('admin.common.loading')}</div>;
    }

    const tabs = [
        { id: 'general', label: t('admin.settings.tabs.general'), icon: Settings },
        { id: 'languages', label: t('admin.settings.tabs.languages'), icon: Languages },
        { id: 'ai', label: t('admin.settings.tabs.ai'), icon: Bot },
        { id: 'pages', label: t('admin.settings.tabs.pages'), icon: FileText },
        { id: 'footer', label: t('admin.settings.tabs.footer'), icon: Layout },
    ];

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Settings className="w-6 h-6 text-indigo-600" /> {t('admin.nav.settings')}
                </h1>
                <p className="text-gray-500 text-sm mt-1">{t('admin.settings.settingsDesc')}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row min-h-[600px]">
                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 bg-gray-50 border-r border-gray-100 p-4">
                    <nav className="space-y-1">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as TabType)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeTab === tab.id
                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                            : 'text-gray-600 hover:bg-white hover:text-indigo-600'
                                        }`}
                                >
                                    <Icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-white' : 'text-gray-400'}`} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 flex flex-col">
                    <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
                        <div className="p-6 md:p-8 flex-1 overflow-y-auto">

                            {/* General Section */}
                            {activeTab === 'general' && (
                                <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    {/* Logo */}
                                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6 border-b border-gray-100 pb-2">
                                            <Globe className="w-5 h-5 text-indigo-500" /> {t('admin.settings.siteInfo')}
                                        </h2>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('admin.settings.labels.siteLogo')}</label>
                                            <input
                                                type="text"
                                                value={formData.site_logo || ''}
                                                onChange={e => setFormData({ ...formData, site_logo: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                placeholder="⚡ or https://example.com/logo.png"
                                            />
                                        </div>
                                    </div>

                                    {/* Dynamic Fields for Each Language */}
                                    {languages.map((lang) => (
                                        <div key={lang.code} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-6">
                                            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                                    <span className={`fi fi-${lang.flag} rounded-sm w-5 h-4 shadow-sm`}></span>
                                                    {lang.name} ({lang.code.toUpperCase()})
                                                </h3>
                                                {lang.code !== 'en' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            handleTranslate(formData.site_name_en, lang.code, 'site_name');
                                                            handleTranslate(formData.site_slogan_en, lang.code, 'site_slogan');
                                                            handleTranslate(formData.home_slogan_en, lang.code, 'home_slogan');
                                                            handleTranslate(formData.home_slogan_highlight_en, lang.code, 'home_slogan_highlight');
                                                            handleTranslate(formData.home_slogan_sub_en, lang.code, 'home_slogan_sub');
                                                        }}
                                                        className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors font-medium border border-indigo-100"
                                                    >
                                                        <Wand2 className="w-3.5 h-3.5" /> {t('admin.settings.labels.autoFill')}
                                                    </button>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.siteName', { lng: lang.code })}</label>
                                                    <input
                                                        type="text"
                                                        value={formData[`site_name_${lang.code}`] || ''}
                                                        onChange={e => setFormData({ ...formData, [`site_name_${lang.code}`]: e.target.value })}
                                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.headerSlogan', { lng: lang.code })}</label>
                                                    <input
                                                        type="text"
                                                        value={formData[`site_slogan_${lang.code}`] || ''}
                                                        onChange={e => setFormData({ ...formData, [`site_slogan_${lang.code}`]: e.target.value })}
                                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.homeSloganBase', { lng: lang.code })}</label>
                                                    <input
                                                        type="text"
                                                        value={formData[`home_slogan_${lang.code}`] || ''}
                                                        onChange={e => setFormData({ ...formData, [`home_slogan_${lang.code}`]: e.target.value })}
                                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.homeSloganHighlight', { lng: lang.code })}</label>
                                                    <input
                                                        type="text"
                                                        value={formData[`home_slogan_highlight_${lang.code}`] || ''}
                                                        onChange={e => setFormData({ ...formData, [`home_slogan_highlight_${lang.code}`]: e.target.value })}
                                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                    />
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.homeSloganSub', { lng: lang.code })}</label>
                                                    <textarea
                                                        value={formData[`home_slogan_sub_${lang.code}`] || ''}
                                                        onChange={e => setFormData({ ...formData, [`home_slogan_sub_${lang.code}`]: e.target.value })}
                                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                        rows={2}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Languages Section */}
                            {activeTab === 'languages' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <div>
                                        <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-2">
                                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                                <Languages className="w-5 h-5 text-indigo-500" /> {t('admin.settings.labels.supportedLanguages', 'Supported Languages')}
                                            </h2>
                                            <button
                                                type="button"
                                                onClick={addLanguage}
                                                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                                            >
                                                <Plus className="w-4 h-4" /> {t('admin.settings.labels.addLanguage')}
                                            </button>
                                        </div>

                                        <div className="space-y-4">
                                            {languages.map((lang, index) => (
                                                <div key={index} className="flex flex-col md:flex-row gap-4 p-4 bg-gray-50 border border-gray-200 rounded-2xl items-end md:items-center">
                                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                                                        <div>
                                                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t('admin.settings.labels.languageCode')}</label>
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="text"
                                                                    value={lang.code}
                                                                    placeholder="en, zh, jp, fr..."
                                                                    onChange={e => updateLanguage(index, 'code', e.target.value.toLowerCase())}
                                                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                                />
                                                                {lang.code && lang.code !== 'en' && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleForceTranslate(lang.code)}
                                                                        disabled={translatingLangs[lang.code]}
                                                                        className={`p-2 rounded-lg transition-all border ${translatingLangs[lang.code]
                                                                                ? 'bg-gray-100 text-gray-400 border-gray-100'
                                                                                : 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100'
                                                                            }`}
                                                                        title="Force AI Translate common.json"
                                                                    >
                                                                        <Wand2 className={`w-4 h-4 ${translatingLangs[lang.code] ? 'animate-spin' : ''}`} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t('admin.settings.labels.displayName')}</label>
                                                            <input
                                                                type="text"
                                                                value={lang.name}
                                                                placeholder="English, 日本語..."
                                                                onChange={e => updateLanguage(index, 'name', e.target.value)}
                                                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t('admin.settings.labels.flagCode')}</label>
                                                            <div className="flex items-center gap-2">
                                                                <span className={`fi fi-${lang.flag || 'xx'} w-6 h-4 rounded-sm shadow-sm border border-gray-200`}></span>
                                                                <input
                                                                    type="text"
                                                                    value={lang.flag}
                                                                    placeholder="us, cn, jp, fr..."
                                                                    onChange={e => updateLanguage(index, 'flag', e.target.value.toLowerCase())}
                                                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeLanguage(index)}
                                                        className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                                        title="Remove Language"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            ))}
                                            {languages.length === 0 && (
                                                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                                                    <Languages className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                                    <p className="text-gray-500">No languages added yet.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* AI Section */}
                            {activeTab === 'ai' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6 border-b border-gray-100 pb-2">
                                            <Bot className="w-5 h-5 text-indigo-500" /> {t('admin.settings.aiSettings')}
                                        </h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.apiKey', 'API Key')}</label>
                                                <input
                                                    type="password"
                                                    value={formData.ai_api_key || ''}
                                                    onChange={e => setFormData({ ...formData, ai_api_key: e.target.value })}
                                                    placeholder="sk-..."
                                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.baseUrl', 'Base URL')}</label>
                                                <input
                                                    type="text"
                                                    value={formData.ai_base_url || ''}
                                                    onChange={e => setFormData({ ...formData, ai_base_url: e.target.value })}
                                                    placeholder="https://api.openai.com/v1"
                                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                />
                                                <p className="mt-1 text-[10px] text-gray-400">
                                                    Supports: Domain (api.openai.com), Versioned (api/v1, api/v3), or Full (chat/completions).
                                                </p>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.modelName', 'Model Id')}</label>
                                                <input
                                                    type="text"
                                                    value={formData.ai_model || ''}
                                                    onChange={e => setFormData({ ...formData, ai_model: e.target.value })}
                                                    placeholder="gpt-4o / claude-3-5-sonnet"
                                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Pages Section */}
                            {activeTab === 'pages' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6 border-b border-gray-100 pb-2">
                                            <FileText className="w-5 h-5 text-indigo-500" /> {t('admin.settings.sitePages', 'Site Pages')}
                                        </h2>

                                        <div className="space-y-8">
                                            {sitePages.map((page, index) => (
                                                <div key={page.id} className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                                                    <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-3">
                                                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded text-xs uppercase font-mono">{page.slug}</span>
                                                            {page.translations?.en?.title || page.title}
                                                        </h3>
                                                    </div>

                                                    <div className="space-y-8">
                                                        {languages.map(lang => (
                                                            <div key={lang.code} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-2 font-bold text-sm text-gray-700">
                                                                        <span className={`fi fi-${lang.flag} rounded-sm w-4 h-3`}></span>
                                                                        {lang.name} ({lang.code.toUpperCase()})
                                                                    </div>
                                                                    {lang.code !== 'en' && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={async () => {
                                                                                await handleTranslate(page.title || page.translations?.en?.title, lang.code, 'title', index, true);
                                                                                await handleTranslate(page.contentEn || page.translations?.en?.content, lang.code, 'content', index, true);
                                                                            }}
                                                                            className="text-xs flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 transition-colors"
                                                                        >
                                                                            <Wand2 className="w-3 h-3" /> {t('admin.settings.labels.autoFill')}
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                <div className="grid grid-cols-1 gap-4">
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">{t('admin.settings.labels.pageTitle', { lng: lang.code })}</label>
                                                                        <input
                                                                            type="text"
                                                                            value={page.translations?.[lang.code]?.title || (lang.code === 'en' ? page.title : (lang.code === 'zh' ? page.titleZh : ''))}
                                                                            onChange={e => {
                                                                                const newPages = [...sitePages];
                                                                                if (!newPages[index].translations) newPages[index].translations = {};
                                                                                if (!newPages[index].translations[lang.code]) newPages[index].translations[lang.code] = {};
                                                                                newPages[index].translations[lang.code].title = e.target.value;
                                                                                setSitePages(newPages);
                                                                            }}
                                                                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                                        />
                                                                    </div>
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">{t('admin.settings.labels.pageContent', { lng: lang.code })}</label>
                                                                        <textarea
                                                                            value={page.translations?.[lang.code]?.content || (lang.code === 'en' ? page.contentEn : (lang.code === 'zh' ? page.contentZh : ''))}
                                                                            onChange={e => {
                                                                                const newPages = [...sitePages];
                                                                                if (!newPages[index].translations) newPages[index].translations = {};
                                                                                if (!newPages[index].translations[lang.code]) newPages[index].translations[lang.code] = {};
                                                                                newPages[index].translations[lang.code].content = e.target.value;
                                                                                setSitePages(newPages);
                                                                            }}
                                                                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                                            rows={4}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Footer Section */}
                            {activeTab === 'footer' && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6 border-b border-gray-100 pb-2">
                                            <Layout className="w-5 h-5 text-indigo-500" /> {t('admin.settings.labels.siteFooter')}
                                        </h2>

                                        <div className="space-y-12">
                                            {languages.map(lang => (
                                                <div key={lang.code} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-6">
                                                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                                                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                                            <span className={`fi fi-${lang.flag} rounded-sm w-5 h-4 shadow-sm`}></span>
                                                            {lang.name} ({lang.code.toUpperCase()})
                                                        </h3>
                                                        {lang.code !== 'en' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    handleTranslate(formData.footer_desc_en, lang.code, 'footer_desc');
                                                                    handleTranslate(formData.copyright_en, lang.code, 'copyright');
                                                                }}
                                                                className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors font-medium border border-indigo-100"
                                                            >
                                                                <Wand2 className="w-3.5 h-3.5" /> {t('admin.settings.labels.autoFill')}
                                                            </button>
                                                        )}
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-6">
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.footerDesc', { lng: lang.code })}</label>
                                                            <textarea
                                                                value={formData[`footer_desc_${lang.code}`] || ''}
                                                                onChange={e => setFormData({ ...formData, [`footer_desc_${lang.code}`]: e.target.value })}
                                                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                                rows={3}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.settings.labels.copyrightText', { lng: lang.code })}</label>
                                                            <input
                                                                type="text"
                                                                value={formData[`copyright_${lang.code}`] || ''}
                                                                onChange={e => setFormData({ ...formData, [`copyright_${lang.code}`]: e.target.value })}
                                                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* Sticky Action Bar */}
                        <div className="bg-gray-50/80 backdrop-blur-sm px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                            <div className="flex items-center h-8">
                                {message.type === 'success' && (
                                    <span className="flex items-center text-green-600 text-sm font-medium animate-in fade-in zoom-in duration-300">
                                        <CheckCircle2 className="w-4 h-4 mr-1.5" /> {message.text}
                                    </span>
                                )}
                                {message.type === 'error' && (
                                    <span className="flex items-center text-red-600 text-sm font-medium animate-in shake duration-300">
                                        <AlertCircle className="w-4 h-4 mr-1.5" /> {message.text}
                                    </span>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center justify-center gap-2 px-8 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 active:scale-95 disabled:opacity-50"
                            >
                                <Save className="w-5 h-5" /> {saving ? t('admin.settings.saving', 'Saving...') : t('admin.settings.saveChanges', 'Save Changes')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
