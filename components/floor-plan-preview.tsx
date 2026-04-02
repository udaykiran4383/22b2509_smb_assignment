'use client';

import type { FloorPlan } from '@/lib/types';
import { renderFloorPlanSVG } from '@/lib/svg-renderer';

interface FloorPlanPreviewProps {
  plan: FloorPlan;
}

export function FloorPlanPreview({ plan }: FloorPlanPreviewProps) {
  const svgContent = renderFloorPlanSVG(plan);

  return (
    <div className="w-full border border-slate-200 rounded-lg overflow-hidden bg-white">
      <div 
        className="w-full"
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </div>
  );
}
