import type { ParsedBrief, Zone, Room } from './types';

export function generateZones(options: {
  parsedBrief: ParsedBrief;
  plotWidth: number;
  plotHeight: number;
}): Zone[] {
  const { parsedBrief, plotWidth, plotHeight } = options;

  // Divide plot into 3 zones: public, private, service
  // Public (30%): living, dining - front/middle area
  // Private (50%): bedrooms, master - rear area
  // Service (20%): kitchen, bathrooms, hallway - side area

  const zones: Zone[] = [];
  const zoneHeight = plotHeight / 3;

  // Public zone - front 35%
  zones.push({
    id: 'zone-public',
    type: 'public',
    x: 0,
    y: 0,
    width: plotWidth,
    height: zoneHeight * 1.2,
    area: plotWidth * zoneHeight * 1.2,
    roomsToPlace: parsedBrief.rooms.filter(
      r => ['living', 'dining', 'entrance'].includes(r.type)
    ),
  });

  // Service zone - side 20%
  zones.push({
    id: 'zone-service',
    type: 'service',
    x: 0,
    y: zoneHeight * 1.2,
    width: plotWidth * 0.3,
    height: plotHeight - zoneHeight * 1.2,
    area: plotWidth * 0.3 * (plotHeight - zoneHeight * 1.2),
    roomsToPlace: parsedBrief.rooms.filter(
      r => ['kitchen', 'bathroom', 'storage'].includes(r.type)
    ),
  });

  // Private zone - rear 50%
  zones.push({
    id: 'zone-private',
    type: 'private',
    x: plotWidth * 0.3,
    y: zoneHeight * 1.2,
    width: plotWidth * 0.7,
    height: plotHeight - zoneHeight * 1.2,
    area: plotWidth * 0.7 * (plotHeight - zoneHeight * 1.2),
    roomsToPlace: parsedBrief.rooms.filter(
      r => ['bedroom', 'hallway'].includes(r.type)
    ),
  });

  return zones;
}
