import React from 'react';
import i18next from '../lib/i18n';
import { InputFieldProps, SubmitButtonProps, AuthFormProps, AuthFormContainerProps } from './types';
import { BackgroundUp, BackgroundDown } from "./backgroundComponents";

export const InputField = ({ id, name, type, value, onChange, label, required = true }: InputFieldProps) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-900">
      {label}
    </label>
    <input
      id={id}
      name={name}
      type={type}
      required={required}
      autoComplete={type === 'email' ? 'email' : type === 'password' ? 'current-password' : undefined}
      value={value}
      onChange={onChange}
      className="mt-2 block w-full rounded-md bg-white px-3 py-1.5 text-gray-900 outline outline-1 outline-gray-300 focus:outline-2 focus:outline-indigo-600"
    />
  </div>
);

export const SubmitButton = ({ isLoading, loadingText, text }: SubmitButtonProps) => (
  <button
    type="submit"
    className="w-full rounded-md bg-indigo-600 px-3 py-1.5 font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-indigo-600"
  >
    {isLoading ? loadingText : text}
  </button>
);

export const LanguageSwitcher = () => {
  const changeLanguage = (lang: string) => {
    i18next.changeLanguage(lang);
  };

  return (
    <div className="absolute top-8 right-8">
      <a
        href="#"
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { 
          e.preventDefault(); 
          changeLanguage('cs');
        }}
        className={i18next.language === 'cs' ? 'font-bold' : ''}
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
        className={i18next.language === 'en' ? 'font-bold' : ''}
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
}: AuthFormProps) => (
  <section className="w-full max-w-sm lg:w-96">
    <h2 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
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
      <SubmitButton 
        isLoading={isLoading} 
        loadingText={loadingText} 
        text={submitText} 
      />
    </form>
    <p className="mt-8 text-sm text-gray-500">
      <a href={footerLink} className="font-semibold text-indigo-600 hover:text-indigo-500">
        {footerLinkText}
      </a>
    </p>
  </section>
);

export const AuthFormContainer = ({ children }: AuthFormContainerProps) => (
  <div className="flex min-h-screen items-center justify-center relative px-8 py-6">
    <BackgroundUp />
    <BackgroundDown />
    <LanguageSwitcher />
    {children}
  </div>
);
