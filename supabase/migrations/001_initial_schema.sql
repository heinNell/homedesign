-- =====================================================
-- HOME DESIGN SUITE - SUPABASE SCHEMA MIGRATION
-- Complete database schema for Supabase Dashboard SQL Editor
-- =====================================================
-- Run this file in your Supabase Dashboard SQL Editor
-- Make sure you have the uuid-ossp extension enabled
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUMS
-- =====================================================

-- User role enum
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Project status enum
DO $$ BEGIN
    CREATE TYPE project_status AS ENUM ('DRAFT', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Design type enum
DO $$ BEGIN
    CREATE TYPE design_type AS ENUM ('FLOOR_PLAN', 'ELEVATION', 'CROSS_SECTION', 'SITE_PLAN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Design status enum
DO $$ BEGIN
    CREATE TYPE design_status AS ENUM ('DRAFT', 'IN_REVIEW', 'APPROVED', 'FINAL');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Room type enum
DO $$ BEGIN
    CREATE TYPE room_type AS ENUM (
        'LIVING_ROOM', 'BEDROOM', 'BATHROOM', 'KITCHEN', 
        'DINING_ROOM', 'OFFICE', 'GARAGE', 'LAUNDRY', 
        'CLOSET', 'HALLWAY', 'STAIRS', 'BALCONY', 
        'PATIO', 'BASEMENT', 'ATTIC', 'OTHER'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Template category enum
DO $$ BEGIN
    CREATE TYPE template_category AS ENUM (
        'ARCHITECTURAL', 'FURNITURE_LAYOUT', 'GARDEN', 
        'LANDSCAPE', 'ROOM', 'MATERIAL_PALETTE'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Document type enum
DO $$ BEGIN
    CREATE TYPE document_type AS ENUM (
        'BLUEPRINT', 'PERMIT', 'CONTRACT', 'INVOICE', 
        'PHOTO', 'SPECIFICATION', 'REPORT', 'OTHER'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Care level enum
DO $$ BEGIN
    CREATE TYPE care_level AS ENUM ('LOW', 'MEDIUM', 'HIGH');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Sun requirement enum
DO $$ BEGIN
    CREATE TYPE sun_requirement AS ENUM ('FULL_SUN', 'PARTIAL_SHADE', 'FULL_SHADE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Water requirement enum
DO $$ BEGIN
    CREATE TYPE water_requirement AS ENUM ('LOW', 'MEDIUM', 'HIGH');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Plant type enum
DO $$ BEGIN
    CREATE TYPE plant_type AS ENUM (
        'TREE', 'SHRUB', 'FLOWER', 'GRASS', 
        'VEGETABLE', 'HERB', 'VINE', 'GROUNDCOVER', 
        'SUCCULENT', 'FERN', 'PALM', 'OTHER'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- TABLES
-- =====================================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    avatar VARCHAR(500),
    role user_role NOT NULL DEFAULT 'USER',
    email_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status project_status NOT NULL DEFAULT 'DRAFT',
    thumbnail VARCHAR(500),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Designs table
CREATE TABLE IF NOT EXISTS designs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type design_type NOT NULL DEFAULT 'FLOOR_PLAN',
    status design_status NOT NULL DEFAULT 'DRAFT',
    data JSONB NOT NULL DEFAULT '{}',
    thumbnail VARCHAR(500),
    notes TEXT,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Floors table
CREATE TABLE IF NOT EXISTS floors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    level INTEGER NOT NULL DEFAULT 1,
    height DECIMAL(10, 2) NOT NULL DEFAULT 300,
    design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255),
    type room_type NOT NULL DEFAULT 'OTHER',
    x DECIMAL(10, 2) NOT NULL DEFAULT 0,
    y DECIMAL(10, 2) NOT NULL DEFAULT 0,
    width DECIMAL(10, 2) NOT NULL,
    height DECIMAL(10, 2) NOT NULL,
    rotation DECIMAL(10, 2) NOT NULL DEFAULT 0,
    wall_color VARCHAR(7) DEFAULT '#FFFFFF',
    floor_color VARCHAR(7) DEFAULT '#E5D3B3',
    wall_thickness DECIMAL(10, 2) DEFAULT 15,
    data JSONB NOT NULL DEFAULT '{}',
    floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Materials table
CREATE TABLE IF NOT EXISTS materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    price_per_unit DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    supplier VARCHAR(255),
    sku VARCHAR(100),
    texture_url VARCHAR(500),
    color VARCHAR(7),
    properties JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Room materials junction table
CREATE TABLE IF NOT EXISTS room_materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
    application VARCHAR(100) NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Furniture items table
CREATE TABLE IF NOT EXISTS furniture_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    width DECIMAL(10, 2) NOT NULL,
    height DECIMAL(10, 2) NOT NULL,
    depth DECIMAL(10, 2) NOT NULL,
    price DECIMAL(10, 2),
    model_url VARCHAR(500),
    thumbnail VARCHAR(500),
    brand VARCHAR(100),
    properties JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Room furniture junction table
CREATE TABLE IF NOT EXISTS room_furniture (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    furniture_id UUID NOT NULL REFERENCES furniture_items(id) ON DELETE CASCADE,
    x DECIMAL(10, 2) NOT NULL DEFAULT 0,
    y DECIMAL(10, 2) NOT NULL DEFAULT 0,
    z DECIMAL(10, 2) NOT NULL DEFAULT 0,
    rotation DECIMAL(10, 2) NOT NULL DEFAULT 0,
    scale DECIMAL(10, 2) NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Land plans table
CREATE TABLE IF NOT EXISTS land_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    data JSONB NOT NULL DEFAULT '{}',
    thumbnail VARCHAR(500),
    notes TEXT,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Land features table
CREATE TABLE IF NOT EXISTS land_features (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    x DECIMAL(10, 2) NOT NULL DEFAULT 0,
    y DECIMAL(10, 2) NOT NULL DEFAULT 0,
    width DECIMAL(10, 2) NOT NULL,
    height DECIMAL(10, 2) NOT NULL,
    rotation DECIMAL(10, 2) NOT NULL DEFAULT 0,
    properties JSONB NOT NULL DEFAULT '{}',
    land_plan_id UUID NOT NULL REFERENCES land_plans(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Plants table
CREATE TABLE IF NOT EXISTS plants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    common_name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255),
    type plant_type NOT NULL DEFAULT 'OTHER',
    description TEXT,
    care_level care_level NOT NULL DEFAULT 'MEDIUM',
    sun_requirement sun_requirement NOT NULL DEFAULT 'PARTIAL_SHADE',
    water_requirement water_requirement NOT NULL DEFAULT 'MEDIUM',
    hardiness_zone_min INTEGER,
    hardiness_zone_max INTEGER,
    mature_height DECIMAL(10, 2),
    mature_spread DECIMAL(10, 2),
    bloom_season VARCHAR(50),
    image_url VARCHAR(500),
    properties JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Garden plans table
CREATE TABLE IF NOT EXISTS garden_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    data JSONB NOT NULL DEFAULT '{}',
    thumbnail VARCHAR(500),
    notes TEXT,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Garden plan plants junction table
CREATE TABLE IF NOT EXISTS garden_plan_plants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    garden_plan_id UUID NOT NULL REFERENCES garden_plans(id) ON DELETE CASCADE,
    plant_id UUID NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
    x DECIMAL(10, 2) NOT NULL DEFAULT 0,
    y DECIMAL(10, 2) NOT NULL DEFAULT 0,
    quantity INTEGER NOT NULL DEFAULT 1,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Templates table
CREATE TABLE IF NOT EXISTS templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category template_category NOT NULL,
    data JSONB NOT NULL DEFAULT '{}',
    thumbnail VARCHAR(500),
    is_public BOOLEAN NOT NULL DEFAULT false,
    downloads INTEGER NOT NULL DEFAULT 0,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type document_type NOT NULL DEFAULT 'OTHER',
    file_url VARCHAR(500) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    description TEXT,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Design versions table (for version history)
CREATE TABLE IF NOT EXISTS design_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    version INTEGER NOT NULL DEFAULT 1,
    data JSONB NOT NULL DEFAULT '{}',
    thumbnail VARCHAR(500),
    notes TEXT,
    design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Collaborators table
CREATE TABLE IF NOT EXISTS project_collaborators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'viewer',
    invited_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    accepted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(project_id, user_id)
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Sessions indexes
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- Projects indexes
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at);

-- Designs indexes
CREATE INDEX IF NOT EXISTS idx_designs_project_id ON designs(project_id);
CREATE INDEX IF NOT EXISTS idx_designs_type ON designs(type);
CREATE INDEX IF NOT EXISTS idx_designs_status ON designs(status);

-- Floors indexes
CREATE INDEX IF NOT EXISTS idx_floors_design_id ON floors(design_id);
CREATE INDEX IF NOT EXISTS idx_floors_level ON floors(level);

-- Rooms indexes
CREATE INDEX IF NOT EXISTS idx_rooms_floor_id ON rooms(floor_id);
CREATE INDEX IF NOT EXISTS idx_rooms_type ON rooms(type);

-- Materials indexes
CREATE INDEX IF NOT EXISTS idx_materials_category ON materials(category);
CREATE INDEX IF NOT EXISTS idx_materials_name ON materials(name);

-- Furniture indexes
CREATE INDEX IF NOT EXISTS idx_furniture_category ON furniture_items(category);
CREATE INDEX IF NOT EXISTS idx_furniture_name ON furniture_items(name);

-- Land plans indexes
CREATE INDEX IF NOT EXISTS idx_land_plans_project_id ON land_plans(project_id);

-- Land features indexes
CREATE INDEX IF NOT EXISTS idx_land_features_land_plan_id ON land_features(land_plan_id);
CREATE INDEX IF NOT EXISTS idx_land_features_type ON land_features(type);

-- Garden plans indexes
CREATE INDEX IF NOT EXISTS idx_garden_plans_project_id ON garden_plans(project_id);

-- Plants indexes
CREATE INDEX IF NOT EXISTS idx_plants_type ON plants(type);
CREATE INDEX IF NOT EXISTS idx_plants_common_name ON plants(common_name);
CREATE INDEX IF NOT EXISTS idx_plants_care_level ON plants(care_level);

-- Templates indexes
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
CREATE INDEX IF NOT EXISTS idx_templates_is_public ON templates(is_public);
CREATE INDEX IF NOT EXISTS idx_templates_user_id ON templates(user_id);

-- Documents indexes
CREATE INDEX IF NOT EXISTS idx_documents_project_id ON documents(project_id);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(type);

-- Design versions indexes
CREATE INDEX IF NOT EXISTS idx_design_versions_design_id ON design_versions(design_id);
CREATE INDEX IF NOT EXISTS idx_design_versions_version ON design_versions(version);

-- Collaborators indexes
CREATE INDEX IF NOT EXISTS idx_collaborators_project_id ON project_collaborators(project_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_user_id ON project_collaborators(user_id);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Auto-update triggers for updated_at columns
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_projects_updated_at ON projects;
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_designs_updated_at ON designs;
CREATE TRIGGER update_designs_updated_at
    BEFORE UPDATE ON designs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_floors_updated_at ON floors;
CREATE TRIGGER update_floors_updated_at
    BEFORE UPDATE ON floors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_rooms_updated_at ON rooms;
CREATE TRIGGER update_rooms_updated_at
    BEFORE UPDATE ON rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_materials_updated_at ON materials;
CREATE TRIGGER update_materials_updated_at
    BEFORE UPDATE ON materials
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_furniture_updated_at ON furniture_items;
CREATE TRIGGER update_furniture_updated_at
    BEFORE UPDATE ON furniture_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_land_plans_updated_at ON land_plans;
CREATE TRIGGER update_land_plans_updated_at
    BEFORE UPDATE ON land_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_land_features_updated_at ON land_features;
CREATE TRIGGER update_land_features_updated_at
    BEFORE UPDATE ON land_features
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_plants_updated_at ON plants;
CREATE TRIGGER update_plants_updated_at
    BEFORE UPDATE ON plants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_garden_plans_updated_at ON garden_plans;
CREATE TRIGGER update_garden_plans_updated_at
    BEFORE UPDATE ON garden_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_templates_updated_at ON templates;
CREATE TRIGGER update_templates_updated_at
    BEFORE UPDATE ON templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_documents_updated_at ON documents;
CREATE TRIGGER update_documents_updated_at
    BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE 'Home Design Suite schema created successfully!';
END $$;
