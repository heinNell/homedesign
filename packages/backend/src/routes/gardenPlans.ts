import { Router } from 'express';
import { authenticate, checkProjectAccess } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { calculateShadowLength, calculateSunPosition } from '../utils/calculations';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';
import { createGardenPlanSchema, paginationSchema, validateRequest } from '../utils/validation';

export const gardenPlanRouter = Router();

gardenPlanRouter.use(authenticate);

// Get all garden plans for a project
gardenPlanRouter.get('/project/:projectId', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  
  const [plans, total] = await Promise.all([
    prisma.gardenPlan.findMany({
      where: { projectId: req.params.projectId },
      include: {
        _count: {
          select: { plants: true, hardscapes: true, waterFeatures: true }
        }
      },
      orderBy: { [sortBy || 'updatedAt']: sortOrder },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.gardenPlan.count({ where: { projectId: req.params.projectId } })
  ]);
  
  res.json({
    success: true,
    data: plans,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
}));

// Get single garden plan with all details
gardenPlanRouter.get('/:planId', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.gardenPlan.findUnique({
    where: { id: req.params.planId },
    include: {
      project: {
        select: { id: true, name: true, ownerId: true }
      },
      plants: {
        include: {
          plant: true
        }
      },
      hardscapes: true,
      waterFeatures: true
    }
  });
  
  if (!plan) {
    throw new NotFoundError('Garden plan not found');
  }
  
  // Calculate total budget
  const plantsTotal = plan.plants.reduce((sum, p) => sum + (p.plant.price * p.quantity), 0);
  const hardscapesTotal = plan.hardscapes.reduce((sum, h) => sum + h.estimatedCost, 0);
  const waterFeaturesTotal = plan.waterFeatures.reduce((sum, w) => sum + w.estimatedCost, 0);
  
  res.json({
    success: true,
    data: {
      ...plan,
      budgetBreakdown: {
        plants: plantsTotal,
        hardscapes: hardscapesTotal,
        waterFeatures: waterFeaturesTotal,
        total: plantsTotal + hardscapesTotal + waterFeaturesTotal
      }
    }
  });
}));

// Create garden plan
gardenPlanRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(createGardenPlanSchema, req.body);
  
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
  
  const plan = await prisma.gardenPlan.create({
    data
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: data.projectId,
      userId: req.user!.userId,
      action: 'CREATED',
      description: `Created garden plan "${plan.name}"`
    }
  });
  
  logger.info(`Garden plan created: ${plan.id} by ${req.user!.email}`);
  
  res.status(201).json({
    success: true,
    data: plan
  });
}));

// Update garden plan
gardenPlanRouter.patch('/:planId', asyncHandler(async (req: any, res: any) => {
  const existing = await prisma.gardenPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!existing) {
    throw new NotFoundError('Garden plan not found');
  }
  
  const plan = await prisma.gardenPlan.update({
    where: { id: req.params.planId },
    data: {
      ...req.body,
      updatedAt: new Date()
    }
  });
  
  res.json({
    success: true,
    data: plan
  });
}));

// Delete garden plan
gardenPlanRouter.delete('/:planId', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.gardenPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!plan) {
    throw new NotFoundError('Garden plan not found');
  }
  
  await prisma.gardenPlan.delete({
    where: { id: req.params.planId }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: plan.projectId,
      userId: req.user!.userId,
      action: 'DELETED',
      description: `Deleted garden plan "${plan.name}"`
    }
  });
  
  res.json({
    success: true,
    message: 'Garden plan deleted successfully'
  });
}));

// === Plant Management ===

// Add plant to garden plan
gardenPlanRouter.post('/:planId/plants', asyncHandler(async (req: any, res: any) => {
  const { plantId, position, quantity = 1, notes } = req.body;
  
  const plan = await prisma.gardenPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!plan) {
    throw new NotFoundError('Garden plan not found');
  }
  
  const plant = await prisma.plant.findUnique({
    where: { id: plantId }
  });
  
  if (!plant) {
    throw new NotFoundError('Plant not found in library');
  }
  
  const gardenPlant = await prisma.gardenPlant.create({
    data: {
      gardenPlanId: req.params.planId,
      plantId,
      position,
      quantity,
      notes
    },
    include: {
      plant: true
    }
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.status(201).json({
    success: true,
    data: gardenPlant
  });
}));

// Update garden plant
gardenPlanRouter.patch('/:planId/plants/:gardenPlantId', asyncHandler(async (req: any, res: any) => {
  const { position, quantity, status, plantedDate, notes } = req.body;
  
  const gardenPlant = await prisma.gardenPlant.update({
    where: { id: req.params.gardenPlantId },
    data: {
      ...(position && { position }),
      ...(quantity && { quantity }),
      ...(status && { status }),
      ...(plantedDate && { plantedDate: new Date(plantedDate) }),
      ...(notes !== undefined && { notes })
    },
    include: {
      plant: true
    }
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.json({
    success: true,
    data: gardenPlant
  });
}));

// Remove plant from garden plan
gardenPlanRouter.delete('/:planId/plants/:gardenPlantId', asyncHandler(async (req: any, res: any) => {
  await prisma.gardenPlant.delete({
    where: { id: req.params.gardenPlantId }
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.json({
    success: true,
    message: 'Plant removed from garden plan'
  });
}));

// === Hardscape Management ===

// Add hardscape
gardenPlanRouter.post('/:planId/hardscapes', asyncHandler(async (req: any, res: any) => {
  const { type, name, shape, material, color, estimatedCost = 0 } = req.body;
  
  // Calculate area from shape if polygon
  let area = 0;
  if (shape && Array.isArray(shape) && shape.length >= 3) {
    // Shoelace formula
    for (let i = 0; i < shape.length; i++) {
      const j = (i + 1) % shape.length;
      area += shape[i].x * shape[j].y;
      area -= shape[j].x * shape[i].y;
    }
    area = Math.abs(area / 2);
  }
  
  const hardscape = await prisma.hardscape.create({
    data: {
      gardenPlanId: req.params.planId,
      type,
      name,
      shape,
      area,
      material,
      color,
      estimatedCost
    }
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.status(201).json({
    success: true,
    data: hardscape
  });
}));

// Update hardscape
gardenPlanRouter.patch('/:planId/hardscapes/:hardscapeId', asyncHandler(async (req: any, res: any) => {
  const { shape, ...otherData } = req.body;
  
  let updateData: any = { ...otherData };
  
  if (shape) {
    updateData.shape = shape;
    // Recalculate area
    let area = 0;
    if (Array.isArray(shape) && shape.length >= 3) {
      for (let i = 0; i < shape.length; i++) {
        const j = (i + 1) % shape.length;
        area += shape[i].x * shape[j].y;
        area -= shape[j].x * shape[i].y;
      }
      area = Math.abs(area / 2);
    }
    updateData.area = area;
  }
  
  const hardscape = await prisma.hardscape.update({
    where: { id: req.params.hardscapeId },
    data: updateData
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.json({
    success: true,
    data: hardscape
  });
}));

// Delete hardscape
gardenPlanRouter.delete('/:planId/hardscapes/:hardscapeId', asyncHandler(async (req: any, res: any) => {
  await prisma.hardscape.delete({
    where: { id: req.params.hardscapeId }
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.json({
    success: true,
    message: 'Hardscape removed'
  });
}));

// === Water Features Management ===

// Add water feature
gardenPlanRouter.post('/:planId/water-features', asyncHandler(async (req: any, res: any) => {
  const { type, name, dimensions, details = {}, estimatedCost = 0 } = req.body;
  
  const waterFeature = await prisma.waterFeature.create({
    data: {
      gardenPlanId: req.params.planId,
      type,
      name,
      dimensions,
      details,
      estimatedCost
    }
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.status(201).json({
    success: true,
    data: waterFeature
  });
}));

// Update water feature
gardenPlanRouter.patch('/:planId/water-features/:featureId', asyncHandler(async (req: any, res: any) => {
  const waterFeature = await prisma.waterFeature.update({
    where: { id: req.params.featureId },
    data: req.body
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.json({
    success: true,
    data: waterFeature
  });
}));

// Delete water feature
gardenPlanRouter.delete('/:planId/water-features/:featureId', asyncHandler(async (req: any, res: any) => {
  await prisma.waterFeature.delete({
    where: { id: req.params.featureId }
  });
  
  // Update estimated budget
  await updateGardenBudget(req.params.planId);
  
  res.json({
    success: true,
    message: 'Water feature removed'
  });
}));

// === Sunlight Analysis ===

// Calculate sunlight map
gardenPlanRouter.post('/:planId/analyze-sunlight', asyncHandler(async (req: any, res: any) => {
  const { latitude, longitude, houseFootprint, houseHeight = 8, date } = req.body;
  
  const plan = await prisma.gardenPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!plan) {
    throw new NotFoundError('Garden plan not found');
  }
  
  const analysisDate = date ? new Date(date) : new Date();
  const sunlightMap: any = {
    date: analysisDate.toISOString(),
    latitude,
    longitude,
    hours: []
  };
  
  // Calculate sun position for each hour of daylight
  for (let hour = 6; hour <= 20; hour++) {
    const hourDate = new Date(analysisDate);
    hourDate.setHours(hour, 0, 0, 0);
    
    const sunPosition = calculateSunPosition(hourDate, latitude, longitude);
    const shadowLength = calculateShadowLength(houseHeight, sunPosition.elevation);
    
    sunlightMap.hours.push({
      hour,
      sunAzimuth: sunPosition.azimuth,
      sunElevation: sunPosition.elevation,
      shadowLength: shadowLength === Infinity ? 'none' : shadowLength,
      shadowDirection: (sunPosition.azimuth + 180) % 360
    });
  }
  
  // Determine zones
  sunlightMap.zones = {
    fullSun: [], // 6+ hours direct sun
    partialSun: [], // 3-6 hours
    partialShade: [], // 2-3 hours
    fullShade: [] // <2 hours
  };
  
  // Update plan with sunlight map
  await prisma.gardenPlan.update({
    where: { id: req.params.planId },
    data: { sunlightMap }
  });
  
  res.json({
    success: true,
    data: sunlightMap
  });
}));

// Get maintenance schedule
gardenPlanRouter.get('/:planId/maintenance-schedule', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.gardenPlan.findUnique({
    where: { id: req.params.planId },
    include: {
      plants: {
        include: { plant: true }
      }
    }
  });
  
  if (!plan) {
    throw new NotFoundError('Garden plan not found');
  }
  
  const schedule: any = {
    daily: [],
    weekly: [],
    monthly: [],
    seasonal: {
      spring: [],
      summer: [],
      fall: [],
      winter: []
    }
  };
  
  // Generate maintenance tasks based on plants
  for (const gp of plan.plants) {
    const plant = gp.plant;
    
    // Watering schedule based on water requirement
    if (plant.waterRequirement === 'HIGH') {
      schedule.daily.push({
        task: `Water ${plant.commonName}`,
        plant: plant.commonName,
        quantity: gp.quantity
      });
    } else if (plant.waterRequirement === 'MODERATE') {
      schedule.weekly.push({
        task: `Water ${plant.commonName}`,
        frequency: '2-3 times per week',
        plant: plant.commonName
      });
    } else {
      schedule.weekly.push({
        task: `Check ${plant.commonName} for watering`,
        frequency: 'once per week',
        plant: plant.commonName
      });
    }
    
    // Maintenance level tasks
    if (plant.maintenanceLevel === 'HIGH') {
      schedule.weekly.push({
        task: `Inspect and maintain ${plant.commonName}`,
        plant: plant.commonName
      });
    }
    
    // Pruning based on plant type
    if (['TREE', 'SHRUB', 'VINE'].includes(plant.category)) {
      schedule.seasonal.spring.push({
        task: `Prune ${plant.commonName}`,
        plant: plant.commonName,
        notes: plant.pruningNeeds
      });
    }
    
    // Fertilizing
    if (plant.fertilizingNeeds) {
      schedule.seasonal.spring.push({
        task: `Fertilize ${plant.commonName}`,
        plant: plant.commonName,
        notes: plant.fertilizingNeeds
      });
      schedule.seasonal.summer.push({
        task: `Mid-season fertilize ${plant.commonName}`,
        plant: plant.commonName
      });
    }
  }
  
  // General garden tasks
  schedule.weekly.push({ task: 'Check for pests and diseases' });
  schedule.weekly.push({ task: 'Remove weeds' });
  schedule.monthly.push({ task: 'Check irrigation system' });
  schedule.seasonal.spring.push({ task: 'Prepare soil and mulch beds' });
  schedule.seasonal.fall.push({ task: 'Clean up fallen leaves' });
  schedule.seasonal.fall.push({ task: 'Prepare plants for winter' });
  schedule.seasonal.winter.push({ task: 'Protect sensitive plants from frost' });
  
  res.json({
    success: true,
    data: schedule
  });
}));

// Helper function to update garden budget
async function updateGardenBudget(planId: string) {
  const plan = await prisma.gardenPlan.findUnique({
    where: { id: planId },
    include: {
      plants: { include: { plant: true } },
      hardscapes: true,
      waterFeatures: true
    }
  });
  
  if (!plan) return;
  
  const plantsTotal = plan.plants.reduce((sum, p) => sum + (p.plant.price * p.quantity), 0);
  const hardscapesTotal = plan.hardscapes.reduce((sum, h) => sum + h.estimatedCost, 0);
  const waterFeaturesTotal = plan.waterFeatures.reduce((sum, w) => sum + w.estimatedCost, 0);
  
  await prisma.gardenPlan.update({
    where: { id: planId },
    data: {
      estimatedBudget: plantsTotal + hardscapesTotal + waterFeaturesTotal
    }
  });
}
