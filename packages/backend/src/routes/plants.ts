import { Router } from 'express';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { prisma } from '../utils/prisma';
import { paginationSchema, validateRequest } from '../utils/validation';

export const plantRouter = Router();

// Get all plants (public)
plantRouter.get('/', optionalAuth, asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  const { category, sunRequirement, waterRequirement, maintenanceLevel, search } = req.query;
  
  const where: any = {};
  
  if (category) where.category = category;
  if (sunRequirement) where.sunRequirement = sunRequirement;
  if (waterRequirement) where.waterRequirement = waterRequirement;
  if (maintenanceLevel) where.maintenanceLevel = maintenanceLevel;
  
  if (search) {
    where.OR = [
      { commonName: { contains: search as string, mode: 'insensitive' } },
      { scientificName: { contains: search as string, mode: 'insensitive' } }
    ];
  }
  
  const [plants, total] = await Promise.all([
    prisma.plant.findMany({
      where,
      orderBy: { [sortBy || 'commonName']: sortOrder },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.plant.count({ where })
  ]);
  
  res.json({
    success: true,
    data: plants,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Get plant by ID
plantRouter.get('/:plantId', asyncHandler(async (req: any, res: any) => {
  const plant = await prisma.plant.findUnique({
    where: { id: req.params.plantId }
  });
  
  if (!plant) {
    throw new NotFoundError('Plant not found');
  }
  
  res.json({
    success: true,
    data: plant
  });
}));

// Search plants by hardiness zone
plantRouter.get('/zone/:zone', asyncHandler(async (req: any, res: any) => {
  const { page, limit } = validateRequest(paginationSchema, req.query);
  
  const plants = await prisma.plant.findMany({
    where: {
      hardinessZones: {
        array_contains: [req.params.zone]
      }
    },
    skip: (page - 1) * limit,
    take: limit
  });
  
  res.json({
    success: true,
    data: plants
  });
}));

// Get plants by category
plantRouter.get('/category/:category', asyncHandler(async (req: any, res: any) => {
  const plants = await prisma.plant.findMany({
    where: { category: req.params.category as any },
    orderBy: { commonName: 'asc' }
  });
  
  res.json({
    success: true,
    data: plants
  });
}));

// Get plant categories with counts
plantRouter.get('/meta/categories', asyncHandler(async (req: any, res: any) => {
  const categories = await prisma.plant.groupBy({
    by: ['category'],
    _count: { category: true }
  });
  
  res.json({
    success: true,
    data: categories.map(c => ({
      category: c.category,
      count: c._count.category
    }))
  });
}));

// Get filter options
plantRouter.get('/meta/filters', asyncHandler(async (req: any, res: any) => {
  const [categories, sunRequirements, waterRequirements, maintenanceLevels] = await Promise.all([
    prisma.plant.groupBy({ by: ['category'], _count: { category: true } }),
    prisma.plant.groupBy({ by: ['sunRequirement'], _count: { sunRequirement: true } }),
    prisma.plant.groupBy({ by: ['waterRequirement'], _count: { waterRequirement: true } }),
    prisma.plant.groupBy({ by: ['maintenanceLevel'], _count: { maintenanceLevel: true } })
  ]);
  
  res.json({
    success: true,
    data: {
      categories: categories.map(c => ({ value: c.category, count: c._count.category })),
      sunRequirements: sunRequirements.map(s => ({ value: s.sunRequirement, count: s._count.sunRequirement })),
      waterRequirements: waterRequirements.map(w => ({ value: w.waterRequirement, count: w._count.waterRequirement })),
      maintenanceLevels: maintenanceLevels.map(m => ({ value: m.maintenanceLevel, count: m._count.maintenanceLevel }))
    }
  });
}));

// Get companion plants
plantRouter.get('/:plantId/companions', asyncHandler(async (req: any, res: any) => {
  const plant = await prisma.plant.findUnique({
    where: { id: req.params.plantId }
  });
  
  if (!plant) {
    throw new NotFoundError('Plant not found');
  }
  
  // Find plants with similar requirements
  const companions = await prisma.plant.findMany({
    where: {
      id: { not: plant.id },
      sunRequirement: plant.sunRequirement,
      waterRequirement: plant.waterRequirement
    },
    take: 10
  });
  
  res.json({
    success: true,
    data: companions
  });
}));

// Admin: Create plant
plantRouter.post('/', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const plant = await prisma.plant.create({
    data: req.body
  });
  
  res.status(201).json({
    success: true,
    data: plant
  });
}));

// Admin: Update plant
plantRouter.patch('/:plantId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const plant = await prisma.plant.update({
    where: { id: req.params.plantId },
    data: req.body
  });
  
  res.json({
    success: true,
    data: plant
  });
}));

// Admin: Delete plant
plantRouter.delete('/:plantId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  await prisma.plant.delete({
    where: { id: req.params.plantId }
  });
  
  res.json({
    success: true,
    message: 'Plant deleted'
  });
}));

// Bulk create plants (for seeding)
plantRouter.post('/bulk', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const { plants } = req.body;
  
  const created = await prisma.plant.createMany({
    data: plants,
    skipDuplicates: true
  });
  
  res.status(201).json({
    success: true,
    data: { count: created.count }
  });
}));
