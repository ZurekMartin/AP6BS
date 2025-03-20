'use client'

import { auth } from '../../lib/firebase'
import { User } from 'firebase/auth'
import { CheckIcon, XMarkIcon, PencilSquareIcon, ChevronUpDownIcon } from '@heroicons/react/24/outline'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import i18next from "../../lib/i18n";
import { localizations, profileFields, settingsFaq } from '../constants';
import ErrorNotification from '../../components/errorNotification'
import { UserData, HistoryData } from '../types'
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions, Label } from '@headlessui/react'

export default function SettingsPage() {
  const [userData, setUserData] = useState<UserData | null>(null)
  const [historyData, setHistoryData] = useState<HistoryData[]>([]);
  const [editField, setEditField] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [editHistoryId, setEditHistoryId] = useState<string | null>(null)
  const [editHistoryValue, setEditHistoryValue] = useState('')
  const [isLoading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [error, setError] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [hoveredImage, setHoveredImage] = useState<string | null>(null);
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

  const fetchUserData = async () => {
    try {
      const userEmail = auth.currentUser?.email || '';

      const response = await fetch(`/api/settings?email=${encodeURIComponent(userEmail)}`)
      const data = await response.json()
      
      if (response.ok) {
        setUserData(data.user)
        setHistoryData(data.history);
      }
    } catch (error) {
      setError(t("error.fetchError"));
    }
  }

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
        }
      } catch (error) {
        setError(t("error.updateError"));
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
      }
    } catch (error) {
      setError(t("error.updateError"));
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
      }
    } catch (error) {
      setError(t("error.deleteError"));
    }
  };

  const handleDeleteHistoryRecord = async (id: string) => {
    try {
      const response = await fetch(`/api/settings?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setHistoryData(prev => prev.filter(record => record.id !== id));  
      }
    } catch (error) {
      setError(t("error.deleteError"));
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
      }
    } catch (error) {
      setError(t("error.updateError"));
    }
  }

  useEffect(() => {
    if (user) {
      setError("");
      setLoading(true);
      fetchUserData().finally(() => {
        setLoading(false);
      });
    }
  }, [user]);

  useEffect(() => {
    document.title = t("navigation.settings");
  }, [t]);

  return (
    <>
      {hoveredImage && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/40"
          onClick={() => setHoveredImage(null)}
          style={{ pointerEvents: 'none' }}
        >
          <div className="relative max-w-4xl max-h-[80vh] m-4 overflow-hidden rounded-lg shadow-xl">
            <img 
              src={hoveredImage} 
              alt="Náhled v plné velikosti" 
              className="max-w-full max-h-[80vh] object-contain bg-white p-2 rounded-lg"
            />
          </div>
        </div>
      )}
      <div className="mx-auto max-w-7xl pt-6 lg:flex lg:gap-x-16 lg:px-8">
        <div className="sm:px-6 lg:flex-auto lg:px-0">
          <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">
            <div id="profile">
              <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">{t("settings.profile")}</h2>
              <dl className="px-4 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
                {profileFields.map(({ label, field }, index) => (
                  <div key={index} className="py-6 sm:flex justify-between">
                    <dt className="font-medium text-gray-900 sm:w-1/3 sm:flex-none sm:pr-6 text-left">{t(label)}</dt>
                    <dd className="mt-1 flex justify-between gap-x-6 sm:mt-0 sm:flex-auto sm:w-1/3 text-left">
                      {editField === field ? (
                        field === 'localization' ? (
                          <Combobox
                            value={editValue}
                            onChange={(value) => handleLocalizationUpdate(value as string)}
                          >
                            <div className="relative mt-2">
                              <ComboboxInput
                                className="block w-full rounded-md bg-white py-1.5 pl-3 pr-12 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
                                onChange={(event) => setEditValue(event.target.value)}
                                displayValue={(value) => localizations.find(loc => loc.value === value)?.label || ''}
                              />
                              <ComboboxButton className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                                <ChevronUpDownIcon className="size-5 text-gray-400" aria-hidden="true" />
                              </ComboboxButton>
                              <ComboboxOptions className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm">
                                {localizations.map(loc => (
                                  <ComboboxOption
                                    key={loc.value}
                                    value={loc.value}
                                    className="group relative cursor-default select-none py-2 pl-3 pr-9 text-gray-900 data-[focus]:bg-indigo-600 data-[focus]:text-white data-[focus]:outline-none"
                                  >
                                    <span className="block truncate group-data-[selected]:font-semibold">{loc.label}</span>
                                    <span className="absolute inset-y-0 right-0 hidden items-center pr-4 text-indigo-600 group-data-[selected]:flex group-data-[focus]:text-white">
                                      <CheckIcon className="size-5" aria-hidden="true" />
                                    </span>
                                  </ComboboxOption>
                                ))}
                              </ComboboxOptions>
                            </div>
                          </Combobox>
                        ) : (
                          <div className="relative w-full">
                            <input
                              type="text"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onKeyDown={(e) => e.key === 'Escape' ? setEditField(null) : e.key === 'Enter' && handleUpdate(field)}
                              className="border rounded px-2 py-1 w-full"
                              autoFocus
                              disabled={field === 'email'}
                            />
                            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex space-x-2">
                              <CheckIcon
                                className="h-5 w-5 text-green-500 cursor-pointer"
                                onClick={() => handleUpdate(field)}
                              />
                              <XMarkIcon
                                className="h-5 w-5 text-red-500 cursor-pointer"
                                onClick={() => setEditField(null)}
                              />
                            </div>
                          </div>
                        )
                      ) : (
                        <div className="text-gray-900 sm:w-1/3 text-left">
                          {field === 'email' 
                            ? <span className="text-gray-500">{userData?.[field as keyof UserData] || ''}</span>
                            : field === 'localization' 
                              ? localizations.find(loc => loc.value === userData?.localization)?.label || ''
                              : userData?.[field as keyof UserData] || ''}
                        </div>
                      )}
                      {field !== 'localization' && field !== 'email' && (
                        <button
                          type="button"
                          onClick={() => handleUpdate(field)}
                          className="font-semibold text-indigo-600 hover:text-indigo-500"
                        >
                          {editField !== field && <PencilSquareIcon className="h-5 w-5" />}
                        </button>
                      )}
                      {field === 'localization' && !editField && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditField('localization')
                            setEditValue(userData?.localization || 'cs')
                          }}
                          className="font-semibold text-indigo-600 hover:text-indigo-500"
                        >
                          <PencilSquareIcon className="h-5 w-5" />
                        </button>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {historyData.length > 0 && (
              <div id="history">
                <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900 flex justify-between items-center">
                  {t("settings.history")}
                <button
                  type="button"
                  onClick={handleDeleteAllHistory}
                  className="border border-red-600 text-red-600 hover:bg-red-600 hover:text-white rounded px-2 py-1 text-sm transition duration-200"
                >
                  {t("settings.deleteAll")}
                </button>
              </h2>
              <dl className="px-4 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
                {historyData.map(({ id, date, name, preview, image }, index) => (
                  <div key={index} className="py-6 flex justify-between items-center">
                    <div className="flex-1">
                      <span className="text-gray-500">{formatDate(date)}</span>
                    </div>
                    <div className="flex-1 text-left">
                      {editHistoryId === id ? (
                        <div className="relative w-full">
                          <input
                            type="text"
                            value={editHistoryValue}
                            onChange={(e) => setEditHistoryValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Escape' ? setEditHistoryId(null) : e.key === 'Enter' && handleHistoryUpdate(id)}
                            className="border rounded px-2 py-1 w-full"
                            autoFocus
                          />
                          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex space-x-2">
                            <CheckIcon
                              className="h-5 w-5 text-green-500 cursor-pointer"
                              onClick={() => handleHistoryUpdate(id)}
                            />
                            <XMarkIcon
                              className="h-5 w-5 text-red-500 cursor-pointer"
                              onClick={() => {
                                setEditHistoryId(null)
                                setEditHistoryValue('')
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="font-medium text-gray-900">
                          {name}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      {isValidImageData(preview) ? (
                        <img 
                          src={preview} 
                          alt={name} 
                          className="w-16 h-12 rounded object-cover border border-gray-200 cursor-pointer hover:border-indigo-500 transition-all duration-200" 
                          onMouseEnter={() => preview && setHoveredImage(preview)}
                          onMouseLeave={() => setHoveredImage(null)}
                          onError={(e) => {
                            console.error("Chyba při načítání náhledu:", preview?.substring(0, 30) + "...");
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : (
                        <div className="w-16 h-12 rounded bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                          {t("settings.noPreview")}
                        </div>
                      )}
                      {isValidImageData(preview) && (
                        <div className="hidden w-16 h-12 rounded bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                          {t("settings.noPreview")}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 text-right flex justify-end items-center space-x-4">
                      <button
                        type="button"
                        onClick={() => {
                          setEditHistoryId(id)
                          setEditHistoryValue(name)
                        }}
                        className="font-semibold text-indigo-600 hover:text-indigo-500"
                      >
                        <PencilSquareIcon className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistoryRecord(id)}
                        className="border border-red-600 text-red-600 hover:bg-red-600 hover:text-white rounded px-2 py-1 text-sm transition duration-200"
                      >
                        {t("settings.delete")}
                      </button>
                    </div>
                  </div>
                ))}
                </dl>
              </div>
            )}

            <div id="faq">
              <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">{t("settings.faq")}</h2>
              <dl className="px-4 mb-6 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
                {settingsFaq.map(({ question, answer }, index) => (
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

          </div>
        </div>
      </div>
      <ErrorNotification message={error} />
    </>
  )
}
