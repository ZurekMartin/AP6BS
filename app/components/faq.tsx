import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaqProps } from './types';

export default function FAQ({ items }: FaqProps) {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq">
      <h2 className="font-semibold text-gray-900">{t("dashboard.faq")}</h2>
      <dl className="mt-6 mb-6 divide-y border-t border-gray-200">
        {items.map(({ question, answer }, index: number) => (
          <div key={index} className="py-6">
            <dt 
              className="flex items-center justify-between font-medium text-gray-900 cursor-pointer text-sm" 
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            >
              {question}
              <span>{openIndex === index ? '−' : '+'}</span>
            </dt>  
            <dd className={openIndex === index ? 'mt-4 text-sm' : 'mt-4 hidden text-sm'}>
              {answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
