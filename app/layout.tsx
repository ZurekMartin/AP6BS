"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import Header from "./components/header";
import Footer from "./components/footer";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "./lib/firebase";
import { useRouter, usePathname } from "next/navigation";
import Loading from "./components/loading";
import i18next from "./lib/i18n";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const isLoginPage = pathname === "/login";
  const isRegisterPage = pathname === "/register";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setLoading(true);
        if (currentUser) {
          setUser(currentUser);
          const response = await fetch(`/api/settings?email=${encodeURIComponent(currentUser.email || '')}`);
          const data = await response.json();
          if (response.ok && data.user.localization) {
            await i18next.changeLanguage(data.user.localization);
          }
        } else if (!isLoginPage && !isRegisterPage) {
          router.push("/login");
        }
      } finally {
        setLoading(false);
        unsubscribe();
      }
    });
  }, [router]);

  if (isLoading) {
    return (
      <html>
        <body className={inter.className}>
          <Loading />
        </body>
      </html>
    );
  } else {
    return (
      <html>
        <body className={inter.className}>
          {isLoginPage || isRegisterPage ? null : <Header />}
          <main>{children}</main>
          {isLoginPage || isRegisterPage ? null : <Footer />}
        </body>
      </html>
    );
  }
}
