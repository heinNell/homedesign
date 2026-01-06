import { Router } from 'express';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { prisma } from '../utils/prisma';
import { paginationSchema, validateRequest } from '../utils/validation';

export const templateRouter = Router();

// Get all templates (public)
templateRouter.get('/', optionalAuth, asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  const { category, style, search } = req.query;
  
  const where: any = {
    isPublic: true
  };
  
  // Premium templates only for premium+ users
  if (!req.user || !['PREMIUM', 'PROFESSIONAL', 'ADMIN'].includes(req.user.role)) {
    where.isPremium = false;
  }
  
  if (category) {
    where.category = category;
  }
  
  if (style) {
    where.style = style;
  }
  
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: 'insensitive' } },
      { description: { contains: search as string, mode: 'insensitive' } }
    ];
  }
  
  const [templates, total] = await Promise.all([
    prisma.template.findMany({
      where,
      select: {
        id: true,
        name: true,
        description: true,
        thumbnail: true,
        category: true,
        style: true,
        isPremium: true,
        usageCount: true,
        metadata: true,
        createdAt: true
      },
      orderBy: { [sortBy || 'usageCount']: sortOrder === 'asc' ? 'asc' : 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.template.count({ where })
  ]);
  
  res.json({
    success: true,
    data: templates,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Get template by ID
templateRouter.get('/:templateId', optionalAuth, asyncHandler(async (req: any, res: any) => {
  const template = await prisma.template.findUnique({
    where: { id: req.params.templateId }
  });
  
  if (!template) {
    throw new NotFoundError('Template not found');
  }
  
  // Check premium access
  if (template.isPremium && (!req.user || !['PREMIUM', 'PROFESSIONAL', 'ADMIN'].includes(req.user.role))) {
    throw new NotFoundError('Premium template - upgrade required');
  }
  
  res.json({
    success: true,
    data: template
  });
}));

// Get template categories
templateRouter.get('/meta/categories', asyncHandler(async (req: any, res: any) => {
  const categories = await prisma.template.groupBy({
    by: ['category'],
    where: { isPublic: true },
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

// Get template styles
templateRouter.get('/meta/styles', asyncHandler(async (req: any, res: any) => {
  const styles = await prisma.template.groupBy({
    by: ['style'],
    where: { isPublic: true },
    _count: { style: true }
  });
  
  res.json({
    success: true,
    data: styles.map(s => ({
      style: s.style,
      count: s._count.style
    }))
  });
}));

// Admin: Create template
templateRouter.post('/', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const { name, description, thumbnail, category, style, data, metadata, isPublic = true, isPremium = false } = req.body;
  
  const template = await prisma.template.create({
    data: {
      name,
      description,
      thumbnail,
      category,
      style,
      data,
      metadata: metadata || {},
      isPublic,
      isPremium
    }
  });
  
  res.status(201).json({
    success: true,
    data: template
  });
}));

// Admin: Update template
templateRouter.patch('/:templateId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  const template = await prisma.template.update({
    where: { id: req.params.templateId },
    data: req.body
  });
  
  res.json({
    success: true,
    data: template
  });
}));

// Admin: Delete template
templateRouter.delete('/:templateId', authenticate, requireRole('ADMIN'), asyncHandler(async (req: any, res: any) => {
  await prisma.template.delete({
    where: { id: req.params.templateId }
  });
  
  res.json({
    success: true,
    message: 'Template deleted'
  });
}));
