import { Router } from 'express';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { prisma } from '../utils/prisma';
import { paginationSchema, validateRequest } from '../utils/validation';

export const materialRouter = Router();

// Get all materials (public)
materialRouter.get('/', optionalAuth, asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  const { category, search } = req.query;
  
  const where: any = {};
  
  if (category) {
    where.category = category;
  }
  
  if (search) {
    where.name = { contains: search as string, mode: 'insensitive' };
  }
  
  const [materials, total] = await Promise.all([
    prisma.material.findMany({
      where,
      orderBy: { [sortBy || 'name']: sortOrder },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.material.count({ where })
  ]);
  
  res.json({
    success: true,
    data: materials,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Get material by ID
materialRouter.get('/:materialId', asyncHandler(async (req: any, res: any) => {
  const material = await prisma.material.findUnique({
    where: { id: req.params.materialId }
  });
  
  if (!material) {
    throw new NotFoundError('Material not found');
  }
  
  res.json({
    success: true,
    data: material
  });
}));

// Get materials by category
materialRouter.get('/category/:category', asyncHandler(async (req: any, res: any) => {
  const materials = await prisma.material.findMany({
    where: { category: req.params.category as any },
    orderBy: { name: 'asc' }
  });
  
  res.json({
    success: true,
    data: materials
  });
}));

// Get material categories with counts
materialRouter.get('/meta/categories', asyncHandler(async (req: any, res: any) => {
  const categories = await prisma.material.groupBy({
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

// Admin: Create material
materialRouter.post('/', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const { name, category, texture, color, thumbnail, properties, unitPrice, unit, isDefault } = req.body;
  
  const material = await prisma.material.create({
    data: {
      name,
      category,
      texture,
      color,
      thumbnail,
      properties: properties || {},
      unitPrice: unitPrice || 0,
      unit: unit || 'sqm',
      isDefault: isDefault || false
    }
  });
  
  res.status(201).json({
    success: true,
    data: material
  });
}));

// Admin: Update material
materialRouter.patch('/:materialId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const material = await prisma.material.update({
    where: { id: req.params.materialId },
    data: req.body
  });
  
  res.json({
    success: true,
    data: material
  });
}));

// Admin: Delete material
materialRouter.delete('/:materialId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  await prisma.material.delete({
    where: { id: req.params.materialId }
  });
  
  res.json({
    success: true,
    message: 'Material deleted'
  });
}));

// Bulk create materials (for seeding)
materialRouter.post('/bulk', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const { materials } = req.body;
  
  const created = await prisma.material.createMany({
    data: materials,
    skipDuplicates: true
  });
  
  res.status(201).json({
    success: true,
    data: { count: created.count }
  });
}));
