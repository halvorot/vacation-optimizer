/**
 * Main App component
 */

import { CalendarView } from './components/calendar';
import { TopBar } from './components/topbar';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean/10 via-sand/20 to-palm/10 flex flex-col">
      {/* TopBar - sticky header with all controls */}
      <TopBar />

      {/* Main content - calendar-centric */}
      <main className="flex-1 py-6">
        <CalendarView />
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-gray-500">
        <p>Vacation Optimizer 2026</p>
      </footer>
    </div>
  );
}

export default App;
