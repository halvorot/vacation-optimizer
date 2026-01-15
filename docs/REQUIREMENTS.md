# Vacation Optimizer - Requirements

## Overview
Web application that helps users optimize vacation day allocation to maximize consecutive days off by strategically placing vacation days around weekends and public holidays.

## Functional Requirements

### Core Features (MVP)

#### 1. Input Configuration
- **Year Selection**: Dropdown/number input (2024-2030)
- **Holiday Configuration**:
  - Static Norwegian public holidays with checkboxes to enable/disable each
  - Add custom holiday dates via date picker
  - Default: All Norwegian holidays enabled
- **Vacation Days Available**: Number input (1-50 days)
- **Already-Set Vacation Days**: Interactive - click calendar days to mark as already taken
- **Optimization Period**:
  - Whole year
  - From today
  - From specific date (date picker)
- **Constraints** (MVP: single constraint):
  - "Must take X days between date A and date B"
  - Example: "Must take 14 days between June 1 - August 31"

#### 2. Optimization Algorithm
- Maximize consecutive days off
- Consider weekends as "free" days
- Consider public holidays as "free" days
- Respect already-set vacation days
- Satisfy user constraints
- Strategy: Greedy algorithm with constraint satisfaction

#### 3. Calendar Visualization
Display all 12 months of selected year showing:
- **Weekends**: Distinct visual styling
- **Public Holidays**: Distinct visual + name on hover
- **Already-Set Days**: Distinct visual (user pre-selected)
- **Optimized Recommendations**: Highlighted distinctly
- **Optimization Period**: Visual indicator of active period
- **Interactive**: Click days to toggle already-set status

#### 4. Statistics Display
- Longest vacation period (days + date range)
- Number of vacation periods
- Vacation days used vs remaining
- Efficiency score (consecutive days gained / vacation days used)

#### 5. Internationalization (i18n)
- **Languages**: Norwegian (default), English
- **Language Toggle**: UI control to switch languages
- **Localized Content**:
  - All UI text
  - Holiday names
  - Date formats
  - Number formats

### Design Requirements

#### Visual Design Theme
- **Vibe**: Summery, vacation-like, calm atmosphere
- **Color Palette**:
  - Soft blues (ocean, sky)
  - Warm sandy/beige tones
  - Gentle greens (tropical)
  - Accent: Coral/sunset orange
- **Typography**: Clean, modern, readable
- **Spacing**: Generous whitespace, not cramped
- **Imagery**: Subtle vacation/travel motifs (optional)

#### Responsive Design
- **Mobile-first** approach
- **Breakpoints**:
  - Mobile: < 640px (stacked layout, 1 month/row)
  - Tablet: 640-1024px (2 months/row)
  - Desktop: > 1024px (3-4 months/row)

### Technical Requirements

#### Stack
- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS v4
- **Build**: Vite
- **Package Manager**: Bun
- **State**: Zustand
- **Dates**: date-fns
- **i18n**: react-i18next
- **Testing**: Vitest + React Testing Library

#### Deployment
- **Containerization**: Docker
- **Files Required**:
  - Dockerfile (multi-stage build)
  - docker-compose.yml
  - .dockerignore
- **Target**: Can be deployed to any container platform (Docker, Kubernetes, cloud services)

#### Performance
- Initial load: < 2s
- Optimization calculation: < 500ms for typical input
- Calendar rendering: Smooth, no jank
- Mobile-responsive without lag

#### Accessibility
- Keyboard navigation support
- ARIA labels for interactive elements
- Screen reader friendly
- Sufficient color contrast (WCAG AA minimum)

#### Security
- No XSS vulnerabilities
- Input validation/sanitization
- No sensitive data stored (pure frontend)

## Norwegian Public Holidays

### Fixed Dates
- **Nyttårsdag** (New Year's Day): January 1
- **Arbeidernes dag** (Labour Day): May 1
- **Grunnlovsdag** (Constitution Day): May 17
- **Første juledag** (Christmas Day): December 25
- **Andre juledag** (Boxing Day): December 26

### Moving Dates (Easter-based)
- **Skjærtorsdag** (Maundy Thursday): Easter - 3 days
- **Langfredag** (Good Friday): Easter - 2 days
- **Første påskedag** (Easter Sunday): Easter
- **Andre påskedag** (Easter Monday): Easter + 1 day
- **Kristi himmelfartsdag** (Ascension Day): Easter + 39 days
- **Første pinsedag** (Whit Sunday): Easter + 49 days
- **Andre pinsedag** (Whit Monday): Easter + 50 days

**Implementation Note**: Use Computus algorithm or date-fns helpers for Easter calculation (2024-2030).

## User Workflows

### Primary Workflow
1. User selects year (default: current year)
2. App displays calendar with Norwegian holidays enabled
3. User inputs available vacation days (e.g., 25)
4. User clicks calendar to mark any already-set vacation days
5. User optionally adds constraint (e.g., "14 days in summer")
6. User selects optimization period (whole year / from today / from date)
7. User clicks "Optimize" button
8. App calculates optimal vacation day placement
9. Calendar updates to show recommendations
10. Stats panel displays results
11. User can adjust (toggle holidays, change inputs) and re-optimize

### Language Switching
1. User clicks language toggle (NO/EN flag or text)
2. UI instantly updates to selected language
3. Preference persists in localStorage

### Mobile Workflow
1. Collapsible input panel at top
2. Scrollable calendar months below
3. Sticky "Optimize" button
4. Stats panel at bottom
5. Touch-friendly day selection

## Data Models

### Input State
```typescript
{
  year: number;
  holidays: Holiday[];
  alreadySetDays: Date[];
  availableVacationDays: number;
  optimizationPeriod: {
    type: 'whole-year' | 'from-today' | 'from-date';
    startDate?: Date;
  };
  constraint?: {
    startDate: Date;
    endDate: Date;
    minDays: number;
  };
}
```

### Output State
```typescript
{
  optimizedDays: Date[];
  periods: VacationPeriod[];
  longestPeriod: VacationPeriod;
  stats: {
    vacationDaysUsed: number;
    vacationDaysRemaining: number;
    numberOfPeriods: number;
    averagePeriodLength: number;
    efficiencyScore: number;
  };
}
```

## Edge Cases & Validation

### Input Validation
- Year must be between 2024-2030
- Available vacation days: 0-50 (reasonable limit)
- Constraint dates must be within selected year
- Constraint minDays must be ≤ available vacation days
- Optimization period start date must be within year

### Edge Cases
- **No vacation days**: Show message, disable optimize
- **Impossible constraint**: Show error, suggest adjustment
- **All days already set**: Show message
- **Leap years**: Handle February 29 correctly
- **Year boundaries**: Don't suggest days outside selected year
- **Constraint conflicts**: Validate constraint is achievable

## Future Enhancements (Out of Scope for MVP)

- Save/load configurations (localStorage or backend)
- Multiple optimization strategies (most periods, longest streak, etc.)
- URL sharing (encode inputs in URL params)
- PDF/image export of calendar
- User accounts with saved scenarios
- Multiple constraint types (avoid periods, prefer certain months)
- Different country holidays
- Team vacation coordination (avoid conflicts)
- Integration with calendar apps (Google Calendar, Outlook)

## Success Criteria

### MVP Complete When:
1. User can input all required data
2. Optimization produces valid, sensible results
3. Calendar clearly displays all day types
4. Stats accurately reflect optimization
5. Responsive on mobile, tablet, desktop
6. Norwegian and English languages work
7. App builds successfully
8. All tests pass
9. Docker container runs app correctly
10. No console errors or warnings
