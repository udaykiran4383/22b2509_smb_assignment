import type { FloorPlan } from './types';

const roomColors: Record<string, string> = {
  bedroom: '#FED7AA', // orange
  living: '#A7F3D0', // green
  kitchen: '#FECDD3', // pink
  bathroom: '#B4D8FF', // blue
  dining: '#E9D5FF', // purple
  hallway: '#F3F4F6', // gray
  entrance: '#F0FDF4', // light green
  storage: '#EDE9FE', // lavender
  study: '#FEF9C3', // yellow
};

export function renderFloorPlanSVG(plan: FloorPlan): string {
  const padding = 20;
  const scale = 10; // pixels per meter
  const width = plan.plotDimensions.width * scale + padding * 2;
  const height = plan.plotDimensions.height * scale + padding * 2;

  let svg = `<svg width="100%" height="auto" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;

  // Background
  svg += `<rect width="${width}" height="${height}" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>`;

  // Plot boundary
  svg += `<rect 
    x="${padding}" 
    y="${padding}" 
    width="${plan.plotDimensions.width * scale}" 
    height="${plan.plotDimensions.height * scale}" 
    fill="none" 
    stroke="#1F2937" 
    stroke-width="3"
  />`;

  // Rooms
  for (const room of plan.rooms) {
    const x = padding + room.x * scale;
    const y = padding + room.y * scale;
    const roomWidth = room.width * scale;
    const roomHeight = room.height * scale;
    const color = roomColors[room.type] || '#F3F4F6';

    // Room rectangle
    svg += `<rect 
      x="${x}" 
      y="${y}" 
      width="${roomWidth}" 
      height="${roomHeight}" 
      fill="${color}" 
      stroke="#64748B" 
      stroke-width="2"
    />`;

    // Room label
    svg += `<text 
      x="${x + roomWidth / 2}" 
      y="${y + roomHeight / 2}" 
      font-size="12" 
      font-weight="500"
      text-anchor="middle" 
      dominant-baseline="middle"
      fill="#1F2937"
    >${room.type.charAt(0).toUpperCase() + room.type.slice(1)}</text>`;

    // Doors
    if (room.doors) {
      for (const door of room.doors) {
        const doorSize = 1.5;
        let dx = door.x * scale + padding;
        let dy = door.y * scale + padding;

        if (door.wall === 'top') {
          svg += `<line x1="${dx - doorSize * scale / 2}" y1="${dy}" x2="${dx + doorSize * scale / 2}" y2="${dy}" stroke="#DC2626" stroke-width="3"/>`;
        } else if (door.wall === 'left') {
          svg += `<line x1="${dx}" y1="${dy - doorSize * scale / 2}" x2="${dx}" y2="${dy + doorSize * scale / 2}" stroke="#DC2626" stroke-width="3"/>`;
        }
      }
    }

    // Windows
    if (room.windows) {
      for (const window of room.windows) {
        const windowSize = 1;
        let wx = window.x * scale + padding;
        let wy = window.y * scale + padding;

        if (window.wall === 'left' || window.wall === 'right') {
          svg += `<rect x="${wx - windowSize * scale / 2}" y="${wy - windowSize * scale / 2}" width="${windowSize * scale}" height="${windowSize * scale}" fill="none" stroke="#3B82F6" stroke-width="2"/>`;
        } else {
          svg += `<rect x="${wx - windowSize * scale / 2}" y="${wy - windowSize * scale / 2}" width="${windowSize * scale}" height="${windowSize * scale}" fill="none" stroke="#3B82F6" stroke-width="2"/>`;
        }
      }
    }

    // Area label
    svg += `<text 
      x="${x + 5}" 
      y="${y + roomHeight - 5}" 
      font-size="10" 
      text-anchor="start"
      fill="#64748B"
    >${room.area.toFixed(1)}m²</text>`;
  }

  // Dimensions
  svg += `<text x="${padding + 5}" y="${padding - 5}" font-size="12" font-weight="600" fill="#1F2937">
    ${plan.plotDimensions.width.toFixed(1)}m × ${plan.plotDimensions.height.toFixed(1)}m
  </text>`;

  svg += '</svg>';
  return svg;
}
