import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';

export default function Loading() {
  const { t } = useTranslation();
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  return (
    <main className="flex min-h-screen items-center justify-center bg-white">
      <section className="flex flex-col items-center space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        <p className="text-lg font-medium text-gray-700">
          {isClient ? t('loading') : 'Loading...'}
        </p>
      </section>
    </main>
  );
} 
