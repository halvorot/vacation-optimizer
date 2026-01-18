/**
 * SelectionMenu component
 * Unified menu for single day and range selections
 */

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../lib/state/store';
import { isSameDay, isWeekend } from '../../lib/calendar/dateUtils';
import type { Holiday, CalendarMonth, SelectionMenuState } from '../../types';

export const SelectionMenu: React.FC = () => {
  // Store selectors
  const selectionMenu = useStore((state) => state.selectionMenu);
  const closeSelectionMenu = useStore((state) => state.closeSelectionMenu);
  const toggleAlreadySetDay = useStore((state) => state.toggleAlreadySetDay);
  const markDaysAsVacation = useStore((state) => state.markDaysAsVacation);
  const clearDaysVacation = useStore((state) => state.clearDaysVacation);
  const addCustomHoliday = useStore((state) => state.addCustomHoliday);
  const removeCustomHoliday = useStore((state) => state.removeCustomHoliday);
  const openConstraintDialog = useStore((state) => state.openConstraintDialog);
  const addConstraint = useStore((state) => state.addConstraint);
  const holidays = useStore((state) => state.holidays);
  const calendarData = useStore((state) => state.calendarData);

  // Early return if menu is closed - this ensures component remounts with fresh state
  if (!selectionMenu?.isOpen) {
    return null;
  }

  // Render the actual menu content in a separate component so it unmounts/remounts
  return (
    <SelectionMenuContent
      selectionMenu={selectionMenu}
      closeSelectionMenu={closeSelectionMenu}
      toggleAlreadySetDay={toggleAlreadySetDay}
      markDaysAsVacation={markDaysAsVacation}
      clearDaysVacation={clearDaysVacation}
      addCustomHoliday={addCustomHoliday}
      removeCustomHoliday={removeCustomHoliday}
      openConstraintDialog={openConstraintDialog}
      addConstraint={addConstraint}
      holidays={holidays}
      calendarData={calendarData}
    />
  );
};

// Inner component that handles the menu content - remounts on each open
const SelectionMenuContent: React.FC<{
  selectionMenu: SelectionMenuState;
  closeSelectionMenu: () => void;
  toggleAlreadySetDay: (date: Date) => void;
  markDaysAsVacation: (dates: Date[]) => void;
  clearDaysVacation: (dates: Date[]) => void;
  addCustomHoliday: (date: Date, name: string) => void;
  removeCustomHoliday: (holidayId: string) => void;
  openConstraintDialog: (startDate: Date, endDate: Date) => void;
  addConstraint: (constraint: import('../../types').Constraint) => void;
  holidays: Holiday[];
  calendarData: CalendarMonth[];
}> = ({
  selectionMenu,
  closeSelectionMenu,
  toggleAlreadySetDay,
  markDaysAsVacation,
  clearDaysVacation,
  addCustomHoliday,
  removeCustomHoliday,
  openConstraintDialog,
  addConstraint,
  holidays,
  calendarData,
}) => {
  const { t } = useTranslation();
  const menuRef = useRef<HTMLDivElement>(null);
  const holidayInputRef = useRef<HTMLInputElement>(null);

  // Local state for holiday name input - fresh on each mount
  const [showHolidayInput, setShowHolidayInput] = useState(false);
  const [holidayName, setHolidayName] = useState('');

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        closeSelectionMenu();
      }
    };

    // Close on Escape key
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeSelectionMenu();
      }
    };

    // Small delay to prevent immediate close from the click that opened it
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }, 10);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [closeSelectionMenu]);

  // Focus holiday input when shown
  useEffect(() => {
    if (showHolidayInput && holidayInputRef.current) {
      holidayInputRef.current.focus();
    }
  }, [showHolidayInput]);

  const { type, position, day, startDate, endDate } = selectionMenu;

  // Calculate menu position (flip if near edge)
  const menuWidth = 300;
  const menuHeight = 280;
  const windowWidth = window.innerWidth;
  const windowHeight = window.innerHeight;

  let x = position.x;
  let y = position.y;

  // Flip horizontally if too close to right edge
  if (x + menuWidth > windowWidth - 20) {
    x = x - menuWidth;
  }

  // Flip vertically if too close to bottom edge
  if (y + menuHeight > windowHeight - 20) {
    y = y - menuHeight;
  }

  // Ensure minimum margins
  x = Math.max(10, Math.min(x, windowWidth - menuWidth - 10));
  y = Math.max(10, Math.min(y, windowHeight - menuHeight - 10));

  // Helper: Get workdays in a date range (skip weekends and holidays)
  const getWorkdaysInRange = (start: Date, end: Date): Date[] => {
    const days: Date[] = [];
    const current = new Date(start);
    while (current <= end) {
      const isWeekendDay = isWeekend(current);
      const isHolidayDay = holidays.some(
        (h) => h.isEnabled && isSameDay(h.date, current)
      );
      if (!isWeekendDay && !isHolidayDay) {
        days.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  // Helper: Check if any day in range is already set
  const hasAnySetDays = (start: Date, end: Date): boolean => {
    const current = new Date(start);
    while (current <= end) {
      // Find this day in calendar data
      for (const month of calendarData) {
        const found = month.days.find((d) => isSameDay(d.date, current));
        if (found?.isAlreadySet) return true;
      }
      current.setDate(current.getDate() + 1);
    }
    return false;
  };

  // Helper: Get all days in range (for clearing)
  const getAllDaysInRange = (start: Date, end: Date): Date[] => {
    const days: Date[] = [];
    const current = new Date(start);
    while (current <= end) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  // Find if this day is a custom holiday
  const findCustomHoliday = (date: Date) => {
    return holidays.find((h) => h.isCustom && isSameDay(h.date, date));
  };

  // ============ SINGLE DAY HANDLERS ============

  const handleMarkVacation = () => {
    if (day) {
      toggleAlreadySetDay(day.date);
    }
    closeSelectionMenu();
  };

  const handleAddHoliday = () => {
    if (!holidayName.trim() || !day) return;
    addCustomHoliday(day.date, holidayName.trim());
    closeSelectionMenu();
  };

  const handleRemoveCustomHoliday = () => {
    if (day) {
      const customHoliday = findCustomHoliday(day.date);
      if (customHoliday) {
        removeCustomHoliday(customHoliday.id);
      }
    }
    closeSelectionMenu();
  };

  const handleStartConstraint = () => {
    if (type === 'single' && day) {
      openConstraintDialog(day.date, day.date);
    } else if (type === 'range' && startDate && endDate) {
      openConstraintDialog(startDate, endDate);
    }
    closeSelectionMenu();
  };

  // ============ RANGE HANDLERS ============

  const handleMarkRangeAsVacation = () => {
    if (startDate && endDate) {
      const workdays = getWorkdaysInRange(startDate, endDate);
      markDaysAsVacation(workdays);
    }
    closeSelectionMenu();
  };

  const handleClearRangeVacation = () => {
    if (startDate && endDate) {
      const allDays = getAllDaysInRange(startDate, endDate);
      clearDaysVacation(allDays);
    }
    closeSelectionMenu();
  };

  const handleMarkAsAvoid = () => {
    if (startDate && endDate) {
      const start = formatDate(startDate);
      const end = formatDate(endDate);
      addConstraint({
        id: `constraint-${crypto.randomUUID()}`,
        type: 'avoid',
        startDate,
        endDate,
        description: `Avoid: ${start} - ${end}`,
      });
    }
    closeSelectionMenu();
  };

  // ============ RENDER HELPERS ============

  const getDayType = () => {
    if (!day) return '';
    if (day.isWeekend) return t('popup.dayType.weekend');
    if (day.isHoliday) return t('popup.dayType.holiday');
    if (day.isOptimized) return t('popup.dayType.optimized');
    if (day.isAlreadySet) return t('popup.dayType.alreadySet');
    return t('popup.dayType.workday');
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRangeInfo = () => {
    if (!startDate || !endDate) return { total: 0, workdays: 0 };
    const allDays = getAllDaysInRange(startDate, endDate);
    const workdays = getWorkdaysInRange(startDate, endDate);
    return { total: allDays.length, workdays: workdays.length };
  };

  // Check if this is a custom holiday
  const customHoliday = day ? findCustomHoliday(day.date) : null;

  // ============ RENDER ============

  return (
    <div
      ref={menuRef}
      className="fixed z-50 bg-white rounded-lg shadow-2xl border border-gray-200 w-[300px]"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-ocean/10 to-blue-50">
        {type === 'single' && day ? (
          <>
            <div className="font-semibold text-gray-900">{formatDate(day.date)}</div>
            <div className="text-xs text-gray-600 mt-0.5">
              {getDayType()}
              {day.holidayName && ` • ${day.holidayName}`}
            </div>
          </>
        ) : (
          <>
            <div className="font-semibold text-gray-900">
              {t('selectionMenu.rangeSelected')}
            </div>
            <div className="text-xs text-gray-600 mt-0.5">
              {startDate && endDate && (
                <>
                  {formatDate(startDate)} - {formatDate(endDate)}
                  <span className="ml-2">
                    ({getRangeInfo().total} {t('selectionMenu.days')}, {getRangeInfo().workdays} {t('selectionMenu.workdays')})
                  </span>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Actions */}
      <div className="p-2 space-y-1">
        {type === 'single' && day ? (
          // ============ SINGLE DAY MENU ============
          <>
            {/* Mark/Unmark Vacation (not for weekends/holidays) */}
            {!day.isWeekend && !day.isHoliday && (
              <button
                onClick={handleMarkVacation}
                className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <span
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                    day.isAlreadySet ? 'bg-green-500 border-green-500' : 'border-gray-400'
                  }`}
                >
                  {day.isAlreadySet && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                <span>
                  {day.isAlreadySet ? t('popup.actions.unmarkVacation') : t('popup.actions.markVacation')}
                </span>
              </button>
            )}

            {/* Add Custom Holiday (show input inline) */}
            {!day.isWeekend && !day.isHoliday && !customHoliday && (
              <>
                {!showHolidayInput ? (
                  <button
                    onClick={() => setShowHolidayInput(true)}
                    className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>{t('popup.actions.addHoliday')}</span>
                  </button>
                ) : (
                  <div className="px-3 py-2 space-y-2">
                    <input
                      ref={holidayInputRef}
                      type="text"
                      value={holidayName}
                      onChange={(e) => setHolidayName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && holidayName.trim()) {
                          handleAddHoliday();
                        }
                        if (e.key === 'Escape') {
                          setShowHolidayInput(false);
                          setHolidayName('');
                        }
                      }}
                      placeholder={t('inputs.customHolidayName')}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleAddHoliday}
                        disabled={!holidayName.trim()}
                        className="cursor-pointer flex-1 px-2 py-1 text-sm bg-cyan-600 text-white rounded hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {t('common.add')}
                      </button>
                      <button
                        onClick={() => {
                          setShowHolidayInput(false);
                          setHolidayName('');
                        }}
                        className="cursor-pointer px-2 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100"
                      >
                        {t('common.close')}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Remove Custom Holiday */}
            {customHoliday && (
              <button
                onClick={handleRemoveCustomHoliday}
                className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2 text-red-600"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>{t('selectionMenu.removeCustomHoliday')}</span>
              </button>
            )}

            {/* Create Constraint */}
            <button
              onClick={handleStartConstraint}
              className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{t('selectionMenu.createConstraint')}</span>
            </button>
          </>
        ) : (
          // ============ RANGE MENU ============
          <>
            {/* Mark Range as Vacation */}
            <button
              onClick={handleMarkRangeAsVacation}
              className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>{t('selectionMenu.markAsVacation')}</span>
            </button>

            {/* Clear Vacation in Range */}
            {startDate && endDate && hasAnySetDays(startDate, endDate) && (
              <button
                onClick={handleClearRangeVacation}
                className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span>{t('selectionMenu.clearVacation')}</span>
              </button>
            )}

            {/* Mark as Avoid (quick avoid constraint) */}
            <button
              onClick={handleMarkAsAvoid}
              className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4 text-coral" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <span>{t('selectionMenu.markAsAvoid')}</span>
            </button>

            {/* Create Constraint from Range */}
            <button
              onClick={handleStartConstraint}
              className="cursor-pointer w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{t('selectionMenu.createConstraint')}</span>
            </button>
          </>
        )}
      </div>

      {/* Footer hint */}
      <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-500 text-center">
        {t('popup.hint')}
      </div>
    </div>
  );
};
