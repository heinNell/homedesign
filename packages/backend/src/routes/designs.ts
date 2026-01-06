import { Router } from 'express';
import { authenticate, checkProjectAccess } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { calculatePolygonArea, calculatePolygonPerimeter } from '../utils/calculations';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';
import { createDesignSchema, createRoomSchema, paginationSchema, updateDesignSchema, validateRequest } from '../utils/validation';

export const designRouter = Router();

designRouter.use(authenticate);

// Get all designs for a project
designRouter.get('/project/:projectId', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  const { type } = req.query;
  
  const where: any = { projectId: req.params.projectId };
  
  if (type) {
    where.type = type;
  }
  
  const [designs, total] = await Promise.all([
    prisma.design.findMany({
      where,
      include: {
        template: {
          select: { id: true, name: true, style: true }
        },
        _count: {
          select: { rooms: true, floors: true }
        }
      },
      orderBy: { [sortBy || 'updatedAt']: sortOrder },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.design.count({ where })
  ]);
  
  res.json({
    success: true,
    data: designs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Get single design with all details
designRouter.get('/:designId', asyncHandler(async (req: any, res: any) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.designId },
    include: {
      project: {
        select: { id: true, name: true, ownerId: true }
      },
      template: true,
      rooms: {
        include: {
          floor: { select: { id: true, name: true, level: true } }
        }
      },
      floors: {
        orderBy: { level: 'asc' },
        include: {
          _count: { select: { rooms: true } }
        }
      }
    }
  });
  
  if (!design) {
    throw new NotFoundError('Design not found');
  }
  
  res.json({
    success: true,
    data: design
  });
}));

// Create new design
designRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(createDesignSchema, req.body);
  
  // Verify project access
  const project = await prisma.project.findFirst({
    where: {
      id: data.projectId,
      OR: [
        { ownerId: req.user!.userId },
        { shares: { some: { userId: req.user!.userId, permission: { in: ['EDIT', 'ADMIN'] } } } }
      ]
    }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found or access denied');
  }
  
  // If using a template, copy template data
  let templateData = {};
  if (data.templateId) {
    const template = await prisma.template.findUnique({
      where: { id: data.templateId }
    });
    
    if (template) {
      templateData = template.data as Record<string, any>;
      
      // Increment usage count
      await prisma.template.update({
        where: { id: data.templateId },
        data: { usageCount: { increment: 1 } }
      });
    }
  }
  
  const design = await prisma.design.create({
    data: {
      projectId: data.projectId,
      name: data.name,
      type: data.type,
      templateId: data.templateId,
      canvas: data.canvas || (templateData as any).canvas || {},
      layers: data.layers || (templateData as any).layers || [],
      elements: data.elements || (templateData as any).elements || []
    },
    include: {
      template: { select: { id: true, name: true } }
    }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: data.projectId,
      userId: req.user!.userId,
      action: 'CREATED',
      description: `Created design "${design.name}"`
    }
  });
  
  logger.info(`Design created: ${design.id} by ${req.user!.email}`);
  
  res.status(201).json({
    success: true,
    data: design
  });
}));

// Update design
designRouter.patch('/:designId', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(updateDesignSchema, req.body);
  
  const existing = await prisma.design.findUnique({
    where: { id: req.params.designId },
    include: { project: { select: { ownerId: true } } }
  });
  
  if (!existing) {
    throw new NotFoundError('Design not found');
  }
  
  const design = await prisma.design.update({
    where: { id: req.params.designId },
    data: {
      ...data,
      updatedAt: new Date()
    },
    include: {
      template: { select: { id: true, name: true } }
    }
  });
  
  res.json({
    success: true,
    data: design
  });
}));

// Delete design
designRouter.delete('/:designId', asyncHandler(async (req: any, res: any) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.designId },
    include: { project: true }
  });
  
  if (!design) {
    throw new NotFoundError('Design not found');
  }
  
  await prisma.design.delete({
    where: { id: req.params.designId }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: design.projectId,
      userId: req.user!.userId,
      action: 'DELETED',
      description: `Deleted design "${design.name}"`
    }
  });
  
  res.json({
    success: true,
    message: 'Design deleted successfully'
  });
}));

// === Floor Management ===

// Add floor to design
designRouter.post('/:designId/floors', asyncHandler(async (req: any, res: any) => {
  const { name, level, height = 2.7, isBasement = false } = req.body;
  
  const design = await prisma.design.findUnique({
    where: { id: req.params.designId }
  });
  
  if (!design) {
    throw new NotFoundError('Design not found');
  }
  
  // Calculate elevation based on level
  const floors = await prisma.floor.findMany({
    where: { designId: req.params.designId },
    orderBy: { level: 'asc' }
  });
  
  let elevation = 0;
  for (const floor of floors) {
    if (floor.level < level) {
      elevation += floor.height;
    }
  }
  
  const floor = await prisma.floor.create({
    data: {
      designId: req.params.designId,
      name,
      level,
      height,
      elevation,
      isBasement
    }
  });
  
  res.status(201).json({
    success: true,
    data: floor
  });
}));

// Update floor
designRouter.patch('/:designId/floors/:floorId', asyncHandler(async (req: any, res: any) => {
  const { name, height, floorPlan } = req.body;
  
  const floor = await prisma.floor.update({
    where: { id: req.params.floorId },
    data: {
      ...(name && { name }),
      ...(height && { height }),
      ...(floorPlan && { floorPlan })
    }
  });
  
  res.json({
    success: true,
    data: floor
  });
}));

// Delete floor
designRouter.delete('/:designId/floors/:floorId', asyncHandler(async (req: any, res: any) => {
  await prisma.floor.delete({
    where: { id: req.params.floorId }
  });
  
  res.json({
    success: true,
    message: 'Floor deleted successfully'
  });
}));

// === Room Management ===

// Add room to design
designRouter.post('/:designId/rooms', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(createRoomSchema, {
    ...req.body,
    designId: req.params.designId
  });
  
  // Calculate area and perimeter
  const area = calculatePolygonArea(data.shape);
  const perimeter = calculatePolygonPerimeter(data.shape);
  
  const room = await prisma.room.create({
    data: {
      designId: data.designId,
      floorId: data.floorId,
      name: data.name,
      type: data.type,
      shape: data.shape,
      area,
      perimeter,
      height: data.height || 2.7,
      wallColor: data.wallColor,
      floorMaterial: data.floorMaterial,
      ceilingType: data.ceilingType
    },
    include: {
      floor: { select: { id: true, name: true, level: true } }
    }
  });
  
  res.status(201).json({
    success: true,
    data: room
  });
}));

// Update room
designRouter.patch('/:designId/rooms/:roomId', asyncHandler(async (req: any, res: any) => {
  const { name, type, shape, height, wallColor, floorMaterial, ceilingType, elements } = req.body;
  
  let updateData: any = {};
  
  if (name) updateData.name = name;
  if (type) updateData.type = type;
  if (height) updateData.height = height;
  if (wallColor) updateData.wallColor = wallColor;
  if (floorMaterial) updateData.floorMaterial = floorMaterial;
  if (ceilingType) updateData.ceilingType = ceilingType;
  if (elements) updateData.elements = elements;
  
  if (shape) {
    updateData.shape = shape;
    updateData.area = calculatePolygonArea(shape);
    updateData.perimeter = calculatePolygonPerimeter(shape);
  }
  
  const room = await prisma.room.update({
    where: { id: req.params.roomId },
    data: updateData,
    include: {
      floor: { select: { id: true, name: true, level: true } }
    }
  });
  
  res.json({
    success: true,
    data: room
  });
}));

// Delete room
designRouter.delete('/:designId/rooms/:roomId', asyncHandler(async (req: any, res: any) => {
  await prisma.room.delete({
    where: { id: req.params.roomId }
  });
  
  res.json({
    success: true,
    message: 'Room deleted successfully'
  });
}));

// Get design statistics
designRouter.get('/:designId/statistics', asyncHandler(async (req: any, res: any) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.designId },
    include: {
      rooms: true,
      floors: true
    }
  });
  
  if (!design) {
    throw new NotFoundError('Design not found');
  }
  
  // Calculate statistics
  const totalArea = design.rooms.reduce((sum, room) => sum + room.area, 0);
  const totalPerimeter = design.rooms.reduce((sum, room) => sum + room.perimeter, 0);
  
  const roomsByType: Record<string, number> = {};
  design.rooms.forEach(room => {
    roomsByType[room.type] = (roomsByType[room.type] || 0) + 1;
  });
  
  const areaByType: Record<string, number> = {};
  design.rooms.forEach(room => {
    areaByType[room.type] = (areaByType[room.type] || 0) + room.area;
  });
  
  const statistics = {
    totalRooms: design.rooms.length,
    totalFloors: design.floors.length,
    totalArea,
    totalPerimeter,
    roomsByType,
    areaByType,
    averageRoomArea: design.rooms.length > 0 ? totalArea / design.rooms.length : 0
  };
  
  // Update design statistics
  await prisma.design.update({
    where: { id: req.params.designId },
    data: { statistics }
  });
  
  res.json({
    success: true,
    data: statistics
  });
}));

// Duplicate design
designRouter.post('/:designId/duplicate', asyncHandler(async (req: any, res: any) => {
  const { name, targetProjectId } = req.body;
  
  const original = await prisma.design.findUnique({
    where: { id: req.params.designId },
    include: {
      rooms: true,
      floors: true
    }
  });
  
  if (!original) {
    throw new NotFoundError('Design not found');
  }
  
  const projectId = targetProjectId || original.projectId;
  
  // Create duplicate
  const duplicate = await prisma.design.create({
    data: {
      projectId,
      name: name || `${original.name} (Copy)`,
      type: original.type,
      canvas: original.canvas as any,
      layers: original.layers as any,
      elements: original.elements as any,
      camera: original.camera as any,
      dimensions: original.dimensions as any
    }
  });
  
  // Duplicate floors first
  const floorMapping: Record<string, string> = {};
  for (const floor of original.floors) {
    const newFloor = await prisma.floor.create({
      data: {
        designId: duplicate.id,
        name: floor.name,
        level: floor.level,
        height: floor.height,
        elevation: floor.elevation,
        floorPlan: floor.floorPlan as any,
        isBasement: floor.isBasement
      }
    });
    floorMapping[floor.id] = newFloor.id;
  }
  
  // Duplicate rooms
  for (const room of original.rooms) {
    await prisma.room.create({
      data: {
        designId: duplicate.id,
        floorId: room.floorId ? floorMapping[room.floorId] : null,
        name: room.name,
        type: room.type,
        shape: room.shape as any,
        area: room.area,
        perimeter: room.perimeter,
        height: room.height,
        wallColor: room.wallColor,
        floorMaterial: room.floorMaterial,
        ceilingType: room.ceilingType,
        elements: room.elements as any
      }
    });
  }
  
  res.status(201).json({
    success: true,
    data: duplicate
  });
}));
