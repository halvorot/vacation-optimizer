/**
 * CalendarToolbar component
 * Horizontal toolbar with legend, stats, and constraint chips
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import type { OptimizationResult } from '../../types';

interface CalendarToolbarProps {
  result: OptimizationResult | null;
}

export const CalendarToolbar: React.FC<CalendarToolbarProps> = ({ result }) => {
  const { t } = useTranslation();

  const legendItems = [
    { color: 'bg-blue-100 text-blue-600', label: t('calendar.weekend') },
    { color: 'bg-cyan-100 text-cyan-700', label: t('calendar.holiday') },
    { color: 'bg-green-100 text-green-800', label: t('calendar.alreadySet') },
    { color: 'bg-coral text-white ring-2 ring-coral-dark', label: t('calendar.optimized') },
  ];

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm mb-6">
      <div className="max-w-screen-2xl mx-auto px-4 py-4">
        {/* Legend - Compact Horizontal */}
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <span className="text-sm font-semibold text-gray-700">{t('calendar.legend')}:</span>
          {legendItems.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-5 h-5 rounded ${item.color}`} />
              <span className="text-sm text-gray-600">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Stats - Horizontal Bar */}
        {result ? (
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div>
              <span className="font-medium text-gray-700">{t('stats.vacationDaysUsed')}:</span>{' '}
              <span className="font-bold text-ocean">{result.stats.vacationDaysUsed}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">{t('stats.vacationDaysRemaining')}:</span>{' '}
              <span className="font-bold text-ocean">{result.stats.vacationDaysRemaining}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">{t('stats.numberOfPeriods')}:</span>{' '}
              <span className="font-bold text-ocean">{result.stats.numberOfPeriods}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">{t('stats.averagePeriodLength')}:</span>{' '}
              <span className="font-bold text-ocean">{result.stats.averagePeriodLength.toFixed(1)}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">{t('stats.efficiencyScore')}:</span>{' '}
              <span className="font-bold text-ocean">{result.stats.efficiencyScore.toFixed(2)}</span>
            </div>
            {result.longestPeriod && (
              <div className="border-l border-gray-300 pl-4">
                <span className="font-medium text-gray-700">{t('stats.longestPeriod')}:</span>{' '}
                <span className="font-bold text-coral">
                  {t('stats.consecutiveDays', { count: result.longestPeriod.consecutiveDays })}
                </span>
                <span className="text-xs text-gray-500 ml-2">
                  ({result.longestPeriod.start.toLocaleDateString()} - {result.longestPeriod.end.toLocaleDateString()})
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm text-gray-500 text-center py-2">
            {t('stats.noResults')}
          </div>
        )}

        {/* Constraint Chips - Placeholder for Phase 3 */}
        <div className="mt-3 flex flex-wrap gap-2">
          {/* Will be populated with constraint chips in Phase 3 */}
        </div>
      </div>
    </div>
  );
};
