/**
 * InputPanel component
 * Container for all input controls
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';
import { YearSelector } from './YearSelector';
import { VacationDaysInput } from './VacationDaysInput';
import { HolidaySelector } from './HolidaySelector';
import { PeriodSelector } from './PeriodSelector';
import { ConstraintInput } from './ConstraintInput';

export const InputPanel: React.FC = () => {
  const { t } = useTranslation();
  const optimize = useStore((state) => state.optimize);
  const reset = useStore((state) => state.reset);
  const isOptimizing = useStore((state) => state.isOptimizing);
  const error = useStore((state) => state.error);

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 lg:p-6 space-y-4">
      <h2 className="text-xl font-bold text-gray-800 mb-4">
        {t('inputs.year')} & {t('inputs.vacationDays')}
      </h2>

      <YearSelector />
      <VacationDaysInput />
      <PeriodSelector />
      <HolidaySelector />
      <ConstraintInput />

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={optimize}
          disabled={isOptimizing}
          className="cursor-pointer flex-1 px-4 py-2 bg-coral text-white rounded-md font-medium hover:bg-coral-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isOptimizing ? '...' : t('common.optimize')}
        </button>
        <button
          onClick={reset}
          disabled={isOptimizing}
          className="cursor-pointer px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t('common.reset')}
        </button>
      </div>
    </div>
  );
};
