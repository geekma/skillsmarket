import en from '../../public/locales/en/common.json';
import zh from '../../public/locales/zh/common.json';

const locales: Record<string, any> = { en, zh };

export async function getTranslation(lang: 'en' | 'zh' | string = 'en') {
    const locale = lang === 'zh' ? 'zh' : 'en';
    const dict = locales[locale];

    return (key: string, options?: { count?: number }) => {
        const parts = key.split('.');
        let value = dict;
        
        for (const part of parts) {
            value = value?.[part];
        }

        if (typeof value === 'string' && options?.count !== undefined) {
          return value.replace('{{count}}', options.count.toString());
        }

        return value || key;
    };
}
