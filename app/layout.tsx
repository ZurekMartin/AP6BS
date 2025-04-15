"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import Header from "./components/header";
import Footer from "./components/footer";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./lib/firebase";
import { useRouter, usePathname } from "next/navigation";
import Loading from "./components/loading";
import i18next from "./lib/i18n";
import { useTranslation } from "react-i18next";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setLoading] = useState(true);
  const { t } = useTranslation();
  const isLoginPage = pathname === "/login";
  const isRegisterPage = pathname === "/register";

  const getPageTitle = () => {
    if (pathname === "/dashboard") return "";
    if (pathname === "/planner") return t("planner.planner");
    if (pathname === "/data") return t("navigation.data");
    if (pathname === "/settings") return t("navigation.settings");
    return "";
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setLoading(true);
        if (currentUser) {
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
  }, [router, isLoginPage, isRegisterPage]);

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
          {isLoginPage || isRegisterPage ? null : <Header pageTitle={getPageTitle()} />}
          <main>{children}</main>
          {isLoginPage || isRegisterPage ? null : <Footer />}
        </body>
      </html>
    );
  }
}
