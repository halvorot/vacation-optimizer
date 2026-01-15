/**
 * CalendarStats component
 * Display optimization statistics
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import type { OptimizationResult } from '../../types';

interface CalendarStatsProps {
  result: OptimizationResult | null;
}

export const CalendarStats: React.FC<CalendarStatsProps> = ({ result }) => {
  const { t } = useTranslation();

  if (!result) {
    return (
      <div className="bg-sand rounded-lg shadow-sm p-4 text-center text-gray-500">
        {t('stats.noResults')}
      </div>
    );
  }

  const { stats, longestPeriod } = result;

  const statItems = [
    {
      label: t('stats.vacationDaysUsed'),
      value: stats.vacationDaysUsed,
    },
    {
      label: t('stats.vacationDaysRemaining'),
      value: stats.vacationDaysRemaining,
    },
    {
      label: t('stats.numberOfPeriods'),
      value: stats.numberOfPeriods,
    },
    {
      label: t('stats.averagePeriodLength'),
      value: stats.averagePeriodLength.toFixed(1),
    },
    {
      label: t('stats.efficiencyScore'),
      value: stats.efficiencyScore.toFixed(2),
    },
  ];

  return (
    <div className="bg-sand rounded-lg shadow-sm p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {t('stats.title')}
      </h3>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
        {statItems.map((item, i) => (
          <div key={i}>
            <div className="text-2xl font-bold text-ocean">{item.value}</div>
            <div className="text-xs text-gray-600">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Longest period */}
      {longestPeriod && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">{t('stats.longestPeriod')}</div>
          <div className="text-lg font-semibold text-ocean">
            {t('stats.consecutiveDays', { count: longestPeriod.consecutiveDays })}
          </div>
          <div className="text-xs text-gray-500">
            {longestPeriod.start.toLocaleDateString()} -{' '}
            {longestPeriod.end.toLocaleDateString()}
          </div>
        </div>
      )}
    </div>
  );
};
