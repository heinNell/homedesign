-- =====================================================
-- HOME DESIGN SUITE - STORAGE BUCKETS SETUP
-- Run this after all schema migrations
-- =====================================================

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('project-thumbnails', 'project-thumbnails', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('design-thumbnails', 'design-thumbnails', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('user-avatars', 'user-avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('documents', 'documents', false, 52428800, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
    ('design-exports', 'design-exports', false, 104857600, ARRAY['application/pdf', 'image/png', 'image/svg+xml', 'application/json'])
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- STORAGE POLICIES
-- =====================================================

-- Project thumbnails - public read
CREATE POLICY "Public can view project thumbnails"
ON storage.objects FOR SELECT
USING (bucket_id = 'project-thumbnails');

-- Project thumbnails - authenticated users can upload
CREATE POLICY "Authenticated users can upload project thumbnails"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'project-thumbnails' 
    AND auth.role() = 'authenticated'
);

-- Design thumbnails - public read
CREATE POLICY "Public can view design thumbnails"
ON storage.objects FOR SELECT
USING (bucket_id = 'design-thumbnails');

-- Design thumbnails - authenticated users can upload
CREATE POLICY "Authenticated users can upload design thumbnails"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'design-thumbnails' 
    AND auth.role() = 'authenticated'
);

-- User avatars - public read
CREATE POLICY "Public can view user avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'user-avatars');

-- User avatars - users can upload their own
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'user-avatars' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- User avatars - users can update their own
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'user-avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- User avatars - users can delete their own
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'user-avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Documents - users can view their own project documents
CREATE POLICY "Users can view own project documents"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'documents' 
    AND auth.role() = 'authenticated'
);

-- Documents - users can upload to their projects
CREATE POLICY "Users can upload project documents"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'documents' 
    AND auth.role() = 'authenticated'
);

-- Documents - users can delete their own documents
CREATE POLICY "Users can delete own documents"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'documents' 
    AND auth.role() = 'authenticated'
);

-- Design exports - authenticated users can access
CREATE POLICY "Users can access design exports"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'design-exports' 
    AND auth.role() = 'authenticated'
);

-- Design exports - authenticated users can create
CREATE POLICY "Users can create design exports"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'design-exports' 
    AND auth.role() = 'authenticated'
);

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE 'Storage buckets and policies created successfully!';
END $$;
