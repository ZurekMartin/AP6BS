'use client'

import React, { useEffect } from "react"
import { useTranslation } from 'react-i18next'
import { FaqItem } from "../types"
import FAQ from "../../components/faq"
import { BackgroundUp, BackgroundDown } from "../../components/backgroundComponents";

export default function DashboardPage() {
  const { t } = useTranslation();
  
  useEffect(() => {
    document.title = t("navigation.dashboard");
  }, [t]);

  return (
    <>
      <div className="mx-auto max-w-7xl pt-0 sm:pt-6 lg:flex lg:gap-x-16 lg:px-8">
        <div className="sm:px-6 lg:flex-auto lg:px-0">
          <div className="bg-white">
            <div className="relative isolate px-6 pt-10 lg:px-8">
              <BackgroundUp />
              <div id="hero" className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
                <div className="text-center">
                  <h1 className="text-balance text-5xl font-semibold tracking-tight text-gray-900 sm:text-7xl">
                    <span dangerouslySetInnerHTML={{ __html: t("dashboard.hero") }} />
                  </h1>
                  <p className="mt-8 text-pretty text-lg font-medium text-gray-500 sm:text-xl/8">
                    {t("dashboard.description")}
                  </p>
                  <div className="mt-10 flex items-center justify-center gap-x-6">
                    <a
                      href="/planner"
                      className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      {t("dashboard.plannerButton")}
                    </a>
                    <a href="/data" className="text-sm/6 font-semibold text-gray-900">
                      {t("dashboard.dataButton")} <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>
              </div>
              <BackgroundDown />
              <FAQ items={t("faq.dashboard", { returnObjects: true }) as FaqItem[]} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
