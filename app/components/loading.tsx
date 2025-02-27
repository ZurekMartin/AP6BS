'use client'

import { useTranslation } from 'react-i18next';

export default function Loading() {
  const { t } = useTranslation();
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        <p className="text-lg font-medium text-gray-700">{t('loading')}</p>
      </div>
    </div>
  );
} 
