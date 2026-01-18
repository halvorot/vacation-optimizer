/**
 * Constraint configuration dialog
 * Opens after drag to configure constraint type and minDays
 */

import React from 'react';
import { useStore } from '../../lib/state/store';
import type { Constraint } from '../../types';
import { format } from 'date-fns';

export const ConstraintDialog: React.FC = () => {
  const constraintDialog = useStore((state) => state.constraintDialog);
  const closeConstraintDialog = useStore((state) => state.closeConstraintDialog);
  const addConstraint = useStore((state) => state.addConstraint);

  const [type, setType] = React.useState<'must-take' | 'avoid'>('must-take');
  const [minDays, setMinDays] = React.useState<number>(1);

  if (!constraintDialog?.isOpen || !constraintDialog.dateRange) return null;

  const { startDate, endDate } = constraintDialog.dateRange;

  const handleSave = () => {
    const constraintId = `constraint-${crypto.randomUUID()}`;
    const constraint: Constraint = {
      id: constraintId,
      type,
      startDate,
      endDate,
      minDays: type === 'must-take' ? minDays : undefined,
      description: generateDescription(),
    };

    addConstraint(constraint);
    closeConstraintDialog();
  };

  const handleCancel = () => {
    closeConstraintDialog();
  };

  const generateDescription = (): string => {
    const start = format(startDate, 'MMM d');
    const end = format(endDate, 'MMM d');

    if (type === 'must-take') {
      return `Take at least ${minDays} days: ${start} - ${end}`;
    }
    return `Avoid: ${start} - ${end}`;
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={handleCancel}
    >
      <div
        className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">Configure Constraint</h2>

        {/* Date range display */}
        <div className="mb-4 p-3 bg-gray-100 rounded">
          <p className="text-sm text-gray-600">Selected period:</p>
          <p className="font-semibold">
            {format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')}
          </p>
        </div>

        {/* Constraint type */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Constraint Type
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setType('must-take')}
              className={`cursor-pointer flex-1 px-4 py-2 rounded font-medium transition-colors ${
                type === 'must-take'
                  ? 'bg-ocean text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Must Take
            </button>
            <button
              type="button"
              onClick={() => setType('avoid')}
              className={`cursor-pointer flex-1 px-4 py-2 rounded font-medium transition-colors ${
                type === 'avoid'
                  ? 'bg-coral text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Avoid
            </button>
          </div>
        </div>

        {/* Min days (only for must-take) */}
        {type === 'must-take' && (
          <div className="mb-4">
            <label htmlFor="minDays" className="block text-sm font-medium mb-2">
              Minimum Days
            </label>
            <input
              id="minDays"
              type="number"
              min={1}
              max={50}
              value={minDays}
              onChange={(e) => setMinDays(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-ocean"
            />
          </div>
        )}

        {/* Preview */}
        <div className="mb-4 p-3 bg-blue-50 rounded">
          <p className="text-sm text-gray-600">Preview:</p>
          <p className="font-medium">{generateDescription()}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={handleCancel}
            className="cursor-pointer px-4 py-2 text-gray-700 hover:bg-gray-100 rounded font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="cursor-pointer px-4 py-2 bg-ocean text-white rounded font-medium hover:bg-ocean/90"
          >
            Add Constraint
          </button>
        </div>
      </div>
    </div>
  );
};
