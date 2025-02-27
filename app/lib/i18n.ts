'use client';

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import commonCs from '../public/locales/cs/common.json';
import commonEn from '../public/locales/en/common.json';

i18next
  .use(initReactI18next)
  .init({
    lng: 'cs',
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
  });

export default i18next; 
