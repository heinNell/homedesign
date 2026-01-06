import { Router } from 'express';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { prisma } from '../utils/prisma';
import { paginationSchema, validateRequest } from '../utils/validation';

export const furnitureRouter = Router();

// Get all furniture items (public)
furnitureRouter.get('/', optionalAuth, asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  const { category, search } = req.query;
  
  const where: any = {};
  
  if (category) {
    where.category = category;
  }
  
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: 'insensitive' } },
      { brand: { contains: search as string, mode: 'insensitive' } }
    ];
  }
  
  const [items, total] = await Promise.all([
    prisma.furnitureItem.findMany({
      where,
      orderBy: { [sortBy || 'name']: sortOrder },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.furnitureItem.count({ where })
  ]);
  
  res.json({
    success: true,
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Get furniture item by ID
furnitureRouter.get('/:itemId', asyncHandler(async (req: any, res: any) => {
  const item = await prisma.furnitureItem.findUnique({
    where: { id: req.params.itemId }
  });
  
  if (!item) {
    throw new NotFoundError('Furniture item not found');
  }
  
  res.json({
    success: true,
    data: item
  });
}));

// Get furniture by category
furnitureRouter.get('/category/:category', asyncHandler(async (req: any, res: any) => {
  const items = await prisma.furnitureItem.findMany({
    where: { category: req.params.category as any },
    orderBy: { name: 'asc' }
  });
  
  res.json({
    success: true,
    data: items
  });
}));

// Get furniture categories with counts
furnitureRouter.get('/meta/categories', asyncHandler(async (req: any, res: any) => {
  const categories = await prisma.furnitureItem.groupBy({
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

// Admin: Create furniture item
furnitureRouter.post('/', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const { name, category, width, depth, height, model3d, thumbnail, color, brand, price, isDefault } = req.body;
  
  const item = await prisma.furnitureItem.create({
    data: {
      name,
      category,
      width,
      depth,
      height,
      model3d,
      thumbnail,
      color,
      brand,
      price: price || 0,
      isDefault: isDefault || false
    }
  });
  
  res.status(201).json({
    success: true,
    data: item
  });
}));

// Admin: Update furniture item
furnitureRouter.patch('/:itemId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const item = await prisma.furnitureItem.update({
    where: { id: req.params.itemId },
    data: req.body
  });
  
  res.json({
    success: true,
    data: item
  });
}));

// Admin: Delete furniture item
furnitureRouter.delete('/:itemId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  await prisma.furnitureItem.delete({
    where: { id: req.params.itemId }
  });
  
  res.json({
    success: true,
    message: 'Furniture item deleted'
  });
}));

// Bulk create furniture items (for seeding)
furnitureRouter.post('/bulk', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const { items } = req.body;
  
  const created = await prisma.furnitureItem.createMany({
    data: items,
    skipDuplicates: true
  });
  
  res.status(201).json({
    success: true,
    data: { count: created.count }
  });
}));
