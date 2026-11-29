-- ==============================================================================
-- EDC HITAM PLATFORM — EVENT TEMPLATES, LIFECYCLE & SYSTEM CONFIG SCHEMA
-- ==============================================================================

-- 1. EVENT TEMPLATES TABLE
CREATE TABLE IF NOT EXISTS public.event_templates (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category VARCHAR(100) NOT NULL DEFAULT 'Workshop',
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    version INT NOT NULL DEFAULT 1,
    structure JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_event_templates_category ON public.event_templates (category);
CREATE INDEX IF NOT EXISTS idx_event_templates_archived ON public.event_templates (is_archived);

-- 2. EVENT LIFECYCLE AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.event_lifecycle_logs (
    id VARCHAR(100) PRIMARY KEY,
    event_id VARCHAR(100) NOT NULL,
    event_title VARCHAR(200),
    previous_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    admin_email VARCHAR(255) NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    trigger_type VARCHAR(50) NOT NULL DEFAULT 'manual_override',
    is_manual_override BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lifecycle_logs_event_id ON public.event_lifecycle_logs (event_id);
CREATE INDEX IF NOT EXISTS idx_lifecycle_logs_created_at ON public.event_lifecycle_logs (created_at DESC);

-- 3. SYSTEM CONFIG COLUMN ENHANCEMENTS (IDEMPOTENT ALTER COLUMNS)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'system_config' AND column_name = 'eyebrow') THEN
        ALTER TABLE public.system_config ADD COLUMN eyebrow TEXT DEFAULT 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'system_config' AND column_name = 'primary_cta_text') THEN
        ALTER TABLE public.system_config ADD COLUMN primary_cta_text TEXT DEFAULT 'Pitch Your Idea';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'system_config' AND column_name = 'secondary_cta_text') THEN
        ALTER TABLE public.system_config ADD COLUMN secondary_cta_text TEXT DEFAULT 'Explore Flagship Conclave';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'system_config' AND column_name = 'endorsements') THEN
        ALTER TABLE public.system_config ADD COLUMN endorsements JSONB DEFAULT '["NAAC A+ Accredited", "T-Hub Ecosystem Partner", "24/7 Green Makerspace"]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'system_config' AND column_name = 'conclave_title') THEN
        ALTER TABLE public.system_config ADD COLUMN conclave_title TEXT DEFAULT 'Concept Fusion 2026';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'system_config' AND column_name = 'conclave_tagline') THEN
        ALTER TABLE public.system_config ADD COLUMN conclave_tagline TEXT DEFAULT 'Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture capital syndicates under one campus roof.';
    END IF;
END $$;

-- 4. EXTEND EVENTS TABLE SAFELY (IDEMPOTENT ALTER COLUMNS)
DO $$
BEGIN
    -- Lifecycle and Status
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'publication_status') THEN
        ALTER TABLE public.events ADD COLUMN publication_status VARCHAR(50) DEFAULT 'Published';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'lifecycle_status') THEN
        ALTER TABLE public.events ADD COLUMN lifecycle_status VARCHAR(50) DEFAULT 'Upcoming';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'registration_status') THEN
        ALTER TABLE public.events ADD COLUMN registration_status VARCHAR(50) DEFAULT 'Open';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'is_manual_override') THEN
        ALTER TABLE public.events ADD COLUMN is_manual_override BOOLEAN DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'manual_override_status') THEN
        ALTER TABLE public.events ADD COLUMN manual_override_status VARCHAR(50);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'manual_override_reason') THEN
        ALTER TABLE public.events ADD COLUMN manual_override_reason TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'manual_override_at') THEN
        ALTER TABLE public.events ADD COLUMN manual_override_at TIMESTAMPTZ;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'manual_override_by') THEN
        ALTER TABLE public.events ADD COLUMN manual_override_by VARCHAR(255);
    END IF;

    -- Dynamic Content Sections
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'agenda') THEN
        ALTER TABLE public.events ADD COLUMN agenda JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'speakers') THEN
        ALTER TABLE public.events ADD COLUMN speakers JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'prizes') THEN
        ALTER TABLE public.events ADD COLUMN prizes JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'sponsors') THEN
        ALTER TABLE public.events ADD COLUMN sponsors JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'custom_questions') THEN
        ALTER TABLE public.events ADD COLUMN custom_questions JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'popup_config') THEN
        ALTER TABLE public.events ADD COLUMN popup_config JSONB DEFAULT '{}'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'sections_order') THEN
        ALTER TABLE public.events ADD COLUMN sections_order JSONB DEFAULT '["about","agenda","speakers","prizes","eligibility","rules","faqs","sponsors"]'::jsonb;
    END IF;

    -- Dynamic Placements
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'show_on_events_page') THEN
        ALTER TABLE public.events ADD COLUMN show_on_events_page BOOLEAN DEFAULT TRUE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'show_on_homepage') THEN
        ALTER TABLE public.events ADD COLUMN show_on_homepage BOOLEAN DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'is_featured') THEN
        ALTER TABLE public.events ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'show_in_popup') THEN
        ALTER TABLE public.events ADD COLUMN show_in_popup BOOLEAN DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'show_in_footer') THEN
        ALTER TABLE public.events ADD COLUMN show_in_footer BOOLEAN DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'hide_from_public') THEN
        ALTER TABLE public.events ADD COLUMN hide_from_public BOOLEAN DEFAULT FALSE;
    END IF;

    -- Gallery & Custom Sections Builder
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'gallery_images') THEN
        ALTER TABLE public.events ADD COLUMN gallery_images JSONB DEFAULT '[]'::jsonb;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'custom_sections') THEN
        ALTER TABLE public.events ADD COLUMN custom_sections JSONB DEFAULT '[]'::jsonb;
    END IF;

    -- Additional Details & Contacts
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'format') THEN
        ALTER TABLE public.events ADD COLUMN format VARCHAR(100) DEFAULT 'In-Person';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'organizer') THEN
        ALTER TABLE public.events ADD COLUMN organizer VARCHAR(200) DEFAULT 'EDC HITAM';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'contact_person') THEN
        ALTER TABLE public.events ADD COLUMN contact_person VARCHAR(200);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'contact_email') THEN
        ALTER TABLE public.events ADD COLUMN contact_email VARCHAR(255);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'contact_phone') THEN
        ALTER TABLE public.events ADD COLUMN contact_phone VARCHAR(50);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'online_meeting_url') THEN
        ALTER TABLE public.events ADD COLUMN online_meeting_url TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'duration_label') THEN
        ALTER TABLE public.events ADD COLUMN duration_label VARCHAR(100);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'timezone') THEN
        ALTER TABLE public.events ADD COLUMN timezone VARCHAR(50) DEFAULT 'IST (UTC+05:30)';
    END IF;

    -- Payment Architecture Fields (Preparedness for Razorpay)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'is_paid_event') THEN
        ALTER TABLE public.events ADD COLUMN is_paid_event BOOLEAN DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'team_fee_inr') THEN
        ALTER TABLE public.events ADD COLUMN team_fee_inr NUMERIC DEFAULT 0;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'fee_inr') THEN
        ALTER TABLE public.events ADD COLUMN fee_inr NUMERIC DEFAULT 0;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'payment_status') THEN
        ALTER TABLE public.events ADD COLUMN payment_status VARCHAR(50) DEFAULT 'unpaid';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'payment_order_id') THEN
        ALTER TABLE public.events ADD COLUMN payment_order_id VARCHAR(200);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'payment_reference') THEN
        ALTER TABLE public.events ADD COLUMN payment_reference VARCHAR(200);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'events' AND column_name = 'amount_paid_inr') THEN
        ALTER TABLE public.events ADD COLUMN amount_paid_inr NUMERIC DEFAULT 0;
    END IF;
END $$;

-- 5. RLS AND PUBLIC PERMISSIONS
ALTER TABLE public.event_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_lifecycle_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read templates" ON public.event_templates;
CREATE POLICY "Public read templates" ON public.event_templates FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins full manage templates" ON public.event_templates;
CREATE POLICY "Admins full manage templates" ON public.event_templates FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public read lifecycle logs" ON public.event_lifecycle_logs;
CREATE POLICY "Public read lifecycle logs" ON public.event_lifecycle_logs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins insert lifecycle logs" ON public.event_lifecycle_logs;
CREATE POLICY "Admins insert lifecycle logs" ON public.event_lifecycle_logs FOR ALL USING (true) WITH CHECK (true);

GRANT ALL ON public.event_templates TO anon, authenticated, service_role;
GRANT ALL ON public.event_lifecycle_logs TO anon, authenticated, service_role;
