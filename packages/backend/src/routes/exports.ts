import { Router } from 'express';
import { authenticate, checkProjectAccess } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';

export const exportRouter = Router();

exportRouter.use(authenticate);

// Export project as JSON
exportRouter.get('/project/:projectId/json', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.projectId },
    include: {
      designs: {
        include: {
          rooms: true,
          floors: true
        }
      },
      landPlans: true,
      gardenPlans: {
        include: {
          plants: { include: { plant: true } },
          hardscapes: true,
          waterFeatures: true
        }
      },
      milestones: true,
      budgetItems: true,
      vendors: true
    }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: project.id,
      userId: req.user!.userId,
      action: 'EXPORTED',
      description: 'Exported project as JSON'
    }
  });
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="${project.name.replace(/[^a-z0-9]/gi, '_')}_export.json"`);
  
  res.json({
    exportedAt: new Date().toISOString(),
    version: '1.0',
    project
  });
}));

// Export design as JSON
exportRouter.get('/design/:designId/json', asyncHandler(async (req: any, res: any) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.designId },
    include: {
      project: { select: { id: true, name: true, ownerId: true } },
      template: true,
      rooms: true,
      floors: true
    }
  });
  
  if (!design) {
    throw new NotFoundError('Design not found');
  }
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: design.projectId,
      userId: req.user!.userId,
      action: 'EXPORTED',
      description: `Exported design "${design.name}" as JSON`
    }
  });
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="${design.name.replace(/[^a-z0-9]/gi, '_')}_design.json"`);
  
  res.json({
    exportedAt: new Date().toISOString(),
    version: '1.0',
    design
  });
}));

// Export design summary (for reports)
exportRouter.get('/design/:designId/summary', asyncHandler(async (req: any, res: any) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.designId },
    include: {
      project: { select: { id: true, name: true } },
      rooms: true,
      floors: true
    }
  });
  
  if (!design) {
    throw new NotFoundError('Design not found');
  }
  
  const totalArea = design.rooms.reduce((sum, room) => sum + room.area, 0);
  const roomsByType: Record<string, { count: number; area: number }> = {};
  
  design.rooms.forEach(room => {
    if (!roomsByType[room.type]) {
      roomsByType[room.type] = { count: 0, area: 0 };
    }
    roomsByType[room.type].count++;
    roomsByType[room.type].area += room.area;
  });
  
  const summary = {
    projectName: design.project.name,
    designName: design.name,
    designType: design.type,
    createdAt: design.createdAt,
    updatedAt: design.updatedAt,
    statistics: {
      totalFloors: design.floors.length,
      totalRooms: design.rooms.length,
      totalArea: Math.round(totalArea * 100) / 100,
      totalAreaSqft: Math.round(totalArea * 10.764 * 100) / 100,
      roomsByType
    },
    floors: design.floors.map(floor => ({
      name: floor.name,
      level: floor.level,
      height: floor.height,
      isBasement: floor.isBasement,
      rooms: design.rooms
        .filter(r => r.floorId === floor.id)
        .map(r => ({
          name: r.name,
          type: r.type,
          area: Math.round(r.area * 100) / 100,
          height: r.height
        }))
    }))
  };
  
  res.json({
    success: true,
    data: summary
  });
}));

// Export land plan summary
exportRouter.get('/land-plan/:planId/summary', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.landPlan.findUnique({
    where: { id: req.params.planId },
    include: {
      project: { select: { id: true, name: true } }
    }
  });
  
  if (!plan) {
    throw new NotFoundError('Land plan not found');
  }
  
  const summary = {
    projectName: plan.project.name,
    planName: plan.name,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
    siteInfo: {
      lotSize: plan.lotSize,
      lotSizeAcres: Math.round((plan.lotSize / 4047) * 100) / 100,
      dimensions: plan.lotDimensions,
      address: plan.address,
      coordinates: plan.coordinates
    },
    soil: {
      type: plan.soilType,
      data: plan.soilData
    },
    foundation: {
      type: plan.foundationType,
      plan: plan.foundationPlan
    },
    topography: {
      data: plan.topography,
      slopeAnalysis: plan.slopeAnalysis
    },
    drainage: plan.drainagePlan,
    utilities: plan.utilities,
    compliance: {
      setbacks: plan.setbacks,
      easements: plan.easements,
      restrictions: plan.restrictions
    },
    environmental: plan.environmentalAssessment,
    trees: plan.treeSurvey
  };
  
  res.json({
    success: true,
    data: summary
  });
}));

// Export garden plan summary
exportRouter.get('/garden-plan/:planId/summary', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.gardenPlan.findUnique({
    where: { id: req.params.planId },
    include: {
      project: { select: { id: true, name: true } },
      plants: { include: { plant: true } },
      hardscapes: true,
      waterFeatures: true
    }
  });
  
  if (!plan) {
    throw new NotFoundError('Garden plan not found');
  }
  
  const plantsByCategory: Record<string, { count: number; cost: number }> = {};
  plan.plants.forEach(gp => {
    const cat = gp.plant.category;
    if (!plantsByCategory[cat]) {
      plantsByCategory[cat] = { count: 0, cost: 0 };
    }
    plantsByCategory[cat].count += gp.quantity;
    plantsByCategory[cat].cost += gp.plant.price * gp.quantity;
  });
  
  const hardscapesByType: Record<string, { count: number; area: number; cost: number }> = {};
  plan.hardscapes.forEach(h => {
    if (!hardscapesByType[h.type]) {
      hardscapesByType[h.type] = { count: 0, area: 0, cost: 0 };
    }
    hardscapesByType[h.type].count++;
    hardscapesByType[h.type].area += h.area;
    hardscapesByType[h.type].cost += h.estimatedCost;
  });
  
  const summary = {
    projectName: plan.project.name,
    planName: plan.name,
    hardinessZone: plan.hardinessZone,
    season: plan.season,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
    plants: {
      total: plan.plants.reduce((sum, p) => sum + p.quantity, 0),
      byCategory: plantsByCategory,
      list: plan.plants.map(gp => ({
        name: gp.plant.commonName,
        scientificName: gp.plant.scientificName,
        category: gp.plant.category,
        quantity: gp.quantity,
        status: gp.status,
        requirements: {
          sun: gp.plant.sunRequirement,
          water: gp.plant.waterRequirement,
          maintenance: gp.plant.maintenanceLevel
        }
      }))
    },
    hardscapes: {
      total: plan.hardscapes.length,
      totalArea: plan.hardscapes.reduce((sum, h) => sum + h.area, 0),
      byType: hardscapesByType
    },
    waterFeatures: {
      total: plan.waterFeatures.length,
      list: plan.waterFeatures.map(wf => ({
        name: wf.name,
        type: wf.type,
        dimensions: wf.dimensions,
        cost: wf.estimatedCost
      }))
    },
    budget: {
      plants: plan.plants.reduce((sum, p) => sum + (p.plant.price * p.quantity), 0),
      hardscapes: plan.hardscapes.reduce((sum, h) => sum + h.estimatedCost, 0),
      waterFeatures: plan.waterFeatures.reduce((sum, w) => sum + w.estimatedCost, 0),
      total: plan.estimatedBudget
    }
  };
  
  res.json({
    success: true,
    data: summary
  });
}));

// Export project budget summary
exportRouter.get('/project/:projectId/budget', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.projectId },
    include: {
      budgetItems: {
        include: { vendor: { select: { id: true, name: true } } }
      },
      gardenPlans: {
        include: {
          plants: { include: { plant: true } },
          hardscapes: true,
          waterFeatures: true
        }
      }
    }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }
  
  const byCategory: Record<string, { estimated: number; actual: number; items: any[] }> = {};
  
  project.budgetItems.forEach(item => {
    if (!byCategory[item.category]) {
      byCategory[item.category] = { estimated: 0, actual: 0, items: [] };
    }
    byCategory[item.category].estimated += item.estimated;
    byCategory[item.category].actual += item.actual;
    byCategory[item.category].items.push({
      name: item.name,
      description: item.description,
      estimated: item.estimated,
      actual: item.actual,
      vendor: item.vendor?.name
    });
  });
  
  // Add landscaping from garden plans
  const landscapingEstimated = project.gardenPlans.reduce((sum, gp) => sum + gp.estimatedBudget, 0);
  if (landscapingEstimated > 0) {
    if (!byCategory['LANDSCAPING']) {
      byCategory['LANDSCAPING'] = { estimated: 0, actual: 0, items: [] };
    }
    byCategory['LANDSCAPING'].estimated += landscapingEstimated;
    project.gardenPlans.forEach(gp => {
      byCategory['LANDSCAPING'].items.push({
        name: `Garden Plan: ${gp.name}`,
        estimated: gp.estimatedBudget,
        actual: 0
      });
    });
  }
  
  const totalEstimated = Object.values(byCategory).reduce((sum, cat) => sum + cat.estimated, 0);
  const totalActual = Object.values(byCategory).reduce((sum, cat) => sum + cat.actual, 0);
  
  res.json({
    success: true,
    data: {
      projectName: project.name,
      generatedAt: new Date().toISOString(),
      summary: {
        totalEstimated,
        totalActual,
        variance: totalActual - totalEstimated,
        variancePercentage: totalEstimated > 0 ? ((totalActual - totalEstimated) / totalEstimated) * 100 : 0
      },
      byCategory
    }
  });
}));

// Create project version/snapshot
exportRouter.post('/project/:projectId/version', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { name } = req.body;
  
  const project = await prisma.project.findUnique({
    where: { id: req.params.projectId },
    include: {
      designs: { include: { rooms: true, floors: true } },
      landPlans: true,
      gardenPlans: { include: { plants: true, hardscapes: true, waterFeatures: true } },
      milestones: true,
      budgetItems: true
    }
  });
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }
  
  // Get next version number
  const latestVersion = await prisma.projectVersion.findFirst({
    where: { projectId: req.params.projectId },
    orderBy: { version: 'desc' }
  });
  
  const nextVersion = (latestVersion?.version || 0) + 1;
  
  // Create snapshot
  const version = await prisma.projectVersion.create({
    data: {
      projectId: req.params.projectId,
      version: nextVersion,
      name: name || `Version ${nextVersion}`,
      snapshot: {
        designs: project.designs,
        landPlans: project.landPlans,
        gardenPlans: project.gardenPlans,
        milestones: project.milestones,
        budgetItems: project.budgetItems,
        settings: project.settings,
        metadata: project.metadata
      },
      createdBy: req.user!.userId
    }
  });
  
  logger.info(`Project version created: ${version.id} for project ${project.id}`);
  
  res.status(201).json({
    success: true,
    data: version
  });
}));

// Get project versions
exportRouter.get('/project/:projectId/versions', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const versions = await prisma.projectVersion.findMany({
    where: { projectId: req.params.projectId },
    select: {
      id: true,
      version: true,
      name: true,
      createdAt: true,
      createdBy: true
    },
    orderBy: { version: 'desc' }
  });
  
  res.json({
    success: true,
    data: versions
  });
}));

// Get specific version
exportRouter.get('/project/:projectId/versions/:versionId', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const version = await prisma.projectVersion.findUnique({
    where: { id: req.params.versionId }
  });
  
  if (!version) {
    throw new NotFoundError('Version not found');
  }
  
  res.json({
    success: true,
    data: version
  });
}));

// Restore project from version
exportRouter.post('/project/:projectId/versions/:versionId/restore', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const version = await prisma.projectVersion.findUnique({
    where: { id: req.params.versionId }
  });
  
  if (!version || version.projectId !== req.params.projectId) {
    throw new NotFoundError('Version not found');
  }
  
  // Create a backup of current state first
  const currentProject = await prisma.project.findUnique({
    where: { id: req.params.projectId },
    include: {
      designs: { include: { rooms: true, floors: true } },
      landPlans: true,
      gardenPlans: { include: { plants: true, hardscapes: true, waterFeatures: true } },
      milestones: true,
      budgetItems: true
    }
  });
  
  if (currentProject) {
    const latestVersion = await prisma.projectVersion.findFirst({
      where: { projectId: req.params.projectId },
      orderBy: { version: 'desc' }
    });
    
    await prisma.projectVersion.create({
      data: {
        projectId: req.params.projectId,
        version: (latestVersion?.version || 0) + 1,
        name: `Auto-backup before restore to "${version.name}"`,
        snapshot: {
          designs: currentProject.designs,
          landPlans: currentProject.landPlans,
          gardenPlans: currentProject.gardenPlans,
          milestones: currentProject.milestones,
          budgetItems: currentProject.budgetItems,
          settings: currentProject.settings,
          metadata: currentProject.metadata
        },
        createdBy: req.user!.userId
      }
    });
  }
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: req.params.projectId,
      userId: req.user!.userId,
      action: 'UPDATED',
      description: `Restored project to version "${version.name}"`,
      metadata: { versionId: version.id, versionNumber: version.version }
    }
  });
  
  res.json({
    success: true,
    message: `Project restored to version "${version.name}"`,
    data: version.snapshot
  });
}));
