/**
 * Zustand store for vacation optimizer state management
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type {
  Holiday,
  OptimizationPeriod,
  Constraint,
  OptimizationResult,
  CalendarMonth,
  CalendarDay,
  Language,
  DragState,
  SelectionMenuState,
} from '../../types';
import { getNorwayHolidays } from '../../constants/norwayHolidays';
import { buildCalendar } from '../calendar/calendarBuilder';
import { isSameDay } from '../calendar/dateUtils';

/**
 * Vacation optimizer store interface
 */
interface VacationStore {
  // UI State
  language: Language;

  // Input State
  year: number;
  holidays: Holiday[];
  alreadySetDays: Date[];
  availableVacationDays: number;
  optimizationPeriod: OptimizationPeriod;
  constraints: Constraint[];
  maxPeriodLength: number; // Maximum consecutive days in a single vacation period

  // Drag State
  dragState: DragState | null;

  // Computed State
  calendarData: CalendarMonth[];
  optimizationResult: OptimizationResult | null;

  // UI State
  isOptimizing: boolean;
  error: string | null;

  // Selection Menu State (replaces dayPopup)
  selectionMenu: SelectionMenuState | null;

  // Constraint Config Dialog State
  constraintDialog: {
    isOpen: boolean;
    dateRange: { startDate: Date; endDate: Date } | null;
  } | null;

  // Actions
  setLanguage: (language: Language) => void;
  setYear: (year: number) => void;
  toggleHoliday: (holidayId: string) => void;
  addCustomHoliday: (date: Date, name: string) => void;
  removeCustomHoliday: (holidayId: string) => void;
  toggleAlreadySetDay: (date: Date) => void;
  clearAlreadySetDays: () => void;
  setAvailableVacationDays: (days: number) => void;
  setOptimizationPeriod: (period: OptimizationPeriod) => void;
  addConstraint: (constraint: Constraint) => void;
  removeConstraint: (constraintId: string) => void;
  clearConstraints: () => void;
  setMaxPeriodLength: (days: number) => void;
  optimize: () => void;
  reset: () => void;

  // Selection Menu Actions
  openSelectionMenu: (
    type: 'single' | 'range',
    data: { day?: CalendarDay; startDate?: Date; endDate?: Date },
    x: number,
    y: number
  ) => void;
  closeSelectionMenu: () => void;

  // Batch Day Actions
  markDaysAsVacation: (dates: Date[]) => void;
  clearDaysVacation: (dates: Date[]) => void;

  // Drag Actions
  startDrag: (date: Date, x: number, y: number) => void;
  updateDrag: (date: Date, x: number, y: number) => void;
  endDrag: (x: number, y: number) => void;
  cancelDrag: () => void;

  // Constraint Dialog Actions
  openConstraintDialog: (startDate: Date, endDate: Date) => void;
  closeConstraintDialog: () => void;

  // Internal: rebuild calendar
  rebuildCalendar: () => void;
}

/**
 * Get initial state
 */
const getInitialState = () => {
  const currentYear = new Date().getFullYear();
  const savedLanguage = (localStorage.getItem('language') as Language) || 'no';

  return {
    language: savedLanguage,
    year: currentYear,
    holidays: getNorwayHolidays(currentYear, savedLanguage),
    alreadySetDays: [],
    availableVacationDays: 25, // Typical Norwegian vacation days
    optimizationPeriod: {
      type: 'whole-year' as const,
    },
    constraints: [],
    maxPeriodLength: 23, // Default: 3 weeks + weekend (human-preferred max)
    dragState: null,
    calendarData: [],
    optimizationResult: null,
    isOptimizing: false,
    error: null,
    selectionMenu: null,
    constraintDialog: null,
  };
};

/**
 * Create the Zustand store
 */
export const useStore = create<VacationStore>()(
  devtools(
    (set, get) => ({
      ...getInitialState(),

      // Initialize calendar on first load
      calendarData: buildCalendar({
        ...getInitialState(),
      }),

      setLanguage: (language) => {
        localStorage.setItem('language', language);
        const state = get();
        const holidays = getNorwayHolidays(state.year, language);

        set({ language, holidays }, false, 'setLanguage');
        get().rebuildCalendar();
      },

      setYear: (year) => {
        const state = get();
        const holidays = getNorwayHolidays(year, state.language);

        set(
          {
            year,
            holidays,
            alreadySetDays: [], // Clear when year changes
            optimizationResult: null,
          },
          false,
          'setYear'
        );
        get().rebuildCalendar();
      },

      toggleHoliday: (holidayId) => {
        const state = get();
        const holidays = state.holidays.map((h) =>
          h.id === holidayId ? { ...h, isEnabled: !h.isEnabled } : h
        );

        set({ holidays }, false, 'toggleHoliday');
        get().rebuildCalendar();
      },

      addCustomHoliday: (date, name) => {
        const state = get();
        const customHoliday: Holiday = {
          id: `custom-${date.getTime()}`,
          date,
          name,
          isEnabled: true,
          isCustom: true,
        };

        set(
          { holidays: [...state.holidays, customHoliday] },
          false,
          'addCustomHoliday'
        );
        get().rebuildCalendar();
      },

      removeCustomHoliday: (holidayId) => {
        const state = get();
        const holidays = state.holidays.filter((h) => h.id !== holidayId);

        set({ holidays }, false, 'removeCustomHoliday');
        get().rebuildCalendar();
      },

      toggleAlreadySetDay: (date) => {
        const state = get();
        const exists = state.alreadySetDays.some((d) => isSameDay(d, date));

        const alreadySetDays = exists
          ? state.alreadySetDays.filter((d) => !isSameDay(d, date))
          : [...state.alreadySetDays, date];

        set({ alreadySetDays }, false, 'toggleAlreadySetDay');
        get().rebuildCalendar();
      },

      clearAlreadySetDays: () => {
        set({ alreadySetDays: [] }, false, 'clearAlreadySetDays');
        get().rebuildCalendar();
      },

      setAvailableVacationDays: (days) => {
        set(
          { availableVacationDays: Math.max(0, Math.min(50, days)) },
          false,
          'setAvailableVacationDays'
        );
      },

      setOptimizationPeriod: (period) => {
        set({ optimizationPeriod: period }, false, 'setOptimizationPeriod');
        get().rebuildCalendar();
      },

      addConstraint: (constraint) => {
        const state = get();
        set(
          { constraints: [...state.constraints, constraint] },
          false,
          'addConstraint'
        );
      },

      removeConstraint: (constraintId) => {
        const state = get();
        set(
          { constraints: state.constraints.filter((c) => c.id !== constraintId) },
          false,
          'removeConstraint'
        );
      },

      clearConstraints: () => {
        set({ constraints: [] }, false, 'clearConstraints');
      },

      setMaxPeriodLength: (days) => {
        set(
          { maxPeriodLength: Math.max(3, Math.min(60, days)) },
          false,
          'setMaxPeriodLength'
        );
      },

      optimize: () => {
        const state = get();

        // Validation
        if (state.availableVacationDays === 0) {
          set(
            { error: 'Please set available vacation days', isOptimizing: false },
            false,
            'optimize:error'
          );
          return;
        }

        set({ isOptimizing: true, error: null }, false, 'optimize:start');

        // Use setTimeout to avoid blocking UI
        setTimeout(async () => {
          try {
            // Import optimizer
            const optimizerModule = await import('../optimizer/optimizer');
            const optimizerFn = optimizerModule.default || optimizerModule.optimize;

            const result = optimizerFn({
              year: state.year,
              holidays: state.holidays,
              alreadySetDays: state.alreadySetDays,
              availableVacationDays: state.availableVacationDays,
              optimizationPeriod: state.optimizationPeriod,
              constraints: state.constraints.length > 0 ? state.constraints : undefined,
              maxPeriodLength: state.maxPeriodLength,
            });

            set(
              { optimizationResult: result, isOptimizing: false },
              false,
              'optimize:success'
            );
            get().rebuildCalendar();
          } catch (error) {
            set(
              {
                error:
                  error instanceof Error
                    ? error.message
                    : 'Optimization failed',
                isOptimizing: false,
              },
              false,
              'optimize:error'
            );
          }
        }, 10);
      },

      reset: () => {
        const initial = getInitialState();
        set({ ...initial }, false, 'reset');
        get().rebuildCalendar();
      },

      openSelectionMenu: (type, data, x, y) => {
        set(
          {
            selectionMenu: {
              isOpen: true,
              type,
              day: data.day,
              startDate: data.startDate,
              endDate: data.endDate,
              position: { x, y },
            },
            // Clear any stale drag state when opening menu
            dragState: null,
          },
          false,
          'openSelectionMenu'
        );
      },

      closeSelectionMenu: () => {
        set({ selectionMenu: null }, false, 'closeSelectionMenu');
      },

      markDaysAsVacation: (dates) => {
        const state = get();
        const newAlreadySetDays = [...state.alreadySetDays];

        dates.forEach((date) => {
          if (!newAlreadySetDays.some((d) => isSameDay(d, date))) {
            newAlreadySetDays.push(date);
          }
        });

        set({ alreadySetDays: newAlreadySetDays }, false, 'markDaysAsVacation');
        get().rebuildCalendar();
      },

      clearDaysVacation: (dates) => {
        const state = get();
        const newAlreadySetDays = state.alreadySetDays.filter(
          (d) => !dates.some((date) => isSameDay(d, date))
        );

        set({ alreadySetDays: newAlreadySetDays }, false, 'clearDaysVacation');
        get().rebuildCalendar();
      },

      startDrag: (date, x, y) => {
        set(
          {
            dragState: {
              startDate: date,
              currentEndDate: null,
              startPosition: { x, y },
              hasMoved: false,
            },
          },
          false,
          'startDrag'
        );
      },

      updateDrag: (date, x, y) => {
        const state = get();
        if (state.dragState) {
          // Check if mouse has moved enough (threshold of 5px)
          const dx = x - state.dragState.startPosition.x;
          const dy = y - state.dragState.startPosition.y;
          const hasMoved = state.dragState.hasMoved || Math.sqrt(dx * dx + dy * dy) > 5;

          set(
            {
              dragState: {
                ...state.dragState,
                currentEndDate: date,
                hasMoved,
              },
            },
            false,
            'updateDrag'
          );
        }
      },

      endDrag: (x, y) => {
        const state = get();
        if (!state.dragState) return;

        const { startDate, currentEndDate, hasMoved } = state.dragState;

        // Clear drag state first
        set({ dragState: null }, false, 'endDrag');

        // If mouse didn't move significantly, don't open range menu
        // (click handler will open single day menu)
        if (!hasMoved) {
          return;
        }

        const endDate = currentEndDate || startDate;

        // Ensure startDate <= endDate
        const [start, end] = startDate <= endDate
          ? [startDate, endDate]
          : [endDate, startDate];

        // Open selection menu for the range
        get().openSelectionMenu('range', { startDate: start, endDate: end }, x, y);
      },

      cancelDrag: () => {
        set({ dragState: null }, false, 'cancelDrag');
      },

      openConstraintDialog: (startDate, endDate) => {
        set(
          {
            constraintDialog: {
              isOpen: true,
              dateRange: { startDate, endDate },
            },
          },
          false,
          'openConstraintDialog'
        );
      },

      closeConstraintDialog: () => {
        set({ constraintDialog: null }, false, 'closeConstraintDialog');
      },

      rebuildCalendar: () => {
        const state = get();
        const calendarData = buildCalendar({
          year: state.year,
          holidays: state.holidays,
          alreadySetDays: state.alreadySetDays,
          optimizationResult: state.optimizationResult,
          optimizationPeriod: state.optimizationPeriod,
          language: state.language,
        });

        set({ calendarData }, false, 'rebuildCalendar');
      },
    }),
    { name: 'VacationStore' }
  )
);
