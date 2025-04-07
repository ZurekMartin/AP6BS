'use client';

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import commonCs from '../public/locales/cs/common.json';
import commonEn from '../public/locales/en/common.json';

const getInitialLanguage = () => {
  if (typeof window !== 'undefined') {
    try {
      const savedLang = localStorage.getItem('selectedLang');
      if (savedLang === 'cs' || savedLang === 'en') {
        return savedLang;
      }
    } catch (e) {
      console.error('Error accessing localStorage:', e);
    }
  }
  return 'cs';
};

const initI18n = () => {
  const isClient = typeof window !== 'undefined';
  const initialLng = isClient ? getInitialLanguage() : 'cs';

  i18next
    .use(initReactI18next)
    .init({
      lng: initialLng,
      fallbackLng: 'cs',
      resources: {
        cs: {
          common: commonCs,
        },
        en: {
          common: commonEn,
        },
      },
      defaultNS: 'common',
      react: {
        useSuspense: false,
      },
    });

  return i18next;
};

const i18nInstance = initI18n();
export default i18nInstance; 
