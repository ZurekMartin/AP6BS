import React from 'react';
import { PageTitleProps } from './types';

export default function PageTitle({ title }: PageTitleProps) {
  return (
    <>
      <h2 className="hidden sm:block px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">{title}</h2>
      <hr className="hidden sm:block px-4 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/" />
    </>
  );
}
