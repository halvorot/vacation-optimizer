/**
 * HolidaySelector component
 * Checkboxes for Norway holidays + custom date picker
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';

export const HolidaySelector: React.FC = () => {
  const { t } = useTranslation();
  const holidays = useStore((state) => state.holidays);
  const toggleHoliday = useStore((state) => state.toggleHoliday);
  const addCustomHoliday = useStore((state) => state.addCustomHoliday);
  const removeCustomHoliday = useStore((state) => state.removeCustomHoliday);

  const [customDate, setCustomDate] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');

  const handleAddCustom = () => {
    if (customDate && customName) {
      addCustomHoliday(new Date(customDate), customName);
      setCustomDate('');
      setCustomName('');
    }
  };

  const predefinedHolidays = holidays.filter((h) => !h.isCustom);
  const customHolidays = holidays.filter((h) => h.isCustom);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {t('inputs.holidays')}
      </label>

      {/* Predefined holidays */}
      <div className="space-y-1 mb-4 max-h-48 overflow-y-auto">
        {predefinedHolidays.map((holiday) => (
          <label key={holiday.id} className="flex items-center">
            <input
              type="checkbox"
              checked={holiday.isEnabled}
              onChange={() => toggleHoliday(holiday.id)}
              className="mr-2 text-ocean focus:ring-ocean"
            />
            <span className="text-sm">{holiday.name}</span>
          </label>
        ))}
      </div>

      {/* Custom holidays */}
      {customHolidays.length > 0 && (
        <div className="mb-4 space-y-1">
          {customHolidays.map((holiday) => (
            <div key={holiday.id} className="flex items-center justify-between">
              <label className="flex items-center flex-1">
                <input
                  type="checkbox"
                  checked={holiday.isEnabled}
                  onChange={() => toggleHoliday(holiday.id)}
                  className="mr-2 text-ocean focus:ring-ocean"
                />
                <span className="text-sm">{holiday.name}</span>
              </label>
              <button
                onClick={() => removeCustomHoliday(holiday.id)}
                className="cursor-pointer text-xs text-red-600 hover:text-red-800"
              >
                {t('common.remove')}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add custom holiday */}
      <div className="pt-3 border-t border-gray-200">
        <div className="text-xs font-medium text-gray-600 mb-2">
          {t('inputs.customHoliday')}
        </div>
        <div className="space-y-2">
          <input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-ocean focus:border-ocean"
          />
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder={t('inputs.customHolidayName')}
            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-ocean focus:border-ocean"
          />
          <button
            onClick={handleAddCustom}
            disabled={!customDate || !customName}
            className="cursor-pointer w-full px-3 py-1 bg-ocean text-white rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-ocean-dark transition-colors"
          >
            {t('common.add')}
          </button>
        </div>
      </div>
    </div>
  );
};
