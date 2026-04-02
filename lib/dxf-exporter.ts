import type { FloorPlan } from './types';

export function exportFloorPlanAsDXF(plan: FloorPlan): string {
  let dxf = createDXFHeader();

  // Add LAYERS
  dxf += createLayer('WALLS', 7);
  dxf += createLayer('DOORS', 1);
  dxf += createLayer('WINDOWS', 5);
  dxf += createLayer('DIMENSIONS', 2);
  dxf += createLayer('TEXT', 256);

  // Close layers section
  dxf += '  0\nENDSEC\n';

  // BLOCKS section (room color blocks)
  dxf += '  0\nSECTION\n  2\nBLOCKS\n';
  dxf += '  0\nENDSEC\n';

  // ENTITIES section
  dxf += '  0\nSECTION\n  2\nENTITIES\n';

  // Draw plot boundary
  dxf += drawRectangle(
    0, 0,
    plan.plotDimensions.width, plan.plotDimensions.height,
    'WALLS', 7
  );

  // Draw rooms
  for (const room of plan.rooms) {
    // Room rectangle
    dxf += drawRectangle(
      room.x, room.y,
      room.x + room.width, room.y + room.height,
      'WALLS', 7
    );

    // Room label
    dxf += drawText(
      room.x + room.width / 2,
      room.y + room.height / 2,
      0.5,
      room.type.toUpperCase(),
      'TEXT', 256
    );

    // Area dimension
    dxf += drawText(
      room.x + 0.1,
      room.y + room.height - 0.3,
      0.3,
      `${room.area.toFixed(1)}m²`,
      'DIMENSIONS', 2
    );

    // Draw doors
    if (room.doors) {
      for (const door of room.doors) {
        dxf += drawDoor(door.x, door.y, door.wall, room);
      }
    }

    // Draw windows
    if (room.windows) {
      for (const window of room.windows) {
        dxf += drawWindow(window.x, window.y, window.wall, room);
      }
    }
  }

  // Add plot dimensions
  dxf += drawDimension(0, -1, plan.plotDimensions.width, -1, `${plan.plotDimensions.width}m`, 'DIMENSIONS', 2);
  dxf += drawDimension(-1, 0, -1, plan.plotDimensions.height, `${plan.plotDimensions.height}m`, 'DIMENSIONS', 2);

  dxf += '  0\nENDSEC\n';

  // EOF
  dxf += '  0\nEOF\n';

  return dxf;
}

function createDXFHeader(): string {
  return `  0
SECTION
  2
HEADER
  9
$ACADVER
  1
AC1015
  9
$EXTMIN
 10
0.0
 20
0.0
  9
$EXTMAX
 10
100.0
 20
100.0
  0
ENDSEC
  0
SECTION
  2
TABLES
  0
TABLE
  2
LAYER
 70
10
  0
LAYER
  2
0
 70
0
 62
7
  6
CONTINUOUS
`;
}

function createLayer(name: string, color: number): string {
  return `  0
LAYER
  2
${name}
 70
0
 62
${color}
  6
CONTINUOUS
`;
}

function drawRectangle(x1: number, y1: number, x2: number, y2: number, layer: string, color: number): string {
  let dxf = '';

  // Bottom line
  dxf += drawLine(x1, y1, x2, y1, layer, color);
  // Right line
  dxf += drawLine(x2, y1, x2, y2, layer, color);
  // Top line
  dxf += drawLine(x2, y2, x1, y2, layer, color);
  // Left line
  dxf += drawLine(x1, y2, x1, y1, layer, color);

  return dxf;
}

function drawLine(x1: number, y1: number, x2: number, y2: number, layer: string, color: number): string {
  return `  0
LINE
  8
${layer}
 62
${color}
 10
${x1}
 20
${y1}
 11
${x2}
 21
${y2}
`;
}

function drawText(x: number, y: number, height: number, text: string, layer: string, color: number): string {
  return `  0
TEXT
  8
${layer}
 62
${color}
 10
${x}
 20
${y}
 40
${height}
  1
${text}
`;
}

function drawDoor(x: number, y: number, wall: string, room: any): string {
  const doorSize = 1;
  const color = 1; // Red

  if (wall === 'top' || wall === 'bottom') {
    return drawLine(x - doorSize / 2, y, x + doorSize / 2, y, 'DOORS', color);
  } else {
    return drawLine(x, y - doorSize / 2, x, y + doorSize / 2, 'DOORS', color);
  }
}

function drawWindow(x: number, y: number, wall: string, room: any): string {
  const windowSize = 1;
  const color = 5; // Cyan

  if (wall === 'left' || wall === 'right') {
    return drawRectangle(x - windowSize / 4, y - windowSize / 2, x + windowSize / 4, y + windowSize / 2, 'WINDOWS', color);
  } else {
    return drawRectangle(x - windowSize / 2, y - windowSize / 4, x + windowSize / 2, y + windowSize / 4, 'WINDOWS', color);
  }
}

function drawDimension(x1: number, y1: number, x2: number, y2: number, text: string, layer: string, color: number): string {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  return drawText(midX, midY, 0.3, text, layer, color);
}
