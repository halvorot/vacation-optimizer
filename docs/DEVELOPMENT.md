# Development Guide

## Prerequisites

- **Bun**: >= 1.0.0 ([Install](https://bun.sh))
- **Node.js**: >= 18.0.0 (for compatibility, though Bun is primary runtime)
- **Docker**: >= 20.10.0 (for deployment)
- **Git**: >= 2.0.0

## Quick Start

```bash
# Clone repository
git clone <repository-url>
cd vacation-optimizer

# Install dependencies
bun install

# Run development server
bun run dev

# Open in browser
# http://localhost:5173
```

## Available Scripts

```json
{
  "dev": "vite",                    // Start dev server
  "build": "tsc -b && vite build",  // Build for production
  "preview": "vite preview",        // Preview production build
  "test": "vitest",                 // Run tests in watch mode
  "test:ui": "vitest --ui",         // Run tests with UI
  "test:run": "vitest run",         // Run tests once
  "lint": "eslint .",               // Lint code
  "lint:fix": "eslint . --fix",     // Fix linting issues
  "type-check": "tsc -b",           // Type check without build
  "docker:build": "docker build -t vacation-optimizer .",
  "docker:run": "docker run -p 8080:80 vacation-optimizer"
}
```

## Project Structure

```
vacation-optimizer/
├── docs/                    # Documentation
│   ├── REQUIREMENTS.md      # Requirements specification
│   ├── ARCHITECTURE.md      # Architecture decisions
│   ├── OPTIMIZATION_ALGORITHM.md  # Algorithm details
│   └── DEVELOPMENT.md       # This file
├── src/
│   ├── components/          # React components
│   │   ├── calendar/        # Calendar visualization
│   │   ├── inputs/          # Input controls
│   │   └── App.tsx          # Root component
│   ├── lib/
│   │   ├── optimizer/       # Optimization algorithm
│   │   ├── calendar/        # Calendar utilities
│   │   ├── state/           # Zustand store
│   │   └── i18n/            # Internationalization
│   ├── types/               # TypeScript type definitions
│   ├── constants/           # Static data (holidays, etc.)
│   ├── test/                # Test setup
│   ├── App.tsx              # App component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── tests/                   # Test files
│   ├── optimizer.test.ts
│   ├── dateUtils.test.ts
│   └── components/
├── public/                  # Static assets
├── Dockerfile               # Docker build
├── docker-compose.yml       # Docker compose config
├── nginx.conf               # Nginx configuration
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies
```

## Development Workflow

### 1. Feature Development

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes, test frequently
bun run dev  # Development server with hot reload

# Run tests
bun run test

# Check types
bun run type-check

# Lint code
bun run lint:fix

# Commit changes
git add .
git commit -m "feat: add your feature"

# Push and create PR
git push origin feature/your-feature-name
```

### 2. Component Development

**Create new component**:

```bash
# Create component file
touch src/components/calendar/NewComponent.tsx

# Create test file
touch tests/components/NewComponent.test.tsx
```

**Component template**:

```tsx
// src/components/calendar/NewComponent.tsx
import { useTranslation } from 'react-i18next';
import { useStore } from '@/lib/state/store';

interface NewComponentProps {
  // Props interface
}

export function NewComponent({ }: NewComponentProps) {
  const { t } = useTranslation();
  const someState = useStore(state => state.someState);

  return (
    <div className="...">
      {/* Component content */}
    </div>
  );
}
```

**Test template**:

```tsx
// tests/components/NewComponent.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NewComponent } from '@/components/calendar/NewComponent';

describe('NewComponent', () => {
  it('renders correctly', () => {
    // Arrange
    const props = {};

    // Act
    render(<NewComponent {...props} />);

    // Assert
    expect(screen.getByText('...')).toBeInTheDocument();
  });
});
```

### 3. Testing

**Unit Tests**:
```bash
# Run all tests in watch mode
bun run test

# Run specific test file
bun run test dateUtils.test.ts

# Run tests with UI
bun run test:ui

# Run tests once (CI mode)
bun run test:run

# Check test coverage
bun run test --coverage
```

**Component Tests**:
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

it('handles user interaction', async () => {
  const user = userEvent.setup();
  render(<YourComponent />);

  await user.click(screen.getByRole('button'));
  expect(screen.getByText('...')).toBeInTheDocument();
});
```

**Testing Best Practices**:
- Use AAA pattern (Arrange, Act, Assert)
- Test behavior, not implementation
- Keep tests independent (no shared state)
- Use descriptive test names
- Mock external dependencies
- Aim for >80% coverage on business logic

### 4. State Management

**Adding new state**:

```typescript
// src/lib/state/store.ts
interface VacationStore {
  // ... existing state

  // Add new state
  newState: SomeType;
  setNewState: (value: SomeType) => void;
}

export const useStore = create<VacationStore>((set) => ({
  // ... existing state

  newState: initialValue,
  setNewState: (value) => set({ newState: value }),
}));
```

**Using state in components**:

```tsx
import { useStore } from '@/lib/state/store';

function MyComponent() {
  // Select only needed state (prevents unnecessary re-renders)
  const newState = useStore(state => state.newState);
  const setNewState = useStore(state => state.setNewState);

  return <div>{newState}</div>;
}
```

### 5. Internationalization

**Adding new translation keys**:

```typescript
// src/lib/i18n/en.ts
export const en = {
  common: {
    // ... existing keys
    newKey: 'English text',
  },
};

// src/lib/i18n/no.ts
export const no = {
  common: {
    // ... existing keys
    newKey: 'Norsk tekst',
  },
};
```

**Using translations**:

```tsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t('common.newKey')}</h1>
      <p>{t('common.anotherKey', { count: 5 })}</p>
    </div>
  );
}
```

### 6. Styling with Tailwind

**Custom theme colors** (defined in `src/index.css`):

```css
@theme {
  --color-ocean: #60a5fa;
  --color-sand: #fef3c7;
  --color-coral: #fb923c;
  --color-palm: #86efac;
}
```

**Usage**:

```tsx
<div className="bg-ocean text-white">
  <button className="bg-coral hover:bg-coral/80">
    Optimize
  </button>
</div>
```

**Responsive design**:

```tsx
<div className="
  grid grid-cols-1
  sm:grid-cols-2
  lg:grid-cols-4
  gap-4
">
  {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 4 columns */}
</div>
```

## Docker Development

### Local Docker Testing

```bash
# Build image
docker build -t vacation-optimizer .

# Run container
docker run -p 8080:80 vacation-optimizer

# Open browser
# http://localhost:8080

# View logs
docker logs <container-id>

# Stop container
docker stop <container-id>
```

### Docker Compose

```bash
# Start services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build
```

## Debugging

### Development Server

```bash
# Run with debug mode
DEBUG=* bun run dev

# Check browser console for errors
# Open DevTools → Console
```

### VSCode Debugging

**.vscode/launch.json**:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Launch Chrome",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/src"
    }
  ]
}
```

### React DevTools

```bash
# Install React DevTools browser extension
# Chrome: https://chrome.google.com/webstore/detail/react-developer-tools/...
# Firefox: https://addons.mozilla.org/en-US/firefox/addon/react-devtools/

# Inspect component tree, props, state
```

### Zustand DevTools

```typescript
// src/lib/state/store.ts
import { devtools } from 'zustand/middleware';

export const useStore = create<VacationStore>()(
  devtools(
    (set) => ({
      // ... store implementation
    }),
    { name: 'VacationStore' }
  )
);
```

## Performance Optimization

### Bundle Analysis

```bash
# Analyze bundle size
bunx vite-bundle-visualizer

# Check bundle report
# Opens in browser
```

### React Profiling

```tsx
import { Profiler } from 'react';

function onRenderCallback(
  id, phase, actualDuration, baseDuration, startTime, commitTime
) {
  console.log(`${id} (${phase}) took ${actualDuration}ms`);
}

<Profiler id="Calendar" onRender={onRenderCallback}>
  <Calendar />
</Profiler>
```

### Memoization

```tsx
import { memo, useMemo, useCallback } from 'react';

// Memoize component
export const CalendarDay = memo(function CalendarDay({ date, onClick }) {
  // Component implementation
});

// Memoize expensive computation
const calendarData = useMemo(() => {
  return buildCalendar(year, holidays);
}, [year, holidays]);

// Memoize callback
const handleClick = useCallback(() => {
  doSomething(value);
}, [value]);
```

## Troubleshooting

### Common Issues

**1. Bun installation fails**

```bash
# Clear cache
rm -rf node_modules bun.lockb

# Reinstall
bun install
```

**2. TypeScript errors**

```bash
# Clear TypeScript cache
rm -rf node_modules/.cache

# Rebuild
bun run type-check
```

**3. Vite dev server not starting**

```bash
# Check port is not in use
lsof -i :5173

# Kill process
kill -9 <PID>

# Restart
bun run dev
```

**4. Tests failing**

```bash
# Clear test cache
bunx vitest run --no-cache

# Update snapshots
bunx vitest run --update
```

**5. Docker build fails**

```bash
# Check Dockerfile syntax
docker build --no-cache -t vacation-optimizer .

# Check .dockerignore
cat .dockerignore
```

## Code Style

### TypeScript

- Use explicit types (avoid `any`)
- Prefer interfaces over types for objects
- Use `const` over `let`
- Destructure when possible

```typescript
// Good
interface User {
  name: string;
  age: number;
}

const getUser = (): User => ({ name: 'Alice', age: 30 });

// Bad
type User = any;
let user = getUser();
```

### React

- Functional components only
- Use hooks (no class components)
- One component per file
- Export component at bottom

```tsx
// Good
function MyComponent() {
  const [state, setState] = useState(0);
  return <div>{state}</div>;
}

export default MyComponent;

// Bad
class MyComponent extends Component {
  render() { return <div />; }
}
```

### Naming Conventions

- **Components**: PascalCase (`CalendarDay`)
- **Functions**: camelCase (`calculatePeriods`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_VACATION_DAYS`)
- **Types/Interfaces**: PascalCase (`VacationPeriod`)
- **Files**: PascalCase for components (`CalendarDay.tsx`), camelCase for utilities (`dateUtils.ts`)

## Git Workflow

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add holiday selector component
fix: correct Easter calculation for leap years
docs: update architecture documentation
test: add tests for optimizer
refactor: simplify scoring function
style: format code with prettier
chore: update dependencies
```

### Branch Naming

```
feature/holiday-selector
fix/easter-calculation
docs/architecture-update
test/optimizer-tests
refactor/scoring-function
```

## CI/CD (Future)

### GitHub Actions

```yaml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun run type-check
      - run: bun run lint
      - run: bun run test:run

  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun run build
```

## Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/getting-started/introduction)
- [date-fns Documentation](https://date-fns.org/docs/Getting-Started)
- [Vitest Documentation](https://vitest.dev/guide/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
