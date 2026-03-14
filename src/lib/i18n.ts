import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';

// Import flag-icons
import 'flag-icons/css/flag-icons.min.css';

i18n
    .use(HttpBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        fallbackLng: 'en',
        // Support any language that is requested
        defaultNS: 'common',
        ns: ['common'],
        
        // Remove static resources to fetch from backend
        // resources: { ... }

        detection: {
            // Detection priority: localStorage → cookie → navigator → htmlTag
            order: ['localStorage', 'cookie', 'navigator', 'htmlTag'],
            lookupLocalStorage: 'i18nextLng',
            lookupCookie: 'i18next',
            caches: ['localStorage', 'cookie'],
        },

        backend: {
            loadPath: '/locales/{{lng}}/{{ns}}.json',
        },

        interpolation: {
            escapeValue: false, // React already escapes
        },

        react: {
            useSuspense: false, // avoid hydration issues in Next.js
        },
    });

export default i18n;
