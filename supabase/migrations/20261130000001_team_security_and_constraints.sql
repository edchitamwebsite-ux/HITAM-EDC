-- ==============================================================================
-- EDC HITAM PLATFORM — STUDENT TEAM SECURITY & CONSTRAINTS MIGRATION
-- Migration: 20261130000001_team_security_and_constraints.sql
--
-- Scope:
-- 1. Adds compound uniqueness indexes on event_members (team_id, lower(email))
--    and (team_id, upper(roll_no)) to guarantee data integrity at the DB engine level.
-- 2. Refines RLS policies so team members (not just leads) can securely view their own teams.
-- 3. Ensures anonymous users cannot read event_teams or event_members.
-- 4. Fully backward compatible and non-destructive.
-- ==============================================================================

-- 1. UNIQUE CONSTRAINTS (Compound unique index on team_id + lower(email))
CREATE UNIQUE INDEX IF NOT EXISTS idx_event_members_team_unique_email
    ON public.event_members (team_id, lower(email))
    WHERE email IS NOT NULL AND trim(email) != '';

-- Compound unique index on team_id + upper(roll_no) where roll_no is present
CREATE UNIQUE INDEX IF NOT EXISTS idx_event_members_team_unique_roll_no
    ON public.event_members (team_id, upper(roll_no))
    WHERE roll_no IS NOT NULL AND trim(roll_no) != '' AND roll_no != '2026';

-- 2. RLS POLICIES FOR EVENT_TEAMS
ALTER TABLE public.event_teams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users view own teams" ON public.event_teams;
DROP POLICY IF EXISTS "Authenticated members and leads view own teams" ON public.event_teams;

-- Allow team leads AND accepted members to view their own team
CREATE POLICY "Authenticated members and leads view own teams" ON public.event_teams
    FOR SELECT TO authenticated
    USING (
        lower(lead_email) = (SELECT lower(email) FROM auth.users WHERE id = auth.uid())
        OR id IN (
            SELECT team_id FROM public.event_members 
            WHERE lower(email) = (SELECT lower(email) FROM auth.users WHERE id = auth.uid())
        )
    );

-- 3. RLS POLICIES FOR EVENT_MEMBERS
ALTER TABLE public.event_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated teammates view roster" ON public.event_members;

-- Allow members to view other members on their same team
CREATE POLICY "Authenticated teammates view roster" ON public.event_members
    FOR SELECT TO authenticated
    USING (
        team_id IN (
            SELECT id FROM public.event_teams
            WHERE lower(lead_email) = (SELECT lower(email) FROM auth.users WHERE id = auth.uid())
            OR id IN (
                SELECT team_id FROM public.event_members 
                WHERE lower(email) = (SELECT lower(email) FROM auth.users WHERE id = auth.uid())
            )
        )
    );

-- 4. CONFIRM SERVICE ROLE FULL PERMISSIONS
GRANT ALL ON public.event_teams TO service_role;
GRANT ALL ON public.event_members TO service_role;
