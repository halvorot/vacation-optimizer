# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Vacation optimizer SPA that maximizes consecutive time off by strategically placing vacation days around weekends/holidays using greedy algorithm. Target: Norwegian employees. Tech: React 19 + TypeScript + Tailwind v4 + Zustand + Vitest.

## Commands

### Development
```bash
bun install              # Install deps
bun run dev              # Dev server (localhost:5173)
bun run build            # TypeScript check + production build
bun run preview          # Preview production build
```

### Testing
```bash
bun run test             # Vitest watch mode
bun run test:run         # Run tests once (CI)
bun run test:ui          # Vitest browser UI
```

### Linting & Type Checking
```bash
bun run lint             # ESLint check
bun run lint:fix         # Auto-fix issues
bun run type-check       # TypeScript compilation check
```

### Docker
```bash
docker-compose up        # Local dev (localhost:8080)
docker build -t vacation-optimizer .
docker run -p 8080:80 vacation-optimizer
```

## Architecture

### State Management (Zustand)
Single store in `src/lib/state/store.ts` (269 lines) manages all app state with devtools middleware. Language persists to localStorage. Components use selectors to subscribe to state slices.

Key actions:
- `setLanguage`, `setYear`, `toggleHoliday`, `optimize`, `reset`
- `calendarData` auto-rebuilds on state changes

### Optimization Algorithm (`src/lib/optimizer/`)
Greedy algorithm iteratively selects vacation days with highest score:
- **Bridge days** (connect two periods) score highest
- **Extending existing periods** score high
- **Standalone days** score lower

Modules:
- `optimizer.ts`: Main entry point
- `scorer.ts`: Day scoring logic (consecutive days gained + bonuses)
- `validator.ts`: Constraint validation (e.g., "must take 14 days in summer")
- `utils.ts`: Build candidates, calculate periods/stats

Complexity: O(d × n log n) where d=vacation days (~10-50), n=candidates (~250 workdays). Runs <100ms.

### Component Structure
```
App
├── LanguageToggle (i18n toggle)
├── InputPanel
│   ├── YearSelector
│   ├── VacationDaysInput
│   ├── HolidaySelector (Norwegian holidays 2024-2030 + custom)
│   ├── PeriodSelector (whole-year, from-today, custom)
│   └── ConstraintInput (min days in date range)
└── Calendar
    ├── CalendarMonth (×12)
    │   └── CalendarDay (×28-31, memoized)
    ├── CalendarStats (longest period, efficiency score)
    └── CalendarLegend
```

Components use barrel exports (`components/calendar/index.ts`). Functional components with hooks, no class components.

### Type System (`src/types/`)
Strong typing throughout:
- `calendar.ts`: CalendarDay, CalendarMonth, VacationPeriod
- `inputs.ts`: Holiday, OptimizationPeriod, Constraint, OptimizationInputs
- `optimization.ts`: OptimizationResult, OptimizationStats, DayScore
- Custom errors: `OptimizationError`, `ConstraintError`

Strict TypeScript: no implicit `any`, unused variable detection enabled.

### i18n (react-i18next)
- Languages: Norwegian (default), English
- Config: `src/lib/i18n/`
- Translations: `en.ts`, `no.ts` with namespaced keys (e.g., `inputs.year`, `common.optimize`)
- Language stored in localStorage

### Date Handling (date-fns)
All dates stored as midnight UTC to avoid timezone issues. Key utils in `src/lib/calendar/dateUtils.ts`:
- `isWeekend`, `isSameDay`, `addDays`, `eachDayOfYear`
- Norwegian holidays pre-loaded in `src/constants/norwayHolidays.ts` (2024-2030)

### Testing (Vitest + jsdom)
Setup file: `src/test/setup.ts` (imported before each test).

Main tests in `tests/`:
- `optimizer.test.ts` (502 lines, 23 suites): Algorithm coverage including constraints, edge cases, stats
- `scorer.test.ts`, `validator.test.ts`, `dateUtils.test.ts`, `norwayHolidays.test.ts`

Pattern: Arrange-Act-Assert with section comments. Tests must be deterministic and independent.

### Styling (Tailwind v4)
Vite plugin for Tailwind. Custom theme colors in `@theme` block:
- `--color-ocean` (blue), `--color-sand` (beige), `--color-coral` (orange), `--color-palm` (green)

Mobile-first responsive design. Semantic HTML with ARIA labels for accessibility.

## Key Files

| File | Purpose |
|------|---------|
| `src/lib/state/store.ts` | Central Zustand store (269 lines) |
| `src/lib/optimizer/optimizer.ts` | Greedy algorithm entry point (80+ lines) |
| `tests/optimizer.test.ts` | Comprehensive algorithm tests (502 lines, 23 suites) |
| `src/constants/norwayHolidays.ts` | Norwegian public holidays 2024-2030 |
| `docs/ARCHITECTURE.md` | Technical decisions & patterns |
| `docs/OPTIMIZATION_ALGORITHM.md` | Algorithm details with examples |

## Development Notes

### Build System
- **Vite 7**: Dev server, HMR, production build
- **TypeScript**: Strict mode, target ES2022, bundler module resolution
- **ESLint**: Flat config with React Hooks + React Refresh rules
- **Bun**: Package manager (faster than npm/yarn)

### Docker
Multi-stage build (Bun → Nginx). Nginx serves static assets with SPA fallback routing. Production image uses Alpine Linux.

### Testing
Vitest with jsdom environment. Globals enabled for test functions (describe, it, expect). Run `bun run test` before stating feature complete.

### Pure Frontend
No backend - all logic client-side. No user accounts in MVP. Stateless approach simplifies deployment, eliminates server costs.

### Constraint Satisfaction
Algorithm validates constraints before/during optimization. Throws `ConstraintError` if impossible (e.g., requesting 14 summer days but only 10 workdays available).

## Code Conventions

- No unused imports/variables (enforced by TypeScript)
- Functional components only
- Pure functions in optimizer (easy to test)
- Immutable state updates (Zustand enforces)
- Barrel exports for clean imports
- date-fns for all date operations (no Date manipulation)

## Edge Cases Handled

- Zero/negative vacation days
- Impossible constraints
- All holidays disabled
- Many already-set days
- Leap years (February 29)
- Very short optimization periods
- Constraint interaction with already-set days

## Future Enhancements (documented)

Phase 2: Save/load configs (localStorage), URL sharing, PDF export
Phase 3: Optional backend (user accounts, cloud sync), multiple strategies, team coordination
Phase 4: Mobile app (React Native), calendar integrations (Google/Outlook), multi-country support
