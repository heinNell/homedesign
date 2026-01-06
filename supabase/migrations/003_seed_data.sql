-- =====================================================
-- HOME DESIGN SUITE - SEED DATA
-- Run this after 001_initial_schema.sql and 002_row_level_security.sql
-- =====================================================

-- =====================================================
-- MATERIALS SEED DATA
-- =====================================================

INSERT INTO materials (name, category, description, price_per_unit, unit, supplier, properties) VALUES
-- Flooring
('Oak Hardwood', 'flooring', 'Premium solid oak hardwood flooring', 8.50, 'sq ft', 'Lumber Liquidators', '{"finish": "natural", "thickness": "3/4 inch", "width": "3.25 inch"}'),
('Laminate Wood Look', 'flooring', 'Durable laminate with wood appearance', 3.50, 'sq ft', 'Home Depot', '{"finish": "matte", "thickness": "8mm", "warranty": "25 year"}'),
('Ceramic Tile', 'flooring', 'Classic ceramic floor tile', 5.00, 'sq ft', 'Floor & Decor', '{"finish": "glazed", "size": "12x12"}'),
('Porcelain Tile', 'flooring', 'Premium porcelain floor tile', 7.50, 'sq ft', 'Floor & Decor', '{"finish": "polished", "size": "24x24"}'),
('Luxury Vinyl Plank', 'flooring', 'Waterproof luxury vinyl plank', 4.00, 'sq ft', 'Home Depot', '{"thickness": "5mm", "wear_layer": "20mil"}'),
('Marble Tile', 'flooring', 'Natural marble floor tile', 15.00, 'sq ft', 'Stone Source', '{"origin": "Italian", "finish": "honed"}'),
('Carpet (Mid-Grade)', 'flooring', 'Comfortable mid-grade carpet', 4.00, 'sq ft', 'Shaw Flooring', '{"fiber": "nylon", "pile": "cut pile"}'),

-- Walls
('Interior Paint', 'walls', 'Premium interior latex paint', 0.50, 'sq ft', 'Sherwin Williams', '{"finish": "eggshell", "coverage": "400 sq ft/gallon"}'),
('Drywall', 'walls', 'Standard 1/2" drywall', 1.50, 'sq ft', 'Home Depot', '{"thickness": "1/2 inch", "fire_rated": false}'),
('Wallpaper', 'walls', 'Designer wallpaper', 3.00, 'sq ft', 'Wayfair', '{"material": "vinyl", "removable": true}'),
('Shiplap', 'walls', 'Pine shiplap paneling', 6.00, 'sq ft', 'Lowes', '{"material": "pine", "width": "6 inch"}'),

-- Roofing
('Asphalt Shingles', 'roofing', '30-year architectural shingles', 3.50, 'sq ft', 'GAF', '{"warranty": "30 year", "wind_rating": "130 mph"}'),
('Metal Roofing', 'roofing', 'Standing seam metal roof', 8.00, 'sq ft', 'Metal Sales', '{"material": "steel", "finish": "kynar"}'),
('Clay Tile', 'roofing', 'Spanish clay roof tile', 12.00, 'sq ft', 'Boral', '{"style": "s-tile", "color": "terracotta"}'),

-- Countertops
('Granite Countertop', 'countertops', 'Natural granite slab', 75.00, 'sq ft', 'Stone World', '{"thickness": "3cm", "finish": "polished"}'),
('Quartz Countertop', 'countertops', 'Engineered quartz surface', 90.00, 'sq ft', 'Caesarstone', '{"thickness": "3cm", "warranty": "lifetime"}'),
('Laminate Countertop', 'countertops', 'High-pressure laminate', 25.00, 'sq ft', 'Wilsonart', '{"thickness": "1.25 inch"}'),
('Butcher Block', 'countertops', 'Maple butcher block', 60.00, 'sq ft', 'John Boos', '{"wood": "maple", "thickness": "1.5 inch"}'),

-- Cabinets
('Stock Cabinets', 'cabinets', 'Pre-made cabinet boxes', 150.00, 'linear ft', 'IKEA', '{"material": "particle board", "finish": "thermofoil"}'),
('Semi-Custom Cabinets', 'cabinets', 'Modified standard sizes', 350.00, 'linear ft', 'KraftMaid', '{"material": "plywood", "finish": "painted"}'),
('Custom Cabinets', 'cabinets', 'Fully custom cabinetry', 800.00, 'linear ft', 'Local Cabinet Shop', '{"material": "solid wood", "dovetail_drawers": true}')
ON CONFLICT DO NOTHING;

-- =====================================================
-- FURNITURE ITEMS SEED DATA
-- =====================================================

INSERT INTO furniture_items (name, category, description, width, height, depth, price, brand, properties) VALUES
-- Living Room
('3-Seater Sofa', 'living_room', 'Modern 3-seater fabric sofa', 220, 85, 95, 1299.00, 'IKEA', '{"material": "fabric", "color": "gray", "seats": 3}'),
('Coffee Table', 'living_room', 'Glass top coffee table', 120, 45, 60, 349.00, 'West Elm', '{"material": "glass/metal", "shape": "rectangular"}'),
('TV Stand', 'living_room', 'Modern TV entertainment center', 180, 55, 45, 599.00, 'Wayfair', '{"material": "wood", "storage": true}'),
('Armchair', 'living_room', 'Accent armchair', 80, 90, 85, 449.00, 'Article', '{"material": "velvet", "color": "blue"}'),
('Floor Lamp', 'living_room', 'Arc floor lamp', 40, 180, 40, 199.00, 'CB2', '{"material": "brass", "bulb_type": "LED"}'),

-- Bedroom
('Queen Bed Frame', 'bedroom', 'Upholstered queen bed', 165, 120, 210, 899.00, 'Pottery Barn', '{"size": "queen", "material": "upholstered"}'),
('King Bed Frame', 'bedroom', 'Platform king bed', 195, 100, 215, 1199.00, 'Room & Board', '{"size": "king", "material": "walnut"}'),
('Nightstand', 'bedroom', '2-drawer nightstand', 50, 60, 40, 249.00, 'West Elm', '{"drawers": 2, "material": "wood"}'),
('Dresser', 'bedroom', '6-drawer dresser', 150, 90, 50, 799.00, 'Crate & Barrel', '{"drawers": 6, "mirror": false}'),
('Wardrobe', 'bedroom', 'Freestanding wardrobe', 120, 200, 60, 599.00, 'IKEA', '{"doors": 2, "material": "particle board"}'),

-- Dining Room
('Dining Table 6-Seater', 'dining_room', 'Rectangular dining table', 180, 75, 90, 999.00, 'Restoration Hardware', '{"seats": 6, "material": "oak"}'),
('Dining Chair', 'dining_room', 'Upholstered dining chair', 50, 90, 55, 179.00, 'West Elm', '{"material": "fabric/wood"}'),
('Buffet Cabinet', 'dining_room', 'Sideboard buffet', 160, 85, 45, 1199.00, 'Pottery Barn', '{"material": "wood", "drawers": 3}'),

-- Office
('Executive Desk', 'office', 'L-shaped executive desk', 180, 75, 150, 799.00, 'Bush Furniture', '{"shape": "L-shaped", "material": "laminate"}'),
('Office Chair', 'office', 'Ergonomic office chair', 70, 115, 70, 499.00, 'Herman Miller', '{"ergonomic": true, "adjustable": true}'),
('Bookshelf', 'office', '5-shelf bookcase', 80, 180, 30, 299.00, 'IKEA', '{"shelves": 5, "material": "wood"}'),
('Filing Cabinet', 'office', '3-drawer filing cabinet', 45, 100, 60, 249.00, 'Staples', '{"drawers": 3, "lockable": true}'),

-- Kitchen
('Kitchen Island', 'kitchen', 'Rolling kitchen island', 120, 90, 60, 649.00, 'Home Depot', '{"storage": true, "wheels": true}'),
('Bar Stool', 'kitchen', 'Counter height bar stool', 45, 105, 45, 149.00, 'Wayfair', '{"height": "counter", "material": "metal/wood"}'),

-- Bathroom
('Bathroom Vanity', 'bathroom', 'Single sink vanity', 90, 85, 55, 699.00, 'Home Depot', '{"sink": "single", "material": "wood"}'),
('Linen Cabinet', 'bathroom', 'Tall linen storage cabinet', 45, 180, 35, 299.00, 'Wayfair', '{"shelves": 4, "material": "wood"}')
ON CONFLICT DO NOTHING;

-- =====================================================
-- PLANTS SEED DATA
-- =====================================================

INSERT INTO plants (common_name, scientific_name, type, description, care_level, sun_requirement, water_requirement, hardiness_zone_min, hardiness_zone_max, mature_height, mature_spread, bloom_season, properties) VALUES
-- Trees
('Japanese Maple', 'Acer palmatum', 'TREE', 'Elegant ornamental tree with delicate foliage', 'MEDIUM', 'PARTIAL_SHADE', 'MEDIUM', 5, 9, 600, 500, 'Spring', '{"fall_color": "red", "growth_rate": "slow"}'),
('Oak Tree', 'Quercus robur', 'TREE', 'Majestic deciduous shade tree', 'LOW', 'FULL_SUN', 'LOW', 3, 8, 2400, 1800, null, '{"lifespan": "200+ years", "native": true}'),
('Flowering Dogwood', 'Cornus florida', 'TREE', 'Beautiful spring-flowering tree', 'MEDIUM', 'PARTIAL_SHADE', 'MEDIUM', 5, 9, 600, 600, 'Spring', '{"flower_color": "white/pink", "fall_berries": true}'),
('Crape Myrtle', 'Lagerstroemia indica', 'TREE', 'Long-blooming summer tree', 'LOW', 'FULL_SUN', 'LOW', 7, 9, 450, 350, 'Summer', '{"flower_color": "pink/red/white", "drought_tolerant": true}'),

-- Shrubs
('Boxwood', 'Buxus sempervirens', 'SHRUB', 'Classic evergreen hedge shrub', 'LOW', 'PARTIAL_SHADE', 'MEDIUM', 5, 8, 150, 150, null, '{"evergreen": true, "deer_resistant": true}'),
('Hydrangea', 'Hydrangea macrophylla', 'SHRUB', 'Showy summer-flowering shrub', 'MEDIUM', 'PARTIAL_SHADE', 'HIGH', 5, 9, 180, 180, 'Summer', '{"flower_color": "blue/pink", "ph_dependent_color": true}'),
('Rose Bush', 'Rosa', 'SHRUB', 'Classic flowering shrub', 'HIGH', 'FULL_SUN', 'MEDIUM', 4, 9, 120, 90, 'Summer', '{"fragrant": true, "thorny": true}'),
('Lavender', 'Lavandula angustifolia', 'SHRUB', 'Fragrant Mediterranean herb', 'LOW', 'FULL_SUN', 'LOW', 5, 9, 60, 60, 'Summer', '{"fragrant": true, "drought_tolerant": true, "pollinator_friendly": true}'),
('Rhododendron', 'Rhododendron', 'SHRUB', 'Evergreen flowering shrub', 'MEDIUM', 'PARTIAL_SHADE', 'MEDIUM', 4, 8, 240, 240, 'Spring', '{"evergreen": true, "flower_color": "various"}'),

-- Flowers
('Tulip', 'Tulipa', 'FLOWER', 'Spring-blooming bulb flower', 'LOW', 'FULL_SUN', 'MEDIUM', 3, 8, 45, 15, 'Spring', '{"bulb": true, "colors": "various"}'),
('Daylily', 'Hemerocallis', 'FLOWER', 'Easy-care perennial flower', 'LOW', 'FULL_SUN', 'LOW', 3, 9, 90, 60, 'Summer', '{"perennial": true, "deer_resistant": true}'),
('Black-Eyed Susan', 'Rudbeckia hirta', 'FLOWER', 'Native wildflower', 'LOW', 'FULL_SUN', 'LOW', 3, 9, 90, 45, 'Summer', '{"native": true, "pollinator_friendly": true}'),
('Petunia', 'Petunia × atkinsiana', 'FLOWER', 'Colorful annual flower', 'LOW', 'FULL_SUN', 'MEDIUM', 2, 11, 30, 30, 'Summer', '{"annual": true, "colors": "various"}'),
('Hosta', 'Hosta', 'FLOWER', 'Shade-loving foliage plant', 'LOW', 'FULL_SHADE', 'MEDIUM', 3, 8, 60, 90, 'Summer', '{"shade_tolerant": true, "foliage_plant": true}'),

-- Groundcover
('Creeping Thyme', 'Thymus serpyllum', 'GROUNDCOVER', 'Low-growing aromatic groundcover', 'LOW', 'FULL_SUN', 'LOW', 4, 9, 8, 45, 'Summer', '{"walkable": true, "fragrant": true}'),
('Pachysandra', 'Pachysandra terminalis', 'GROUNDCOVER', 'Evergreen shade groundcover', 'LOW', 'FULL_SHADE', 'MEDIUM', 4, 8, 20, 60, null, '{"evergreen": true, "shade_tolerant": true}'),
('Sedum', 'Sedum', 'SUCCULENT', 'Drought-tolerant succulent', 'LOW', 'FULL_SUN', 'LOW', 3, 9, 15, 45, 'Summer', '{"drought_tolerant": true, "succulent": true}'),

-- Vegetables
('Tomato', 'Solanum lycopersicum', 'VEGETABLE', 'Popular garden vegetable', 'MEDIUM', 'FULL_SUN', 'HIGH', 3, 11, 180, 60, 'Summer', '{"edible": true, "staking_required": true}'),
('Lettuce', 'Lactuca sativa', 'VEGETABLE', 'Cool-season salad green', 'LOW', 'PARTIAL_SHADE', 'HIGH', 2, 11, 30, 30, null, '{"edible": true, "cool_season": true}'),
('Pepper', 'Capsicum annuum', 'VEGETABLE', 'Warm-season vegetable', 'MEDIUM', 'FULL_SUN', 'MEDIUM', 9, 11, 90, 45, 'Summer', '{"edible": true, "varieties": "sweet/hot"}'),

-- Herbs
('Basil', 'Ocimum basilicum', 'HERB', 'Aromatic culinary herb', 'LOW', 'FULL_SUN', 'MEDIUM', 10, 11, 60, 30, 'Summer', '{"edible": true, "annual": true, "culinary": true}'),
('Rosemary', 'Salvia rosmarinus', 'HERB', 'Evergreen culinary herb', 'LOW', 'FULL_SUN', 'LOW', 8, 10, 120, 90, 'Spring', '{"edible": true, "evergreen": true, "drought_tolerant": true}'),
('Mint', 'Mentha', 'HERB', 'Spreading aromatic herb', 'LOW', 'PARTIAL_SHADE', 'HIGH', 3, 8, 60, 90, 'Summer', '{"edible": true, "spreads": true, "container_recommended": true}'),

-- Grasses
('Fountain Grass', 'Pennisetum alopecuroides', 'GRASS', 'Ornamental fountain grass', 'LOW', 'FULL_SUN', 'LOW', 5, 9, 120, 90, 'Late Summer', '{"ornamental": true, "drought_tolerant": true}'),
('Blue Fescue', 'Festuca glauca', 'GRASS', 'Blue-gray ornamental grass', 'LOW', 'FULL_SUN', 'LOW', 4, 8, 30, 30, null, '{"ornamental": true, "evergreen": true, "blue_foliage": true}')
ON CONFLICT DO NOTHING;

-- =====================================================
-- PUBLIC TEMPLATES SEED DATA
-- =====================================================

INSERT INTO templates (name, description, category, data, is_public, downloads, user_id) VALUES
('Modern Open Plan', 'Contemporary open concept living space with clean lines', 'ARCHITECTURAL', 
'{"style": "modern", "bedrooms": 3, "bathrooms": 2, "sqft": 2200, "floors": [{"level": 1, "rooms": [{"type": "LIVING_ROOM", "width": 600, "height": 500}, {"type": "KITCHEN", "width": 400, "height": 400}, {"type": "DINING_ROOM", "width": 350, "height": 300}]}, {"level": 2, "rooms": [{"type": "BEDROOM", "width": 400, "height": 350}, {"type": "BEDROOM", "width": 350, "height": 300}, {"type": "BEDROOM", "width": 350, "height": 300}, {"type": "BATHROOM", "width": 200, "height": 250}]}]}',
true, 1250, null),

('Cozy Cottage', 'Charming cottage style home with traditional details', 'ARCHITECTURAL',
'{"style": "cottage", "bedrooms": 2, "bathrooms": 1, "sqft": 1200, "floors": [{"level": 1, "rooms": [{"type": "LIVING_ROOM", "width": 400, "height": 350}, {"type": "KITCHEN", "width": 300, "height": 300}, {"type": "BEDROOM", "width": 350, "height": 300}, {"type": "BEDROOM", "width": 300, "height": 280}, {"type": "BATHROOM", "width": 180, "height": 200}]}]}',
true, 890, null),

('Family Ranch', 'Single-story family home with attached garage', 'ARCHITECTURAL',
'{"style": "ranch", "bedrooms": 4, "bathrooms": 2, "sqft": 2400, "floors": [{"level": 1, "rooms": [{"type": "LIVING_ROOM", "width": 500, "height": 400}, {"type": "KITCHEN", "width": 400, "height": 350}, {"type": "DINING_ROOM", "width": 300, "height": 280}, {"type": "BEDROOM", "width": 380, "height": 340}, {"type": "BEDROOM", "width": 350, "height": 320}, {"type": "BEDROOM", "width": 350, "height": 320}, {"type": "BEDROOM", "width": 320, "height": 300}, {"type": "BATHROOM", "width": 200, "height": 240}, {"type": "BATHROOM", "width": 180, "height": 200}, {"type": "GARAGE", "width": 400, "height": 350}]}]}',
true, 1580, null),

('Contemporary Living Room', 'Modern minimalist living room furniture layout', 'FURNITURE_LAYOUT',
'{"room_type": "LIVING_ROOM", "style": "contemporary", "furniture": [{"type": "sofa", "x": 200, "y": 150, "rotation": 0}, {"type": "coffee_table", "x": 300, "y": 200, "rotation": 0}, {"type": "tv_stand", "x": 300, "y": 50, "rotation": 0}, {"type": "armchair", "x": 100, "y": 200, "rotation": 45}]}',
true, 720, null),

('English Garden', 'Traditional English cottage garden design', 'GARDEN',
'{"style": "english", "width": 1500, "height": 1200, "zones": [{"type": "flower_bed", "x": 100, "y": 100, "width": 400, "height": 200}, {"type": "lawn", "x": 550, "y": 100, "width": 500, "height": 600}, {"type": "vegetable_patch", "x": 100, "y": 400, "width": 300, "height": 300}]}',
true, 540, null),

('Mediterranean Patio', 'Sun-drenched Mediterranean style outdoor space', 'GARDEN',
'{"style": "mediterranean", "width": 1000, "height": 800, "zones": [{"type": "patio", "x": 50, "y": 50, "width": 400, "height": 300}, {"type": "planter", "x": 500, "y": 100, "width": 200, "height": 600}, {"type": "fountain", "x": 200, "y": 500, "width": 100, "height": 100}]}',
true, 380, null)
ON CONFLICT DO NOTHING;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE 'Seed data inserted successfully!';
END $$;
