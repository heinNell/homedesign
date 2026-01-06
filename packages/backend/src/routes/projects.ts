import { Router } from 'express';
import { authenticate, checkProjectAccess } from '../middleware/auth';
import { asyncHandler, ForbiddenError, NotFoundError } from '../middleware/error';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';
import { createProjectSchema, paginationSchema, updateProjectSchema, validateRequest } from '../utils/validation';

export const projectRouter = Router();

// All routes require authentication
projectRouter.use(authenticate);

// Get all projects for current user
projectRouter.get('/', asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  const { status, search } = req.query;
  
  const where: any = {
    OR: [
      { ownerId: req.user!.userId },
      { shares: { some: { userId: req.user!.userId } } },
      { visibility: 'PUBLIC' }
    ]
  };
  
  if (status) {
    where.status = status;
  }
  
  if (search) {
    where.AND = [
      {
        OR: [
          { name: { contains: search as string, mode: 'insensitive' } },
          { description: { contains: search as string, mode: 'insensitive' } }
        ]
      }
    ];
  }
  
  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      include: {
        owner: {
          select: { id: true, firstName: true, lastName: true, avatar: true }
        },
        _count: {
          select: { designs: true, landPlans: true, gardenPlans: true, milestones: true }
        }
      },
      orderBy: { [sortBy || 'updatedAt']: sortOrder },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.project.count({ where })
  ]);
  
  res.json({
    success: true,
    data: projects,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Get single project
projectRouter.get('/:projectId', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.projectId },
    include: {
      owner: {
        select: { id: true, firstName: true, lastName: true, email: true, avatar: true }
      },
      designs: {
        select: { id: true, name: true, type: true, createdAt: true, updatedAt: true }
      },
      landPlans: {
        select: { id: true, name: true, lotSize: true, createdAt: true }
      },
      gardenPlans: {
        select: { id: true, name: true, season: true, createdAt: true }
      },
      milestones: {
        orderBy: { order: 'asc' }
      },
      budgetItems: {
        include: { vendor: { select: { id: true, name: true } } }
      },
      vendors: true,
      shares: {
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } } }
      },
      _count: {
        select: { documents: true, comments: true, activities: true }
      }
    }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }
  
  // Calculate budget totals
  const budgetSummary = {
    estimated: project.budgetItems.reduce((sum, item) => sum + item.estimated, 0),
    actual: project.budgetItems.reduce((sum, item) => sum + item.actual, 0)
  };
  
  res.json({
    success: true,
    data: {
      ...project,
      budgetSummary
    }
  });
}));

// Create new project
projectRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(createProjectSchema, req.body);
  
  const project = await prisma.project.create({
    data: {
      ...data,
      ownerId: req.user!.userId
    },
    include: {
      owner: {
        select: { id: true, firstName: true, lastName: true, avatar: true }
      }
    }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: project.id,
      userId: req.user!.userId,
      action: 'CREATED',
      description: `Created project "${project.name}"`
    }
  });
  
  logger.info(`Project created: ${project.id} by ${req.user!.email}`);
  
  res.status(201).json({
    success: true,
    data: project
  });
}));

// Update project
projectRouter.patch('/:projectId', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(updateProjectSchema, req.body);
  
  const project = await prisma.project.update({
    where: { id: req.params.projectId },
    data,
    include: {
      owner: {
        select: { id: true, firstName: true, lastName: true, avatar: true }
      }
    }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: project.id,
      userId: req.user!.userId,
      action: 'UPDATED',
      description: `Updated project "${project.name}"`
    }
  });
  
  res.json({
    success: true,
    data: project
  });
}));

// Delete project
projectRouter.delete('/:projectId', asyncHandler(async (req: any, res: any) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.projectId }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }
  
  if (project.ownerId !== req.user!.userId) {
    throw new ForbiddenError('Only the project owner can delete the project');
  }
  
  await prisma.project.delete({
    where: { id: req.params.projectId }
  });
  
  logger.info(`Project deleted: ${req.params.projectId} by ${req.user!.email}`);
  
  res.json({
    success: true,
    message: 'Project deleted successfully'
  });
}));

// Share project
projectRouter.post('/:projectId/share', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { email, permission = 'VIEW' } = req.body;
  
  const project = await prisma.project.findUnique({
    where: { id: req.params.projectId }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }
  
  if (project.ownerId !== req.user!.userId) {
    throw new ForbiddenError('Only the project owner can share the project');
  }
  
  const userToShare = await prisma.user.findUnique({
    where: { email }
  });
  
  if (!userToShare) {
    throw new NotFoundError('User not found');
  }
  
  if (userToShare.id === req.user!.userId) {
    throw new ForbiddenError('Cannot share project with yourself');
  }
  
  const share = await prisma.projectShare.upsert({
    where: {
      projectId_userId: {
        projectId: req.params.projectId,
        userId: userToShare.id
      }
    },
    update: { permission },
    create: {
      projectId: req.params.projectId,
      userId: userToShare.id,
      permission
    },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true, avatar: true }
      }
    }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: req.params.projectId,
      userId: req.user!.userId,
      action: 'SHARED',
      description: `Shared project with ${userToShare.email}`,
      metadata: { permission }
    }
  });
  
  res.json({
    success: true,
    data: share
  });
}));

// Remove share
projectRouter.delete('/:projectId/share/:userId', asyncHandler(async (req: any, res: any) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.projectId }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }
  
  if (project.ownerId !== req.user!.userId) {
    throw new ForbiddenError('Only the project owner can manage shares');
  }
  
  await prisma.projectShare.delete({
    where: {
      projectId_userId: {
        projectId: req.params.projectId,
        userId: req.params.userId
      }
    }
  });
  
  res.json({
    success: true,
    message: 'Share removed successfully'
  });
}));

// Get project activities
projectRouter.get('/:projectId/activities', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { page, limit } = validateRequest(paginationSchema, req.query);
  
  const [activities, total] = await Promise.all([
    prisma.activity.findMany({
      where: { projectId: req.params.projectId },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, avatar: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.activity.count({ where: { projectId: req.params.projectId } })
  ]);
  
  res.json({
    success: true,
    data: activities,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Duplicate project
projectRouter.post('/:projectId/duplicate', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { name } = req.body;
  
  const original = await prisma.project.findUnique({
    where: { id: req.params.projectId },
    include: {
      designs: true,
      landPlans: true,
      gardenPlans: true,
      milestones: true
    }
  });
  
  if (!original) {
    throw new NotFoundError('Project not found');
  }
  
  // Create duplicate
  const duplicate = await prisma.project.create({
    data: {
      name: name || `${original.name} (Copy)`,
      description: original.description,
      settings: original.settings as any,
      metadata: original.metadata as any,
      ownerId: req.user!.userId,
      status: 'DRAFT'
    }
  });
  
  // Duplicate designs
  for (const design of original.designs) {
    await prisma.design.create({
      data: {
        projectId: duplicate.id,
        name: design.name,
        type: design.type,
        canvas: design.canvas as any,
        layers: design.layers as any,
        elements: design.elements as any,
        camera: design.camera as any,
        dimensions: design.dimensions as any,
        statistics: design.statistics as any
      }
    });
  }
  
  // Duplicate land plans
  for (const plan of original.landPlans) {
    await prisma.landPlan.create({
      data: {
        projectId: duplicate.id,
        name: plan.name,
        lotSize: plan.lotSize,
        lotDimensions: plan.lotDimensions as any,
        address: plan.address,
        coordinates: plan.coordinates as any,
        topography: plan.topography as any,
        slopeAnalysis: plan.slopeAnalysis as any,
        drainagePlan: plan.drainagePlan as any,
        soilType: plan.soilType,
        soilData: plan.soilData as any,
        foundationType: plan.foundationType,
        foundationPlan: plan.foundationPlan as any,
        utilities: plan.utilities as any,
        setbacks: plan.setbacks as any,
        easements: plan.easements as any,
        restrictions: plan.restrictions as any,
        environmentalAssessment: plan.environmentalAssessment as any,
        treeSurvey: plan.treeSurvey as any
      }
    });
  }
  
  // Duplicate garden plans
  for (const plan of original.gardenPlans) {
    await prisma.gardenPlan.create({
      data: {
        projectId: duplicate.id,
        name: plan.name,
        canvas: plan.canvas as any,
        elements: plan.elements as any,
        zones: plan.zones as any,
        sunlightMap: plan.sunlightMap as any,
        hardinessZone: plan.hardinessZone,
        season: plan.season,
        estimatedBudget: plan.estimatedBudget
      }
    });
  }
  
  // Duplicate milestones
  for (const milestone of original.milestones) {
    await prisma.milestone.create({
      data: {
        projectId: duplicate.id,
        name: milestone.name,
        description: milestone.description,
        dueDate: milestone.dueDate,
        order: milestone.order,
        status: 'PENDING'
      }
    });
  }
  
  logger.info(`Project duplicated: ${original.id} -> ${duplicate.id} by ${req.user!.email}`);
  
  res.status(201).json({
    success: true,
    data: duplicate
  });
}));

// Update project status
projectRouter.patch('/:projectId/status', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { status } = req.body;
  
  const validStatuses = ['DRAFT', 'PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'ARCHIVED'];
  
  if (!validStatuses.includes(status)) {
    throw new NotFoundError('Invalid status');
  }
  
  const project = await prisma.project.update({
    where: { id: req.params.projectId },
    data: { status }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: project.id,
      userId: req.user!.userId,
      action: 'STATUS_CHANGED',
      description: `Changed project status to ${status}`,
      metadata: { oldStatus: project.status, newStatus: status }
    }
  });
  
  res.json({
    success: true,
    data: project
  });
}));
