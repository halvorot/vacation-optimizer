/**
 * English translations
 */

export const en = {
  common: {
    title: 'Vacation Optimizer',
    optimize: 'Optimize',
    optimizing: 'Optimizing...',
    reset: 'Reset',
    clear: 'Clear',
    language: 'Language',
    close: 'Close',
    add: 'Add',
    remove: 'Remove',
  },

  inputs: {
    year: 'Year',
    vacationDays: 'Available vacation days',
    maxPeriodLength: 'Max period',
    maxPeriodLengthTooltip: 'Maximum consecutive days in a single vacation period',
    holidays: 'Public holidays',
    customHoliday: 'Custom holiday',
    customHolidayName: 'Holiday name',
    alreadySetDays: 'Already scheduled',
    period: 'Optimization period',
    constraint: 'Constraints',
    constraintType: 'Type',
    constraintMustTake: 'Must take vacation',
    constraintAvoid: 'Avoid taking vacation',
    constraintMinDays: 'Minimum days',
    constraintStartDate: 'Start date',
    constraintEndDate: 'End date',
    constraintDescription: 'Description',
    dragMode: 'Drag mode',
    vacation: 'Vacation',
    removeConstraint: 'Remove constraint',
    dragToMarkVacation: 'Drag to mark vacation days',
    dragToCreateConstraint: 'Drag to create constraint',
  },

  period: {
    wholeYear: 'Whole year',
    fromToday: 'From today',
    fromDate: 'From date',
  },

  holidays: {
    newYear: "New Year's Day",
    maundyThursday: 'Maundy Thursday',
    goodFriday: 'Good Friday',
    easterSunday: 'Easter Sunday',
    easterMonday: 'Easter Monday',
    labourDay: 'Labour Day',
    constitutionDay: 'Constitution Day',
    ascensionDay: 'Ascension Day',
    whitSunday: 'Whit Sunday',
    whitMonday: 'Whit Monday',
    christmasDay: 'Christmas Day',
    boxingDay: 'Boxing Day',
  },

  calendar: {
    legend: 'Legend',
    weekend: 'Weekend',
    holiday: 'Public holiday',
    alreadySet: 'Already scheduled',
    optimized: 'Recommended',
    clickToToggle: 'Click to toggle scheduled',
    clickInstruction: 'Click any weekday in the calendar to mark it as already scheduled',
  },

  stats: {
    title: 'Optimization results',
    vacationDaysUsed: 'Vacation days used',
    vacationDaysRemaining: 'Days remaining',
    numberOfPeriods: 'Number of periods',
    longestPeriod: 'Longest period',
    averagePeriodLength: 'Average period length',
    efficiencyScore: 'Efficiency score',
    consecutiveDays: '{{count}} consecutive days',
    noResults: 'Click "Optimize" to see results',
  },

  popup: {
    dayType: {
      weekend: 'Weekend',
      holiday: 'Holiday',
      workday: 'Workday',
      alreadySet: 'Already scheduled',
      optimized: 'Recommended',
    },
    actions: {
      markVacation: 'Mark as vacation',
      unmarkVacation: 'Unmark vacation',
      addHoliday: 'Add custom holiday',
      startConstraint: 'Start constraint',
      batchMark: 'Batch mark days',
    },
    hint: 'Press Esc or click outside to close',
  },

  selectionMenu: {
    rangeSelected: 'Range selected',
    days: 'days',
    workdays: 'workdays',
    markAsVacation: 'Mark as vacation',
    clearVacation: 'Clear vacation',
    markAsAvoid: 'Mark as avoid',
    createConstraint: 'Create constraint',
    removeCustomHoliday: 'Remove custom holiday',
  },

  errors: {
    optimizationFailed: 'Optimization failed',
    noVacationDays: 'Please set available vacation days',
    constraintNotSatisfied: 'Constraint could not be satisfied',
  },
} as const;
