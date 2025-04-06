'use client'

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ErrorNotification from '../../components/errorNotification'
import i18next from '../../lib/i18n'
import { FirebaseError } from 'firebase/app'

export default function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { t } = useTranslation();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await createUserWithEmailAndPassword(auth, email, password);

      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error); 
      }

      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch (error) {
      const firebaseError = error as FirebaseError;
      switch (firebaseError.code) {
        case "auth/wrong-password":
          setError(t("register.wrongPassword"));
          break;
        case "auth/user-not-found":
          setError(t("register.wrongEmail"));
          break;
        case "auth/email-already-in-use":
          setError(t("register.emailInUse"));
          break;
        default:
          setError(firebaseError.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = t("navigation.register");
  }, [t]);

  useEffect(() => {
    const handleLanguageChanged = (lng: string) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('selectedLang', lng);
      }
    };

    i18next.on('languageChanged', handleLanguageChanged);
    
    return () => {
      i18next.off('languageChanged', handleLanguageChanged);
    };
  }, [t]);

  const changeLanguage = (lang: string) => {
    i18next.changeLanguage(lang);
  };

  return (
    <>
      {/* Background */}
      <div className="flex min-h-screen flex-1 items-center justify-center relative">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80 pointer-events-none"
        >
          <div
            style={{
              clipPath:
                'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
            }}
            className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem] pointer-events-none"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)] pointer-events-none"
        >
          <div
            style={{
              clipPath:
                'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
            }}
            className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem] pointer-events-none"
          />
        </div>

        {/* Language */}
        <div className="absolute top-4 right-4">
          <a
            href="#"
            onClick={(e) => { 
              e.preventDefault(); 
              changeLanguage('cs');
            }}
            className={`${i18next.language === 'cs' ? 'font-bold' : ''}`}
          >
            CS
          </a>
          <span className="mx-2 text-gray-500">|</span>
          <a
            href="#"
            onClick={(e) => { 
              e.preventDefault();
              changeLanguage('en');
            }}
            className={`${i18next.language === 'en' ? 'font-bold' : ''}`}
          >
            EN
          </a>
        </div>

        {/* Container */}
        <div className="flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24 w-full h-full">
          <div className="w-full max-w-sm lg:w-96">

            {/* Title */}
            <div>
              <h2 className="text-2xl/9 font-bold tracking-tight text-gray-900">{t("register.title")}</h2>
            </div>

            {/* Form */}
            <div id="form" className="mt-8">
              <div>
                <form onSubmit={handleRegister} className="space-y-6">
                  <div>
                    <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900">
                      {t("register.email")}
                    </label>
                    <div className="mt-2">
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm/6 font-medium text-gray-900">
                      {t("register.password")}
                    </label>
                    <div className="mt-2">
                      <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      {isLoading ? t("register.registering") : t("register.register")}
                    </button>
                  </div>
                </form>
              </div>
              <div className="mt-8">
                <p className="text-sm/6 text-gray-500">
                  <a href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
                    {t("register.alreadyAccount")}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error notification */}
      <ErrorNotification message={error} />
    </>
  )
}
