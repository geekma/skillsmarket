"use client";

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSiteSettings } from './SiteSettingsProvider';
import { ChevronDown } from 'lucide-react';

interface LanguageSwitcherProps {
    variant?: 'light' | 'dark';
}

export default function LanguageSwitcher({ variant = 'light' }: LanguageSwitcherProps) {
    const { i18n } = useTranslation();
    const { languages } = useSiteSettings();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const currentLang = languages.find(l => i18n.language?.startsWith(l.code)) || languages[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const changeLang = (code: string) => {
        i18n.changeLanguage(code);
        setIsOpen(false);
    };

    const isDark = variant === 'dark';

    return (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            <button 
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-2 py-1.5 text-sm font-medium rounded-lg transition-colors border border-transparent ${
                    isDark 
                        ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                        : 'text-gray-600 hover:bg-gray-50 hover:border-gray-100'
                }`}
            >
                <span className={`fi fi-${currentLang?.flag} rounded-sm w-4 h-3`}></span>
                <span className="hidden sm:inline">{currentLang?.name}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div 
                    className={`absolute right-0 mt-1.5 w-40 rounded-xl shadow-xl py-1 z-[100] animate-in fade-in zoom-in-95 duration-100 border ${
                        isDark 
                            ? 'bg-gray-800 border-gray-700' 
                            : 'bg-white border-gray-100'
                    }`}
                >
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => changeLang(lang.code)}
                            className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ${
                                i18n.language?.startsWith(lang.code) 
                                    ? (isDark ? 'text-indigo-400 bg-gray-700 font-bold' : 'text-indigo-600 bg-indigo-50/50 font-bold') 
                                    : (isDark ? 'text-gray-300 hover:bg-gray-700 hover:text-white' : 'text-gray-600 hover:bg-gray-50')
                            }`}
                        >
                            <span className={`fi fi-${lang.flag} rounded-sm shadow-sm`}></span>
                            {lang.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
