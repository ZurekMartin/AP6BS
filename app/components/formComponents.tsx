import React from 'react';
import i18next from '../lib/i18n';
import { InputFieldProps, SubmitButtonProps, AuthFormProps, AuthFormContainerProps } from './types';
import { BackgroundUp, BackgroundDown } from "./backgroundComponents";

export const InputField = ({ id, name, type, value, onChange, label, required = true }: InputFieldProps) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm/6 font-medium text-gray-900">
        {label}
      </label>
      <div className="mt-2">
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          autoComplete={type === 'email' ? 'email' : type === 'password' ? 'current-password' : undefined}
          value={value}
          onChange={onChange}
          className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
        />
      </div>
    </div>
  );
};

export const SubmitButton = ({ isLoading, loadingText, text }: SubmitButtonProps) => {
  return (
    <button
      type="submit"
      className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      {isLoading ? loadingText : text}
    </button>
  );
};

export const LanguageSwitcher = () => {
  const changeLanguage = (lang: string) => {
    i18next.changeLanguage(lang);
  };

  return (
    <div className="absolute top-4 right-4">
      <a
        href="#"
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { 
          e.preventDefault(); 
          changeLanguage('cs');
        }}
        className={`${i18next.language === 'cs' ? 'font-bold' : ''}`}
      >
        CS
      </a>
      <span className="mx-2 text-gray-500">|</span>
      <a
        href="#"
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { 
          e.preventDefault();
          changeLanguage('en');
        }}
        className={`${i18next.language === 'en' ? 'font-bold' : ''}`}
      >
        EN
      </a>
    </div>
  );
};

export const AuthForm = ({ 
  title, 
  email, 
  password, 
  setEmail, 
  setPassword, 
  handleSubmit, 
  isLoading, 
  loadingText, 
  submitText,  
  footerLink,
  footerLinkText,
  t
}: AuthFormProps) => {
  return (
    <div className="w-full max-w-sm lg:w-96">
      <div>
        <h2 className="text-2xl/9 font-bold tracking-tight text-gray-900">{title}</h2>
      </div>
      <div id="form" className="mt-8">
        <div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <InputField 
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              label={t("login.email")}
            />
            <InputField 
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              label={t("login.password")}
            />
            <div>
              <SubmitButton 
                isLoading={isLoading} 
                loadingText={loadingText} 
                text={submitText} 
              />
            </div>
          </form>
        </div>
        <div className="mt-8">
          <p className="text-sm/6 text-gray-500">
            <a href={footerLink} className="font-semibold text-indigo-600 hover:text-indigo-500">
              {footerLinkText}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export const AuthFormContainer = ({ children }: AuthFormContainerProps) => {
  return (
    <div className="flex min-h-screen flex-1 items-center justify-center relative">
      <BackgroundUp />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)] pointer-events-none"
      >
        <BackgroundDown />
      </div>
      <LanguageSwitcher />
      <div className="flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24 w-full h-full">
        {children}
      </div>
    </div>
  );
};
