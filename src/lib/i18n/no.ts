/**
 * Norwegian translations
 */

export const no = {
  common: {
    title: 'Ferieoptimaliserer',
    optimize: 'Optimaliser',
    optimizing: 'Optimaliserer...',
    reset: 'Nullstill',
    clear: 'Tøm',
    language: 'Språk',
    close: 'Lukk',
    add: 'Legg til',
    remove: 'Fjern',
  },

  inputs: {
    year: 'År',
    vacationDays: 'Tilgjengelige feriedager',
    maxPeriodLength: 'Maks periode',
    maxPeriodLengthTooltip: 'Maksimalt antall sammenhengende dager i én ferieperiode',
    holidays: 'Helligdager',
    customHoliday: 'Egendefinert helligdag',
    customHolidayName: 'Navn på helligdag',
    alreadySetDays: 'Allerede planlagt',
    period: 'Optimeringsperiode',
    constraint: 'Begrensninger',
    constraintType: 'Type',
    constraintMustTake: 'Må ta ferie',
    constraintAvoid: 'Unngå å ta ferie',
    constraintMinDays: 'Minimum dager',
    constraintStartDate: 'Startdato',
    constraintEndDate: 'Sluttdato',
    constraintDescription: 'Beskrivelse',
    dragMode: 'Dra-modus',
    vacation: 'Ferie',
    removeConstraint: 'Fjern begrensning',
    dragToMarkVacation: 'Dra for å markere feriedager',
    dragToCreateConstraint: 'Dra for å lage begrensning',
  },

  period: {
    wholeYear: 'Hele året',
    fromToday: 'Fra i dag',
    fromDate: 'Fra dato',
  },

  holidays: {
    newYear: 'Nyttårsdag',
    maundyThursday: 'Skjærtorsdag',
    goodFriday: 'Langfredag',
    easterSunday: 'Første påskedag',
    easterMonday: 'Andre påskedag',
    labourDay: 'Arbeidernes dag',
    constitutionDay: 'Grunnlovsdag',
    ascensionDay: 'Kristi himmelfartsdag',
    whitSunday: 'Første pinsedag',
    whitMonday: 'Andre pinsedag',
    christmasDay: 'Første juledag',
    boxingDay: 'Andre juledag',
  },

  calendar: {
    legend: 'Forklaring',
    weekend: 'Helg',
    holiday: 'Helligdag',
    alreadySet: 'Allerede planlagt',
    optimized: 'Anbefalt',
    clickToToggle: 'Klikk for å endre planlagt',
    clickInstruction: 'Klikk på en hverdag i kalenderen for å markere den som allerede planlagt',
  },

  stats: {
    title: 'Optimeringsresultat',
    vacationDaysUsed: 'Feriedager brukt',
    vacationDaysRemaining: 'Dager gjenstående',
    numberOfPeriods: 'Antall perioder',
    longestPeriod: 'Lengste periode',
    averagePeriodLength: 'Gjennomsnittlig lengde',
    efficiencyScore: 'Effektivitet',
    consecutiveDays: '{{count}} sammenhengende dager',
    noResults: 'Klikk "Optimaliser" for å se resultat',
  },

  popup: {
    dayType: {
      weekend: 'Helg',
      holiday: 'Helligdag',
      workday: 'Hverdag',
      alreadySet: 'Allerede planlagt',
      optimized: 'Anbefalt',
    },
    actions: {
      markVacation: 'Marker som ferie',
      unmarkVacation: 'Fjern feriemarkering',
      addHoliday: 'Legg til helligdag',
      startConstraint: 'Start begrensning',
      batchMark: 'Massemarkér dager',
    },
    hint: 'Trykk Esc eller klikk utenfor for å lukke',
  },

  selectionMenu: {
    rangeSelected: 'Utvalg valgt',
    days: 'dager',
    workdays: 'hverdager',
    markAsVacation: 'Marker som ferie',
    clearVacation: 'Fjern ferie',
    markAsAvoid: 'Marker som unngå',
    createConstraint: 'Opprett begrensning',
    removeCustomHoliday: 'Fjern egendefinert helligdag',
  },

  errors: {
    optimizationFailed: 'Optimalisering feilet',
    noVacationDays: 'Vennligst sett tilgjengelige feriedager',
    constraintNotSatisfied: 'Begrensning kunne ikke oppfylles',
  },
} as const;
