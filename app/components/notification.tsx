import { useState, useEffect } from 'react'
import { Transition } from '@headlessui/react'
import { ExclamationCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import { XMarkIcon } from '@heroicons/react/20/solid'
import { useTranslation } from 'react-i18next'
import { NotificationProps } from './types'

export default function Notification({ message, type }: NotificationProps) {
  const [show, setShow] = useState(true)
  const [lastMessage, setLastMessage] = useState<string | null>(null)
  const [timestamp, setTimestamp] = useState<number>(0)
  const { t } = useTranslation()

  useEffect(() => {
    if (message) {
      setShow(true)
      setLastMessage(message)
      setTimestamp(Date.now())
      
      const timer = setTimeout(() => {
        setShow(false)
      }, 2000)
      
      return () => clearTimeout(timer)
    }
  }, [message, timestamp])

  useEffect(() => {
    if (!message && lastMessage) {
      setLastMessage(null)
    }
  }, [message, lastMessage])

  if (!show || !message) return null

  const isError = type === 'error'
  const iconClass = isError ? 'text-red-400' : 'text-gray-400'
  const title = isError ? t("notification.errorTitle") : t("notification.infoTitle")
  const Icon = isError ? ExclamationCircleIcon : InformationCircleIcon

  return (
    <>
      <div
        aria-live="assertive"
        className="pointer-events-none fixed inset-0 flex items-end px-4 py-6 sm:items-start sm:p-6"
      >
        <div className="flex w-full flex-col items-center space-y-4 sm:items-end">
          <Transition show={show}>
            <div className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg bg-white shadow-lg ring-1 ring-black/5 transition data-[closed]:data-[enter]:translate-y-2 data-[enter]:transform data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-100 data-[enter]:ease-out data-[leave]:ease-in data-[closed]:data-[enter]:sm:translate-x-2 data-[closed]:data-[enter]:sm:translate-y-0">
              <div className="p-4">
                <div className="flex items-start">
                  <div className="shrink-0">
                    <Icon aria-hidden="true" className={`size-6 ${iconClass}`} />
                  </div>
                  <div className="ml-3 w-0 flex-1 pt-0.5">
                    <p className="text-sm font-medium text-gray-900">{title}</p>
                    <p className="mt-1 text-sm text-gray-500">{message}</p>
                  </div>
                  <div className="ml-4 flex shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setShow(false)
                      }}
                      className="inline-flex rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                      <span className="sr-only">Close</span>
                      <XMarkIcon aria-hidden="true" className="size-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </>
  )
} 
