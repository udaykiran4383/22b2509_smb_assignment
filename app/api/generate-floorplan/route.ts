import { NextRequest, NextResponse } from 'next/server';
import type { ParsedBrief, FloorPlan } from '@/lib/types';
import { FloorPlanSchema } from '@/lib/schemas';
import { execFile } from 'child_process';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsedBrief = body as ParsedBrief;

    // Use Python backend to generate the layout
    const pythonPath = path.join(process.cwd(), 'engine', 'venv', 'bin', 'python');
    const scriptPath = path.join(process.cwd(), 'engine', 'main.py');

    const floorPlan = await new Promise<FloorPlan>((resolve, reject) => {
      const child = execFile(pythonPath, [scriptPath, 'layout'], (error, stdout, stderr) => {
        if (error) {
          console.error("Python engine error:", stderr);
          reject(new Error(`Layout generation failed: ${stderr || error.message}`));
          return;
        }
        
        try {
          const generatedPlan = JSON.parse(stdout);
          resolve(generatedPlan);
        } catch (parseErr) {
          reject(new Error(`Failed to parse engine output: ${stdout}`));
        }
      });

      // Write the brief JSON to standard input
      if (child.stdin) {
        child.stdin.write(JSON.stringify(parsedBrief));
        child.stdin.end();
      }
    });

    // Validate floor plan structure returns correct
    const validated = FloorPlanSchema.parse(floorPlan);

    return NextResponse.json(validated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate floor plan' },
      { status: 400 }
    );
  }
}
