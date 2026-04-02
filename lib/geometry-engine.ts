import type { PlacedRoom, Zone } from './types';

export function placeRoomsInZone(zone: Zone): PlacedRoom[] {
  const rooms: PlacedRoom[] = [];
  let currentX = zone.x;
  let currentY = zone.y;
  let currentRowHeight = 0;

  for (const room of zone.roomsToPlace) {
    for (let i = 0; i < room.count; i++) {
      // Calculate room dimensions maintaining aspect ratio
      const targetArea = room.approxArea;
      const width = Math.sqrt(targetArea * 1.5); // Favor width for apartments
      const height = targetArea / width;

      // Check if room fits in current row
      if (currentX + width > zone.x + zone.width) {
        // Move to next row
        currentY += currentRowHeight + 0.5; // 0.5m gap
        currentX = zone.x;
        currentRowHeight = 0;
      }

      // Check if room fits vertically
      if (currentY + height > zone.y + zone.height) {
        // Adjust height to fit
        const adjustedHeight = Math.max(2, zone.y + zone.height - currentY - 0.5);
        const adjustedWidth = (targetArea * width) / (height * adjustedHeight);

        if (adjustedWidth > zone.x + zone.width - currentX) {
          break; // Can't fit room
        }

        rooms.push(createPlacedRoom(room.type, currentX, currentY, adjustedWidth, adjustedHeight));
        currentX += adjustedWidth + 0.5;
        currentRowHeight = Math.max(currentRowHeight, adjustedHeight);
      } else {
        rooms.push(createPlacedRoom(room.type, currentX, currentY, width, height));
        currentX += width + 0.5;
        currentRowHeight = Math.max(currentRowHeight, height);
      }
    }
  }

  return rooms;
}

function createPlacedRoom(
  type: PlacedRoom['type'],
  x: number,
  y: number,
  width: number,
  height: number
): PlacedRoom {
  const area = width * height;
  const doors = [];
  const windows = [];

  // Add doors
  doors.push({ x: x + width / 2, y: y, wall: 'top' as const });
  if (width > 4) {
    doors.push({ x: x + width / 4, y: y + height / 2, wall: 'left' as const });
  }

  // Add windows for rooms that need them
  if (['bedroom', 'living', 'kitchen'].includes(type) && width > 3) {
    windows.push({ x: x + width * 0.3, y: y + height / 2, wall: 'left' as const });
    if (width > 5) {
      windows.push({ x: x + width * 0.7, y: y + height / 2, wall: 'right' as const });
    }
  }

  return {
    id: `${type}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
    width: Math.round(width * 100) / 100,
    height: Math.round(height * 100) / 100,
    area: Math.round(area * 100) / 100,
    doors,
    windows,
  };
}

export function optimizeLayout(rooms: PlacedRoom[], plotWidth: number, plotHeight: number): PlacedRoom[] {
  // Simple optimization: adjust room sizes to better fit the plot
  const totalArea = rooms.reduce((sum, r) => sum + r.area, 0);
  const plotArea = plotWidth * plotHeight;
  const scaleFactor = Math.sqrt((plotArea * 0.75) / totalArea); // Target 75% coverage

  return rooms.map(room => ({
    ...room,
    width: room.width * scaleFactor,
    height: room.height * scaleFactor,
    area: room.area * scaleFactor * scaleFactor,
  }));
}
