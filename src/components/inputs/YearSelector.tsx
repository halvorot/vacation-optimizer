/**
 * YearSelector component
 * Dropdown for selecting year (2024-2030)
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';

export const YearSelector: React.FC = () => {
  const { t } = useTranslation();
  const year = useStore((state) => state.year);
  const setYear = useStore((state) => state.setYear);

  const years = Array.from({ length: 7 }, (_, i) => 2024 + i);

  return (
    <div>
      <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-1">
        {t('inputs.year')}
      </label>
      <select
        id="year"
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-ocean focus:border-ocean"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
};
