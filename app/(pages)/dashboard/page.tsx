'use client'

import React, { useEffect } from "react"
import { useTranslation } from 'react-i18next'
import { FaqItem } from "../../components/types"
import FAQ from "../../components/faq"
import { BackgroundUp, BackgroundDown } from "../../components/backgroundComponents";

export default function DashboardPage() {
  const { t } = useTranslation();
  
  useEffect(() => {
    document.title = t("navigation.dashboard");
  }, [t]);

  return (
    <main className="mx-auto max-w-7xl py-6 px-8">
      <div className="relative isolate">
        <BackgroundUp />
        <section className="mx-auto max-w-2xl py-44 lg:py-56 text-center">
          <h1 className="text-5xl font-semibold tracking-tight text-gray-900 sm:text-7xl">
            <span dangerouslySetInnerHTML={{ __html: t("dashboard.hero") }} />
          </h1>
          <p className="mt-8 text-lg font-medium text-gray-500 sm:text-xl">
            {t("dashboard.description")}
          </p>
          <nav className="mt-10 flex items-center justify-center gap-x-6">
            <a
              href="/planner"
              className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-indigo-600"
            >
              {t("dashboard.plannerButton")}
            </a>
            <a href="/data" className="text-sm font-semibold text-gray-900">
              {t("dashboard.dataButton")} <span aria-hidden="true">→</span>
            </a>
          </nav>
        </section>
        <BackgroundDown />
        <FAQ items={t("faq.dashboard", { returnObjects: true }) as FaqItem[]} />
      </div>
    </main>
  )
}
