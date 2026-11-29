-- ==============================================================================
-- EDC HITAM PLATFORM — SUPABASE STORAGE ARCHITECTURE PREPARATION
-- ==============================================================================
-- Prepared schema for cloud storage buckets, file size limits, MIME restrictions,
-- and Row Level Security (RLS) policies.
-- NOTE: Do not execute in production until storage configuration is approved.
-- ==============================================================================

-- 1. PROVISION STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    (
        'event-media', 
        'event-media', 
        true, 
        5242880, -- 5 MB
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    ),
    (
        'team-media', 
        'team-media', 
        true, 
        3145728, -- 3 MB
        ARRAY['image/jpeg', 'image/png', 'image/webp']
    ),
    (
        'startup-media', 
        'startup-media', 
        true, 
        5242880, -- 5 MB
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
    ),
    (
        'student-documents', 
        'student-documents', 
        false, -- Private / Signed URL only
        15728640, -- 15 MB
        ARRAY['application/pdf', 'image/jpeg', 'image/png']
    )
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. ENABLE ROW LEVEL SECURITY ON STORAGE.OBJECTS
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. POLICIES: EVENT-MEDIA (PUBLIC READ, ADMIN WRITE)
DROP POLICY IF EXISTS "Public View Event Media" ON storage.objects;
CREATE POLICY "Public View Event Media"
ON storage.objects FOR SELECT
USING (bucket_id = 'event-media');

DROP POLICY IF EXISTS "Admin Upload Event Media" ON storage.objects;
CREATE POLICY "Admin Upload Event Media"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'event-media' 
    AND (auth.role() = 'service_role' OR EXISTS (
        SELECT 1 FROM public.users WHERE users.auth_id = auth.uid() AND users.role = 'admin'
    ))
);

DROP POLICY IF EXISTS "Admin Manage Event Media" ON storage.objects;
CREATE POLICY "Admin Manage Event Media"
ON storage.objects FOR ALL
USING (
    bucket_id = 'event-media' 
    AND (auth.role() = 'service_role' OR EXISTS (
        SELECT 1 FROM public.users WHERE users.auth_id = auth.uid() AND users.role = 'admin'
    ))
);

-- 4. POLICIES: TEAM-MEDIA (PUBLIC READ, ADMIN WRITE)
DROP POLICY IF EXISTS "Public View Team Media" ON storage.objects;
CREATE POLICY "Public View Team Media"
ON storage.objects FOR SELECT
USING (bucket_id = 'team-media');

DROP POLICY IF EXISTS "Admin Manage Team Media" ON storage.objects;
CREATE POLICY "Admin Manage Team Media"
ON storage.objects FOR ALL
USING (
    bucket_id = 'team-media' 
    AND (auth.role() = 'service_role' OR EXISTS (
        SELECT 1 FROM public.users WHERE users.auth_id = auth.uid() AND users.role = 'admin'
    ))
);

-- 5. POLICIES: STARTUP-MEDIA (PUBLIC READ, AUTHENTICATED/ADMIN WRITE)
DROP POLICY IF EXISTS "Public View Startup Media" ON storage.objects;
CREATE POLICY "Public View Startup Media"
ON storage.objects FOR SELECT
USING (bucket_id = 'startup-media');

DROP POLICY IF EXISTS "Founders & Admins Upload Startup Media" ON storage.objects;
CREATE POLICY "Founders & Admins Upload Startup Media"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'startup-media' 
    AND (auth.role() = 'service_role' OR auth.role() = 'authenticated')
);

-- 6. POLICIES: STUDENT-DOCUMENTS (PRIVATE: OWNER READ/WRITE, ADMIN FULL ACCESS)
DROP POLICY IF EXISTS "Owner & Admin View Student Documents" ON storage.objects;
CREATE POLICY "Owner & Admin View Student Documents"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'student-documents' 
    AND (
        auth.role() = 'service_role'
        OR auth.uid() = owner
        OR EXISTS (
            SELECT 1 FROM public.users WHERE users.auth_id = auth.uid() AND users.role = 'admin'
        )
    )
);

DROP POLICY IF EXISTS "Owner & Admin Insert Student Documents" ON storage.objects;
CREATE POLICY "Owner & Admin Insert Student Documents"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'student-documents' 
    AND (
        auth.role() = 'service_role'
        OR auth.uid() = owner
        OR EXISTS (
            SELECT 1 FROM public.users WHERE users.auth_id = auth.uid() AND users.role = 'admin'
        )
    )
);
