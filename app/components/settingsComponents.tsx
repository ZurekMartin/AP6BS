import React from 'react';
import Image from 'next/image';
import { CheckIcon, XMarkIcon, PencilSquareIcon, ChevronUpDownIcon } from '@heroicons/react/24/outline';
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { UserData, HistoryData } from './types';

export const ImagePreview: React.FC<{ src: string; onClose: () => void }> = ({ src, onClose }) => {
  const CANVAS_WIDTH = Number(process.env.NEXT_PUBLIC_CANVAS_WIDTH) || 800;
  const CANVAS_HEIGHT = Number(process.env.NEXT_PUBLIC_CANVAS_HEIGHT) || 600;

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center z-50 bg-black/40"
      onClick={onClose}
    >
      <div className="relative max-w-4xl max-h-[80vh] m-4 overflow-hidden rounded-lg shadow-xl">
        <Image
          src={src} 
          alt="Náhled v plné velikosti" 
          className="max-w-full max-h-[80vh] object-contain bg-white p-2 rounded-lg"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
        />
      </div>
    </div>
  );
};

export const ProfileSection: React.FC<{
  userData: UserData | null;
  profileFields: Array<{ label: string; field: string }>;
  localizations: Array<{ value: string; label: string }>;
  editField: string | null;
  setEditField: (field: string | null) => void;
  editValue: string;
  setEditValue: (value: string) => void;
  handleUpdate: (field: string) => void;
  handleLocalizationUpdate: (value: string) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}> = ({ 
  userData, 
  profileFields, 
  localizations, 
  editField, 
  setEditField, 
  editValue, 
  setEditValue, 
  handleUpdate, 
  handleLocalizationUpdate, 
  t 
}) => (
  <div id="profile">
    <h2 className="text-base/7 font-semibold text-gray-900">{t("settings.profile")}</h2>
    <dl className="mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
      {profileFields.map(({ label, field }, index) => (
        <div
          key={index}
          className={`py-6 items-center ${editField === field ? 'grid grid-cols-3' : 'flex justify-between'} sm:flex sm:justify-between`}
        >
          <div className="flex-1 text-left col-span-1">
            <dt className="font-medium text-gray-900">{t(label)}</dt>
          </div>
          <div className={`flex-1 text-left ${editField === field ? 'col-span-2' : ''}`}> 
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
              <div className="text-gray-900">
                {field === 'email' 
                  ? <span className="text-gray-500">{userData?.[field as keyof UserData] || ''}</span>
                  : field === 'localization' 
                    ? localizations.find(loc => loc.value === userData?.localization)?.label || ''
                    : userData?.[field as keyof UserData] || ''}
              </div>
            )}
          </div>
          <div className={`flex-1 text-right flex justify-end ${editField === field ? 'hidden' : ''} sm:flex`}>
            {field !== 'email' && (
              <button
                type="button"
                onClick={() => {
                  if (field === 'localization') {
                    setEditField('localization')
                    setEditValue(userData?.localization || 'cs')
                  } else {
                    setEditField(field)
                    setEditValue(userData?.[field as keyof UserData]?.toString() || '')
                  }
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-500"
              >
                {editField !== field && <PencilSquareIcon className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>
      ))}
    </dl>
  </div>
);

export const HistorySection: React.FC<{
  historyData: HistoryData[];
  editHistoryId: string | null;
  editHistoryValue: string;
  setEditHistoryId: (id: string | null) => void;
  setEditHistoryValue: (value: string) => void;
  handleHistoryUpdate: (id: string) => void;
  handleDeleteHistoryRecord: (id: string) => void;
  handleDeleteAllHistory: () => void;
  setPreviewImage: (image: string | null) => void;
  isValidImageData: (data: string | undefined | null) => boolean;
  formatDate: (date: string) => string;
  t: (key: string, options?: Record<string, unknown>) => string;
}> = ({ 
  historyData, 
  editHistoryId, 
  editHistoryValue, 
  setEditHistoryId, 
  setEditHistoryValue, 
  handleHistoryUpdate, 
  handleDeleteHistoryRecord, 
  handleDeleteAllHistory, 
  setPreviewImage, 
  isValidImageData, 
  formatDate, 
  t 
}) => (
  <div id="history">
    <h2 className="text-base/7 font-semibold text-gray-900 flex justify-between items-center">
      {t("settings.history")}
      <button
        type="button"
        onClick={handleDeleteAllHistory}
        className="border border-red-600 text-red-600 hover:bg-red-600 hover:text-white rounded px-2 py-1 text-sm transition duration-200"
      >
        {t("settings.deleteAll")}
      </button>
    </h2>
    <dl className="mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
      {historyData.map(({ id, date, name, preview }, index) => (
        <div
          key={index}
          className={`py-6 items-center ${editHistoryId === id ? 'grid grid-cols-3' : 'flex justify-between'} sm:flex sm:justify-between`}
        >
          <div className="flex-1 col-span-1">
            <span className="text-gray-500">{formatDate(date)}</span>
          </div>
          <div className={`flex-1 text-left ${editHistoryId === id ? 'col-span-2' : ''}`}> 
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
          <div className={`hidden sm:block flex-1 ${editHistoryId === id ? 'hidden' : ''}`}>
            <div className="w-full flex items-center justify-center">
              {isValidImageData(preview) ? (
                <Image 
                  src={preview || ''} 
                  alt={name} 
                  width={64}
                  height={48}
                  className="rounded object-cover border border-gray-200 cursor-pointer transition-all duration-200" 
                  onClick={() => setPreviewImage(preview || null)}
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
            </div>
          </div>
          <div className={`flex-1 text-right flex justify-end items-center space-x-4 ${editHistoryId === id ? 'hidden' : ''} sm:flex`}>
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
);
