'use client'

import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { signOut } from 'firebase/auth'
import { auth } from '@/app/lib/firebase'
import { useRouter, usePathname } from 'next/navigation'
import { navigation } from './constants'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Image from 'next/image'
import ErrorNotification from './errorNotification'
import Link from 'next/link'

export default function Header() {
  const [error, setError] = useState("");
  const router = useRouter();
  const { t } = useTranslation();
  const currentPath = usePathname(); 

  const handleSignOut = async () => {
    setError("");
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      setError(error as string);
    }
  };

  return (
    <>
    <div className="min-h-full">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Disclosure as="nav" className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex">
              <div className="flex shrink-0 items-center">
                <Link href="/dashboard">
                  <Image
                    alt="Your Company"
                    src="https://tailwindui.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
                    className="block h-8 w-auto lg:hidden"
                    width={32}
                    height={32}
                  />
                  <Image
                    alt="Your Company"
                    src="https://tailwindui.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
                    className="hidden h-8 w-auto lg:block"
                    width={32}
                    height={32}
                  />
                </Link>
              </div>
              <div className="hidden sm:-my-px sm:ml-6 sm:flex sm:space-x-8">
                {navigation.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    aria-current={item.href === currentPath ? 'page' : undefined}
                    className={
                      item.href === currentPath
                        ? 'border-indigo-500 text-gray-900 inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium'
                    }
                  >
                    {t(item.name)}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex items-center">
              <button onClick={handleSignOut} className="text-sm text-gray-700 hover:text-gray-900">
                {t('navigation.signOut')}
              </button>
            </div>
            <div className="-mr-2 flex items-center sm:hidden">
              {/* Mobile menu button */}
              <DisclosureButton className="group relative inline-flex items-center justify-center rounded-md bg-white p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                <span className="absolute -inset-0.5" />
                <span className="sr-only">{t('navigation.openMainMenu')}</span>
                <Bars3Icon aria-hidden="true" className="block size-6 group-data-[open]:hidden" />
                <XMarkIcon aria-hidden="true" className="hidden size-6 group-data-[open]:block" />
              </DisclosureButton>
            </div>
          </div>
        </div>

        <DisclosurePanel className="sm:hidden">
          <div className="space-y-1 pb-3 pt-2">
            {navigation.map((item) => (
              <DisclosureButton
                key={item.name}
                as="a"
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
                className={
                  item.current
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 block border-l-4 py-2 pl-3 pr-4 text-base font-medium'
                    : 'border-transparent text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 block border-l-4 py-2 pl-3 pr-4 text-base font-medium'
                }
              >
                {t(item.name)}
              </DisclosureButton>
            ))}
            <DisclosureButton
              onClick={handleSignOut}
              className="block border-l-4 py-2 pl-3 pr-4 text-base font-medium text-gray-700 hover:text-gray-900"
            >
              {t('navigation.signOut')}
            </DisclosureButton>
          </div>
        </DisclosurePanel>
      </Disclosure>
    </div>
  </div>
  <ErrorNotification message={error} />
  </>
)
}
