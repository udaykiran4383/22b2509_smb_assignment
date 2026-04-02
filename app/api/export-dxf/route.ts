import { NextRequest, NextResponse } from 'next/server';
import type { FloorPlan } from '@/lib/types';
import { execFile } from 'child_process';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const floorPlan = body as FloorPlan;

    // Use Python backend to generate DXF
    const pythonPath = path.join(process.cwd(), 'engine', 'venv', 'bin', 'python');
    const scriptPath = path.join(process.cwd(), 'engine', 'main.py');

    const dxfContent = await new Promise<string>((resolve, reject) => {
      // Use maxBuffer if DXF can be large
      const child = execFile(pythonPath, [scriptPath, 'export'], { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
        if (error) {
          console.error("Python engine error:", stderr);
          reject(new Error(`DXF generation failed: ${stderr || error.message}`));
          return;
        }
        resolve(stdout);
      });

      if (child.stdin) {
        child.stdin.write(JSON.stringify(floorPlan));
        child.stdin.end();
      }
    });

    // Return as file download
    const response = new NextResponse(dxfContent, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.dxf',
        'Content-Disposition': `attachment; filename="floorplan-${floorPlan.id}.dxf"`,
      },
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to export DXF' },
      { status: 400 }
    );
  }
}
