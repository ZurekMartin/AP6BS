import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { signOut } from 'firebase/auth'
import { auth } from '@/app/lib/firebase'
import { useRouter, usePathname } from 'next/navigation'
import { navigation } from './constants'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Notification from './notification'
import Link from 'next/link'
import { HeaderProps } from './types'

export default function Header({ pageTitle }: HeaderProps) {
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
    <header>
      <Disclosure as="nav" className="border-b border-gray-200 bg-white px-8 mx-auto max-w-7xl">
        <div className="flex h-16 items-center justify-between">
          <h2 className="text-base/7 font-semibold text-gray-900 sm:hidden">{pageTitle}</h2>
          <nav className="hidden sm:flex sm:space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                aria-current={item.href === currentPath ? 'page' : undefined}
                className={`text-sm text-gray-700 hover:text-gray-900 ${item.href === currentPath ? 'font-bold' : ''}`}
              >
                {t(item.name)}
              </Link>
            ))}
          </nav>
          <button onClick={handleSignOut} className="text-sm text-gray-700 hover:text-gray-900 hidden sm:block">
            {t('navigation.signOut')}
          </button>
          <DisclosureButton className="group -mr-2 p-2 text-gray-400 sm:hidden">
            <span className="sr-only">{t('navigation.openMainMenu')}</span>
            <Bars3Icon aria-hidden="true" className="block size-6 group-data-[open]:hidden" />
            <XMarkIcon aria-hidden="true" className="hidden size-6 group-data-[open]:block" />
          </DisclosureButton>
        </div>
        <DisclosurePanel className="sm:hidden">
          <hr className="border-t border-gray-200" />
          <nav>
            {navigation.map((item) => (
              <DisclosureButton
                key={item.name}
                as="a"
                href={item.href}
                aria-current={item.href === currentPath ? 'page' : undefined}
                className={`block py-4 text-base text-gray-700 hover:text-gray-900 ${item.href === currentPath ? 'font-bold' : ''}`}
              >
                {t(item.name)}
              </DisclosureButton>
            ))}
            <hr className="border-t border-gray-200" />
            <DisclosureButton
              onClick={handleSignOut}
              className="block py-4 text-base text-gray-700 hover:text-gray-900"
            >
              {t('navigation.signOut')}
            </DisclosureButton>
          </nav>
        </DisclosurePanel>
      </Disclosure>
      <Notification message={error} type="error" />
    </header>
  )
}
