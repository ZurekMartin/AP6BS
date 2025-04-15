import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaqProps } from './types';

export default function FAQ({ items }: FaqProps) {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div id="faq">
      <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">{t("dashboard.faq")}</h2>
      <dl className="px-4 mb-6 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
        {items.map(({ question, answer }, index: number) => (
          <div key={index} className="py-6">
            <dt className="flex justify-between items-center font-medium text-gray-900 cursor-pointer" onClick={() => setOpenIndex(openIndex === index ? null : index)}>
              <span>{question}</span>
              <span className="h-5 w-5">
                {openIndex === index ? '−' : '+'}
              </span>
            </dt>  
            <dd className={`mt-4 flex justify-between gap-x-6 sm:mt-0 sm:flex-auto ${openIndex === index ? 'block' : 'hidden'}`}>
              {answer}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
