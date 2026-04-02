'use client';

import type { ParsedBrief } from '@/lib/types';

interface ParsedBriefDisplayProps {
  brief: ParsedBrief;
}

export function ParsedBriefDisplay({ brief }: ParsedBriefDisplayProps) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs text-slate-600 font-medium">Total Rooms</p>
        <p className="text-xl font-bold text-slate-900">{brief.roomCount}</p>
      </div>

      <div>
        <p className="text-xs text-slate-600 font-medium mb-2">Required Rooms</p>
        <div className="space-y-1">
          {brief.rooms.map((room, idx) => (
            <div key={idx} className="flex items-center justify-between text-sm">
              <span className="text-slate-700 capitalize">{room.type}</span>
              <span className="text-slate-600">
                {room.count} × {Number(room.approxArea).toFixed(1)}m²
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs text-slate-600 font-medium mb-2">Constraints</p>
        <ul className="space-y-1">
          {brief.constraints.map((constraint, idx) => (
            <li key={idx} className="text-xs text-slate-700">
              • {constraint}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
