'use client'

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Notification from '../../components/notification'
import i18next from '../../lib/i18n'
import { FirebaseError } from 'firebase/app'
import { AuthForm, AuthFormContainer } from "../../components/formComponents";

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

  return (
    <main className="w-screen h-screen min-h-0 min-w-0 max-h-screen max-w-screen overflow-hidden flex items-center justify-center bg-white">
      <AuthFormContainer>
        <AuthForm 
          title={t("register.title")}
          email={email}
          password={password}
          setEmail={setEmail}
          setPassword={setPassword}
          handleSubmit={handleRegister}
          isLoading={isLoading}
          loadingText={t("register.registering")}
          submitText={t("register.register")}
          footerLink="/login"
          footerLinkText={t("register.alreadyAccount")}
          t={t}
        />
      </AuthFormContainer>
      <Notification message={error} type="error" />
    </main>
  )
}
