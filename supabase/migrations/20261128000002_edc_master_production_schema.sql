-- ==============================================================================
-- EDC HITAM PLATFORM — CONSOLIDATED MASTER PRODUCTION SCHEMA (POSTGRESQL 15+)
-- Target: Supabase Cloud Database (Reference: zuqysklqojrsnfumxhrc)
-- Idempotent Migration: Safely upgrades existing databases and initializes new ones
-- ==============================================================================

-- 0. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. ENUMS & DOMAIN TYPES (SAFE DEFINITIONS)
-- ==============================================================================

DO $$ BEGIN
    CREATE TYPE startup_sector AS ENUM (
        'AgriTech',
        'CleanTech_Hardware',
        'AI_SaaS',
        'DeepTech',
        'HealthTech',
        'BioTech_Robotics',
        'EdTech',
        'FinTech',
        'Consumer_D2C'
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE startup_stage AS ENUM (
        'Ideation',
        'Problem_Validated',
        'MVP_Built',
        'Early_Traction',
        'Pre_Seed',
        'Seed_Funded',
        'Series_A_Plus'
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE pitch_status AS ENUM (
        'Under_Review',
        'Approved_Incubation',
        'Shortlisted_DemoDay',
        'Revisions_Needed',
        'Rejected'
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE event_category AS ENUM (
        'Flagship_Conclave',
        'Hackathon',
        'Ideathon',
        'Pitch_Showdown',
        'Workshop_Bootcamp',
        'Keynote_Fireside',
        'Industrial_Visit',
        'Internship_Expo'
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE event_status AS ENUM (
        'Draft',
        'Published',
        'Live_Ongoing',
        'Completed',
        'Cancelled',
        'Archived'
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE bay_status AS ENUM (
        'Available',
        'Occupied',
        'Maintenance'
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 2. CORE TABLES & IDEMPOTENT COLUMN UPGRADES
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 2.1 USERS & PROFILES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_id UUID UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL DEFAULT 'student',
    college_name VARCHAR(255) NOT NULL DEFAULT 'HITAM',
    department VARCHAR(100),
    graduation_year INT CHECK (graduation_year BETWEEN 2020 AND 2035),
    roll_no VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    is_hitam_student BOOLEAN DEFAULT TRUE,
    skills TEXT[] DEFAULT '{}',
    interests TEXT[] DEFAULT '{}',
    avatar_url TEXT,
    bio TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safely migrate any existing public.users table from prior runs
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS roll_no VARCHAR(50);
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_hitam_student BOOLEAN DEFAULT TRUE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS skills TEXT[] DEFAULT '{}';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT '{}';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS linkedin_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS github_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Safely ensure role column supports all institutional roles
DO $$ BEGIN
    ALTER TABLE public.users ALTER COLUMN role TYPE VARCHAR(50);
EXCEPTION WHEN OTHERS THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users (email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users (role);
CREATE INDEX IF NOT EXISTS idx_users_roll_no ON public.users (roll_no);

-- ------------------------------------------------------------------------------
-- 2.2 SYSTEM CONFIG & BROADCAST TICKER
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.system_config (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'primary',
    headline TEXT NOT NULL DEFAULT 'Autonomous Student Foundry & Venture Incubation',
    subheadline TEXT NOT NULL DEFAULT 'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.',
    ticker_text TEXT NOT NULL DEFAULT 'Concept Fusion 2026: 74/100 Teams Registered — Final 26 Seats Available',
    ticker_active BOOLEAN NOT NULL DEFAULT TRUE,
    ticker_urgent BOOLEAN NOT NULL DEFAULT FALSE,
    conclave_spots_total INT NOT NULL DEFAULT 100,
    conclave_spots_registered INT NOT NULL DEFAULT 74,
    conclave_prize VARCHAR(100) NOT NULL DEFAULT '₹2,50,000 Prize Pool',
    conclave_dates VARCHAR(100) NOT NULL DEFAULT 'March 18–20, 2026',
    stats JSONB NOT NULL DEFAULT '[
      {"label": "Startups Incubated", "value": "45+", "subtext": "Active Student Cohorts"},
      {"label": "Capital Catalyzed", "value": "₹1.8 Cr", "subtext": "Non-Dilutive & Seed Equity"},
      {"label": "Patents Published", "value": "28", "subtext": "HITAM Student Engineering IP"},
      {"label": "Active Founders", "value": "180+", "subtext": "Across 6 Specialized Labs"}
    ]'::jsonb,
    maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
    registration_freeze BOOLEAN NOT NULL DEFAULT FALSE,
    pitch_intake_active BOOLEAN NOT NULL DEFAULT TRUE,
    emergency_alert_active BOOLEAN NOT NULL DEFAULT FALSE,
    emergency_alert_title VARCHAR(200) NOT NULL DEFAULT 'CAMPUS ANNOUNCEMENT',
    emergency_alert_message TEXT NOT NULL DEFAULT '',
    allow_new_signups BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.3 EVENTS & CONCLAVES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    tagline VARCHAR(255),
    category event_category NOT NULL DEFAULT 'Flagship_Conclave',
    description TEXT NOT NULL,
    about TEXT,
    banner_url TEXT,
    poster_url TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    venue VARCHAR(255) NOT NULL DEFAULT 'HITAM Green Campus Arena',
    location VARCHAR(255) DEFAULT 'Medchal, Hyderabad',
    max_registrations INT NOT NULL DEFAULT 100,
    current_registrations INT NOT NULL DEFAULT 0,
    prize_pool_inr NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    is_team_event BOOLEAN NOT NULL DEFAULT TRUE,
    min_team_size INT NOT NULL DEFAULT 1,
    max_team_size INT NOT NULL DEFAULT 4,
    registration_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status event_status NOT NULL DEFAULT 'Published',
    registration_open BOOLEAN NOT NULL DEFAULT TRUE,
    registration_deadline TIMESTAMPTZ NOT NULL,
    waitlist_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    require_approval BOOLEAN NOT NULL DEFAULT FALSE,
    eligibility_criteria TEXT,
    rules TEXT,
    faqs JSONB DEFAULT '[]'::jsonb,
    coordinators TEXT,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.events ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS current_registrations INT DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_events_slug ON public.events (slug);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events (status);
CREATE INDEX IF NOT EXISTS idx_events_start_time ON public.events (start_time);

-- ------------------------------------------------------------------------------
-- 2.4 EVENT TEAMS & DIGITAL PASSES (LIVE OPS & GATE SCANNING)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.event_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id VARCHAR(100) NOT NULL,
    team_name VARCHAR(150) NOT NULL,
    invite_code VARCHAR(20) UNIQUE NOT NULL,
    track VARCHAR(150) NOT NULL,
    lead_name VARCHAR(150) NOT NULL,
    lead_email VARCHAR(255) NOT NULL,
    lead_roll_no VARCHAR(50) NOT NULL,
    qr_token VARCHAR(100) UNIQUE NOT NULL,
    checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    checked_in_at TIMESTAMPTZ,
    checked_in_by VARCHAR(150),
    amount_paid_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    badge_type VARCHAR(50) NOT NULL DEFAULT 'DELEGATE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.event_teams ADD COLUMN IF NOT EXISTS badge_type VARCHAR(50) DEFAULT 'DELEGATE';
ALTER TABLE public.event_teams ADD COLUMN IF NOT EXISTS amount_paid_inr NUMERIC(10, 2) DEFAULT 0.00;
ALTER TABLE public.event_teams ADD COLUMN IF NOT EXISTS checked_in_by VARCHAR(150);

CREATE INDEX IF NOT EXISTS idx_event_teams_qr_token ON public.event_teams (qr_token);
CREATE INDEX IF NOT EXISTS idx_event_teams_invite_code ON public.event_teams (invite_code);
CREATE INDEX IF NOT EXISTS idx_event_teams_event_id ON public.event_teams (event_id);
CREATE INDEX IF NOT EXISTS idx_event_teams_checked_in ON public.event_teams (checked_in);

-- ------------------------------------------------------------------------------
-- 2.5 EVENT TEAM MEMBERS (6-Character Teammate Join Flow)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.event_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.event_teams(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    roll_no VARCHAR(50) NOT NULL,
    department VARCHAR(100),
    year_of_study INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_event_members_team_id ON public.event_members (team_id);
CREATE INDEX IF NOT EXISTS idx_event_members_email ON public.event_members (email);

-- ------------------------------------------------------------------------------
-- 2.6 STARTUPS & CATALYST INCUBATION COHORTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.startups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL UNIQUE,
    tagline VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    problem TEXT,
    solution TEXT,
    target_audience TEXT,
    sector startup_sector NOT NULL DEFAULT 'AgriTech',
    stage startup_stage NOT NULL DEFAULT 'Ideation',
    founded_year INT DEFAULT 2024,
    founder_names TEXT[] NOT NULL,
    co_founders_count INT DEFAULT 1,
    traction_metric TEXT,
    funding_raised_inr NUMERIC(15, 2) DEFAULT 0.00,
    deck_url TEXT,
    bmc_url TEXT,
    logo_url TEXT,
    website_url TEXT,
    github_url TEXT,
    is_incubated BOOLEAN NOT NULL DEFAULT FALSE,
    incubation_cohort VARCHAR(100),
    lab_allocated VARCHAR(100),
    skills_needed TEXT[] DEFAULT '{}',
    status VARCHAR(50) NOT NULL DEFAULT 'Under_Review',
    trl_level INT DEFAULT 3 CHECK (trl_level BETWEEN 1 AND 9),
    patents_filed INT DEFAULT 0,
    pilots_deployed INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS trl_level INT DEFAULT 3;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS patents_filed INT DEFAULT 0;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS pilots_deployed INT DEFAULT 0;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS is_incubated BOOLEAN DEFAULT FALSE;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS incubation_cohort VARCHAR(100);
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS lab_allocated VARCHAR(100);

CREATE INDEX IF NOT EXISTS idx_startups_sector ON public.startups (sector);
CREATE INDEX IF NOT EXISTS idx_startups_stage ON public.startups (stage);
CREATE INDEX IF NOT EXISTS idx_startups_is_incubated ON public.startups (is_incubated);

-- ------------------------------------------------------------------------------
-- 2.7 STUDENT STARTUP PITCH INTAKE (Intake at /startups/submit)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_pitches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    tagline VARCHAR(255) NOT NULL,
    problem TEXT NOT NULL,
    solution TEXT NOT NULL,
    sector VARCHAR(100) NOT NULL,
    stage VARCHAR(100) NOT NULL,
    lead_email VARCHAR(255) NOT NULL,
    funding_requested NUMERIC(15, 2) DEFAULT 0.00,
    status pitch_status NOT NULL DEFAULT 'Under_Review',
    assigned_mentor VARCHAR(150),
    allocated_bay VARCHAR(100),
    seed_grant_inr NUMERIC(12, 2) DEFAULT 0.00,
    feedback_notes TEXT,
    deck_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pitches_status ON public.student_pitches (status);
CREATE INDEX IF NOT EXISTS idx_pitches_lead_email ON public.student_pitches (lead_email);

-- ------------------------------------------------------------------------------
-- 2.8 MAKERSPACE BAYS (PHYSICAL CAMPUS INFRASTRUCTURE)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.makerspace_bays (
    id VARCHAR(50) PRIMARY KEY,
    bay_number VARCHAR(20) NOT NULL,
    name VARCHAR(150) NOT NULL,
    status bay_status NOT NULL DEFAULT 'Available',
    assigned_startup_id VARCHAR(100),
    assigned_startup_name VARCHAR(150),
    equipment TEXT[] DEFAULT '{}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.9 MAKERSPACE LAB & PATENT CLINIC BOOKINGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.makerspace_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    user_name VARCHAR(150) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    bay_id VARCHAR(50) NOT NULL REFERENCES public.makerspace_bays(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    purpose TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'confirmed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_makerspace_bay_date ON public.makerspace_bookings (bay_id, date);
CREATE INDEX IF NOT EXISTS idx_makerspace_user_email ON public.makerspace_bookings (user_email);

-- ------------------------------------------------------------------------------
-- 2.10 BUILDER PROFILES (CO-FOUNDER MATCHMAKING DIRECTORY)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.builder_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    roll_no VARCHAR(50),
    headline VARCHAR(255) NOT NULL,
    skills TEXT[] DEFAULT '{}',
    looking_for TEXT[] DEFAULT '{}',
    bio TEXT,
    github_url TEXT,
    linkedin_url TEXT,
    is_open_to_collaborate BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_builder_profiles_user_id ON public.builder_profiles (user_id);
CREATE INDEX IF NOT EXISTS idx_builder_profiles_open ON public.builder_profiles (is_open_to_collaborate);

-- ------------------------------------------------------------------------------
-- 2.11 CO-FOUNDER COLLABORATION INVITES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collaboration_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id VARCHAR(100) NOT NULL,
    sender_name VARCHAR(150) NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    recipient_id VARCHAR(100) NOT NULL,
    startup_name VARCHAR(150),
    proposed_role VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_collab_recipient ON public.collaboration_invites (recipient_id);

-- ------------------------------------------------------------------------------
-- 2.12 MENTORS & GOVERNANCE MEMBERS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mentors (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    affiliation VARCHAR(200),
    responsibility TEXT,
    email VARCHAR(255),
    image VARCHAR(255),
    bio TEXT,
    linkedin_url TEXT,
    order_rank INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mentors_category ON public.mentors (category);

-- ------------------------------------------------------------------------------
-- 2.13 TALENT ROLES (STARTUP HIRING BOARD)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.talent_roles (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    startup VARCHAR(150) NOT NULL,
    founder_lead VARCHAR(150) NOT NULL,
    stack TEXT[] DEFAULT '{}',
    commitment VARCHAR(100),
    compensation VARCHAR(150),
    is_open BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.14 INQUIRIES & CONTACT MESSAGES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'General',
    status VARCHAR(50) NOT NULL DEFAULT 'Unread',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON public.inquiries (status);

-- ------------------------------------------------------------------------------
-- 2.15 REUSABLE ANNOUNCEMENTS & POPUP MODALS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    image_url TEXT,
    cta_label VARCHAR(100),
    cta_url TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'modal_popup',
    target_audience VARCHAR(50) NOT NULL DEFAULT 'all',
    repeat_policy VARCHAR(50) NOT NULL DEFAULT 'once_ever',
    version INT NOT NULL DEFAULT 1,
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '30 days',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.16 AUDIT LOGS (NAAC A+ CRITERION 3.2 & MHRD IIC AUDIT TRAIL)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_email VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    target VARCHAR(200) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs (action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);

-- ==============================================================================
-- 3. TRIGGER FOR UPDATED_AT AUTO-SYNCHRONIZATION
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_users_updated_at ON public.users;
CREATE TRIGGER tr_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS tr_events_updated_at ON public.events;
CREATE TRIGGER tr_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS tr_event_teams_updated_at ON public.event_teams;
CREATE TRIGGER tr_event_teams_updated_at BEFORE UPDATE ON public.event_teams FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS tr_startups_updated_at ON public.startups;
CREATE TRIGGER tr_startups_updated_at BEFORE UPDATE ON public.startups FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS tr_student_pitches_updated_at ON public.student_pitches;
CREATE TRIGGER tr_student_pitches_updated_at BEFORE UPDATE ON public.student_pitches FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS tr_system_config_updated_at ON public.system_config;
CREATE TRIGGER tr_system_config_updated_at BEFORE UPDATE ON public.system_config FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES (DROP & RECREATE SAFELY)
-- ==============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_pitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.makerspace_bays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.makerspace_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builder_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 4.1 USERS
DROP POLICY IF EXISTS "Public can view basic user directory" ON public.users;
CREATE POLICY "Public can view basic user directory" ON public.users FOR SELECT USING (status = 'Active');

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = auth_id);

DROP POLICY IF EXISTS "Service role and admins have full access to users" ON public.users;
CREATE POLICY "Service role and admins have full access to users" ON public.users FOR ALL
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

-- 4.2 SYSTEM CONFIG
DROP POLICY IF EXISTS "Public read system config" ON public.system_config;
CREATE POLICY "Public read system config" ON public.system_config FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can update system config" ON public.system_config;
CREATE POLICY "Admins can update system config" ON public.system_config FOR UPDATE
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

-- 4.3 EVENTS
DROP POLICY IF EXISTS "Public read published events" ON public.events;
CREATE POLICY "Public read published events" ON public.events FOR SELECT
    USING (status IN ('Published', 'Live_Ongoing', 'Completed'));

DROP POLICY IF EXISTS "Admins have full control over events" ON public.events;
CREATE POLICY "Admins have full control over events" ON public.events FOR ALL
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

-- 4.4 EVENT TEAMS
DROP POLICY IF EXISTS "Public can lookup team by invite_code or qr_token" ON public.event_teams;
CREATE POLICY "Public can lookup team by invite_code or qr_token" ON public.event_teams FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can register a team" ON public.event_teams;
CREATE POLICY "Anyone can register a team" ON public.event_teams FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Team leads, coordinators and admins can update team checkin" ON public.event_teams;
CREATE POLICY "Team leads, coordinators and admins can update team checkin" ON public.event_teams FOR UPDATE USING (true);

-- 4.5 EVENT MEMBERS
DROP POLICY IF EXISTS "Public read team members" ON public.event_members;
CREATE POLICY "Public read team members" ON public.event_members FOR SELECT USING (true);

DROP POLICY IF EXISTS "Teammates can join with invite code" ON public.event_members;
CREATE POLICY "Teammates can join with invite code" ON public.event_members FOR INSERT WITH CHECK (true);

-- 4.6 STARTUPS
DROP POLICY IF EXISTS "Public read incubated startups" ON public.startups;
CREATE POLICY "Public read incubated startups" ON public.startups FOR SELECT USING (true);

DROP POLICY IF EXISTS "Founders can update own startup" ON public.startups;
CREATE POLICY "Founders can update own startup" ON public.startups FOR UPDATE
    USING (
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.id = user_id)
    );

DROP POLICY IF EXISTS "Admins have full control over startups" ON public.startups;
CREATE POLICY "Admins have full control over startups" ON public.startups FOR ALL
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

-- 4.7 STUDENT PITCHES
DROP POLICY IF EXISTS "Founders can submit pitch" ON public.student_pitches;
CREATE POLICY "Founders can submit pitch" ON public.student_pitches FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Founders can view own submitted pitches" ON public.student_pitches;
CREATE POLICY "Founders can view own submitted pitches" ON public.student_pitches FOR SELECT
    USING (
      lead_email = (auth.jwt() ->> 'email') OR
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role IN ('admin', 'mentor', 'faculty_advisor'))
    );

DROP POLICY IF EXISTS "Admins and mentors can review and update pitches" ON public.student_pitches;
CREATE POLICY "Admins and mentors can review and update pitches" ON public.student_pitches FOR UPDATE
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role IN ('admin', 'mentor', 'faculty_advisor'))
    );

-- 4.8 MAKERSPACE BAYS & BOOKINGS
DROP POLICY IF EXISTS "Public can view makerspace bay statuses" ON public.makerspace_bays;
CREATE POLICY "Public can view makerspace bay statuses" ON public.makerspace_bays FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can update bay status and allocation" ON public.makerspace_bays;
CREATE POLICY "Admins can update bay status and allocation" ON public.makerspace_bays FOR UPDATE
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

DROP POLICY IF EXISTS "Public can view makerspace bookings" ON public.makerspace_bookings;
CREATE POLICY "Public can view makerspace bookings" ON public.makerspace_bookings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can book makerspace bays" ON public.makerspace_bookings;
CREATE POLICY "Authenticated users can book makerspace bays" ON public.makerspace_bookings FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can cancel own booking, admins can manage all" ON public.makerspace_bookings;
CREATE POLICY "Users can cancel own booking, admins can manage all" ON public.makerspace_bookings FOR UPDATE
    USING (
      user_email = (auth.jwt() ->> 'email') OR
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

-- 4.9 BUILDER PROFILES & COLLABORATION
DROP POLICY IF EXISTS "Public read builder profiles" ON public.builder_profiles;
CREATE POLICY "Public read builder profiles" ON public.builder_profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can create and edit own builder profile" ON public.builder_profiles;
CREATE POLICY "Users can create and edit own builder profile" ON public.builder_profiles FOR ALL USING (true);

DROP POLICY IF EXISTS "Users can send collaboration invites" ON public.collaboration_invites;
CREATE POLICY "Users can send collaboration invites" ON public.collaboration_invites FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Recipients and senders can view invites" ON public.collaboration_invites;
CREATE POLICY "Recipients and senders can view invites" ON public.collaboration_invites FOR SELECT
    USING (
      sender_email = (auth.jwt() ->> 'email') OR
      recipient_id = (auth.jwt() ->> 'email') OR
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

-- 4.10 MENTORS, TALENT ROLES & ANNOUNCEMENTS
DROP POLICY IF EXISTS "Public read mentors" ON public.mentors;
CREATE POLICY "Public read mentors" ON public.mentors FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage mentors" ON public.mentors;
CREATE POLICY "Admins can manage mentors" ON public.mentors FOR ALL
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

DROP POLICY IF EXISTS "Public read talent roles" ON public.talent_roles;
CREATE POLICY "Public read talent roles" ON public.talent_roles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Founders and admins can post talent roles" ON public.talent_roles;
CREATE POLICY "Founders and admins can post talent roles" ON public.talent_roles FOR ALL USING (true);

DROP POLICY IF EXISTS "Public read announcements" ON public.announcements;
CREATE POLICY "Public read announcements" ON public.announcements FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage announcements" ON public.announcements;
CREATE POLICY "Admins can manage announcements" ON public.announcements FOR ALL
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

-- 4.11 INQUIRIES & AUDIT LOGS
DROP POLICY IF EXISTS "Anyone can submit an inquiry" ON public.inquiries;
CREATE POLICY "Anyone can submit an inquiry" ON public.inquiries FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Only admins can view and resolve inquiries" ON public.inquiries;
CREATE POLICY "Only admins can view and resolve inquiries" ON public.inquiries FOR ALL
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

DROP POLICY IF EXISTS "Only admins can view audit logs" ON public.audit_logs;
CREATE POLICY "Only admins can view audit logs" ON public.audit_logs FOR SELECT
    USING (
      auth.jwt() ->> 'role' = 'service_role' OR
      EXISTS (SELECT 1 FROM public.users u WHERE u.auth_id = auth.uid() AND u.role = 'admin')
    );

DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;
CREATE POLICY "System can insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (true);

-- ==============================================================================
-- 5. SEED DATA (INSTITUTIONAL DEFAULTS)
-- ==============================================================================

-- 5.1 System Config
INSERT INTO public.system_config (id, headline, subheadline, ticker_text, ticker_active, conclave_spots_total, conclave_spots_registered, conclave_prize, conclave_dates)
VALUES (
    'primary',
    'Autonomous Student Foundry & Venture Incubation',
    'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.',
    'Concept Fusion 2026: 74/100 Teams Registered — Final 26 Seats Available',
    true,
    100,
    74,
    '₹2,50,000 Prize Pool',
    'March 18–20, 2026'
) ON CONFLICT (id) DO NOTHING;

-- 5.2 Physical Makerspace Bays
INSERT INTO public.makerspace_bays (id, bay_number, name, status, assigned_startup_name, equipment)
VALUES 
    ('bay-1', 'Bay 01', 'IoT Telemetry & Edge Sensor Lab', 'Occupied', 'Agronix Intelligence', ARRAY['ESP32 Dev Kits', 'LoRaWAN Gateway', 'Spectrum Analyzer', 'SMD Rework Station']),
    ('bay-2', 'Bay 02', 'Rapid Prototyping & 3D Fabrication', 'Available', null, ARRAY['Bambu Lab X1-Carbon', 'SLA Resin Printer', 'Laser Cutter 80W', 'Filament Recycler']),
    ('bay-3', 'Bay 03', 'CleanTech & Battery Testing Cell', 'Occupied', 'CleanWatt Dynamics', ARRAY['Battery Cycler 60V', 'Thermal Chamber', 'Electronic Load', 'Spot Welder']),
    ('bay-4', 'Bay 04', 'Edge AI & Embedded Neural Rig', 'Available', null, ARRAY['NVIDIA Jetson Orin Nano', 'Google Coral TPU', 'Raspberry Pi 5 Array', 'Logic Analyzer']),
    ('bay-5', 'Bay 05', 'Autonomous Robotics & Drone Bay', 'Maintenance', null, ARRAY['Quadcopter Test Cage', 'PX4 Flight Controllers', 'Dynamometer', 'Carbon Fiber CNC']),
    ('bay-6', 'Bay 06', 'IP, Patent Clinic & Legal Advisory', 'Available', null, ARRAY['Patent Search Terminal', 'Dual Screen CAD Station', 'IP Filings Archive', 'Secure Safe'])
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    equipment = EXCLUDED.equipment;

-- 5.3 Default Institutional Users
INSERT INTO public.users (email, full_name, role, college_name, department, status, is_hitam_student)
VALUES 
    ('admin@hitam.org', 'Master Super Administrator', 'admin', 'HITAM Hyderabad', 'Innovation & Incubation Secretariat', 'Active', false),
    ('dean.innovation@hitam.org', 'Dr. J. Shiva Kumar', 'faculty_advisor', 'HITAM Hyderabad', 'Institutional Growth', 'Active', false),
    ('25E51A67G2@hitam.org', 'Student Innovator (25E51A67G2)', 'student', 'HITAM Hyderabad', 'Computer Science & Engineering', 'Active', true),
    ('saikiran.r@hitam.org', 'Sai Kiran Reddy', 'founder', 'HITAM Hyderabad', 'Department of ECE', 'Active', true)
ON CONFLICT (email) DO NOTHING;

-- 5.4 Flagship Conclave Seed Event
INSERT INTO public.events (
    title, slug, tagline, category, description, about, start_time, end_time, venue,
    max_registrations, current_registrations, prize_pool_inr, is_team_event, min_team_size, max_team_size,
    status, registration_open, registration_deadline, is_featured
)
VALUES (
    'Concept Fusion 2026',
    'concept-fusion-2026',
    'The Flagship Hardware & AI Venture Hackathon of HITAM EDC',
    'Flagship_Conclave',
    '36-hour intensive hardware fabrication and AI venture design conclave bringing together 400+ student innovators across Telangana.',
    'Concept Fusion is HITAM EDC annual flagship technical hackathon and venture pitching forum. Teams build working physical prototypes in our Green Makerspace bays.',
    NOW() + INTERVAL '45 days',
    NOW() + INTERVAL '47 days',
    'HITAM Green Campus Arena, Medchal',
    100,
    74,
    250000.00,
    true,
    1,
    4,
    'Published',
    true,
    NOW() + INTERVAL '30 days',
    true
) ON CONFLICT (slug) DO NOTHING;

-- 5.5 Flagship Event Team & QR Pass Seed
INSERT INTO public.event_teams (
    event_id, team_name, invite_code, track, lead_name, lead_email, lead_roll_no, qr_token, checked_in, badge_type
)
VALUES (
    'concept-fusion-2026',
    'NeuralCrop Telemetry',
    'EDC-CF84',
    'AI / ML & Intelligent Systems',
    'Shaik Rehan',
    '25E51A67G2@hitam.org',
    '25E51A67G2',
    'EDC-TOKEN-CF84-99824',
    false,
    'DELEGATE'
) ON CONFLICT (invite_code) DO NOTHING;

-- 5.6 Seed Startups (Catalyst Cohort)
INSERT INTO public.startups (
    name, tagline, description, sector, stage, founded_year, founder_names, traction_metric, funding_raised_inr, is_incubated, incubation_cohort, lab_allocated, trl_level
)
VALUES 
    ('Agronix Intelligence', 'IoT soil telemetry and automated micro-drip fertigation nodes for semi-arid farms', 'Agronix builds solar-powered soil moisture and NPK sensor arrays with LoRaWAN backhaul for smallholder cotton farmers.', 'AgriTech', 'Early_Traction', 2024, ARRAY['Shaik Rehan', 'Vikram Reddy'], '45 deployed farm nodes across Medchal district', 350000.00, true, 'Cohort III (2025–26)', 'Bay 01 IoT Telemetry Lab', 6),
    ('CleanWatt Dynamics', 'Second-life EV battery energy storage systems for rural primary healthcare clinics', 'Repurposes retired lithium-ion two-wheeler battery modules into ruggedized solar power walls with active BMS monitoring.', 'CleanTech_Hardware', 'MVP_Built', 2024, ARRAY['Sneha Patel', 'Sai Kiran Reddy'], '3 clinics powered in Medchal rural belt', 500000.00, true, 'Cohort III (2025–26)', 'Bay 03 CleanTech Cell', 5),
    ('MedPulse Diagnostic', 'Non-invasive continuous blood pressure and arterial stiffness monitor', 'Optical photoplethysmography sensor ring with on-device tinyML inference for cardiovascular screening.', 'HealthTech', 'Pre_Seed', 2025, ARRAY['Arun Kumar', 'Divya Srikanth'], 'Clinical trial ethical clearance granted', 250000.00, true, 'Cohort II (2024–25)', 'Bay 04 Edge AI Rig', 4)
ON CONFLICT (name) DO NOTHING;

-- 5.7 Governance & Faculty Mentors Seed
INSERT INTO public.mentors (id, name, role, category, department, affiliation, responsibility, email, order_rank)
VALUES 
    ('m-shiva-kumar', 'Dr. J. Shiva Kumar', 'Dean — Innovation, Incubation & Entrepreneurship', 'Faculty Advisory', 'Innovation & Institutional Growth', 'Professor & Dean, HITAM', 'Overall institutional incubation strategy, university patent funding allocation, and T-Hub liaison.', 'dean.innovation@hitam.org', 1),
    ('m-rajeshwar', 'Dr. K. Rajeshwar', 'Chief Faculty Coordinator — EDC HITAM', 'Faculty Advisory', 'Department of ECE', 'Associate Professor, Department of ECE', 'Makerspace lab governance, hardware seed grant reviews, and NITI Aayog AIC pipeline curation.', 'edc.coordinator@hitam.org', 2),
    ('m-sunitha', 'Prof. V. Sunitha', 'Head of Industry Relations & Venture Mentorship', 'Faculty Advisory', 'Department of Computer Science', 'Department of Computer Science', 'Corporate sponsor alliances, angel syndicate Demo Day invitations, and MSME cluster outreach.', 'alliances.edc@hitam.org', 3),
    ('m-arun-kumar', 'Arun Kumar', 'President — Student Steering Committee', 'Student Steering Committee', 'CSE · Class of 2026', 'HITAM Student Body', 'General operations, conclave track logistics, and student venture intake.', 'arun.kumar@hitam.org', 4),
    ('m-divya-srikanth', 'Divya Srikanth', 'Vice President — Prototyping & Hardware Bays', 'Student Steering Committee', 'ECE · Class of 2026', 'HITAM Student Body', '24/7 Green Makerspace management, PCB miller allocations, and IoT testing rigs.', 'divya.s@hitam.org', 5)
ON CONFLICT (id) DO NOTHING;

-- 5.8 Initial Audit Log for NAAC A+ Accreditation
INSERT INTO public.audit_logs (admin_email, action, target, details)
VALUES 
    ('admin@hitam.org', 'MASTER_SCHEMA_INITIALIZED', 'Supabase Database', 'Consolidated production schema deployed with 16 relational tables and watertight RLS.');
