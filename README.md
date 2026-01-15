# 🏖️ Vacation Optimizer

Optimize your vacation days to maximize consecutive time off. Built with React, TypeScript, and Tailwind CSS.

## Features

- **Smart Optimization**: Greedy algorithm maximizes consecutive days by strategically placing vacation days
- **Norwegian Holidays**: Pre-loaded with Norwegian public holidays (2024-2030)
- **Custom Holidays**: Add your own holidays
- **Constraints**: Set requirements (e.g., "must take 14 days in summer")
- **Interactive Calendar**: Click to mark already-scheduled days
- **Bilingual**: Norwegian (default) and English
- **Mobile-First**: Responsive design works on all devices
- **Beautiful UI**: Calm, summery vacation theme

## Quick Start

### Development

```bash
# Install dependencies
bun install

# Run development server
bun run dev

# Open http://localhost:5173
```

### Production Build

```bash
# Build for production
bun run build

# Preview production build
bun run preview
```

### Docker

```bash
# Build and run with Docker Compose
docker-compose up

# Or build manually
docker build -t vacation-optimizer .
docker run -p 8080:80 vacation-optimizer

# Open http://localhost:8080
```

## Testing

```bash
# Run tests in watch mode
bun run test

# Run tests once
bun run test:run

# Run tests with UI
bun run test:ui
```

## Tech Stack

- **React 19** - UI framework
- **TypeScript 5** - Type safety
- **Vite 7** - Build tool
- **Bun** - Package manager & runtime
- **Tailwind CSS v4** - Styling
- **Zustand** - State management
- **date-fns** - Date utilities
- **react-i18next** - Internationalization
- **Vitest** - Testing

## Project Structure

```
vacation-optimizer/
├── docs/                     # Documentation
│   ├── REQUIREMENTS.md       # Requirements spec
│   ├── ARCHITECTURE.md       # Architecture decisions
│   ├── OPTIMIZATION_ALGORITHM.md  # Algorithm details
│   └── DEVELOPMENT.md        # Dev guide
├── src/
│   ├── components/           # React components
│   │   ├── calendar/         # Calendar UI
│   │   └── inputs/           # Input controls
│   ├── lib/
│   │   ├── optimizer/        # Optimization engine
│   │   ├── calendar/         # Calendar logic
│   │   ├── state/            # Zustand store
│   │   └── i18n/             # Translations
│   ├── types/                # TypeScript types
│   └── constants/            # Static data
├── tests/                    # Test files
├── Dockerfile                # Docker build
└── docker-compose.yml        # Docker Compose config
```

## Documentation

- [Requirements](docs/REQUIREMENTS.md) - Full feature specification
- [Architecture](docs/ARCHITECTURE.md) - Technical decisions
- [Algorithm](docs/OPTIMIZATION_ALGORITHM.md) - How optimization works
- [Development](docs/DEVELOPMENT.md) - Developer guide

## How It Works

1. **Input**: Select year, available vacation days, holidays, and any constraints
2. **Optimize**: Click "Optimaliser" to run the greedy algorithm
3. **Review**: See optimized vacation days highlighted on calendar
4. **Stats**: View longest period, number of periods, and efficiency score

The algorithm scores each workday based on how many consecutive days off it creates when combined with weekends and holidays. Bridge days (connecting two periods) score highest.

## License

MIT

## Future Enhancements

- Save/load configurations
- Multiple optimization strategies
- AI-powered personalized recommendations
- Calendar export (iCal, Google Calendar)
- Team coordination features
