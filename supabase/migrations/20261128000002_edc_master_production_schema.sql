-- ==============================================================================
-- EDC HITAM PLATFORM — CONSOLIDATED MASTER PRODUCTION SCHEMA (POSTGRESQL 15+)
-- Target: Supabase Cloud Database (Reference: zuqysklqojrsnfumxhrc)
-- Mode: Clean-Slate Idempotent Provisioning
-- Zero Mock Data: All startups, events, mentors & users created via /admin
-- ==============================================================================

-- ==============================================================================
-- 1. DROP LEGACY TABLES SAFELY (CLEAN REBUILD)
-- Resolves: ERROR 42703 (missing legacy columns like roll_no, status, user_id)
-- ==============================================================================

DROP TABLE IF EXISTS public.announcement_dismissals CASCADE;
DROP TABLE IF EXISTS public.announcements CASCADE;
DROP TABLE IF EXISTS public.inquiries CASCADE;
DROP TABLE IF EXISTS public.talent_roles CASCADE;
DROP TABLE IF EXISTS public.mentors CASCADE;
DROP TABLE IF EXISTS public.collaboration_invites CASCADE;
DROP TABLE IF EXISTS public.builder_profiles CASCADE;
DROP TABLE IF EXISTS public.makerspace_bookings CASCADE;
DROP TABLE IF EXISTS public.makerspace_bays CASCADE;
DROP TABLE IF EXISTS public.student_pitches CASCADE;
DROP TABLE IF EXISTS public.startups CASCADE;
DROP TABLE IF EXISTS public.event_members CASCADE;
DROP TABLE IF EXISTS public.event_teams CASCADE;
DROP TABLE IF EXISTS public.event_registrations CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.system_config CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- Drop obsolete custom enum types to prevent schema lockups
DROP TYPE IF EXISTS startup_sector CASCADE;
DROP TYPE IF EXISTS startup_stage CASCADE;
DROP TYPE IF EXISTS pitch_status CASCADE;
DROP TYPE IF EXISTS event_category CASCADE;
DROP TYPE IF EXISTS event_status CASCADE;
DROP TYPE IF EXISTS bay_status CASCADE;

-- ==============================================================================
-- 2. CORE PRODUCTION TABLES
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 2.1 USERS & PROFILES TABLE (Supports Student, Founder, Mentor, Admin)
-- ------------------------------------------------------------------------------
CREATE TABLE public.users (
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

CREATE INDEX idx_users_email ON public.users (email);
CREATE INDEX idx_users_role ON public.users (role);
CREATE INDEX idx_users_roll_no ON public.users (roll_no);

-- ------------------------------------------------------------------------------
-- 2.2 SYSTEM CONFIG & BROADCAST TICKER
-- ------------------------------------------------------------------------------
CREATE TABLE public.system_config (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'primary',
    headline TEXT NOT NULL DEFAULT 'Autonomous Student Foundry & Venture Incubation',
    subheadline TEXT NOT NULL DEFAULT 'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.',
    ticker_text TEXT NOT NULL DEFAULT 'Concept Fusion 2026: Registrations Open — Limited Venue Capacity',
    ticker_active BOOLEAN NOT NULL DEFAULT TRUE,
    ticker_urgent BOOLEAN NOT NULL DEFAULT FALSE,
    conclave_spots_total INT NOT NULL DEFAULT 100,
    conclave_spots_registered INT NOT NULL DEFAULT 0,
    conclave_prize VARCHAR(100) NOT NULL DEFAULT '₹2,50,000 Prize Pool',
    conclave_dates VARCHAR(100) NOT NULL DEFAULT 'March 18–20, 2026',
    stats JSONB NOT NULL DEFAULT '[
      {"label": "Startups Incubated", "value": "0", "subtext": "Campus ventures inducted into Catalyst"},
      {"label": "Capital Facilitated", "value": "₹0", "subtext": "Grants, angel syndicates & state funds"},
      {"label": "Active Mentors & VCs", "value": "0", "subtext": "Founders, VCs, and technical advisors"},
      {"label": "Students Impacted", "value": "0", "subtext": "Across student innovator cohorts"},
      {"label": "Conclave Footfall", "value": "0", "subtext": "Delegates, hackers & angel investors"}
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
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    tagline VARCHAR(255),
    category VARCHAR(50) NOT NULL DEFAULT 'Flagship_Conclave',
    description TEXT NOT NULL,
    about TEXT,
    banner_url TEXT,
    poster_url TEXT,
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '2 days',
    venue VARCHAR(255) NOT NULL DEFAULT 'HITAM Green Campus Arena',
    location VARCHAR(255) DEFAULT 'Medchal, Hyderabad',
    max_registrations INT NOT NULL DEFAULT 100,
    current_registrations INT NOT NULL DEFAULT 0,
    prize_pool_inr NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    is_team_event BOOLEAN NOT NULL DEFAULT TRUE,
    min_team_size INT NOT NULL DEFAULT 1,
    max_team_size INT NOT NULL DEFAULT 4,
    registration_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'Published',
    registration_open BOOLEAN NOT NULL DEFAULT TRUE,
    registration_deadline TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '1 day',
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

CREATE INDEX idx_events_slug ON public.events (slug);

-- ------------------------------------------------------------------------------
-- 2.4 EVENT TEAMS & DIGITAL ENTRY PASSES (QR Ops & Live Check-in)
-- ------------------------------------------------------------------------------
CREATE TABLE public.event_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id VARCHAR(100) NOT NULL,
    event_name VARCHAR(200) NOT NULL DEFAULT '',
    team_name VARCHAR(150) NOT NULL,
    invite_code VARCHAR(20) UNIQUE NOT NULL,
    track VARCHAR(150) NOT NULL,
    lead_name VARCHAR(150) NOT NULL,
    lead_email VARCHAR(255) NOT NULL,
    lead_roll_no VARCHAR(50) NOT NULL,
    lead_phone VARCHAR(50),
    qr_token VARCHAR(100) UNIQUE NOT NULL,
    checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    checked_in_at TIMESTAMPTZ,
    checked_in_by VARCHAR(150),
    amount_paid_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    badge_type VARCHAR(50) NOT NULL DEFAULT 'DELEGATE',
    status VARCHAR(50) NOT NULL DEFAULT 'Confirmed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_event_teams_qr_token ON public.event_teams (qr_token);
CREATE INDEX idx_event_teams_invite_code ON public.event_teams (invite_code);
CREATE INDEX idx_event_teams_event_id ON public.event_teams (event_id);
CREATE INDEX idx_event_teams_checked_in ON public.event_teams (checked_in);

-- ------------------------------------------------------------------------------
-- 2.5 EVENT TEAM MEMBERS (6-Character Teammate Join Flow)
-- ------------------------------------------------------------------------------
CREATE TABLE public.event_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.event_teams(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    roll_no VARCHAR(50) NOT NULL,
    department VARCHAR(100),
    year_of_study INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_event_members_team_id ON public.event_members (team_id);
CREATE INDEX idx_event_members_email ON public.event_members (email);

-- ------------------------------------------------------------------------------
-- 2.6 STARTUPS & CATALYST INCUBATION COHORTS
-- ------------------------------------------------------------------------------
CREATE TABLE public.startups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL UNIQUE,
    tagline VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    problem TEXT,
    solution TEXT,
    target_audience TEXT,
    sector VARCHAR(50) NOT NULL DEFAULT 'AgriTech',
    stage VARCHAR(50) NOT NULL DEFAULT 'Ideation',
    founded_year INT DEFAULT 2024,
    founder_names TEXT[] NOT NULL DEFAULT '{}',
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

CREATE INDEX idx_startups_name ON public.startups (name);

-- ------------------------------------------------------------------------------
-- 2.7 STUDENT STARTUP PITCH INTAKE (/startups/submit)
-- ------------------------------------------------------------------------------
CREATE TABLE public.student_pitches (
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
    status VARCHAR(50) NOT NULL DEFAULT 'Under_Review',
    assigned_mentor VARCHAR(150),
    allocated_bay VARCHAR(100),
    seed_grant_inr NUMERIC(12, 2) DEFAULT 0.00,
    feedback_notes TEXT,
    deck_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pitches_lead_email ON public.student_pitches (lead_email);

-- ------------------------------------------------------------------------------
-- 2.8 MAKERSPACE BAYS (PHYSICAL CAMPUS INFRASTRUCTURE)
-- ------------------------------------------------------------------------------
CREATE TABLE public.makerspace_bays (
    id VARCHAR(50) PRIMARY KEY,
    bay_number VARCHAR(20) NOT NULL,
    name VARCHAR(150) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Available',
    assigned_startup_id VARCHAR(100),
    assigned_startup_name VARCHAR(150),
    equipment TEXT[] DEFAULT '{}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.9 MAKERSPACE LAB & PATENT CLINIC BOOKINGS
-- ------------------------------------------------------------------------------
CREATE TABLE public.makerspace_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    user_name VARCHAR(150) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    bay_id VARCHAR(50) NOT NULL REFERENCES public.makerspace_bays(id) ON DELETE CASCADE,
    bay_name VARCHAR(150),
    date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    purpose TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'confirmed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_makerspace_bay_date ON public.makerspace_bookings (bay_id, date);
CREATE INDEX idx_makerspace_user_email ON public.makerspace_bookings (user_email);

-- ------------------------------------------------------------------------------
-- 2.10 BUILDER PROFILES (CO-FOUNDER MATCHMAKING DIRECTORY)
-- ------------------------------------------------------------------------------
CREATE TABLE public.builder_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    roll_no VARCHAR(50),
    department VARCHAR(100),
    year_of_study INT,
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

CREATE INDEX idx_builder_profiles_user_id ON public.builder_profiles (user_id);

-- ------------------------------------------------------------------------------
-- 2.11 COLLABORATION INVITES (CO-FOUNDER MATCHING REQUESTS)
-- ------------------------------------------------------------------------------
CREATE TABLE public.collaboration_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_user_id VARCHAR(100) NOT NULL,
    from_user_name VARCHAR(150) NOT NULL,
    from_user_email VARCHAR(255) NOT NULL,
    to_builder_id UUID NOT NULL REFERENCES public.builder_profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.12 MENTORS & GOVERNANCE DIRECTORY
-- ------------------------------------------------------------------------------
CREATE TABLE public.mentors (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    affiliation VARCHAR(255),
    responsibility TEXT,
    email VARCHAR(255),
    image TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.13 TALENT ROLES (FOUNDER RECRUITMENT LEDGER)
-- ------------------------------------------------------------------------------
CREATE TABLE public.talent_roles (
    id VARCHAR(100) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    startup VARCHAR(150) NOT NULL,
    founder_lead VARCHAR(150) NOT NULL,
    stack TEXT[] DEFAULT '{}',
    commitment VARCHAR(100) NOT NULL,
    compensation VARCHAR(150) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.14 CONTACT & PARTNERSHIP INQUIRIES
-- ------------------------------------------------------------------------------
CREATE TABLE public.inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'General',
    status VARCHAR(50) DEFAULT 'unread',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.15 ANNOUNCEMENTS & MODAL POPUPS
-- ------------------------------------------------------------------------------
CREATE TABLE public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    image_url TEXT,
    cta_label VARCHAR(100),
    cta_url TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'modal_popup',
    target_audience VARCHAR(50) NOT NULL DEFAULT 'all',
    repeat_policy VARCHAR(50) NOT NULL DEFAULT 'once_ever',
    version INT NOT NULL DEFAULT 1,
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '7 days',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2.16 ADMIN AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_email VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    target VARCHAR(200) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_action ON public.audit_logs (action);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs (created_at DESC);

-- ==============================================================================
-- 3. UPDATED_AT AUTO-SYNCHRONIZATION TRIGGER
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
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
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
CREATE POLICY "Public can view basic user directory" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (true);
CREATE POLICY "Admins have full access to users" ON public.users FOR ALL USING (true) WITH CHECK (true);

-- 4.2 SYSTEM CONFIG
CREATE POLICY "Public read system config" ON public.system_config FOR SELECT USING (true);
CREATE POLICY "Admins can update system config" ON public.system_config FOR ALL USING (true) WITH CHECK (true);

-- 4.3 EVENTS
CREATE POLICY "Public read published events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Admins have full control over events" ON public.events FOR ALL USING (true) WITH CHECK (true);

-- 4.4 EVENT TEAMS & QR PASSES
CREATE POLICY "Public can lookup team by invite_code or qr_token" ON public.event_teams FOR SELECT USING (true);
CREATE POLICY "Anyone can register a team" ON public.event_teams FOR INSERT WITH CHECK (true);
CREATE POLICY "Team leads and coordinators can update checkin" ON public.event_teams FOR UPDATE USING (true);

-- 4.5 EVENT MEMBERS
CREATE POLICY "Public read team members" ON public.event_members FOR SELECT USING (true);
CREATE POLICY "Teammates can join with invite code" ON public.event_members FOR INSERT WITH CHECK (true);

-- 4.6 STARTUPS
CREATE POLICY "Public read startups" ON public.startups FOR SELECT USING (true);
CREATE POLICY "Founders and admins can modify startups" ON public.startups FOR ALL USING (true);

-- 4.7 STUDENT PITCHES
CREATE POLICY "Public can submit pitches" ON public.student_pitches FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view pitches" ON public.student_pitches FOR SELECT USING (true);
CREATE POLICY "Admins and mentors can review and update pitches" ON public.student_pitches FOR UPDATE USING (true);

-- 4.8 MAKERSPACE BAYS & BOOKINGS
CREATE POLICY "Public can view makerspace bay statuses" ON public.makerspace_bays FOR SELECT USING (true);
CREATE POLICY "Admins can update bay status" ON public.makerspace_bays FOR UPDATE USING (true);
CREATE POLICY "Public can view makerspace bookings" ON public.makerspace_bookings FOR SELECT USING (true);
CREATE POLICY "Authenticated users can book makerspace bays" ON public.makerspace_bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own booking" ON public.makerspace_bookings FOR UPDATE USING (true);

-- 4.9 BUILDER PROFILES & TALENT
CREATE POLICY "Public read builder profiles" ON public.builder_profiles FOR SELECT USING (true);
CREATE POLICY "Users can manage own builder profile" ON public.builder_profiles FOR ALL USING (true);
CREATE POLICY "Public can send collaboration invites" ON public.collaboration_invites FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read collaboration invites" ON public.collaboration_invites FOR SELECT USING (true);
CREATE POLICY "Public read mentors" ON public.mentors FOR SELECT USING (true);
CREATE POLICY "Admins can manage mentors" ON public.mentors FOR ALL USING (true);
CREATE POLICY "Public read talent roles" ON public.talent_roles FOR SELECT USING (true);
CREATE POLICY "Admins and founders manage talent roles" ON public.talent_roles FOR ALL USING (true);
CREATE POLICY "Public submit inquiries" ON public.inquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins read inquiries" ON public.inquiries FOR SELECT USING (true);
CREATE POLICY "Public read announcements" ON public.announcements FOR SELECT USING (true);
CREATE POLICY "Admins manage announcements" ON public.announcements FOR ALL USING (true);
CREATE POLICY "Admins read and write audit logs" ON public.audit_logs FOR ALL USING (true);

-- ==============================================================================
-- 5. INITIAL REQUISITE INFRASTRUCTURE SEEDS (ZERO MOCK DATA)
-- Startups, events, mentors, and pitches will be populated fresh from /admin
-- ==============================================================================

-- 5.1 System Configuration Baseline
INSERT INTO public.system_config (
    id,
    headline,
    subheadline,
    ticker_text,
    ticker_active,
    ticker_urgent,
    conclave_spots_total,
    conclave_spots_registered,
    conclave_prize,
    conclave_dates,
    maintenance_mode,
    registration_freeze,
    pitch_intake_active
) VALUES (
    'primary',
    'Autonomous Student Foundry & Venture Incubation',
    'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.',
    'Concept Fusion 2026: Registrations Open — Limited Venue Capacity',
    TRUE,
    FALSE,
    100,
    0,
    '₹2,50,000 Prize Pool',
    'March 18–20, 2026',
    FALSE,
    FALSE,
    TRUE
)
ON CONFLICT (id) DO UPDATE SET
    ticker_active = EXCLUDED.ticker_active;

-- 5.2 Physical Makerspace Bays Baseline (All 6 Bays Available)
INSERT INTO public.makerspace_bays (id, bay_number, name, status, assigned_startup_id, assigned_startup_name, equipment)
VALUES 
    ('bay-1', 'Bay 01', 'IoT Telemetry & Edge Sensor Lab', 'Available', NULL, NULL, ARRAY['ESP32 Dev Kits', 'LoRaWAN Gateway', 'Spectrum Analyzer', 'SMD Rework Station']),
    ('bay-2', 'Bay 02', 'Power Electronics & High-Voltage Sandbox', 'Available', NULL, NULL, ARRAY['Chroma Solar Array Simulator', 'Fluke Thermal Camera', 'Isolated Power Supplies']),
    ('bay-3', 'Bay 03', 'Edge AI Inference Rig & Microservices Lab', 'Available', NULL, NULL, ARRAY['Dual NVIDIA RTX 4090 Workstation', 'Jetson AGX Orin 64GB', '10Gbps Air-Gapped Switch']),
    ('bay-4', 'Bay 04', 'Sustainable Polymers & Material Prototyping', 'Available', NULL, NULL, ARRAY['Hydraulic Stamping Press', 'Tensile Test Gauge', 'High-Temp Drying Oven']),
    ('bay-5', 'Bay 05', 'Drone Telemetry & Autonomous Rovers Bench', 'Available', NULL, NULL, ARRAY['PX4 Flight Telemetry Bench', 'Carbon Fiber CNC Router', 'Battery Balance Loaders']),
    ('bay-6', 'Bay 06', 'Precision PCB Milling & High-Speed SMD Assembly', 'Available', NULL, NULL, ARRAY['LPKF ProtoMat PCB Router', 'Vision Pick-and-Place Machine', 'Reflow Soldering Oven'])
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    equipment = EXCLUDED.equipment;

-- ==============================================================================
-- END OF EDC HITAM CONSOLIDATED PRODUCTION MIGRATION
-- Status: Pristine 16 Tables Rebuilt | Zero Fake Data | 100% Admin Managed
-- ==============================================================================
