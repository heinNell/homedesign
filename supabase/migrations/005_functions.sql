-- =====================================================
-- HOME DESIGN SUITE - DATABASE FUNCTIONS
-- Run this after all previous migrations
-- =====================================================

-- =====================================================
-- UTILITY FUNCTIONS
-- =====================================================

-- Function to get user's project count
CREATE OR REPLACE FUNCTION get_user_project_count(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    project_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO project_count
    FROM projects
    WHERE user_id = p_user_id;
    
    RETURN project_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get project statistics
CREATE OR REPLACE FUNCTION get_project_stats(p_project_id UUID)
RETURNS JSON AS $$
DECLARE
    stats JSON;
BEGIN
    SELECT json_build_object(
        'design_count', (SELECT COUNT(*) FROM designs WHERE project_id = p_project_id),
        'land_plan_count', (SELECT COUNT(*) FROM land_plans WHERE project_id = p_project_id),
        'garden_plan_count', (SELECT COUNT(*) FROM garden_plans WHERE project_id = p_project_id),
        'document_count', (SELECT COUNT(*) FROM documents WHERE project_id = p_project_id),
        'total_rooms', (
            SELECT COALESCE(SUM(room_count), 0)
            FROM (
                SELECT COUNT(*) as room_count
                FROM rooms r
                JOIN floors f ON r.floor_id = f.id
                JOIN designs d ON f.design_id = d.id
                WHERE d.project_id = p_project_id
            ) subq
        ),
        'collaborator_count', (SELECT COUNT(*) FROM project_collaborators WHERE project_id = p_project_id AND accepted_at IS NOT NULL)
    ) INTO stats;
    
    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate total room area for a design
CREATE OR REPLACE FUNCTION calculate_design_area(p_design_id UUID)
RETURNS DECIMAL AS $$
DECLARE
    total_area DECIMAL;
BEGIN
    SELECT COALESCE(SUM((r.width * r.height) / 10000), 0) INTO total_area
    FROM rooms r
    JOIN floors f ON r.floor_id = f.id
    WHERE f.design_id = p_design_id;
    
    RETURN total_area;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get room breakdown by type
CREATE OR REPLACE FUNCTION get_room_breakdown(p_design_id UUID)
RETURNS JSON AS $$
DECLARE
    breakdown JSON;
BEGIN
    SELECT json_agg(json_build_object(
        'type', type,
        'count', count,
        'total_area', total_area
    )) INTO breakdown
    FROM (
        SELECT 
            r.type,
            COUNT(*) as count,
            ROUND(SUM((r.width * r.height) / 10000)::numeric, 2) as total_area
        FROM rooms r
        JOIN floors f ON r.floor_id = f.id
        WHERE f.design_id = p_design_id
        GROUP BY r.type
        ORDER BY count DESC
    ) subq;
    
    RETURN COALESCE(breakdown, '[]'::json);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to search templates
CREATE OR REPLACE FUNCTION search_templates(
    p_search_term TEXT DEFAULT NULL,
    p_category template_category DEFAULT NULL,
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    name VARCHAR,
    description TEXT,
    category template_category,
    thumbnail VARCHAR,
    downloads INTEGER,
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        t.id,
        t.name,
        t.description,
        t.category,
        t.thumbnail,
        t.downloads,
        t.created_at
    FROM templates t
    WHERE t.is_public = true
    AND (p_search_term IS NULL OR t.name ILIKE '%' || p_search_term || '%' OR t.description ILIKE '%' || p_search_term || '%')
    AND (p_category IS NULL OR t.category = p_category)
    ORDER BY t.downloads DESC, t.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment template downloads
CREATE OR REPLACE FUNCTION increment_template_downloads(p_template_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE templates
    SET downloads = downloads + 1
    WHERE id = p_template_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get plants by requirements
CREATE OR REPLACE FUNCTION get_plants_by_requirements(
    p_sun sun_requirement DEFAULT NULL,
    p_water water_requirement DEFAULT NULL,
    p_care care_level DEFAULT NULL,
    p_type plant_type DEFAULT NULL,
    p_zone INTEGER DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    common_name VARCHAR,
    scientific_name VARCHAR,
    type plant_type,
    care_level care_level,
    sun_requirement sun_requirement,
    water_requirement water_requirement,
    mature_height DECIMAL,
    mature_spread DECIMAL,
    image_url VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.common_name,
        p.scientific_name,
        p.type,
        p.care_level,
        p.sun_requirement,
        p.water_requirement,
        p.mature_height,
        p.mature_spread,
        p.image_url
    FROM plants p
    WHERE (p_sun IS NULL OR p.sun_requirement = p_sun)
    AND (p_water IS NULL OR p.water_requirement = p_water)
    AND (p_care IS NULL OR p.care_level = p_care)
    AND (p_type IS NULL OR p.type = p_type)
    AND (p_zone IS NULL OR (p.hardiness_zone_min <= p_zone AND p.hardiness_zone_max >= p_zone))
    ORDER BY p.common_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to duplicate a design
CREATE OR REPLACE FUNCTION duplicate_design(
    p_design_id UUID,
    p_new_name VARCHAR DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_new_design_id UUID;
    v_original_design designs%ROWTYPE;
    v_new_floor_id UUID;
    v_floor floors%ROWTYPE;
BEGIN
    -- Get original design
    SELECT * INTO v_original_design FROM designs WHERE id = p_design_id;
    
    IF v_original_design IS NULL THEN
        RAISE EXCEPTION 'Design not found';
    END IF;
    
    -- Create new design
    INSERT INTO designs (name, type, status, data, thumbnail, notes, project_id)
    VALUES (
        COALESCE(p_new_name, v_original_design.name || ' (Copy)'),
        v_original_design.type,
        'DRAFT',
        v_original_design.data,
        v_original_design.thumbnail,
        v_original_design.notes,
        v_original_design.project_id
    )
    RETURNING id INTO v_new_design_id;
    
    -- Copy floors and rooms
    FOR v_floor IN SELECT * FROM floors WHERE design_id = p_design_id
    LOOP
        INSERT INTO floors (name, level, height, design_id)
        VALUES (v_floor.name, v_floor.level, v_floor.height, v_new_design_id)
        RETURNING id INTO v_new_floor_id;
        
        -- Copy rooms for this floor
        INSERT INTO rooms (name, type, x, y, width, height, rotation, wall_color, floor_color, wall_thickness, data, floor_id)
        SELECT name, type, x, y, width, height, rotation, wall_color, floor_color, wall_thickness, data, v_new_floor_id
        FROM rooms WHERE floor_id = v_floor.id;
    END LOOP;
    
    RETURN v_new_design_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user dashboard data
CREATE OR REPLACE FUNCTION get_user_dashboard(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
    dashboard_data JSON;
BEGIN
    SELECT json_build_object(
        'total_projects', (SELECT COUNT(*) FROM projects WHERE user_id = p_user_id),
        'active_projects', (SELECT COUNT(*) FROM projects WHERE user_id = p_user_id AND status = 'IN_PROGRESS'),
        'total_designs', (
            SELECT COUNT(*) FROM designs d
            JOIN projects p ON d.project_id = p.id
            WHERE p.user_id = p_user_id
        ),
        'recent_projects', (
            SELECT json_agg(json_build_object(
                'id', p.id,
                'name', p.name,
                'status', p.status,
                'thumbnail', p.thumbnail,
                'updated_at', p.updated_at
            ))
            FROM (
                SELECT * FROM projects
                WHERE user_id = p_user_id
                ORDER BY updated_at DESC
                LIMIT 5
            ) p
        ),
        'collaborations', (SELECT COUNT(*) FROM project_collaborators WHERE user_id = p_user_id AND accepted_at IS NOT NULL)
    ) INTO dashboard_data;
    
    RETURN dashboard_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM sessions WHERE expires_at < CURRENT_TIMESTAMP;
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE 'Database functions created successfully!';
END $$;
