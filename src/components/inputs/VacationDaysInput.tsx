/**
 * VacationDaysInput component
 * Number input for available vacation days (0-50)
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';

export const VacationDaysInput: React.FC = () => {
  const { t } = useTranslation();
  const vacationDays = useStore((state) => state.availableVacationDays);
  const setVacationDays = useStore((state) => state.setAvailableVacationDays);

  return (
    <div>
      <label htmlFor="vacationDays" className="block text-sm font-medium text-gray-700 mb-1">
        {t('inputs.vacationDays')}
      </label>
      <input
        id="vacationDays"
        type="number"
        min="0"
        max="50"
        value={vacationDays}
        onChange={(e) => setVacationDays(Number(e.target.value))}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-ocean focus:border-ocean"
      />
    </div>
  );
};
