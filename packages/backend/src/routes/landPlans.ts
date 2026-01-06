import { Router } from 'express';
import { authenticate, checkProjectAccess } from '../middleware/auth';
import { asyncHandler, NotFoundError } from '../middleware/error';
import { calculateSlopePercentage, estimateFoundationCost } from '../utils/calculations';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';
import { createLandPlanSchema, paginationSchema, validateRequest } from '../utils/validation';

export const landPlanRouter = Router();

landPlanRouter.use(authenticate);

// Get all land plans for a project
landPlanRouter.get('/project/:projectId', checkProjectAccess, asyncHandler(async (req: any, res: any) => {
  const { page, limit, sortBy, sortOrder } = validateRequest(paginationSchema, req.query);
  
  const [plans, total] = await Promise.all([
    prisma.landPlan.findMany({
      where: { projectId: req.params.projectId },
      orderBy: { [sortBy || 'updatedAt']: sortOrder },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.landPlan.count({ where: { projectId: req.params.projectId } })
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

// Get single land plan
landPlanRouter.get('/:planId', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.landPlan.findUnique({
    where: { id: req.params.planId },
    include: {
      project: {
        select: { id: true, name: true, ownerId: true }
      }
    }
  });
  
  if (!plan) {
    throw new NotFoundError('Land plan not found');
  }
  
  res.json({
    success: true,
    data: plan
  });
}));

// Create land plan
landPlanRouter.post('/', asyncHandler(async (req: any, res: any) => {
  const data = validateRequest(createLandPlanSchema, req.body);
  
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
  
  const plan = await prisma.landPlan.create({
    data
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: data.projectId,
      userId: req.user!.userId,
      action: 'CREATED',
      description: `Created land plan "${plan.name}"`
    }
  });
  
  logger.info(`Land plan created: ${plan.id} by ${req.user!.email}`);
  
  res.status(201).json({
    success: true,
    data: plan
  });
}));

// Update land plan
landPlanRouter.patch('/:planId', asyncHandler(async (req: any, res: any) => {
  const existing = await prisma.landPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!existing) {
    throw new NotFoundError('Land plan not found');
  }
  
  const plan = await prisma.landPlan.update({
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

// Delete land plan
landPlanRouter.delete('/:planId', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.landPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!plan) {
    throw new NotFoundError('Land plan not found');
  }
  
  await prisma.landPlan.delete({
    where: { id: req.params.planId }
  });
  
  // Log activity
  await prisma.activity.create({
    data: {
      projectId: plan.projectId,
      userId: req.user!.userId,
      action: 'DELETED',
      description: `Deleted land plan "${plan.name}"`
    }
  });
  
  res.json({
    success: true,
    message: 'Land plan deleted successfully'
  });
}));

// Update topography data
landPlanRouter.patch('/:planId/topography', asyncHandler(async (req: any, res: any) => {
  const { contours, elevationData, referencePoints } = req.body;
  
  const plan = await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: {
      topography: {
        contours: contours || [],
        elevationData: elevationData || {},
        referencePoints: referencePoints || []
      }
    }
  });
  
  res.json({
    success: true,
    data: plan
  });
}));

// Calculate slope analysis
landPlanRouter.post('/:planId/analyze-slope', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.landPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!plan) {
    throw new NotFoundError('Land plan not found');
  }
  
  const topography = plan.topography as any;
  const elevationData = topography?.elevationData || {};
  
  // Calculate slope analysis from elevation data
  const slopeAnalysis: any = {
    averageSlope: 0,
    maxSlope: 0,
    minSlope: 0,
    slopeDirection: 'flat',
    zones: []
  };
  
  if (elevationData.points && elevationData.points.length > 1) {
    const points = elevationData.points;
    let totalSlope = 0;
    let maxSlope = 0;
    let minSlope = Infinity;
    
    for (let i = 0; i < points.length - 1; i++) {
      const rise = points[i + 1].z - points[i].z;
      const run = Math.sqrt(
        Math.pow(points[i + 1].x - points[i].x, 2) +
        Math.pow(points[i + 1].y - points[i].y, 2)
      );
      
      const slope = calculateSlopePercentage(rise, run);
      totalSlope += Math.abs(slope);
      maxSlope = Math.max(maxSlope, slope);
      minSlope = Math.min(minSlope, slope);
    }
    
    slopeAnalysis.averageSlope = totalSlope / (points.length - 1);
    slopeAnalysis.maxSlope = maxSlope;
    slopeAnalysis.minSlope = minSlope === Infinity ? 0 : minSlope;
    
    // Determine primary slope direction
    if (slopeAnalysis.averageSlope < 2) {
      slopeAnalysis.slopeDirection = 'flat';
    } else if (points[points.length - 1].z > points[0].z) {
      slopeAnalysis.slopeDirection = 'uphill';
    } else {
      slopeAnalysis.slopeDirection = 'downhill';
    }
  }
  
  // Update plan with slope analysis
  await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: { slopeAnalysis }
  });
  
  res.json({
    success: true,
    data: slopeAnalysis
  });
}));

// Update drainage plan
landPlanRouter.patch('/:planId/drainage', asyncHandler(async (req: any, res: any) => {
  const { drainagePattern, solutions, waterFlow, retentionAreas } = req.body;
  
  const plan = await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: {
      drainagePlan: {
        drainagePattern: drainagePattern || 'natural',
        solutions: solutions || [],
        waterFlow: waterFlow || [],
        retentionAreas: retentionAreas || []
      }
    }
  });
  
  res.json({
    success: true,
    data: plan
  });
}));

// Update utilities plan
landPlanRouter.patch('/:planId/utilities', asyncHandler(async (req: any, res: any) => {
  const { water, electric, gas, sewer, internet, other } = req.body;
  
  const plan = await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: {
      utilities: {
        water: water || { connectionPoint: null, lines: [] },
        electric: electric || { connectionPoint: null, lines: [] },
        gas: gas || { connectionPoint: null, lines: [] },
        sewer: sewer || { connectionPoint: null, lines: [] },
        internet: internet || { connectionPoint: null, lines: [] },
        other: other || []
      }
    }
  });
  
  res.json({
    success: true,
    data: plan
  });
}));

// Update setbacks and easements
landPlanRouter.patch('/:planId/compliance', asyncHandler(async (req: any, res: any) => {
  const { setbacks, easements, restrictions, buildableArea } = req.body;
  
  const plan = await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: {
      setbacks: setbacks || {},
      easements: easements || [],
      restrictions: restrictions || []
    }
  });
  
  res.json({
    success: true,
    data: plan
  });
}));

// Update foundation plan
landPlanRouter.patch('/:planId/foundation', asyncHandler(async (req: any, res: any) => {
  const { foundationType, footprint, depth, reinforcement, materials } = req.body;
  
  const plan = await prisma.landPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!plan) {
    throw new NotFoundError('Land plan not found');
  }
  
  // Estimate foundation cost
  const footprintArea = footprint?.area || plan.lotSize * 0.3; // Default to 30% of lot
  const estimatedCost = estimateFoundationCost(footprintArea, foundationType || plan.foundationType);
  
  const updatedPlan = await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: {
      foundationType: foundationType || plan.foundationType,
      foundationPlan: {
        footprint: footprint || {},
        depth: depth || 0,
        reinforcement: reinforcement || '',
        materials: materials || [],
        estimatedCost
      }
    }
  });
  
  res.json({
    success: true,
    data: updatedPlan
  });
}));

// Update environmental assessment
landPlanRouter.patch('/:planId/environmental', asyncHandler(async (req: any, res: any) => {
  const { wetlands, protectedSpecies, floodZone, contamination, noiseLevel, checklist } = req.body;
  
  const plan = await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: {
      environmentalAssessment: {
        wetlands: wetlands || false,
        protectedSpecies: protectedSpecies || [],
        floodZone: floodZone || 'none',
        contamination: contamination || false,
        noiseLevel: noiseLevel || 'low',
        checklist: checklist || [],
        assessmentDate: new Date().toISOString()
      }
    }
  });
  
  res.json({
    success: true,
    data: plan
  });
}));

// Update tree survey
landPlanRouter.patch('/:planId/trees', asyncHandler(async (req: any, res: any) => {
  const { trees } = req.body;
  
  const plan = await prisma.landPlan.update({
    where: { id: req.params.planId },
    data: {
      treeSurvey: trees || []
    }
  });
  
  res.json({
    success: true,
    data: plan
  });
}));

// Get soil recommendations
landPlanRouter.get('/:planId/soil-recommendations', asyncHandler(async (req: any, res: any) => {
  const plan = await prisma.landPlan.findUnique({
    where: { id: req.params.planId }
  });
  
  if (!plan) {
    throw new NotFoundError('Land plan not found');
  }
  
  const recommendations: Record<string, any> = {
    CLAY: {
      foundation: ['SLAB', 'PIER_AND_BEAM', 'MAT_FOUNDATION'],
      drainage: 'requires extensive drainage system',
      plants: ['moisture-loving plants', 'deep-rooted trees'],
      concerns: ['expansive soil', 'poor drainage', 'frost heave'],
      improvements: ['add sand and organic matter', 'install french drains']
    },
    SANDY: {
      foundation: ['SLAB', 'CRAWL_SPACE'],
      drainage: 'excellent natural drainage',
      plants: ['drought-tolerant plants', 'native grasses'],
      concerns: ['erosion', 'nutrient leaching'],
      improvements: ['add organic matter', 'mulch heavily']
    },
    LOAM: {
      foundation: ['SLAB', 'CRAWL_SPACE', 'BASEMENT'],
      drainage: 'good natural drainage',
      plants: ['most plants thrive', 'vegetables', 'fruit trees'],
      concerns: ['minimal'],
      improvements: ['maintain with compost']
    },
    SILT: {
      foundation: ['SLAB', 'MAT_FOUNDATION'],
      drainage: 'moderate drainage needed',
      plants: ['moisture-tolerant plants'],
      concerns: ['compaction', 'erosion when wet'],
      improvements: ['add organic matter', 'avoid working when wet']
    },
    PEAT: {
      foundation: ['PILE_FOUNDATION', 'MAT_FOUNDATION'],
      drainage: 'requires extensive drainage',
      plants: ['acid-loving plants', 'bog plants'],
      concerns: ['high acidity', 'settling', 'fire risk'],
      improvements: ['add lime to raise pH', 'extensive foundation work']
    },
    CHALK: {
      foundation: ['SLAB', 'CRAWL_SPACE'],
      drainage: 'excellent drainage',
      plants: ['alkaline-loving plants', 'lavender', 'clematis'],
      concerns: ['high alkalinity', 'shallow topsoil'],
      improvements: ['add acidic organic matter']
    },
    ROCKY: {
      foundation: ['PIER_AND_BEAM', 'SLAB'],
      drainage: 'excellent drainage',
      plants: ['rock garden plants', 'alpine plants'],
      concerns: ['difficult excavation', 'limited planting depth'],
      improvements: ['create raised beds', 'blast or remove rocks']
    },
    MIXED: {
      foundation: ['depends on composition'],
      drainage: 'assess individually',
      plants: ['varies'],
      concerns: ['uneven settling possible'],
      improvements: ['soil testing recommended']
    }
  };
  
  const soilRecommendations = recommendations[plan.soilType] || recommendations.MIXED;
  
  res.json({
    success: true,
    data: {
      soilType: plan.soilType,
      recommendations: soilRecommendations
    }
  });
}));
