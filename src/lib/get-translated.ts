/**
 * Safely parses the translations JSON and returns the content for the requested language.
 * Falls back to the provided default value if the translation is not found.
 */
export function getTranslatedContent(
    translations: string | any | null,
    langCode: string,
    field: string,
    fallback: string = ''
): string {
    if (!translations) return fallback;

    let transObj: any;
    try {
        transObj = typeof translations === 'string' ? JSON.parse(translations) : translations;
    } catch (e) {
        return fallback;
    }

    // Try specific language code (e.g., 'zh')
    if (transObj?.[langCode]?.[field]) {
        return transObj[langCode][field];
    }

    // Try base language code if langCode is 'zh-CN'
    const baseCode = langCode.split('-')[0];
    if (transObj?.[baseCode]?.[field]) {
        return transObj[baseCode][field];
    }

    return fallback;
}
