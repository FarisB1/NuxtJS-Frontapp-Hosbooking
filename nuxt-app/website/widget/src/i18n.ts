import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en/translation.json';
import deTranslation from './locales/de/translation.json';
import esTranslation from './locales/es/translation.json';
import hrTranslation from './locales/hr/translation.json';
import itTranslation from './locales/it/translation.json';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: enTranslation },
            de: { translation: deTranslation },
            es: { translation: esTranslation },
            hr: { translation: hrTranslation },
            it: { translation: itTranslation },
        },
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
        pluralSeparator: "_",
    });

export default i18n;
