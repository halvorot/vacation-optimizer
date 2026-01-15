# Vacation Optimizer - Architecture

## Technology Stack

### Core Technologies
- **React 18**: UI framework (latest stable)
- **TypeScript 5.6**: Type safety, better DX
- **Vite 7**: Fast build tool, modern dev server
- **Bun**: Package manager (faster than npm/yarn)

### Styling
- **Tailwind CSS v4**: Utility-first CSS framework
- **@tailwindcss/vite**: Vite integration plugin
- **Design Theme**: Summery vacation vibe (soft blues, warm sandy tones, coral accents)

### State Management
- **Zustand**: Lightweight, TypeScript-first state management
- **Why Zustand over Redux**:
  - Less boilerplate
  - Better TypeScript inference
  - Simpler API
  - No provider wrapping needed
  - Perfect for medium-sized apps

### Date Handling
- **date-fns**: Modern, tree-shakeable date library
- **Why date-fns over moment/dayjs**:
  - Tree-shakeable (smaller bundle)
  - Immutable (functional approach)
  - Active maintenance
  - TypeScript support
  - Pure functions

### Internationalization
- **react-i18next**: i18n framework for React
- **Why react-i18next**:
  - Industry standard
  - Full TypeScript support
  - Lazy loading translations
  - Pluralization & formatting
  - LocalStorage persistence

### Testing
- **Vitest**: Fast, Vite-native test runner
- **@testing-library/react**: Component testing
- **@testing-library/user-event**: User interaction simulation
- **Why Vitest over Jest**:
  - Native Vite integration
  - Faster execution
  - ESM support
  - Compatible with Jest API

### Deployment
- **Docker**: Containerization
- **Multi-stage build**: Optimize image size
- **Nginx**: Serve static files in production

## Architecture Decisions

### Pure Frontend Architecture
**Decision**: No backend, all logic client-side

**Rationale**:
- Simpler deployment
- No server costs
- Fast response (no network latency)
- Works offline (after initial load)
- Stateless (no user accounts needed for MVP)

**Trade-offs**:
- Can't save configurations cross-device (future: localStorage or optional backend)
- No server-side optimization (not needed - browser is fast enough)

### Component Architecture

```
App
├── LanguageToggle
├── InputPanel
│   ├── YearSelector
│   ├── HolidaySelector
│   │   ├── PredefinedHolidayList (Norwegian holidays)
│   │   └── CustomHolidayPicker
│   ├── VacationDaysInput
│   ├── PeriodSelector
│   └── ConstraintInput
├── OptimizeButton
└── ResultsView
    ├── CalendarView
    │   ├── CalendarLegend
    │   └── Calendar
    │       └── CalendarMonth (×12)
    │           └── CalendarDay (×28-31)
    └── StatsPanel
        └── VacationPeriodsList
```

**Component Design Principles**:
- **Single Responsibility**: Each component does one thing
- **Composition over Inheritance**: Build complex UI from simple components
- **Controlled Components**: State lives in Zustand store
- **Presentational vs Container**: Separate logic from presentation
- **Memoization**: Use React.memo for expensive components (CalendarDay)

### State Management Strategy

**Zustand Store Structure**:

```typescript
interface VacationStore {
  // Input State
  language: 'no' | 'en';
  year: number;
  holidays: Holiday[];
  alreadySetDays: Date[];
  availableVacationDays: number;
  optimizationPeriod: OptimizationPeriod;
  constraint: Constraint | null;

  // Computed State
  calendarData: CalendarMonth[];
  optimizationResult: OptimizationResult | null;

  // Actions
  setLanguage: (lang: 'no' | 'en') => void;
  setYear: (year: number) => void;
  toggleHoliday: (date: Date) => void;
  addCustomHoliday: (date: Date, name: string) => void;
  toggleAlreadySetDay: (date: Date) => void;
  setAvailableVacationDays: (days: number) => void;
  setOptimizationPeriod: (period: OptimizationPeriod) => void;
  setConstraint: (constraint: Constraint | null) => void;
  optimize: () => void;
  reset: () => void;
}
```

**State Derivation**:
- `calendarData`: Derived from year, holidays, alreadySetDays, optimizationResult
- `optimizationResult`: Computed by `optimize()` action

**Why not React Context**:
- Context causes re-renders of all consumers
- Zustand only re-renders components using changed state
- Better performance for frequent updates

### Optimization Algorithm

**Approach**: Greedy algorithm with constraint satisfaction

**Algorithm Flow**:
```
1. Build candidate days
   - Filter: within optimization period
   - Exclude: weekends, holidays, already-set days

2. Score each candidate day
   - Calculate consecutive days gained if selected
   - Bonus for bridge days (between weekend/holiday)
   - Bonus for constraint satisfaction
   - Penalty for standalone days

3. Greedy selection
   - While vacation days remain:
     - Select highest-scoring day
     - Mark as selected
     - Recalculate scores (context changed)
     - Check constraint still satisfiable

4. Post-process
   - Group consecutive days into periods
   - Calculate stats
   - Sort periods by length
```

**Time Complexity**: O(n²) where n = candidate days (~250 max)
- Acceptable for browser execution
- Typical run time: < 100ms

**Space Complexity**: O(n) for candidate list and scores

**Why Greedy over Dynamic Programming**:
- DP would be O(n × d) where d = vacation days
- Overkill for this problem
- Greedy gives good-enough results
- Much simpler to understand and debug

**Why not Exhaustive Search**:
- O(C(n,d)) = exponential
- 250 choose 25 = too slow for browser
- User expects instant results

### Date Utilities

**Core Functions**:
- `isWeekend(date)`: Check if Saturday/Sunday
- `isSameDay(date1, date2)`: Compare dates
- `addDays(date, n)`: Add n days
- `getYear(date)`: Extract year
- `startOfYear(year)`: First day of year
- `endOfYear(year)`: Last day of year
- `eachDayOfYear(year)`: Array of all days in year
- `calculateEaster(year)`: Computus algorithm for Easter date

**Date Normalization**:
- All dates stored as midnight UTC
- Avoid timezone issues
- Consistent comparison

### Calendar Rendering

**Strategy**: Grid-based with CSS Grid

**Layout**:
- **Month**: 7 columns (Sun-Sat) × 5-6 rows
- **Year**: Responsive grid of months (1-4 columns based on viewport)

**Visual States** (Tailwind classes):
```css
/* Weekend */
.bg-blue-50 .border-blue-200

/* Holiday */
.bg-cyan-100 .border-cyan-400 .font-semibold

/* Already-set */
.bg-green-200 .border-green-500

/* Optimized recommendation */
.bg-orange-200 .border-orange-500 .ring-2 .ring-orange-400

/* Outside optimization period */
.opacity-40

/* Multiple states: layered */
```

**Performance Optimizations**:
- `React.memo(CalendarDay)`: Prevent unnecessary re-renders
- `useMemo` for calendar data transformation
- No virtualization needed (365 days max)
- Debounce optimization recalculation (300ms)

**Interaction**:
- Click day → toggle already-set status
- Hover day → show tooltip (day info, optimization reasoning)
- Hover period → highlight all days in period

### Internationalization

**Setup**:
```typescript
i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      no: { translation: noTranslations },
    },
    lng: 'no', // default
    fallbackLng: 'no',
    interpolation: { escapeValue: false },
  });
```

**Translation Keys Structure**:
```json
{
  "common": {
    "optimize": "Optimize",
    "reset": "Reset",
    "language": "Language"
  },
  "inputs": {
    "year": "Year",
    "vacationDays": "Vacation Days Available",
    "alreadySet": "Already-Set Days"
  },
  "holidays": {
    "newYear": "New Year's Day",
    "easter": "Easter",
    ...
  },
  "stats": {
    "longestPeriod": "Longest Vacation",
    "totalPeriods": "Number of Periods"
  }
}
```

**Locale Persistence**: `localStorage.setItem('language', 'no')`

### Styling Strategy

**Tailwind v4 Setup**:
```css
/* src/index.css */
@import "tailwindcss";

@theme {
  --color-ocean: #60a5fa;     /* Soft blue */
  --color-sand: #fef3c7;      /* Warm beige */
  --color-coral: #fb923c;     /* Sunset orange */
  --color-palm: #86efac;      /* Gentle green */
}
```

**Design System**:
- **Primary**: Ocean blue (buttons, headers)
- **Secondary**: Coral (highlights, optimize button)
- **Background**: Sand/cream (warm, calm)
- **Accents**: Palm green (success states)
- **Text**: Dark gray (readable, not harsh black)

**Mobile-First**:
```css
/* Mobile: default styles */
.calendar { grid-cols-1 }

/* Tablet: sm breakpoint */
@media (min-width: 640px) {
  .calendar { grid-cols-2 }
}

/* Desktop: lg breakpoint */
@media (min-width: 1024px) {
  .calendar { grid-cols-4 }
}
```

### Docker Strategy

**Multi-stage Build**:
```dockerfile
# Stage 1: Build
FROM oven/bun:latest AS builder
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# Stage 2: Production
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Why Multi-stage**:
- Smaller final image (only dist files, no build tools)
- Security (no source code, no build dependencies)
- Faster deployment

**Nginx Config**:
```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;

  # SPA fallback
  location / {
    try_files $uri $uri/ /index.html;
  }

  # Cache static assets
  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
}
```

## File Structure

```
vacation-optimizer/
├── docs/
│   ├── REQUIREMENTS.md
│   ├── ARCHITECTURE.md (this file)
│   ├── OPTIMIZATION_ALGORITHM.md
│   └── DEVELOPMENT.md
├── src/
│   ├── components/
│   │   ├── calendar/
│   │   │   ├── Calendar.tsx
│   │   │   ├── CalendarMonth.tsx
│   │   │   ├── CalendarDay.tsx
│   │   │   ├── CalendarLegend.tsx
│   │   │   └── CalendarStats.tsx
│   │   ├── inputs/
│   │   │   ├── InputPanel.tsx
│   │   │   ├── YearSelector.tsx
│   │   │   ├── HolidaySelector.tsx
│   │   │   ├── VacationDaysInput.tsx
│   │   │   ├── PeriodSelector.tsx
│   │   │   └── ConstraintInput.tsx
│   │   ├── LanguageToggle.tsx
│   │   └── App.tsx
│   ├── lib/
│   │   ├── optimizer/
│   │   │   ├── optimizer.ts
│   │   │   ├── scorer.ts
│   │   │   ├── validator.ts
│   │   │   └── utils.ts
│   │   ├── calendar/
│   │   │   ├── dateUtils.ts
│   │   │   ├── holidayData.ts
│   │   │   └── calendarBuilder.ts
│   │   ├── state/
│   │   │   └── store.ts
│   │   └── i18n/
│   │       ├── index.ts
│   │       ├── en.ts
│   │       └── no.ts
│   ├── types/
│   │   ├── index.ts
│   │   ├── calendar.ts
│   │   ├── inputs.ts
│   │   └── optimization.ts
│   ├── constants/
│   │   └── norwayHolidays.ts
│   ├── test/
│   │   └── setup.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tests/
│   ├── optimizer.test.ts
│   ├── dateUtils.test.ts
│   └── components/
│       └── CalendarDay.test.tsx
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── nginx.conf
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

## Critical Design Patterns

### 1. **Separation of Concerns**
- Logic (optimizer) separate from UI (components)
- State management (Zustand) separate from both
- Easy to test, maintain, extend

### 2. **Immutability**
- Never mutate state directly
- All state updates create new objects
- Zustand enforces this pattern

### 3. **Type Safety**
- Strict TypeScript config
- No `any` types (use `unknown` if needed)
- Interfaces for all data structures

### 4. **Testability**
- Pure functions (easy to unit test)
- Components accept props (easy to test in isolation)
- Store actions separate from components

### 5. **Performance**
- Memoization where needed
- Debouncing expensive operations
- Code splitting (future enhancement)

## Security Considerations

### Frontend Security
- **XSS Prevention**: React escapes by default
- **Input Validation**: Sanitize all user inputs
- **No eval()**: Avoid dynamic code execution
- **Dependency Audit**: `bun audit` regularly

### Docker Security
- **Non-root user**: Run Nginx as non-root
- **Minimal base image**: Alpine Linux
- **No secrets in image**: Environment variables only
- **Read-only filesystem**: Where possible

## Scalability Considerations

### Current Limits
- Max vacation days: 50 (reasonable)
- Max candidate days: ~250 (workdays in year)
- Optimization time: O(n²) ≈ 62,500 operations (instant)

### Future Scalability
- **Web Worker**: Move optimization to background thread
- **WASM**: Compile optimizer to WebAssembly for speed
- **Backend**: Optional server-side optimization for complex scenarios
- **Caching**: Cache optimization results for identical inputs

## Accessibility

### WCAG AA Compliance
- **Color Contrast**: 4.5:1 minimum for text
- **Keyboard Navigation**: Tab through all interactive elements
- **Screen Readers**: ARIA labels on all buttons, inputs
- **Focus Indicators**: Visible focus rings

### Implementation
```tsx
<button
  aria-label="Optimize vacation days"
  className="focus:ring-2 focus:ring-coral"
>
  {t('common.optimize')}
</button>
```

## Future Enhancements

### Phase 2 (Post-MVP)
- Save/load configurations (localStorage)
- URL sharing (encode state in query params)
- PDF export of calendar

### Phase 3
- Backend (optional): User accounts, cloud sync
- Multiple optimization strategies
- Team coordination features

### Phase 4
- Mobile app (React Native)
- Calendar integrations (Google, Outlook)
- Multi-country support
