import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@homedesign.app' },
    update: {},
    create: {
      email: 'admin@homedesign.app',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isVerified: true
    }
  });
  console.log('✅ Admin user created');

  // Create demo user
  const demoPassword = await bcrypt.hash('Demo123!', 12);
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@homedesign.app' },
    update: {},
    create: {
      email: 'demo@homedesign.app',
      passwordHash: demoPassword,
      firstName: 'Demo',
      lastName: 'User',
      role: 'PREMIUM',
      isVerified: true
    }
  });
  console.log('✅ Demo user created');

  // Create house templates
  const templates = await Promise.all([
    prisma.template.upsert({
      where: { id: 'template-modern-1' },
      update: {},
      create: {
        id: 'template-modern-1',
        name: 'Modern Minimalist',
        description: 'Clean lines, open floor plan, large windows',
        category: 'HOUSE',
        style: 'MODERN',
        thumbnail: '/templates/modern-minimalist.jpg',
        data: {
          canvas: { width: 20, height: 15, gridSize: 0.5 },
          rooms: [
            { name: 'Living Room', type: 'LIVING_ROOM', area: 35 },
            { name: 'Kitchen', type: 'KITCHEN', area: 20 },
            { name: 'Master Bedroom', type: 'BEDROOM', area: 25 },
            { name: 'Bedroom 2', type: 'BEDROOM', area: 15 },
            { name: 'Master Bath', type: 'BATHROOM', area: 10 },
            { name: 'Bathroom', type: 'BATHROOM', area: 6 }
          ],
          totalArea: 150
        },
        metadata: { bedrooms: 2, bathrooms: 2, floors: 1, sqft: 1615 }
      }
    }),
    prisma.template.upsert({
      where: { id: 'template-traditional-1' },
      update: {},
      create: {
        id: 'template-traditional-1',
        name: 'Traditional Colonial',
        description: 'Classic two-story with formal living spaces',
        category: 'HOUSE',
        style: 'COLONIAL',
        thumbnail: '/templates/colonial.jpg',
        data: {
          canvas: { width: 15, height: 12, gridSize: 0.5 },
          floors: 2,
          rooms: [
            { name: 'Formal Living Room', type: 'LIVING_ROOM', area: 25, floor: 0 },
            { name: 'Family Room', type: 'LIVING_ROOM', area: 30, floor: 0 },
            { name: 'Kitchen', type: 'KITCHEN', area: 18, floor: 0 },
            { name: 'Dining Room', type: 'DINING_ROOM', area: 15, floor: 0 },
            { name: 'Master Bedroom', type: 'BEDROOM', area: 28, floor: 1 },
            { name: 'Bedroom 2', type: 'BEDROOM', area: 18, floor: 1 },
            { name: 'Bedroom 3', type: 'BEDROOM', area: 16, floor: 1 },
            { name: 'Bedroom 4', type: 'BEDROOM', area: 14, floor: 1 }
          ],
          totalArea: 280
        },
        metadata: { bedrooms: 4, bathrooms: 3, floors: 2, sqft: 3014 }
      }
    }),
    prisma.template.upsert({
      where: { id: 'template-farmhouse-1' },
      update: {},
      create: {
        id: 'template-farmhouse-1',
        name: 'Modern Farmhouse',
        description: 'Rustic charm with modern amenities',
        category: 'HOUSE',
        style: 'FARMHOUSE',
        thumbnail: '/templates/farmhouse.jpg',
        data: {
          canvas: { width: 18, height: 14, gridSize: 0.5 },
          rooms: [
            { name: 'Great Room', type: 'LIVING_ROOM', area: 45 },
            { name: 'Kitchen', type: 'KITCHEN', area: 25 },
            { name: 'Mudroom', type: 'STORAGE', area: 8 },
            { name: 'Master Suite', type: 'BEDROOM', area: 30 },
            { name: 'Bedroom 2', type: 'BEDROOM', area: 18 },
            { name: 'Bedroom 3', type: 'BEDROOM', area: 16 }
          ],
          totalArea: 220
        },
        metadata: { bedrooms: 3, bathrooms: 2.5, floors: 1, sqft: 2368 },
        isPremium: true
      }
    }),
    prisma.template.upsert({
      where: { id: 'template-apartment-1' },
      update: {},
      create: {
        id: 'template-apartment-1',
        name: 'Studio Apartment',
        description: 'Efficient studio layout for city living',
        category: 'STUDIO',
        style: 'CONTEMPORARY',
        thumbnail: '/templates/studio.jpg',
        data: {
          canvas: { width: 8, height: 6, gridSize: 0.25 },
          rooms: [
            { name: 'Living/Sleeping', type: 'LIVING_ROOM', area: 28 },
            { name: 'Kitchenette', type: 'KITCHEN', area: 6 },
            { name: 'Bathroom', type: 'BATHROOM', area: 4 }
          ],
          totalArea: 45
        },
        metadata: { bedrooms: 0, bathrooms: 1, floors: 1, sqft: 484 }
      }
    })
  ]);
  console.log(`✅ ${templates.length} templates created`);

  // Create materials
  const materials = await Promise.all([
    // Flooring
    prisma.material.upsert({
      where: { id: 'mat-hardwood-oak' },
      update: {},
      create: {
        id: 'mat-hardwood-oak',
        name: 'Oak Hardwood',
        category: 'FLOORING',
        color: '#B5873A',
        properties: { finish: 'natural', durability: 'high' },
        unitPrice: 85,
        unit: 'sqm',
        isDefault: true
      }
    }),
    prisma.material.upsert({
      where: { id: 'mat-hardwood-walnut' },
      update: {},
      create: {
        id: 'mat-hardwood-walnut',
        name: 'Walnut Hardwood',
        category: 'FLOORING',
        color: '#5C4033',
        properties: { finish: 'natural', durability: 'high' },
        unitPrice: 120,
        unit: 'sqm'
      }
    }),
    prisma.material.upsert({
      where: { id: 'mat-tile-ceramic' },
      update: {},
      create: {
        id: 'mat-tile-ceramic',
        name: 'Ceramic Tile',
        category: 'FLOORING',
        color: '#E8E4D9',
        properties: { finish: 'matte', durability: 'high', waterproof: true },
        unitPrice: 45,
        unit: 'sqm'
      }
    }),
    prisma.material.upsert({
      where: { id: 'mat-carpet-plush' },
      update: {},
      create: {
        id: 'mat-carpet-plush',
        name: 'Plush Carpet',
        category: 'FLOORING',
        color: '#8B8680',
        properties: { pile: 'high', durability: 'medium' },
        unitPrice: 35,
        unit: 'sqm'
      }
    }),
    // Wall materials
    prisma.material.upsert({
      where: { id: 'mat-paint-white' },
      update: {},
      create: {
        id: 'mat-paint-white',
        name: 'Matte White Paint',
        category: 'WALL',
        color: '#FFFFFF',
        properties: { finish: 'matte', washable: true },
        unitPrice: 8,
        unit: 'sqm',
        isDefault: true
      }
    }),
    prisma.material.upsert({
      where: { id: 'mat-wallpaper-texture' },
      update: {},
      create: {
        id: 'mat-wallpaper-texture',
        name: 'Textured Wallpaper',
        category: 'WALL',
        color: '#F5F5DC',
        properties: { pattern: 'geometric', removable: true },
        unitPrice: 25,
        unit: 'sqm'
      }
    }),
    // Countertops
    prisma.material.upsert({
      where: { id: 'mat-granite-black' },
      update: {},
      create: {
        id: 'mat-granite-black',
        name: 'Black Granite',
        category: 'COUNTERTOP',
        color: '#1C1C1C',
        properties: { finish: 'polished', durability: 'very high' },
        unitPrice: 180,
        unit: 'sqm'
      }
    }),
    prisma.material.upsert({
      where: { id: 'mat-quartz-white' },
      update: {},
      create: {
        id: 'mat-quartz-white',
        name: 'White Quartz',
        category: 'COUNTERTOP',
        color: '#F8F8F8',
        properties: { finish: 'polished', durability: 'very high' },
        unitPrice: 200,
        unit: 'sqm'
      }
    })
  ]);
  console.log(`✅ ${materials.length} materials created`);

  // Create furniture items
  const furniture = await Promise.all([
    prisma.furnitureItem.upsert({
      where: { id: 'furn-sofa-3seat' },
      update: {},
      create: {
        id: 'furn-sofa-3seat',
        name: '3-Seat Sofa',
        category: 'SEATING',
        width: 2.2,
        depth: 0.95,
        height: 0.85,
        price: 1200,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-armchair' },
      update: {},
      create: {
        id: 'furn-armchair',
        name: 'Armchair',
        category: 'SEATING',
        width: 0.85,
        depth: 0.85,
        height: 0.9,
        price: 450,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-dining-table' },
      update: {},
      create: {
        id: 'furn-dining-table',
        name: 'Dining Table (6-seat)',
        category: 'TABLE',
        width: 1.8,
        depth: 0.9,
        height: 0.75,
        price: 800
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-coffee-table' },
      update: {},
      create: {
        id: 'furn-coffee-table',
        name: 'Coffee Table',
        category: 'TABLE',
        width: 1.2,
        depth: 0.6,
        height: 0.45,
        price: 350,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-queen-bed' },
      update: {},
      create: {
        id: 'furn-queen-bed',
        name: 'Queen Bed',
        category: 'BED',
        width: 1.6,
        depth: 2.1,
        height: 0.5,
        price: 1500,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-king-bed' },
      update: {},
      create: {
        id: 'furn-king-bed',
        name: 'King Bed',
        category: 'BED',
        width: 1.9,
        depth: 2.1,
        height: 0.5,
        price: 2000
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-wardrobe' },
      update: {},
      create: {
        id: 'furn-wardrobe',
        name: 'Wardrobe (2-door)',
        category: 'STORAGE',
        width: 1.2,
        depth: 0.6,
        height: 2.0,
        price: 600
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-desk' },
      update: {},
      create: {
        id: 'furn-desk',
        name: 'Office Desk',
        category: 'DESK',
        width: 1.4,
        depth: 0.7,
        height: 0.75,
        price: 400
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-refrigerator' },
      update: {},
      create: {
        id: 'furn-refrigerator',
        name: 'Refrigerator',
        category: 'APPLIANCE',
        width: 0.9,
        depth: 0.7,
        height: 1.8,
        price: 1200,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-stove' },
      update: {},
      create: {
        id: 'furn-stove',
        name: 'Range/Stove',
        category: 'APPLIANCE',
        width: 0.76,
        depth: 0.66,
        height: 0.9,
        price: 800,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-toilet' },
      update: {},
      create: {
        id: 'furn-toilet',
        name: 'Toilet',
        category: 'PLUMBING_FIXTURE',
        width: 0.4,
        depth: 0.7,
        height: 0.8,
        price: 300,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-bathtub' },
      update: {},
      create: {
        id: 'furn-bathtub',
        name: 'Bathtub',
        category: 'PLUMBING_FIXTURE',
        width: 0.8,
        depth: 1.7,
        height: 0.6,
        price: 800
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-sink-bathroom' },
      update: {},
      create: {
        id: 'furn-sink-bathroom',
        name: 'Bathroom Sink',
        category: 'PLUMBING_FIXTURE',
        width: 0.6,
        depth: 0.5,
        height: 0.85,
        price: 250,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-door-standard' },
      update: {},
      create: {
        id: 'furn-door-standard',
        name: 'Standard Door',
        category: 'DOOR',
        width: 0.9,
        depth: 0.05,
        height: 2.1,
        price: 150,
        isDefault: true
      }
    }),
    prisma.furnitureItem.upsert({
      where: { id: 'furn-window-standard' },
      update: {},
      create: {
        id: 'furn-window-standard',
        name: 'Standard Window',
        category: 'WINDOW',
        width: 1.2,
        depth: 0.15,
        height: 1.2,
        price: 300,
        isDefault: true
      }
    })
  ]);
  console.log(`✅ ${furniture.length} furniture items created`);

  // Create plants
  const plants = await Promise.all([
    prisma.plant.upsert({
      where: { id: 'plant-oak-tree' },
      update: {},
      create: {
        id: 'plant-oak-tree',
        commonName: 'Red Oak',
        scientificName: 'Quercus rubra',
        category: 'TREE',
        matureHeight: 25,
        matureWidth: 15,
        growthRate: 'MODERATE',
        sunRequirement: 'FULL_SUN',
        waterRequirement: 'MODERATE',
        maintenanceLevel: 'LOW',
        soilTypes: ['LOAM', 'SANDY', 'CLAY'],
        hardinessZones: ['3', '4', '5', '6', '7', '8'],
        description: 'Large deciduous shade tree with brilliant fall color',
        price: 150
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-maple-japanese' },
      update: {},
      create: {
        id: 'plant-maple-japanese',
        commonName: 'Japanese Maple',
        scientificName: 'Acer palmatum',
        category: 'TREE',
        matureHeight: 6,
        matureWidth: 6,
        growthRate: 'SLOW',
        sunRequirement: 'PARTIAL_SHADE',
        waterRequirement: 'MODERATE',
        maintenanceLevel: 'MODERATE',
        soilTypes: ['LOAM'],
        hardinessZones: ['5', '6', '7', '8'],
        foliageColor: 'red',
        description: 'Elegant ornamental tree with delicate foliage',
        price: 200
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-boxwood' },
      update: {},
      create: {
        id: 'plant-boxwood',
        commonName: 'Boxwood',
        scientificName: 'Buxus sempervirens',
        category: 'SHRUB',
        matureHeight: 1.5,
        matureWidth: 1.5,
        growthRate: 'SLOW',
        sunRequirement: 'PARTIAL_SUN',
        waterRequirement: 'MODERATE',
        maintenanceLevel: 'MODERATE',
        soilTypes: ['LOAM', 'CLAY'],
        hardinessZones: ['5', '6', '7', '8'],
        isEvergreen: true,
        description: 'Classic hedge plant with dense evergreen foliage',
        price: 35
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-hydrangea' },
      update: {},
      create: {
        id: 'plant-hydrangea',
        commonName: 'Hydrangea',
        scientificName: 'Hydrangea macrophylla',
        category: 'SHRUB',
        matureHeight: 1.8,
        matureWidth: 2,
        growthRate: 'MODERATE',
        sunRequirement: 'PARTIAL_SHADE',
        waterRequirement: 'HIGH',
        maintenanceLevel: 'MODERATE',
        soilTypes: ['LOAM'],
        hardinessZones: ['5', '6', '7', '8', '9'],
        flowerColor: 'blue/pink',
        bloomSeason: ['summer'],
        description: 'Showy flowering shrub with large bloom clusters',
        price: 45
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-lavender' },
      update: {},
      create: {
        id: 'plant-lavender',
        commonName: 'English Lavender',
        scientificName: 'Lavandula angustifolia',
        category: 'PERENNIAL',
        matureHeight: 0.6,
        matureWidth: 0.6,
        growthRate: 'MODERATE',
        sunRequirement: 'FULL_SUN',
        waterRequirement: 'LOW',
        maintenanceLevel: 'LOW',
        soilTypes: ['SANDY', 'CHALK'],
        hardinessZones: ['5', '6', '7', '8', '9'],
        flowerColor: 'purple',
        bloomSeason: ['summer'],
        description: 'Fragrant herb with silvery foliage and purple flowers',
        price: 12
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-hosta' },
      update: {},
      create: {
        id: 'plant-hosta',
        commonName: 'Hosta',
        scientificName: 'Hosta spp.',
        category: 'PERENNIAL',
        matureHeight: 0.6,
        matureWidth: 0.9,
        growthRate: 'MODERATE',
        sunRequirement: 'FULL_SHADE',
        waterRequirement: 'MODERATE',
        maintenanceLevel: 'LOW',
        soilTypes: ['LOAM'],
        hardinessZones: ['3', '4', '5', '6', '7', '8', '9'],
        foliageColor: 'green/variegated',
        description: 'Shade-loving perennial with attractive foliage',
        price: 15
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-ornamental-grass' },
      update: {},
      create: {
        id: 'plant-ornamental-grass',
        commonName: 'Fountain Grass',
        scientificName: 'Pennisetum alopecuroides',
        category: 'GRASS',
        matureHeight: 1.2,
        matureWidth: 1.2,
        growthRate: 'FAST',
        sunRequirement: 'FULL_SUN',
        waterRequirement: 'LOW',
        maintenanceLevel: 'LOW',
        soilTypes: ['LOAM', 'SANDY'],
        hardinessZones: ['5', '6', '7', '8', '9'],
        description: 'Graceful ornamental grass with fluffy plumes',
        price: 18
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-tomato' },
      update: {},
      create: {
        id: 'plant-tomato',
        commonName: 'Tomato',
        scientificName: 'Solanum lycopersicum',
        category: 'VEGETABLE',
        matureHeight: 1.8,
        matureWidth: 0.6,
        growthRate: 'FAST',
        sunRequirement: 'FULL_SUN',
        waterRequirement: 'HIGH',
        maintenanceLevel: 'HIGH',
        soilTypes: ['LOAM'],
        hardinessZones: ['annual'],
        description: 'Popular garden vegetable requiring support',
        price: 4
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-basil' },
      update: {},
      create: {
        id: 'plant-basil',
        commonName: 'Sweet Basil',
        scientificName: 'Ocimum basilicum',
        category: 'HERB',
        matureHeight: 0.6,
        matureWidth: 0.3,
        growthRate: 'FAST',
        sunRequirement: 'FULL_SUN',
        waterRequirement: 'MODERATE',
        maintenanceLevel: 'LOW',
        soilTypes: ['LOAM'],
        hardinessZones: ['annual'],
        description: 'Aromatic culinary herb',
        price: 3
      }
    }),
    prisma.plant.upsert({
      where: { id: 'plant-rose' },
      update: {},
      create: {
        id: 'plant-rose',
        commonName: 'Hybrid Tea Rose',
        scientificName: 'Rosa × hybrida',
        category: 'SHRUB',
        matureHeight: 1.5,
        matureWidth: 1,
        growthRate: 'MODERATE',
        sunRequirement: 'FULL_SUN',
        waterRequirement: 'MODERATE',
        maintenanceLevel: 'HIGH',
        soilTypes: ['LOAM'],
        hardinessZones: ['5', '6', '7', '8', '9'],
        flowerColor: 'various',
        bloomSeason: ['spring', 'summer', 'fall'],
        description: 'Classic flowering shrub with elegant blooms',
        price: 35
      }
    })
  ]);
  console.log(`✅ ${plants.length} plants created`);

  // Create a demo project
  const demoProject = await prisma.project.upsert({
    where: { id: 'demo-project-1' },
    update: {},
    create: {
      id: 'demo-project-1',
      name: 'Dream Home Project',
      description: 'A modern family home with landscaped garden',
      ownerId: demoUser.id,
      status: 'PLANNING',
      settings: {
        measurementUnit: 'metric',
        currency: 'USD'
      }
    }
  });

  // Create a demo design
  await prisma.design.upsert({
    where: { id: 'demo-design-1' },
    update: {},
    create: {
      id: 'demo-design-1',
      projectId: demoProject.id,
      name: 'Main Floor Plan',
      type: 'FLOOR_PLAN_2D',
      canvas: {
        width: 20,
        height: 15,
        gridSize: 0.5,
        backgroundColor: '#f5f5f5'
      },
      layers: [
        { id: 'walls', name: 'Walls', visible: true, locked: false },
        { id: 'furniture', name: 'Furniture', visible: true, locked: false },
        { id: 'dimensions', name: 'Dimensions', visible: true, locked: false }
      ]
    }
  });

  // Create demo land plan
  await prisma.landPlan.upsert({
    where: { id: 'demo-landplan-1' },
    update: {},
    create: {
      id: 'demo-landplan-1',
      projectId: demoProject.id,
      name: 'Site Plan',
      lotSize: 2000,
      lotDimensions: { width: 40, depth: 50, shape: 'rectangular' },
      soilType: 'LOAM',
      foundationType: 'SLAB',
      setbacks: { front: 7.5, back: 6, left: 3, right: 3 },
      utilities: {
        water: { connectionPoint: { x: 0, y: 25 }, lines: [] },
        electric: { connectionPoint: { x: 40, y: 25 }, lines: [] },
        sewer: { connectionPoint: { x: 0, y: 30 }, lines: [] }
      }
    }
  });

  // Create demo garden plan
  await prisma.gardenPlan.upsert({
    where: { id: 'demo-gardenplan-1' },
    update: {},
    create: {
      id: 'demo-gardenplan-1',
      projectId: demoProject.id,
      name: 'Backyard Garden',
      hardinessZone: '7',
      season: 'SUMMER',
      canvas: {
        width: 30,
        height: 20,
        gridSize: 0.5
      },
      zones: [
        { id: 'lawn', name: 'Lawn Area', type: 'lawn' },
        { id: 'garden-bed', name: 'Flower Bed', type: 'planting' },
        { id: 'patio', name: 'Patio', type: 'hardscape' }
      ]
    }
  });

  // Create milestones
  await Promise.all([
    prisma.milestone.upsert({
      where: { id: 'demo-milestone-1' },
      update: {},
      create: {
        id: 'demo-milestone-1',
        projectId: demoProject.id,
        name: 'Design Completion',
        description: 'Complete all architectural designs',
        status: 'IN_PROGRESS',
        order: 1
      }
    }),
    prisma.milestone.upsert({
      where: { id: 'demo-milestone-2' },
      update: {},
      create: {
        id: 'demo-milestone-2',
        projectId: demoProject.id,
        name: 'Permit Approval',
        description: 'Obtain all necessary building permits',
        status: 'PENDING',
        order: 2
      }
    }),
    prisma.milestone.upsert({
      where: { id: 'demo-milestone-3' },
      update: {},
      create: {
        id: 'demo-milestone-3',
        projectId: demoProject.id,
        name: 'Foundation Complete',
        status: 'PENDING',
        order: 3
      }
    }),
    prisma.milestone.upsert({
      where: { id: 'demo-milestone-4' },
      update: {},
      create: {
        id: 'demo-milestone-4',
        projectId: demoProject.id,
        name: 'Landscaping',
        description: 'Complete garden and outdoor spaces',
        status: 'PENDING',
        order: 4
      }
    })
  ]);

  console.log('✅ Demo project with designs created');
  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📝 Demo credentials:');
  console.log('   Admin: admin@homedesign.app / Admin123!');
  console.log('   User:  demo@homedesign.app / Demo123!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
