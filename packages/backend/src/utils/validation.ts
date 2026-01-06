import { z } from 'zod';

// Common validation schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
});

export const uuidSchema = z.string().uuid('Invalid ID format');

// User schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50)
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  description: z.string().max(500).optional(),
  visibility: z.enum(['PRIVATE', 'SHARED', 'PUBLIC']).default('PRIVATE'),
  settings: z.record(z.unknown()).optional(),
  metadata: z.record(z.unknown()).optional()
});

export const updateProjectSchema = createProjectSchema.partial();

// Design schemas
export const createDesignSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(100),
  type: z.enum(['FLOOR_PLAN_2D', 'FLOOR_PLAN_3D', 'ELEVATION', 'SECTION', 'DETAIL']),
  templateId: z.string().uuid().optional(),
  canvas: z.record(z.unknown()).optional(),
  layers: z.array(z.unknown()).optional(),
  elements: z.array(z.unknown()).optional()
});

export const updateDesignSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  canvas: z.record(z.unknown()).optional(),
  layers: z.array(z.unknown()).optional(),
  elements: z.array(z.unknown()).optional(),
  camera: z.record(z.unknown()).optional(),
  dimensions: z.record(z.unknown()).optional(),
  statistics: z.record(z.unknown()).optional()
});

// Room schemas
export const createRoomSchema = z.object({
  designId: z.string().uuid(),
  floorId: z.string().uuid().optional(),
  name: z.string().min(1).max(50),
  type: z.enum([
    'LIVING_ROOM', 'BEDROOM', 'BATHROOM', 'KITCHEN', 'DINING_ROOM',
    'OFFICE', 'GARAGE', 'LAUNDRY', 'STORAGE', 'HALLWAY',
    'STAIRCASE', 'BALCONY', 'PATIO', 'OTHER'
  ]),
  shape: z.array(z.object({ x: z.number(), y: z.number() })),
  height: z.number().positive().optional(),
  wallColor: z.string().optional(),
  floorMaterial: z.string().optional(),
  ceilingType: z.string().optional()
});

// Land plan schemas
export const createLandPlanSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(100),
  lotSize: z.number().positive(),
  lotDimensions: z.object({
    width: z.number().positive(),
    depth: z.number().positive(),
    shape: z.string().optional()
  }),
  address: z.string().optional(),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180)
  }).optional(),
  soilType: z.enum(['CLAY', 'SANDY', 'LOAM', 'SILT', 'PEAT', 'CHALK', 'ROCKY', 'MIXED']).optional(),
  foundationType: z.enum(['SLAB', 'CRAWL_SPACE', 'BASEMENT', 'PIER_AND_BEAM', 'MAT_FOUNDATION', 'PILE_FOUNDATION']).optional()
});

// Garden plan schemas
export const createGardenPlanSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(100),
  hardinessZone: z.string().optional(),
  season: z.enum(['SPRING', 'SUMMER', 'FALL', 'WINTER']).optional(),
  estimatedBudget: z.number().nonnegative().optional()
});

// Milestone schemas
export const createMilestoneSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  dueDate: z.string().datetime().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'DELAYED', 'CANCELLED']).optional()
});

// Budget item schemas
export const createBudgetItemSchema = z.object({
  projectId: z.string().uuid(),
  category: z.enum([
    'LAND', 'FOUNDATION', 'STRUCTURE', 'ROOFING', 'EXTERIOR',
    'INTERIOR', 'ELECTRICAL', 'PLUMBING', 'HVAC', 'LANDSCAPING',
    'PERMITS', 'DESIGN', 'LABOR', 'MATERIALS', 'EQUIPMENT',
    'CONTINGENCY', 'OTHER'
  ]),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  estimated: z.number().nonnegative(),
  actual: z.number().nonnegative().optional(),
  vendorId: z.string().uuid().optional()
});

// Vendor schemas
export const createVendorSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(100),
  category: z.enum([
    'ARCHITECT', 'CONTRACTOR', 'ELECTRICIAN', 'PLUMBER',
    'LANDSCAPER', 'SUPPLIER', 'CONSULTANT', 'OTHER'
  ]),
  email: z.string().email().optional(),
  phone: z.string().max(20).optional(),
  website: z.string().url().optional(),
  address: z.string().max(200).optional(),
  notes: z.string().max(1000).optional(),
  rating: z.number().int().min(1).max(5).optional()
});

// Helper function to validate request data
export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}
