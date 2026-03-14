"use client";

import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n';

export default function I18nProvider({ children, locale, resources }: { children: React.ReactNode, locale: string, resources?: any }) {
    // Ensure i18n is initialized with the correct language on both server and client
    if (i18n.language !== locale) {
        i18n.changeLanguage(locale);
    }

    // Add resources if provided (usually from server-side loading)
    if (resources && Object.keys(resources).length > 0) {
        Object.keys(resources).forEach(lang => {
            Object.keys(resources[lang]).forEach(ns => {
                if (!i18n.hasResourceBundle(lang, ns)) {
                    i18n.addResourceBundle(lang, ns, resources[lang][ns], true, true);
                }
            });
        });
    }

    return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
