/**
 * CalendarLegend component
 * Shows color legend for calendar states
 */

import React from 'react';
import { useTranslation } from 'react-i18next';

export const CalendarLegend: React.FC = () => {
  const { t } = useTranslation();

  const items = [
    { color: 'bg-blue-100 text-blue-600', label: t('calendar.weekend') },
    { color: 'bg-cyan-100 text-cyan-700', label: t('calendar.holiday') },
    { color: 'bg-green-100 text-green-800', label: t('calendar.alreadySet') },
    { color: 'bg-coral text-white ring-2 ring-coral-dark', label: t('calendar.optimized') },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
      <h3 className="text-sm font-semibold mb-3 text-gray-700">
        {t('calendar.legend')}
      </h3>
      <div className="flex flex-wrap gap-3 mb-3">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-6 h-6 rounded ${item.color}`} />
            <span className="text-sm text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
      <div className="text-sm text-blue-600 bg-blue-50 border border-blue-200 rounded p-2 flex items-start gap-2">
        <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        <span>{t('calendar.clickInstruction')}</span>
      </div>
    </div>
  );
};
