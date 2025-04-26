'use client'

import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FirebaseError } from 'firebase/app'
import Notification from '../../components/notification'
import i18next from '../../lib/i18n'
import { AuthForm, AuthFormContainer } from "../../components/formComponents";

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
            case "auth/invalid-credentials":
              setError(t("error.invalidCredentials"));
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

  return (
    <main className="w-screen h-screen min-h-0 min-w-0 max-h-screen max-w-screen overflow-hidden flex items-center justify-center bg-white">
      <AuthFormContainer>
        <AuthForm 
          title={t("login.title")}
          email={email}
          password={password}
          setEmail={setEmail}
          setPassword={setPassword}
          handleSubmit={handleLogin}
          isLoading={isLoading}
          loadingText={t("login.loggingIn")}
          submitText={t("login.login")}
          footerLink="/register"
          footerLinkText={t("login.noAccount")}
          t={t}
        />
      </AuthFormContainer>
      <Notification message={error} type="error" />
    </main>
  )
}
