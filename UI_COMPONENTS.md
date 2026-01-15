# UI Components Documentation

## Component Structure

### i18n Setup (`src/lib/i18n/`)
- **index.ts** - i18next configuration with localStorage language persistence
- **en.ts** - English translations
- **no.ts** - Norwegian translations (default)

Translation keys cover:
- Common UI actions
- Input labels
- Holiday names
- Calendar states
- Statistics
- Errors

### Calendar Components (`src/components/calendar/`)

#### CalendarDay.tsx
Single day cell with visual states:
- Weekend: light blue background (`bg-blue-100`)
- Holiday: cyan with tooltip showing name (`bg-cyan-100`)
- Already-set: green (`bg-green-100`)
- Optimized: coral with ring (`bg-coral ring-2 ring-coral-dark`)
- Outside period: 40% opacity
- Clickable to toggle already-set state

Memoized with `React.memo` for performance.

#### CalendarMonth.tsx
7×6 grid for single month:
- Month name header
- Weekday headers (S M T W T F S)
- Grid of CalendarDay components
- Responsive padding (3px mobile, 4px desktop)

#### Calendar.tsx
Main container:
- 12 months in responsive grid (1 col mobile, 2 cols tablet, 3 cols desktop)
- Integrates legend and stats
- Connects to Zustand store

#### CalendarLegend.tsx
Color legend showing:
- Weekend
- Holiday
- Already scheduled
- Recommended

#### CalendarStats.tsx
Displays optimization results:
- Vacation days used/remaining
- Number of periods
- Average period length
- Efficiency score
- Longest period with dates

### Input Components (`src/components/inputs/`)

#### InputPanel.tsx
Container with all controls:
- Year selector
- Vacation days input
- Period selector
- Holiday selector
- Constraint input
- Optimize/Reset buttons
- Error display

#### YearSelector.tsx
Dropdown for 2024-2030

#### VacationDaysInput.tsx
Number input (0-50) with validation

#### PeriodSelector.tsx
Radio buttons:
- Whole year
- From today
- From date (with date picker)

#### HolidaySelector.tsx
- Checkboxes for Norwegian holidays
- Custom holiday form (date + name)
- Add/remove custom holidays

#### ConstraintInput.tsx
Simple must-take constraint:
- Start/end date
- Minimum days
- Description
- Add/remove

### Other Components

#### LanguageToggle.tsx
NO/EN toggle buttons with active state styling

#### App.tsx
Root component:
- Header with title and language toggle
- 4-column responsive grid (1 col input panel, 3 cols calendar)
- Footer

## Theme Colors

Defined in `src/index.css`:
- **Ocean blue**: `#60a5fa` (primary actions, text)
- **Sand**: `#fef3c7` (stats background)
- **Coral**: `#fb923c` (optimize button, optimized days)
- **Palm green**: `#86efac` (accents)

## Responsive Design

Mobile-first with breakpoints:
- `sm:` 640px (2-col calendar grid)
- `lg:` 1024px (3-col calendar grid, 4-col layout)

## State Management

All components use Zustand hooks:
```tsx
const value = useStore((state) => state.value);
const action = useStore((state) => state.action);
```

## i18n Usage

```tsx
const { t } = useTranslation();
// ...
<div>{t('calendar.legend')}</div>
```

Language changes update store and i18n simultaneously.

## Key Features

1. **Click to toggle**: Click any workday to mark as already-scheduled
2. **Real-time updates**: Calendar rebuilds on any state change
3. **Async optimization**: Uses setTimeout + dynamic import to avoid blocking
4. **Memoization**: CalendarDay uses React.memo for 365+ cells
5. **Error handling**: Displays validation/optimization errors
6. **Accessible**: Proper labels, ARIA attributes, semantic HTML
7. **Type-safe**: Full TypeScript with strict mode

## Running

```bash
npm run dev    # Development server
npm run build  # Production build
npm run lint   # ESLint check
npm run test   # Vitest tests
```

All tests passing (146), build successful, no lint errors.
