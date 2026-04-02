export interface BriefInput {
  description: string;
  plotWidth: number;
  plotHeight: number;
}

export interface Room {
  type: 'bedroom' | 'living' | 'kitchen' | 'bathroom' | 'dining' | 'hallway' | 'entrance' | 'storage' | 'study';
  count: number;
  approxArea: number;
  requirements?: string[];
}

export interface ParsedBrief {
  totalArea: number;
  roomCount: number;
  rooms: Room[];
  plotDimensions: {
    width: number;
    height: number;
  };
  constraints: string[];
}

export interface PlacedRoom {
  id: string;
  type: Room['type'] | 'study';
  x: number;
  y: number;
  width: number;
  height: number;
  area: number;
  doors?: { x: number; y: number; wall: 'top' | 'bottom' | 'left' | 'right' }[];
  windows?: { x: number; y: number; wall: 'top' | 'bottom' | 'left' | 'right' }[];
}

export interface FloorPlan {
  id: string;
  plotDimensions: {
    width: number;
    height: number;
  };
  rooms: PlacedRoom[];
  createdAt: string;
  metadata: {
    totalArea: number;
    coverage: number;
    optimized: boolean;
  };
}

export interface Zone {
  id: string;
  type: 'public' | 'private' | 'service';
  x: number;
  y: number;
  width: number;
  height: number;
  area: number;
  roomsToPlace: Room[];
}
