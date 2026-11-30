-- ==============================================================================
-- EDC HITAM PLATFORM — STUDENT TEAM SECURITY, ATOMIC OPS & NON-RECURSIVE RLS
-- Migration: 20261130000001_team_security_and_constraints.sql
--
-- Scope:
-- 1. Persistent, serverless-safe rate limiting with atomic ON CONFLICT upsert
--    (prevents concurrent first-attempt collisions and strictly permits 5 failures,
--    blocking on the 6th attempt).
-- 2. Non-recursive SECURITY DEFINER helper function is_user_on_team(UUID)
--    deriving student identity strictly from auth.uid() without accepting arbitrary emails.
-- 3. Elimination of circular RLS recursion between event_teams and event_members.
-- 4. Atomic PostgreSQL procedure (join_team_atomic) with row-level locking (FOR UPDATE)
--    AND transaction-level advisory locks on (event_id, student_email) to prevent
--    cross-team concurrency race conditions, capacity overruns, and multi-team joins.
-- 5. Compound unique indexes on event_members for data integrity at the DB engine level.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. PERSISTENT SERVERLESS RATE LIMITING
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
    key VARCHAR(150) PRIMARY KEY,
    failures INT NOT NULL DEFAULT 1,
    reset_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_reset_at ON public.auth_rate_limits (reset_at);

-- RLS: Strict zero public access; service_role only
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.auth_rate_limits TO service_role;

-- Atomic Rate Limiting Function with ON CONFLICT Upsert
-- Handles concurrent first attempts safely without duplicate key violations
-- Strictly allows p_max_attempts failures; blocks when failures > p_max_attempts
CREATE OR REPLACE FUNCTION public.check_and_record_rate_limit(
    p_key VARCHAR(150),
    p_max_attempts INT DEFAULT 5,
    p_window_seconds INT DEFAULT 60
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_now TIMESTAMPTZ := NOW();
    v_record RECORD;
    v_retry_after INT := 0;
BEGIN
    -- Atomic upsert: Handles concurrent first attempts without unique constraint collision
    INSERT INTO public.auth_rate_limits (key, failures, reset_at)
    VALUES (p_key, 1, v_now + (p_window_seconds || ' seconds')::INTERVAL)
    ON CONFLICT (key) DO UPDATE
    SET 
        failures = CASE 
            WHEN auth_rate_limits.reset_at < v_now THEN 1
            ELSE auth_rate_limits.failures + 1
        END,
        reset_at = CASE
            WHEN auth_rate_limits.reset_at < v_now THEN v_now + (p_window_seconds || ' seconds')::INTERVAL
            ELSE auth_rate_limits.reset_at
        END
    RETURNING failures, reset_at INTO v_record;

    v_retry_after := GREATEST(0, CEIL(EXTRACT(EPOCH FROM (v_record.reset_at - v_now)))::INT);

    -- Allow up to p_max_attempts failures (e.g. 5); block when attempts strictly exceed limit
    IF v_record.failures > p_max_attempts THEN
        RETURN jsonb_build_object('allowed', false, 'failures', v_record.failures, 'retry_after', v_retry_after);
    END IF;

    RETURN jsonb_build_object('allowed', true, 'failures', v_record.failures, 'retry_after', 0);
END;
$$;

-- Atomic Clear Function for Specific Key upon success
CREATE OR REPLACE FUNCTION public.clear_rate_limit(p_key VARCHAR(150))
RETURNS VOID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    DELETE FROM public.auth_rate_limits WHERE key = p_key;
$$;

REVOKE ALL ON FUNCTION public.check_and_record_rate_limit(VARCHAR, INT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_and_record_rate_limit(VARCHAR, INT, INT) TO service_role;

REVOKE ALL ON FUNCTION public.clear_rate_limit(VARCHAR) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.clear_rate_limit(VARCHAR) TO service_role;


-- ------------------------------------------------------------------------------
-- 2. NON-RECURSIVE RLS SECURITY DEFINER HELPER
-- ------------------------------------------------------------------------------
-- Accepts ONLY check_team_id UUID.
-- Derives student identity directly from auth.uid() session context, preventing callers
-- from supplying arbitrary emails to probe team rosters.
CREATE OR REPLACE FUNCTION public.is_user_on_team(check_team_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
    SELECT (
        EXISTS (
            SELECT 1 FROM public.event_teams
            WHERE id = check_team_id 
              AND lower(lead_email) = (SELECT lower(email) FROM auth.users WHERE id = auth.uid())
        )
        OR EXISTS (
            SELECT 1 FROM public.event_members
            WHERE team_id = check_team_id 
              AND lower(email) = (SELECT lower(email) FROM auth.users WHERE id = auth.uid())
        )
    );
$$;

REVOKE ALL ON FUNCTION public.is_user_on_team(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_user_on_team(UUID) TO authenticated, service_role;


-- ------------------------------------------------------------------------------
-- 3. CLEAN NON-RECURSIVE RLS POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.event_teams ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users view own teams" ON public.event_teams;
DROP POLICY IF EXISTS "Authenticated members and leads view own teams" ON public.event_teams;

-- Authenticated leads and accepted members can view their own team
CREATE POLICY "Authenticated members and leads view own teams" ON public.event_teams
    FOR SELECT TO authenticated
    USING (
        public.is_user_on_team(id)
    );

ALTER TABLE public.event_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated teammates view roster" ON public.event_members;

-- Authenticated teammates can view member rows for their team
CREATE POLICY "Authenticated teammates view roster" ON public.event_members
    FOR SELECT TO authenticated
    USING (
        public.is_user_on_team(team_id)
    );

-- Maintain service_role full control for server APIs
GRANT ALL ON public.event_teams TO service_role;
GRANT ALL ON public.event_members TO service_role;


-- ------------------------------------------------------------------------------
-- 4. ATOMIC CONCURRENCY-SAFE TEAM JOINING FUNCTION
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.join_team_atomic(
    p_invite_code TEXT,
    p_student_email TEXT,
    p_student_name TEXT,
    p_student_roll_no TEXT DEFAULT '',
    p_department TEXT DEFAULT 'Engineering',
    p_year_of_study INT DEFAULT 2026
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_clean_code TEXT;
    v_clean_email TEXT;
    v_clean_roll TEXT;
    v_clean_name TEXT;
    v_team RECORD;
    v_event RECORD;
    v_current_count INT;
    v_max_capacity INT;
    v_conflict_team_name TEXT;
    v_new_member RECORD;
    v_team_members JSONB;
BEGIN
    v_clean_code := upper(trim(p_invite_code));
    v_clean_email := lower(trim(p_student_email));
    v_clean_roll := upper(trim(COALESCE(p_student_roll_no, '')));
    v_clean_name := trim(COALESCE(p_student_name, ''));

    IF v_clean_email IS NULL OR v_clean_email = '' THEN
        RETURN jsonb_build_object('success', false, 'status', 401, 'error', 'Authentication required. No valid student email identified.');
    END IF;

    IF v_clean_code IS NULL OR length(v_clean_code) < 3 THEN
        RETURN jsonb_build_object('success', false, 'status', 422, 'error', 'Invalid invite code format.');
    END IF;

    -- 1. Lock team row FOR UPDATE to serialize concurrent join attempts on this team
    SELECT * INTO v_team
    FROM public.event_teams
    WHERE upper(trim(invite_code)) = v_clean_code
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'status', 404, 'error', 'No active team found with invite code "' || v_clean_code || '".');
    END IF;

    -- 2. Transaction Advisory Lock on (event_id, student_email)
    -- Serializes concurrent requests by the same student across DIFFERENT teams in the same event
    PERFORM pg_advisory_xact_lock(hashtext(v_team.event_id || '::email::' || v_clean_email));

    IF v_clean_roll != '' AND v_clean_roll != '2026' THEN
        PERFORM pg_advisory_xact_lock(hashtext(v_team.event_id || '::roll::' || v_clean_roll));
    END IF;

    -- 3. Verify Event Lifecycle and Status
    SELECT * INTO v_event
    FROM public.events
    WHERE id::text = v_team.event_id OR slug = v_team.event_id;

    IF FOUND THEN
        IF v_event.status IN ('Cancelled', 'Draft') THEN
            RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'Event is not open for registrations or team updates.');
        END IF;
        IF v_event.end_time < NOW() THEN
            RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'Event has already concluded. Rosters are locked.');
        END IF;
        IF v_event.registration_open IS FALSE OR (v_event.registration_deadline IS NOT NULL AND v_event.registration_deadline < NOW()) THEN
            RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'Registrations and roster modifications for this event are closed.');
        END IF;
    END IF;

    IF v_team.status IN ('Cancelled', 'Disqualified') THEN
        RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'This team is ' || lower(v_team.status) || ' and cannot accept new members.');
    END IF;

    -- 4. Duplicate Checks on THIS Team
    IF lower(v_team.lead_email) = v_clean_email THEN
        RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'You are already registered as the leader of team "' || v_team.team_name || '".');
    END IF;

    IF EXISTS (SELECT 1 FROM public.event_members WHERE team_id = v_team.id AND lower(email) = v_clean_email) THEN
        RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'You have already joined team "' || v_team.team_name || '".');
    END IF;

    IF v_clean_roll != '' AND v_clean_roll != '2026' THEN
        IF upper(trim(v_team.lead_roll_no)) = v_clean_roll THEN
            RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'Roll number ' || v_clean_roll || ' is already registered by the team leader.');
        END IF;
        IF EXISTS (SELECT 1 FROM public.event_members WHERE team_id = v_team.id AND upper(trim(roll_no)) = v_clean_roll) THEN
            RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'Roll number ' || v_clean_roll || ' is already registered on team "' || v_team.team_name || '".');
        END IF;
    END IF;

    -- 5. Cross-Team Duplicate Check: Student cannot belong to multiple teams for the SAME event
    -- Protected against concurrency by the pg_advisory_xact_lock acquired in step 2
    SELECT t.team_name INTO v_conflict_team_name
    FROM public.event_members m
    JOIN public.event_teams t ON m.team_id = t.id
    WHERE t.event_id = v_team.event_id
      AND t.id != v_team.id
      AND lower(m.email) = v_clean_email
    LIMIT 1;

    IF FOUND THEN
        RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'You are already registered for this event with team "' || v_conflict_team_name || '". A student cannot belong to multiple teams for the same event.');
    END IF;

    SELECT team_name INTO v_conflict_team_name
    FROM public.event_teams
    WHERE event_id = v_team.event_id
      AND id != v_team.id
      AND lower(lead_email) = v_clean_email
    LIMIT 1;

    IF FOUND THEN
        RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'You are already the leader of team "' || v_conflict_team_name || '" for this event.');
    END IF;

    -- 6. Capacity Validation under the FOR UPDATE lock
    SELECT COUNT(*) INTO v_current_count
    FROM public.event_members
    WHERE team_id = v_team.id;

    IF NOT EXISTS (SELECT 1 FROM public.event_members WHERE team_id = v_team.id AND lower(email) = lower(v_team.lead_email)) THEN
        v_current_count := v_current_count + 1;
    END IF;

    v_max_capacity := COALESCE(v_event.max_team_size, 4);

    IF v_current_count >= v_max_capacity THEN
        RETURN jsonb_build_object('success', false, 'status', 400, 'error', 'Team "' || v_team.team_name || '" has reached maximum capacity (' || v_max_capacity || '/' || v_max_capacity || ' members).');
    END IF;

    -- 7. Atomic Insert
    INSERT INTO public.event_members (
        team_id,
        full_name,
        email,
        roll_no,
        department,
        year_of_study
    )
    VALUES (
        v_team.id,
        CASE WHEN v_clean_name = '' THEN split_part(v_clean_email, '@', 1) ELSE v_clean_name END,
        v_clean_email,
        CASE WHEN v_clean_roll = '' THEN '2026' ELSE v_clean_roll END,
        COALESCE(p_department, 'Engineering'),
        COALESCE(p_year_of_study, 2026)
    )
    RETURNING * INTO v_new_member;

    -- Aggregate updated roster for client sync
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', m.id,
            'name', m.full_name,
            'email', m.email,
            'rollNo', m.roll_no,
            'department', m.department,
            'yearOfStudy', m.year_of_study
        )
    ) INTO v_team_members
    FROM public.event_members m
    WHERE m.team_id = v_team.id;

    RETURN jsonb_build_object(
        'success', true,
        'status', 200,
        'message', 'Successfully joined ' || v_team.team_name || '! Your digital delegate pass is active.',
        'team', jsonb_build_object(
            'id', v_team.id,
            'eventId', v_team.event_id,
            'eventName', v_team.event_name,
            'teamName', v_team.team_name,
            'inviteCode', v_team.invite_code,
            'track', v_team.track,
            'leadName', v_team.lead_name,
            'leadEmail', v_team.lead_email,
            'leadRollNo', v_team.lead_roll_no,
            'qrToken', v_team.qr_token,
            'checkedIn', v_team.checked_in,
            'createdAt', v_team.created_at,
            'members', COALESCE(v_team_members, '[]'::jsonb)
        ),
        'member', jsonb_build_object(
            'id', v_new_member.id,
            'fullName', v_new_member.full_name,
            'email', v_new_member.email,
            'rollNo', v_new_member.roll_no,
            'department', v_new_member.department,
            'yearOfStudy', v_new_member.year_of_study
        )
    );
END;
$$;

REVOKE ALL ON FUNCTION public.join_team_atomic(TEXT, TEXT, TEXT, TEXT, TEXT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.join_team_atomic(TEXT, TEXT, TEXT, TEXT, TEXT, INT) TO service_role;


-- ------------------------------------------------------------------------------
-- 5. COMPOUND UNIQUE CONSTRAINTS (IDEMPOTENT INDEXES)
-- ------------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS idx_event_members_team_unique_email
    ON public.event_members (team_id, lower(email))
    WHERE email IS NOT NULL AND trim(email) != '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_event_members_team_unique_roll_no
    ON public.event_members (team_id, upper(roll_no))
    WHERE roll_no IS NOT NULL AND trim(roll_no) != '' AND roll_no != '2026';
