'use client'

import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FirebaseError } from 'firebase/app'
import Notification from '../../components/notification'
import i18next from '../../lib/i18n'
import { BackgroundUp, BackgroundDown } from "../../components/backgroundComponents";

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { t } = useTranslation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch (error: unknown) {
      setError('');
      
      setTimeout(() => {
        if (error instanceof FirebaseError) {
          switch (error.code) {
            case "auth/wrong-password":
              setError(t("error.wrongPassword")); 
              break;
            case "auth/user-not-found":
              setError(t("error.wrongEmail"));
              break;
            default:
              setError(error.message);
          }
        } else {
          setError(t("error.loginError"));
        }
      }, 10);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = t("navigation.login");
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
      <div className="flex min-h-screen flex-1 items-center justify-center relative">
        <BackgroundUp />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)] pointer-events-none"
        >
          <BackgroundDown />
        </div>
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
        <div className="flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24 w-full h-full">
          <div className="w-full max-w-sm lg:w-96">
            <div>
              <h2 className="text-2xl/9 font-bold tracking-tight text-gray-900">{t("login.title")}</h2>
            </div>
            <div id="form" className="mt-8">
              <div>
                <form onSubmit={handleLogin} className="space-y-6">
                  <div>
                    <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900">
                      {t("login.email")}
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
                      {t("login.password")}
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
                      {isLoading ? t("login.loggingIn") : t("login.login")}
                    </button>
                  </div>
                </form>
              </div>
              <div className="mt-8">
                <p className="text-sm/6 text-gray-500">
                  <a href="/register" className="font-semibold text-indigo-600 hover:text-indigo-500">
                    {t("login.noAccount")}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Notification message={error} type="error" />
    </>
  )
}
