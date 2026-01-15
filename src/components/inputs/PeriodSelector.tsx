/**
 * PeriodSelector component
 * Radio buttons for optimization period
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';
import type { OptimizationPeriodType } from '../../types';

export const PeriodSelector: React.FC = () => {
  const { t } = useTranslation();
  const period = useStore((state) => state.optimizationPeriod);
  const setPeriod = useStore((state) => state.setOptimizationPeriod);

  const [customDate, setCustomDate] = useState<string>('');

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

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {t('inputs.period')}
      </label>

      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="radio"
            name="period"
            checked={period.type === 'whole-year'}
            onChange={() => handlePeriodChange('whole-year')}
            className="mr-2 text-ocean focus:ring-ocean"
          />
          <span className="text-sm">{t('period.wholeYear')}</span>
        </label>

        <label className="flex items-center">
          <input
            type="radio"
            name="period"
            checked={period.type === 'from-today'}
            onChange={() => handlePeriodChange('from-today')}
            className="mr-2 text-ocean focus:ring-ocean"
          />
          <span className="text-sm">{t('period.fromToday')}</span>
        </label>

        <div>
          <label className="flex items-center">
            <input
              type="radio"
              name="period"
              checked={period.type === 'from-date'}
              onChange={() => handlePeriodChange('from-date')}
              className="mr-2 text-ocean focus:ring-ocean"
            />
            <span className="text-sm">{t('period.fromDate')}</span>
          </label>

          {period.type === 'from-date' && (
            <input
              type="date"
              value={customDate}
              onChange={(e) => handleCustomDateChange(e.target.value)}
              className="mt-1 ml-6 px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-ocean focus:border-ocean"
            />
          )}
        </div>
      </div>
    </div>
  );
};
