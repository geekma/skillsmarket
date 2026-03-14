"use client";

import { useTranslation } from 'react-i18next';

// Simple multi-language text component for use in server-rendered pages
export function useLang() {
    const { i18n } = useTranslation();
    return i18n.language?.startsWith('zh') ? 'zh' : 'en';
}

interface LangTextProps {
    zh: string;
    en: string;
    className?: string;
    as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
}

export default function LangText({ zh, en, className, as: Tag = 'span' }: LangTextProps) {
    const { i18n } = useTranslation();
    const isZh = i18n.language?.startsWith('zh');
    return <Tag className={className}>{isZh ? zh : en}</Tag>;
}
