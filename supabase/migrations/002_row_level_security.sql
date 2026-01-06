-- =====================================================
-- HOME DESIGN SUITE - ROW LEVEL SECURITY POLICIES
-- Run this after 001_initial_schema.sql
-- =====================================================

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE floors ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE furniture_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_furniture ENABLE ROW LEVEL SECURITY;
ALTER TABLE land_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE land_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE garden_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE garden_plan_plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE design_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_collaborators ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- USERS POLICIES
-- =====================================================

-- Users can read their own profile
CREATE POLICY "Users can view own profile"
    ON users FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON users FOR UPDATE
    USING (auth.uid() = id);

-- =====================================================
-- SESSIONS POLICIES
-- =====================================================

-- Users can only see their own sessions
CREATE POLICY "Users can view own sessions"
    ON sessions FOR SELECT
    USING (auth.uid() = user_id);

-- Users can delete their own sessions (logout)
CREATE POLICY "Users can delete own sessions"
    ON sessions FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- PROJECTS POLICIES
-- =====================================================

-- Users can view their own projects
CREATE POLICY "Users can view own projects"
    ON projects FOR SELECT
    USING (auth.uid() = user_id);

-- Users can view projects they collaborate on
CREATE POLICY "Collaborators can view projects"
    ON projects FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM project_collaborators
            WHERE project_collaborators.project_id = projects.id
            AND project_collaborators.user_id = auth.uid()
            AND project_collaborators.accepted_at IS NOT NULL
        )
    );

-- Users can create projects
CREATE POLICY "Users can create projects"
    ON projects FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own projects
CREATE POLICY "Users can update own projects"
    ON projects FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own projects
CREATE POLICY "Users can delete own projects"
    ON projects FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- DESIGNS POLICIES
-- =====================================================

-- Users can view designs in their projects
CREATE POLICY "Users can view own project designs"
    ON designs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = designs.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Collaborators can view designs
CREATE POLICY "Collaborators can view designs"
    ON designs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM project_collaborators
            WHERE project_collaborators.project_id = designs.project_id
            AND project_collaborators.user_id = auth.uid()
            AND project_collaborators.accepted_at IS NOT NULL
        )
    );

-- Users can create designs in their projects
CREATE POLICY "Users can create designs in own projects"
    ON designs FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = designs.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can update designs in their projects
CREATE POLICY "Users can update designs in own projects"
    ON designs FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = designs.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can delete designs in their projects
CREATE POLICY "Users can delete designs in own projects"
    ON designs FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = designs.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- =====================================================
-- FLOORS POLICIES
-- =====================================================

-- Users can view floors in their designs
CREATE POLICY "Users can view floors in own designs"
    ON floors FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM designs
            JOIN projects ON designs.project_id = projects.id
            WHERE designs.id = floors.design_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can manage floors in their designs
CREATE POLICY "Users can manage floors in own designs"
    ON floors FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM designs
            JOIN projects ON designs.project_id = projects.id
            WHERE designs.id = floors.design_id
            AND projects.user_id = auth.uid()
        )
    );

-- =====================================================
-- ROOMS POLICIES
-- =====================================================

-- Users can view rooms in their designs
CREATE POLICY "Users can view rooms in own designs"
    ON rooms FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM floors
            JOIN designs ON floors.design_id = designs.id
            JOIN projects ON designs.project_id = projects.id
            WHERE floors.id = rooms.floor_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can manage rooms in their designs
CREATE POLICY "Users can manage rooms in own designs"
    ON rooms FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM floors
            JOIN designs ON floors.design_id = designs.id
            JOIN projects ON designs.project_id = projects.id
            WHERE floors.id = rooms.floor_id
            AND projects.user_id = auth.uid()
        )
    );

-- =====================================================
-- MATERIALS POLICIES (Public read, admin write)
-- =====================================================

-- Everyone can view materials
CREATE POLICY "Public can view materials"
    ON materials FOR SELECT
    TO authenticated
    USING (true);

-- Only admins can modify materials (handled at API level)

-- =====================================================
-- FURNITURE POLICIES (Public read)
-- =====================================================

-- Everyone can view furniture items
CREATE POLICY "Public can view furniture"
    ON furniture_items FOR SELECT
    TO authenticated
    USING (true);

-- =====================================================
-- PLANTS POLICIES (Public read)
-- =====================================================

-- Everyone can view plants
CREATE POLICY "Public can view plants"
    ON plants FOR SELECT
    TO authenticated
    USING (true);

-- =====================================================
-- LAND PLANS POLICIES
-- =====================================================

-- Users can view their land plans
CREATE POLICY "Users can view own land plans"
    ON land_plans FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = land_plans.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can manage their land plans
CREATE POLICY "Users can manage own land plans"
    ON land_plans FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = land_plans.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- =====================================================
-- GARDEN PLANS POLICIES
-- =====================================================

-- Users can view their garden plans
CREATE POLICY "Users can view own garden plans"
    ON garden_plans FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = garden_plans.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can manage their garden plans
CREATE POLICY "Users can manage own garden plans"
    ON garden_plans FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = garden_plans.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- =====================================================
-- TEMPLATES POLICIES
-- =====================================================

-- Everyone can view public templates
CREATE POLICY "Public templates are viewable"
    ON templates FOR SELECT
    USING (is_public = true);

-- Users can view their own templates
CREATE POLICY "Users can view own templates"
    ON templates FOR SELECT
    USING (auth.uid() = user_id);

-- Users can create templates
CREATE POLICY "Users can create templates"
    ON templates FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own templates
CREATE POLICY "Users can update own templates"
    ON templates FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own templates
CREATE POLICY "Users can delete own templates"
    ON templates FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- DOCUMENTS POLICIES
-- =====================================================

-- Users can view documents in their projects
CREATE POLICY "Users can view own project documents"
    ON documents FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = documents.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can manage documents in their projects
CREATE POLICY "Users can manage own project documents"
    ON documents FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = documents.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- =====================================================
-- COLLABORATORS POLICIES
-- =====================================================

-- Project owners can view collaborators
CREATE POLICY "Owners can view collaborators"
    ON project_collaborators FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = project_collaborators.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can view their own collaborator records
CREATE POLICY "Users can view own collaborations"
    ON project_collaborators FOR SELECT
    USING (auth.uid() = user_id);

-- Project owners can manage collaborators
CREATE POLICY "Owners can manage collaborators"
    ON project_collaborators FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM projects
            WHERE projects.id = project_collaborators.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE 'Row Level Security policies created successfully!';
END $$;
