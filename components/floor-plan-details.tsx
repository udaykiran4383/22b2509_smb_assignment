'use client';

import type { FloorPlan } from '@/lib/types';

interface FloorPlanDetailsProps {
  plan: FloorPlan;
}

export function FloorPlanDetails({ plan }: FloorPlanDetailsProps) {
  const roomsByType = plan.rooms.reduce(
    (acc, room) => {
      acc[room.type] = (acc[room.type] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const totalArea = plan.rooms.reduce((sum, room) => sum + room.area, 0);
  const plotArea = plan.plotDimensions.width * plan.plotDimensions.height;
  const coverage = ((totalArea / plotArea) * 100).toFixed(1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-slate-600 font-medium">Total Rooms</p>
          <p className="text-2xl font-bold text-blue-600">{plan.rooms.length}</p>
        </div>
        <div className="p-3 bg-green-50 rounded-lg">
          <p className="text-xs text-slate-600 font-medium">Total Area</p>
          <p className="text-2xl font-bold text-green-600">{totalArea.toFixed(0)} m²</p>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg">
          <p className="text-xs text-slate-600 font-medium">Plot Area</p>
          <p className="text-2xl font-bold text-purple-600">{plotArea.toFixed(0)} m²</p>
        </div>
        <div className="p-3 bg-orange-50 rounded-lg">
          <p className="text-xs text-slate-600 font-medium">Coverage</p>
          <p className="text-2xl font-bold text-orange-600">{coverage}%</p>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Room Breakdown</h3>
        <div className="space-y-2">
          {Object.entries(roomsByType).map(([type, count]) => (
            <div key={type} className="flex justify-between text-sm">
              <span className="text-slate-600 capitalize">{type}</span>
              <span className="font-medium text-slate-900">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Dimensions</h3>
        <p className="text-sm text-slate-600">
          {plan.plotDimensions.width.toFixed(1)}m × {plan.plotDimensions.height.toFixed(1)}m
        </p>
      </div>
    </div>
  );
}
