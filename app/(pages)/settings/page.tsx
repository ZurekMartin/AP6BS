'use client'

import { auth } from '../../lib/firebase'
import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import i18next from "../../lib/i18n";
import { localizations, profileFields } from '../constants';
import ErrorNotification from '../../components/errorNotification'
import InfoNotification from '../../components/infoNotification'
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${day}. ${month}. ${year}`;
  }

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
      setError(t("error.fetchError"));
    }
  }, [t]);

  const handleUpdate = async (field: string) => {
    if (editField === field) {
      try {
        const userEmail = auth.currentUser?.email || '';

        const response = await fetch('/api/settings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: userEmail,
            updates: {
              [field]: editValue,
            },
          }),
        })
        
        if (response.ok) {
          await fetchUserData()
          setEditField(null)
          setEditValue('')
          setError("")
          setInfo(t("info.updateSuccess"))
        } else {
          const data = await response.json();
          if (response.status === 409 || data.status === 409) {
            setError(t("error.updateError"));
          } else {
            setError(t("error.updateError"));
          }
          setInfo("")
        }
      } catch {
        setError(t("error.updateError"));
        setInfo("")
      }
    } else {
      setEditField(field)
      setEditValue(userData?.[field as keyof UserData] || '')
    }
  }

  const handleLocalizationUpdate = async (newValue: string) => {
    try {
      const userEmail = auth.currentUser?.email || '';

      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          updates: {
            localization: newValue
          },
        }),
      })
      
      if (response.ok) {
        await fetchUserData()
        await i18next.changeLanguage(newValue)
        setEditField(null)
        setError("")
        setInfo(t("info.localizationChanged"))
      } else {
        setError(t("error.updateError"));
        setInfo("")
      }
    } catch {
      setError(t("error.updateError"));
      setInfo("")
    }
  }

  const handleDeleteAllHistory = async () => {
    try {
      const userEmail = auth.currentUser?.email || '';
      const response = await fetch(`/api/settings?email=${encodeURIComponent(userEmail)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setHistoryData([]);
        setError("")
        setInfo(t("info.allDeletedSuccess"))
      } else {
        setError(t("error.deleteError"));
        setInfo("")
      }
    } catch {
      setError(t("error.deleteError"));
      setInfo("")
    }
  };

  const handleDeleteHistoryRecord = async (id: string) => {
    try {
      const response = await fetch(`/api/settings?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setHistoryData(prev => prev.filter(record => record.id !== id));
        setError("")
        setInfo(t("info.deleteSuccess"))
      } else {
        setError(t("error.deleteError"));
        setInfo("")
      }
    } catch {
      setError(t("error.deleteError"));
      setInfo("")
    }
  };

  const handleHistoryUpdate = async (id: string) => {
    try {
      const userEmail = auth.currentUser?.email || '';

      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          updates: {
            id,
            name: editHistoryValue,
          },
        }),
      })
      
      if (response.ok) {
        setHistoryData(prev => prev.map(record => 
          record.id === id ? { ...record, name: editHistoryValue } : record
        ));
        setEditHistoryId(null)
        setEditHistoryValue('')
        setError("")
        setInfo(t("info.updateSuccess"))
      } else {
        setError(t("error.updateError"));
        setInfo("")
      }
    } catch {
      setError(t("error.updateError"));
      setInfo("")
    }
  }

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
              handleUpdate={handleUpdate}
              handleLocalizationUpdate={handleLocalizationUpdate}
              t={t}
            />
            {historyData.length > 0 && (
              <HistorySection 
                historyData={historyData}
                editHistoryId={editHistoryId}
                editHistoryValue={editHistoryValue}
                setEditHistoryId={setEditHistoryId}
                setEditHistoryValue={setEditHistoryValue}
                handleHistoryUpdate={handleHistoryUpdate}
                handleDeleteHistoryRecord={handleDeleteHistoryRecord}
                handleDeleteAllHistory={handleDeleteAllHistory}
                setPreviewImage={setPreviewImage}
                isValidImageData={isValidImageData}
                formatDate={formatDate}
                t={t}
              />
            )}
            <FAQ items={t("faq.settings", { returnObjects: true }) as FaqItem[]} />
          </div>
        </div>
      </div>
      <ErrorNotification message={error} />
      <InfoNotification message={info} />
    </>
  )
}
