/**
 * CalendarView component
 * Main calendar view with toolbar and month grid
 */

import React from 'react';
import { useStore } from '../../lib/state/store';
import { CalendarMonth } from './CalendarMonth';
import { CalendarToolbar } from './CalendarToolbar';
import { SelectionMenu } from './SelectionMenu';
import { ConstraintDialog } from '../dialogs';

export const CalendarView: React.FC = () => {
  const calendarData = useStore((state) => state.calendarData);
  const optimizationResult = useStore((state) => state.optimizationResult);
  const endDrag = useStore((state) => state.endDrag);
  const cancelDrag = useStore((state) => state.cancelDrag);

  // Global mouseup handler to end drag when releasing anywhere
  React.useEffect(() => {
    const handleGlobalMouseUp = (event: MouseEvent) => {
      endDrag(event.clientX, event.clientY);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelDrag();
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [endDrag, cancelDrag]);

  return (
    <div className="flex-1">
      {/* Toolbar with legend, stats, constraint chips */}
      <CalendarToolbar result={optimizationResult} />

      {/* 12 months grid */}
      <div className="max-w-screen-2xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {calendarData.map((month) => (
            <CalendarMonth key={`${month.year}-${month.month}`} month={month} />
          ))}
        </div>
      </div>

      {/* Selection menu (for single day and range selections) */}
      <SelectionMenu />

      {/* Constraint configuration dialog */}
      <ConstraintDialog />
    </div>
  );
};
