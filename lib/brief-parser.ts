import { ParsedBriefSchema, type ParsedBrief } from './schemas';

// Fallback structured parser if LLM fails — extracts real data from brief text
export function parseBriefStructured(
  briefText: string,
  plotWidth: number,
  plotHeight: number
): ParsedBrief {
  const text = briefText.toLowerCase();
  const rooms: Array<{
    type: 'bedroom' | 'living' | 'kitchen' | 'bathroom' | 'dining' | 'hallway' | 'entrance' | 'storage' | 'study';
    count: number;
    approxArea: number;
    requirements?: string[];
  }> = [];

  // Extract BHK count (e.g. "3bhk" or "3 bhk" or "3 bedroom")
  const bhkMatch = briefText.match(/(\d+)\s*(?:bhk|bedroom)/i);
  const bedrooms = bhkMatch ? parseInt(bhkMatch[1]) : 2;

  // Count bathrooms (explicit or derive from bedrooms)
  const bathroomMatch = briefText.match(/(\d+)\s*bath(?:room)?/i);
  const bathrooms = bathroomMatch ? parseInt(bathroomMatch[1]) : Math.max(1, Math.ceil(bedrooms / 2));

  // Extract area constraint for proportional sizing
  const areaMatch = briefText.match(/(\d+)\s*(?:sq\s*ft|sqft|square\s*feet)/i);
  const plotArea = plotWidth * plotHeight;
  const targetAreaSqM = areaMatch ? parseFloat(areaMatch[1]) * 0.0929 : plotArea * 0.75;

  // Proportional room sizing based on total target area
  const bedroomArea = Math.max(12, targetAreaSqM * 0.18);
  const livingArea = Math.max(15, targetAreaSqM * 0.20);
  const kitchenArea = Math.max(8, targetAreaSqM * 0.10);
  const diningArea = Math.max(8, targetAreaSqM * 0.10);
  const bathroomArea = Math.max(4, targetAreaSqM * 0.05);
  const hallwayArea = Math.max(6, targetAreaSqM * 0.08);

  // Always include entrance
  rooms.push({ type: 'entrance', count: 1, approxArea: Math.max(4, targetAreaSqM * 0.04), requirements: [] });

  // Living room
  rooms.push({
    type: 'living', count: 1, approxArea: livingArea,
    requirements: text.includes('light') ? ['window', 'maximize natural light'] : ['window']
  });

  // Dining — explicit or default
  if (text.includes('dining') || text.includes('open kitchen')) {
    rooms.push({ type: 'dining', count: 1, approxArea: diningArea, requirements: ['adjacent to kitchen'] });
  }

  // Kitchen
  const isOpenKitchen = text.includes('open kitchen');
  rooms.push({
    type: 'kitchen', count: 1, approxArea: isOpenKitchen ? kitchenArea * 1.3 : kitchenArea,
    requirements: isOpenKitchen ? ['open plan', 'ventilation'] : ['ventilation']
  });

  // Bedrooms
  rooms.push({
    type: 'bedroom', count: bedrooms, approxArea: bedroomArea,
    requirements: ['window', 'door to hallway']
  });

  // Bathrooms
  rooms.push({
    type: 'bathroom', count: bathrooms, approxArea: bathroomArea,
    requirements: ['ventilation']
  });

  // Study — only if mentioned
  if (text.includes('study') || text.includes('office') || text.includes('work')) {
    rooms.push({ type: 'study', count: 1, approxArea: Math.max(6, targetAreaSqM * 0.06), requirements: ['window'] });
  }

  // Hallway / circulation
  rooms.push({ type: 'hallway', count: 1, approxArea: hallwayArea, requirements: [] });

  // Storage — only if mentioned
  if (text.includes('storage') || text.includes('store')) {
    rooms.push({ type: 'storage', count: 1, approxArea: Math.max(3, targetAreaSqM * 0.03), requirements: [] });
  }

  const totalArea = rooms.reduce((sum, r) => sum + r.approxArea * r.count, 0);

  // Build constraints from brief text
  const constraints: string[] = [
    'North-facing for living areas preferred',
    'Kitchen and bathrooms with natural ventilation',
    'Bedrooms with windows',
  ];
  if (isOpenKitchen) constraints.push('Open kitchen integrated with dining area');
  if (text.includes('light')) constraints.push('Maximize natural light in living areas');
  if (text.includes('parking')) constraints.push('Parking space allocation required');

  return {
    totalArea,
    roomCount: rooms.reduce((sum, r) => sum + r.count, 0),
    rooms,
    plotDimensions: { width: plotWidth, height: plotHeight },
    constraints,
  };
}

// Parse brief using LLM (with fallback)
export async function parseBriefWithLLM(
  briefText: string,
  plotWidth: number,
  plotHeight: number
): Promise<ParsedBrief> {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY not configured');
    }

    const prompt = `Extract structured layout information from this architectural brief and respond with ONLY valid JSON (no markdown).

Brief: "${briefText}"
Plot: ${plotWidth}m × ${plotHeight}m (${(plotWidth * plotHeight).toFixed(0)} sq meters)

Respond with ONLY this JSON structure:
{
  "totalArea": <number>,
  "roomCount": <number>,
  "rooms": [
    {
      "type": "bedroom|living|kitchen|bathroom|dining|hallway|entrance|storage",
      "count": <number>,
      "approxArea": <number>,
      "requirements": ["req1"]
    }
  ],
  "plotDimensions": {"width": ${plotWidth}, "height": ${plotHeight}},
  "constraints": ["constraint1"]
}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();
    const responseText = data.choices[0].message.content;
    const parsed = JSON.parse(responseText);
    const validated = ParsedBriefSchema.parse(parsed);
    return validated;
  } catch (error) {
    throw new Error(`Failed to parse brief: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
