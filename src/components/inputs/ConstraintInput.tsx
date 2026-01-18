/**
 * ConstraintInput component
 * Simple form for must-take constraints
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';

export const ConstraintInput: React.FC = () => {
  const { t } = useTranslation();
  const constraints = useStore((state) => state.constraints);
  const addConstraint = useStore((state) => state.addConstraint);
  const removeConstraint = useStore((state) => state.removeConstraint);

  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [minDays, setMinDays] = useState<number>(3);

  const handleAdd = () => {
    if (startDate && endDate && minDays > 0) {
      addConstraint({
        id: `constraint-${Date.now()}`,
        type: 'must-take',
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        minDays,
        description: `${t('inputs.constraintMustTake')}: ${minDays} ${t('inputs.vacationDays')}`,
      });
      setStartDate('');
      setEndDate('');
      setMinDays(3);
    }
  };

  if (constraints.length > 0) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('inputs.constraint')}
        </label>
        <div className="space-y-2">
          {constraints.map((constraint) => (
            <div key={constraint.id} className="bg-green-50 border border-green-200 rounded-md p-3">
              <div className="text-sm text-gray-700 mb-2">
                {constraint.description}
              </div>
              <div className="text-xs text-gray-500 mb-2">
                {constraint.startDate.toLocaleDateString()} -{' '}
                {constraint.endDate.toLocaleDateString()}
              </div>
              <button
                onClick={() => removeConstraint(constraint.id)}
                className="cursor-pointer text-xs text-red-600 hover:text-red-800"
              >
                {t('common.remove')}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {t('inputs.constraint')}
      </label>

      <div className="space-y-2">
        <div>
          <label className="block text-xs text-gray-600 mb-1">
            {t('inputs.constraintStartDate')}
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-ocean focus:border-ocean"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-600 mb-1">
            {t('inputs.constraintEndDate')}
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-ocean focus:border-ocean"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-600 mb-1">
            {t('inputs.constraintMinDays')}
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={minDays}
            onChange={(e) => setMinDays(Number(e.target.value))}
            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-ocean focus:border-ocean"
          />
        </div>

        <button
          onClick={handleAdd}
          disabled={!startDate || !endDate || minDays <= 0}
          className="cursor-pointer w-full px-3 py-2 bg-ocean text-white rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-ocean-dark transition-colors"
        >
          {t('common.add')}
        </button>
      </div>
    </div>
  );
};
