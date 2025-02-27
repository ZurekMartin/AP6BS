'use client'

import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function PlannerPage() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t("navigation.planner");
  }, [t]);

};
