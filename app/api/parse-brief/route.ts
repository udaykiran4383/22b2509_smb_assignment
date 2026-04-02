import { NextRequest, NextResponse } from 'next/server';
import { BriefInputSchema } from '@/lib/schemas';
import { parseBriefWithLLM, parseBriefStructured } from '@/lib/brief-parser';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const parsed = BriefInputSchema.parse(body);

    // Try LLM parsing first
    let briefResult;
    try {
      briefResult = await parseBriefWithLLM(
        parsed.description,
        parsed.plotWidth,
        parsed.plotHeight
      );
    } catch (error) {
      // Fall back to structured parser
      briefResult = parseBriefStructured(
        parsed.description,
        parsed.plotWidth,
        parsed.plotHeight
      );
    }

    return NextResponse.json(briefResult);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to parse brief' },
      { status: 400 }
    );
  }
}
