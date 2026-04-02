import { z } from 'zod';

export const BriefInputSchema = z.object({
  description: z.string().min(10, 'Brief description must be at least 10 characters'),
  plotWidth: z.number().min(5).max(100),
  plotHeight: z.number().min(5).max(100),
});

export const RoomSchema = z.object({
  type: z.enum(['bedroom', 'living', 'kitchen', 'bathroom', 'dining', 'hallway', 'entrance', 'storage', 'study']),
  count: z.number().min(1),
  approxArea: z.number().positive(),
  requirements: z.array(z.string()).optional(),
});

export const ParsedBriefSchema = z.object({
  totalArea: z.number().positive(),
  roomCount: z.number().positive(),
  rooms: z.array(RoomSchema),
  plotDimensions: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  constraints: z.array(z.string()),
});

export const PlacedRoomSchema = z.object({
  id: z.string(),
  type: z.enum(['bedroom', 'living', 'kitchen', 'bathroom', 'dining', 'hallway', 'entrance', 'storage', 'study']),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  area: z.number().positive(),
  doors: z.array(z.object({
    x: z.number(),
    y: z.number(),
    wall: z.enum(['top', 'bottom', 'left', 'right']),
  })).optional(),
  windows: z.array(z.object({
    x: z.number(),
    y: z.number(),
    wall: z.enum(['top', 'bottom', 'left', 'right']),
  })).optional(),
});

export const FloorPlanSchema = z.object({
  id: z.string(),
  plotDimensions: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  rooms: z.array(PlacedRoomSchema),
  createdAt: z.string(),
  metadata: z.object({
    totalArea: z.number(),
    coverage: z.number(),
    optimized: z.boolean(),
  }),
});

export type BriefInput = z.infer<typeof BriefInputSchema>;
export type ParsedBrief = z.infer<typeof ParsedBriefSchema>;
export type PlacedRoom = z.infer<typeof PlacedRoomSchema>;
export type FloorPlan = z.infer<typeof FloorPlanSchema>;
