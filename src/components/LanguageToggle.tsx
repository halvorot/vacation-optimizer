/**
 * LanguageToggle component
 * Toggle between Norwegian and English
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../lib/state/store';
import type { Language } from '../types';

export const LanguageToggle: React.FC = () => {
  const { i18n } = useTranslation();
  const setLanguage = useStore((state) => state.setLanguage);

  const handleToggle = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const currentLang = i18n.language as Language;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => handleToggle('no')}
        className={`cursor-pointer px-3 py-1 rounded text-sm font-medium transition-colors ${
          currentLang === 'no'
            ? 'bg-ocean text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
      >
        NO
      </button>
      <button
        onClick={() => handleToggle('en')}
        className={`cursor-pointer px-3 py-1 rounded text-sm font-medium transition-colors ${
          currentLang === 'en'
            ? 'bg-ocean text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
      >
        EN
      </button>
    </div>
  );
};
