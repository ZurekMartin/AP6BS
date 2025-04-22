'use client'

import { auth } from '../../lib/firebase'
import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import i18next from "../../lib/i18n";
import { localizations, profileFields } from '../constants';
import Notification from '../../components/notification'
import { UserData, HistoryData, FaqItem } from '../types'
import { ImagePreview, ProfileSection, HistorySection } from '../../components/settingsComponents'
import FAQ from '../../components/faq'

export default function SettingsPage() {
  const [userData, setUserData] = useState<UserData | null>(null)
  const [historyData, setHistoryData] = useState<HistoryData[]>([]);
  const [editField, setEditField] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [editHistoryId, setEditHistoryId] = useState<string | null>(null)
  const [editHistoryValue, setEditHistoryValue] = useState('')
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const { t } = useTranslation("");

  const isValidImageData = (data: string | undefined | null): boolean => {
    if (!data) return false;
    return data.startsWith('data:image/') && data.includes('base64,');
  };

  const fetchUserData = useCallback(async () => {
    try {
      const userEmail = auth.currentUser?.email || '';

      const response = await fetch(`/api/settings?email=${encodeURIComponent(userEmail)}`)
      const data = await response.json()
      
      if (response.ok) {
        setUserData(data.user)
        setHistoryData(data.history);
      }
    } catch {
      setError('');
      setTimeout(() => setError(t("error.fetchError")), 10);
    }
  }, [t]);

  const handleUpdate = async (options: {
    field?: string,
    value?: string,
    localization?: string,
    historyId?: string,
    historyValue?: string
  }) => {
    try {
      const userEmail = auth.currentUser?.email || '';
      const updates: { [key: string]: string } = {};
      if (options.field && options.value !== undefined) {
        updates[options.field] = options.value;
      }
      if (options.localization) {
        updates.localization = options.localization;
      }
      if (options.historyId && options.historyValue !== undefined) {
        updates.id = options.historyId;
        updates.name = options.historyValue;
      }
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          updates,
        }),
      });
      if (response.ok) {
        await fetchUserData();
        setEditField(null);
        setEditValue('');
        setEditHistoryId(null);
        setEditHistoryValue('');
        setError("");
        setInfo('');
        setTimeout(() => setInfo(t("info.updateSuccess")), 10);
        if (options.localization) {
          await i18next.changeLanguage(options.localization);
          setTimeout(() => setInfo(t("info.updateSuccess")), 10);
        }
      } else {
        setError('');
        setTimeout(() => setError(t("error.updateError")), 10);
        setInfo("")
      }
    } catch {
      setError('');
      setTimeout(() => setError(t("error.updateError")), 10);
      setInfo("")
    }
  };

  const handleDelete = async (options: { historyId?: string, all?: boolean } = {}) => {
    try {
      const userEmail = auth.currentUser?.email || '';
      let url = '/api/settings';
      const params = [];
      if (options.historyId) params.push(`id=${encodeURIComponent(options.historyId)}`);
      if (options.all) params.push(`email=${encodeURIComponent(userEmail)}`);
      if (params.length) url += '?' + params.join('&');
      const response = await fetch(url, { method: 'DELETE' });
      if (response.ok) {
        if (options.historyId) {
          setHistoryData(prev => prev.filter(record => record.id !== options.historyId));
          setTimeout(() => setInfo(t("info.deleteSuccess")), 10);
        } else if (options.all) {
          setHistoryData([]);
          setTimeout(() => setInfo(t("info.allDeletedSuccess")), 10);
        }
        setError("");
        setInfo('');
      } else {
        setError('');
        setTimeout(() => setError(t("error.deleteError")), 10);
        setInfo("")
      }
    } catch {
      setError('');
      setTimeout(() => setError(t("error.deleteError")), 10);
      setInfo("")
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  useEffect(() => {
    document.title = t("navigation.settings");
  }, [t]);

  return (
    <>
      {previewImage && (
        <ImagePreview 
          src={previewImage} 
          onClose={() => setPreviewImage(null)} 
        />
      )}
      <div className="mx-auto max-w-7xl pt-6 lg:flex lg:gap-x-16 lg:px-8">
        <div className="sm:px-6 lg:flex-auto lg:px-0">
          <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">
            <ProfileSection 
              userData={userData}
              profileFields={profileFields}
              localizations={localizations}
              editField={editField}
              setEditField={setEditField}
              editValue={editValue}
              setEditValue={setEditValue}
              handleUpdate={(field) => {
                if (editField === 'localization') {
                  handleUpdate({ localization: editValue });
                } else {
                  handleUpdate({ field, value: editValue });
                }
              }}
              handleLocalizationUpdate={(value) => handleUpdate({ localization: value })}
              t={t}
            />
            {historyData.length > 0 && (
              <HistorySection 
                historyData={historyData}
                editHistoryId={editHistoryId}
                editHistoryValue={editHistoryValue}
                setEditHistoryId={setEditHistoryId}
                setEditHistoryValue={setEditHistoryValue}
                handleHistoryUpdate={(id) => handleUpdate({ historyId: id, historyValue: editHistoryValue })}
                handleDeleteHistoryRecord={(id) => handleDelete({ historyId: id })}
                handleDeleteAllHistory={() => handleDelete({ all: true })}
                setPreviewImage={setPreviewImage}
                isValidImageData={isValidImageData}
                formatDate={(date) => new Date(date).toLocaleDateString('cs-CZ')}
                t={t}
              />
            )}
            <FAQ items={t("faq.settings", { returnObjects: true }) as FaqItem[]} />
          </div>
        </div>
      </div>
      <Notification message={error} type="error" />
      <Notification message={info} type="info" />
    </>
  )
}
