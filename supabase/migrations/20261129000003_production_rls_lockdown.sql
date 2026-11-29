-- ==============================================================================
-- EDC HITAM PLATFORM — PRODUCTION ROW-LEVEL SECURITY (RLS) LOCKDOWN
-- Migration: 20261129000003_production_rls_lockdown.sql
--
-- Closes all permissive USING (true) policies, secures PII & audit logs,
-- and restricts anon access to verified public display queries only.
-- Preserves all existing tables, rows, columns, and relationships intact.
-- ==============================================================================

-- 1. REVOKE DANGEROUS PERMISSIVE GRANTS FROM ANON
REVOKE ALL ON public.audit_logs FROM anon;
REVOKE ALL ON public.event_lifecycle_logs FROM anon;
REVOKE ALL ON public.student_pitches FROM anon;
REVOKE ALL ON public.event_templates FROM anon;
REVOKE ALL ON public.system_config FROM anon;

-- Grant SELECT only where publicly required for site functionality
GRANT SELECT ON public.system_config TO anon, authenticated;
GRANT SELECT ON public.events TO anon, authenticated;
GRANT SELECT ON public.makerspace_bays TO anon, authenticated;
GRANT SELECT ON public.announcements TO anon, authenticated;
GRANT SELECT ON public.startups TO anon, authenticated;
GRANT SELECT ON public.mentors TO anon, authenticated;
GRANT SELECT ON public.talent_roles TO anon, authenticated;
GRANT INSERT ON public.inquiries TO anon, authenticated;

-- Ensure service_role has full control across all tables for server-side APIs
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- 2. SYSTEM_CONFIG (Public read, admin/service_role write only)
DROP POLICY IF EXISTS "Public read system config" ON public.system_config;
DROP POLICY IF EXISTS "Admins can update system config" ON public.system_config;

CREATE POLICY "Public read system config" ON public.system_config
    FOR SELECT USING (true);

CREATE POLICY "Service role full control system config" ON public.system_config
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 3. USERS (Protect PII - only own profile or service_role)
DROP POLICY IF EXISTS "Public can view basic user directory" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Admins have full access to users" ON public.users;

CREATE POLICY "Users can read own profile" ON public.users
    FOR SELECT TO authenticated
    USING (auth.uid() = auth_id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE TO authenticated
    USING (auth.uid() = auth_id)
    WITH CHECK (auth.uid() = auth_id);

CREATE POLICY "Service role full control users" ON public.users
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 4. EVENTS (Public sees only published & unhidden events)
DROP POLICY IF EXISTS "Public read published events" ON public.events;
DROP POLICY IF EXISTS "Admins have full control over events" ON public.events;

CREATE POLICY "Public read published events" ON public.events
    FOR SELECT USING (
        publication_status = 'Published' 
        AND (hide_from_public IS FALSE OR hide_from_public IS NULL)
    );

CREATE POLICY "Service role full control events" ON public.events
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 5. EVENT TEAMS & MEMBERS (Protect invite codes, QR tokens, PII)
DROP POLICY IF EXISTS "Public can lookup team by invite_code or qr_token" ON public.event_teams;
DROP POLICY IF EXISTS "Anyone can register a team" ON public.event_teams;
DROP POLICY IF EXISTS "Team leads and coordinators can update checkin" ON public.event_teams;
DROP POLICY IF EXISTS "Public read team members" ON public.event_members;
DROP POLICY IF EXISTS "Teammates can join with invite code" ON public.event_members;

CREATE POLICY "Authenticated users view own teams" ON public.event_teams
    FOR SELECT TO authenticated
    USING (lead_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Service role full control event_teams" ON public.event_teams
    FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role full control event_members" ON public.event_members
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 6. STUDENT PITCHES (Confidential proprietary ideas)
DROP POLICY IF EXISTS "Public can submit pitches" ON public.student_pitches;
DROP POLICY IF EXISTS "Anyone can view pitches" ON public.student_pitches;
DROP POLICY IF EXISTS "Admins and mentors can review and update pitches" ON public.student_pitches;

CREATE POLICY "Students manage own pitches" ON public.student_pitches
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Service role full control student_pitches" ON public.student_pitches
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 7. AUDIT LOGS & LIFECYCLE LOGS (Strictly internal)
DROP POLICY IF EXISTS "Admins read and write audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Public read lifecycle logs" ON public.event_lifecycle_logs;
DROP POLICY IF EXISTS "Admins insert lifecycle logs" ON public.event_lifecycle_logs;

CREATE POLICY "Service role full control audit_logs" ON public.audit_logs
    FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Service role full control lifecycle_logs" ON public.event_lifecycle_logs
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 8. EVENT TEMPLATES (Strictly internal)
DROP POLICY IF EXISTS "Public read templates" ON public.event_templates;
DROP POLICY IF EXISTS "Admins full manage templates" ON public.event_templates;

CREATE POLICY "Service role full control event_templates" ON public.event_templates
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 9. INQUIRIES (Public insert only, no public select)
DROP POLICY IF EXISTS "Public submit inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Admins read inquiries" ON public.inquiries;

CREATE POLICY "Public submit inquiries" ON public.inquiries
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Service role full control inquiries" ON public.inquiries
    FOR ALL TO service_role USING (true) WITH CHECK (true);
