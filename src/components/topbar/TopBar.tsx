/**
 * TopBar component
 * Slim header with year, vacation days, period selector, optimize button, language toggle
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';
import type { Language, OptimizationPeriodType } from '../../types';

export const TopBar: React.FC = () => {
  const { t, i18n } = useTranslation();

  // Store selectors
  const year = useStore((state) => state.year);
  const setYear = useStore((state) => state.setYear);
  const vacationDays = useStore((state) => state.availableVacationDays);
  const setVacationDays = useStore((state) => state.setAvailableVacationDays);
  const maxPeriodLength = useStore((state) => state.maxPeriodLength);
  const setMaxPeriodLength = useStore((state) => state.setMaxPeriodLength);
  const period = useStore((state) => state.optimizationPeriod);
  const setPeriod = useStore((state) => state.setOptimizationPeriod);
  const optimize = useStore((state) => state.optimize);
  const isOptimizing = useStore((state) => state.isOptimizing);
  const setLanguage = useStore((state) => state.setLanguage);
  const constraints = useStore((state) => state.constraints);
  const removeConstraint = useStore((state) => state.removeConstraint);

  const [customDate, setCustomDate] = useState<string>('');
  const years = Array.from({ length: 7 }, (_, i) => 2024 + i);

  const handlePeriodChange = (type: OptimizationPeriodType) => {
    if (type === 'from-date' && customDate) {
      setPeriod({ type, startDate: new Date(customDate) });
    } else {
      setPeriod({ type });
    }
  };

  const handleCustomDateChange = (dateStr: string) => {
    setCustomDate(dateStr);
    if (dateStr) {
      setPeriod({ type: 'from-date', startDate: new Date(dateStr) });
    }
  };

  const handleLanguageToggle = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const currentLang = i18n.language as Language;

  return (
    <div className="sticky top-0 z-50 bg-white shadow-md">
      <div className="max-w-screen-2xl mx-auto px-4 py-3 space-y-3">
        {/* Main controls row */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Left: Logo/Title */}
          <h1 className="text-lg font-bold text-gray-900 whitespace-nowrap">
            {t('common.title')}
          </h1>

          {/* Center: Controls */}
          <div className="flex items-center gap-4 flex-wrap flex-1 justify-center">
            {/* Year Selector */}
            <div className="flex items-center gap-2">
              <label htmlFor="year" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                {t('inputs.year')}:
              </label>
              <select
                id="year"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-ocean focus:border-ocean text-sm"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Vacation Days Input */}
            <div className="flex items-center gap-2">
              <label htmlFor="vacationDays" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                {t('inputs.vacationDays')}:
              </label>
              <input
                id="vacationDays"
                type="number"
                min="0"
                max="50"
                value={vacationDays}
                onChange={(e) => setVacationDays(Number(e.target.value))}
                className="w-16 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-ocean focus:border-ocean text-sm"
              />
            </div>

            {/* Max Period Length Input */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="maxPeriodLength"
                className="text-sm font-medium text-gray-700 whitespace-nowrap"
                title={t('inputs.maxPeriodLengthTooltip')}
              >
                {t('inputs.maxPeriodLength')}:
              </label>
              <input
                id="maxPeriodLength"
                type="number"
                min="3"
                max="60"
                value={maxPeriodLength}
                onChange={(e) => setMaxPeriodLength(Number(e.target.value))}
                className="w-16 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-ocean focus:border-ocean text-sm"
                title={t('inputs.maxPeriodLengthTooltip')}
              />
            </div>

            {/* Period Selector - Compact Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="period" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                {t('inputs.period')}:
              </label>
              <select
                id="period"
                value={period.type}
                onChange={(e) => handlePeriodChange(e.target.value as OptimizationPeriodType)}
                className="px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-ocean focus:border-ocean text-sm"
              >
                <option value="whole-year">{t('period.wholeYear')}</option>
                <option value="from-today">{t('period.fromToday')}</option>
                <option value="from-date">{t('period.fromDate')}</option>
              </select>
              {period.type === 'from-date' && (
                <input
                  type="date"
                  value={customDate}
                  onChange={(e) => handleCustomDateChange(e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-ocean focus:border-ocean"
                />
              )}
            </div>

          </div>

          {/* Right: Optimize + Language */}
          <div className="flex items-center gap-3">
            {/* Optimize Button - Prominent */}
            <button
              onClick={optimize}
              disabled={isOptimizing}
              className="cursor-pointer px-6 py-2 bg-coral hover:bg-coral-dark text-white font-semibold rounded-lg shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isOptimizing ? t('common.optimizing') : t('common.optimize')}
            </button>

            {/* Language Toggle */}
            <div className="flex items-center gap-1 border border-gray-300 rounded overflow-hidden">
              <button
                onClick={() => handleLanguageToggle('no')}
                className={`cursor-pointer px-3 py-1 text-sm font-medium transition-colors ${
                  currentLang === 'no'
                    ? 'bg-ocean text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                NO
              </button>
              <button
                onClick={() => handleLanguageToggle('en')}
                className={`cursor-pointer px-3 py-1 text-sm font-medium transition-colors ${
                  currentLang === 'en'
                    ? 'bg-ocean text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Constraint chips row */}
        {constraints.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700">{t('inputs.constraint')}:</span>
            {constraints.map((constraint) => (
              <div
                key={constraint.id}
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                  constraint.type === 'must-take'
                    ? 'bg-ocean/10 text-ocean border border-ocean/30'
                    : 'bg-coral/10 text-coral border border-coral/30'
                }`}
              >
                <span>{constraint.description}</span>
                <button
                  onClick={() => removeConstraint(constraint.id)}
                  className="cursor-pointer hover:bg-black/10 rounded-full p-0.5 transition-colors"
                  title={t('inputs.removeConstraint')}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
