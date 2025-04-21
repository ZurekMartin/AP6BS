'use client'

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Notification from '../../components/notification'
import i18next from '../../lib/i18n'
import { FirebaseError } from 'firebase/app'
import { BackgroundUp, BackgroundDown } from "../../components/backgroundComponents";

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
        const data = await response.json();
        if (response.status === 400 || data.status === 400) {
          setError('');
          setTimeout(() => setError(t("error.wrongEmail")), 10);
        } else {
          setError('');
          setTimeout(() => setError(t("error.loginError")), 10);
        }
        setLoading(false);
        return;
      }

      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch (error) {
      const firebaseError = error as FirebaseError;
      setError('');
      
      setTimeout(() => {
        switch (firebaseError.code) {
          case "auth/wrong-password":
            setError(t("error.wrongPassword"));
            break;
          case "auth/user-not-found":
            setError(t("error.wrongEmail"));
            break;
          case "auth/email-already-in-use":
            setError(t("error.emailInUse"));
            break;
          default:
            setError(firebaseError.message);
        }
      }, 10);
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
              <h2 className="text-2xl/9 font-bold tracking-tight text-gray-900">{t("register.title")}</h2>
            </div>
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
      <Notification message={error} type="error" />
    </>
  )
}
