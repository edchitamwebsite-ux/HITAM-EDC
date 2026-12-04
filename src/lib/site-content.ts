'use client';

import { createClient } from '@/lib/supabase/client';

export interface SiteContent {
  brand: {
    siteName: string;
    tagline: string;
    collegeName: string;
    collegeSubtext: string;
    campusAddress: string;
    contactEmail: string;
    contactPhone: string;
    officeHours: string;
    websiteUrl: string;
    copyrightText: string;
    accreditations: string[];
    ecosystemPartners: string[];
  };
  homepage: {
    methodology: {
      eyebrow: string;
      title: string;
      description: string;
      steps: Array<{
        id: string;
        title: string;
        timeline: string;
        headline: string;
        narrative: string;
        milestones: string[];
        infrastructure: string;
        ctaText: string;
        ctaAction: 'pitch' | 'about' | 'startups' | 'events';
      }>;
    };
    portfolioSection: {
      eyebrow: string;
      title: string;
      linkText: string;
    };
    talentSection: {
      eyebrow: string;
      title: string;
      description: string;
      linkText: string;
    };
    ctaBanner: {
      title: string;
      description: string;
      buttonText: string;
    };
  };
  aboutPage: {
    header: {
      eyebrow: string;
      title: string;
      description: string;
    };
    panoramicBanner: {
      badge: string;
      title: string;
      badges: string[];
    };
    pillarsSection: {
      eyebrow: string;
      title: string;
      frameworkTag: string;
      pillars: Array<{
        num: string;
        title: string;
        detail: string;
      }>;
    };
  };
  contactPage: {
    header: {
      badge: string;
      title: string;
      description: string;
    };
    secretariatTitle: string;
    secretariatSubtitle: string;
    campusAddress: string;
    email: string;
    phone: string;
    officeHours: string;
  };
  teamPage: {
    eyebrow: string;
    title: string;
    description: string;
  };
  startupsPage: {
    eyebrow: string;
    title: string;
    description: string;
    buttonText: string;
  };
  opportunitiesPage: {
    eyebrow: string;
    title: string;
    description: string;
  };
  eventsPage: {
    eyebrow: string;
    title: string;
    description: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    siteName: 'EDCHITAM',
    tagline: 'Autonomous Student Foundry & Venture Incubation',
    collegeName: 'Hyderabad Institute of Technology and Management',
    collegeSubtext: 'Entrepreneurship Development Cell · Hyderabad',
    campusAddress: 'HITAM Campus, Gowdavelly, Medchal, Hyderabad, Telangana 501401',
    contactEmail: 'edc@hitam.org',
    contactPhone: '+91 99887 76655',
    officeHours: 'Monday – Saturday: 08:30 AM – 06:30 PM IST (Labs Open 24/7)',
    websiteUrl: 'https://hitam.org',
    copyrightText: 'Entrepreneurship Development Cell, HITAM. All rights reserved.',
    accreditations: [
      'NAAC A+ Accredited',
      'Autonomous Institution',
      'Innovation & Incubation Hub',
    ],
    ecosystemPartners: [],
  },
  homepage: {
    methodology: {
      eyebrow: 'Foundry Methodology',
      title: 'From Classroom Prototypes to Campus Startups',
      description:
        'Systematic 4-stage engineering foundry: students move from validated industrial discovery to rapid makerspace iteration, patent drafting, and seed investor pitching.',
      steps: [
        {
          id: '01',
          title: 'Problem Discovery',
          timeline: 'Weeks 1–4',
          headline: 'From Classroom Observation to Validated Need',
          narrative:
            'Students identify concrete regional and industrial bottlenecks across Medchal agro-corridors, manufacturing clusters in Jeedimetla, and renewable micro-grids.',
          milestones: [
            'Weekly Design Thinking Workshops & Customer Discovery Sprints',
            'Direct Field Audits with Regional Farmers & Industrialists',
            'Faculty Advisor Research Alignment & Feasibility Sign-off',
            'Catalyst Incubation Induction & Mentor Allocation',
          ],
          infrastructure: 'Maker Ideation Lounge, Whiteboard Bays, Market Research Databases',
          ctaText: 'Submit Your Idea',
          ctaAction: 'pitch',
        },
        {
          id: '02',
          title: 'Hardware Prototyping',
          timeline: 'Weeks 5–12',
          headline: 'Physical & Digital Rapid Iteration',
          narrative:
            '24/7 access to HITAM makerspaces. Turn engineering schematics into functional hardware proof-of-concepts, IoT telemetry rigs, and software architectures.',
          milestones: [
            'High-Precision 3D Printing & CNC Laser Cutting access',
            'IoT Embedded Electronics, Microcontroller & Sensor Kits',
            'Free Cloud Compute Credits (Supabase, AWS, Google Cloud)',
            'Prototype Seed Grants up to ₹50,000 for verified hardware BOM',
          ],
          infrastructure: 'Maker Bay 4, Electronics Fab Lab, 4-Axis CNC, PCB Millers',
          ctaText: 'Explore Maker Labs',
          ctaAction: 'about',
        },
        {
          id: '03',
          title: 'Patent Filing & Legal',
          timeline: 'Weeks 13–20',
          headline: 'IP Protection & Corporate Incorporation',
          narrative:
            'Complete institutional backing for patent prior-art searches, drafting, and registration. Incorporate as Private Limited entities with dedicated legal support.',
          milestones: [
            '100% Institutional Subsidy on Indian Patent Filing Fees',
            'IP Attorney Mentorship & Prior-Art Search Assistance',
            'MCA Private Limited Registration & DPIIT Startup India Recognition',
            'Founder Equity & Vesting Framework Structuring',
          ],
          infrastructure: 'HITAM Legal Aid Clinic, Patent Drafting Cells, Corporate Secretary Desk',
          ctaText: 'Patent Framework',
          ctaAction: 'about',
        },
        {
          id: '04',
          title: 'Angel Syndicates',
          timeline: 'Weeks 21+',
          headline: 'Venture Acceleration & Capital Infusion',
          narrative:
            'Direct pathways to external accelerators, industry partnerships, and seed angel networks across Hyderabad, Bengaluru, and the national circuit.',
          milestones: [
            'Direct Fast-Track to Regional Innovation & Incubation Cohorts',
            'Bi-Annual Investor Demo Day & Angel Syndicate Pitching',
            'Government Grant Pipeline: Startup India Seed Fund & Student Innovation Grants',
            'Alumni Founder Mentorship & Commercial Scale-up Roadmaps',
          ],
          infrastructure: 'Venture Boardroom, Industry Partner Desk, Investor Pitch Arena',
          ctaText: 'View Incubated Startups',
          ctaAction: 'startups',
        },
      ],
    },
    portfolioSection: {
      eyebrow: 'Catalyst Incubation Directory',
      title: 'Born in HITAM Labs',
      linkText: 'Explore All Incubated Ventures',
    },
    talentSection: {
      eyebrow: 'Student Builder Network',
      title: 'Open Co-Founder & Technical Roles',
      description:
        'Incubated campus startups currently recruiting student engineers, CAD designers, and product leads.',
      linkText: 'View All Open Positions',
    },
    ctaBanner: {
      title: 'Have a Problem You Want to Solve?',
      description:
        'We back student founders from their earliest whiteboard schematics to corporate incorporation. All intellectual property remains 100% student-owned under the EDC Charter.',
      buttonText: 'Submit Your Idea',
    },
  },
  aboutPage: {
    header: {
      eyebrow: 'Institutional Venture Foundry',
      title: 'About EDC HITAM',
      description:
        'The Entrepreneurship Development Cell at the Hyderabad Institute of Technology and Management operates as a university venture foundry bridging academic engineering research to commercial market viability.',
    },
    panoramicBanner: {
      badge: 'Campus Innovation Facility',
      title: 'HITAM Autonomous Green Campus · Hyderabad',
      badges: [
        'Comprehensive Campus Prototyping Facilities',
        'NAAC A+ Accredited Center',
        'Student Innovation Hub Node',
      ],
    },
    pillarsSection: {
      eyebrow: 'Methodology',
      title: 'Four Pillars of Campus Incubation',
      frameworkTag: '',
      pillars: [
        {
          num: '01',
          title: 'Pre-Incubation & UDP Discovery',
          detail:
            'Curriculum-integrated design sprints. Student engineering teams tackle User-Defined Problems (UDPs) sourced directly from Medchal agricultural belts and Hyderabad manufacturing hubs.',
        },
        {
          num: '02',
          title: '24/7 Green Makerspace Labs',
          detail:
            'State-of-the-art rapid hardware prototyping bays equipped with high-precision FDM/SLA 3D printers, 4-axis CNC milling, PCB prototyping benches, and IoT telemetry sensor kits.',
        },
        {
          num: '03',
          title: '100% Patent Legal Grants',
          detail:
            'HITAM covers 100% of Indian patent drafting and filing costs for verified student inventions. Students retain full intellectual property ownership under our institutional charter.',
        },
        {
          num: '04',
          title: 'Incubation & Angel Syndicates',
          detail:
            'Direct fast-track pipelines to state innovation councils (TSIC), regional incubation cohorts, and semi-annual Demo Days with active angel investors.',
        },
      ],
    },
  },
  contactPage: {
    header: {
      badge: 'Connect with the Cell',
      title: 'Contact EDC HITAM',
      description:
        'Whether you are a student founder seeking makerspace access, an industry leader proposing mentorship, or an investor scouting talent, reach out to our team.',
    },
    secretariatTitle: 'Secretariat & Lab Desk',
    secretariatSubtitle: 'Entrepreneurship Development Cell, Innovation Block',
    campusAddress:
      'Hyderabad Institute of Technology and Management (HITAM), Gowdavelly, Medchal, Hyderabad, Telangana 501401',
    email: 'edc@hitam.org',
    phone: '+91 99887 76655',
    officeHours: 'Monday – Saturday: 08:30 AM – 06:30 PM IST (Makerspace Labs open 24/7)',
  },
  teamPage: {
    eyebrow: 'Governance & Operations',
    title: 'Cell Governance & Leadership',
    description:
      'Supervised jointly by HITAM institutional leadership and the Student Steering Group under the university entrepreneurship charter.',
  },
  startupsPage: {
    eyebrow: 'Catalyst Incubation Cell · HITAM',
    title: 'Campus Ventures & Spinouts Directory',
    description:
      'Student-founded entities incubated in HITAM makerspaces. From precision telemetry and robotics to clean energy and deep tech.',
    buttonText: 'Pitch Your Venture',
  },
  opportunitiesPage: {
    eyebrow: 'Talent Match & Capital Pipelines',
    title: 'Opportunities & Builder Network',
    description:
      'Find technical co-founders, join incubated campus startups as early engineers, or apply for state government non-dilutive grant capital.',
  },
  eventsPage: {
    eyebrow: 'Official Conclaves & Hackathons',
    title: 'Venture Sprints & Flagship Gatherings',
    description:
      'Explore official HITAM hackathons, startup conclaves, and hands-on makerspace bootcamps across the academic calendar.',
  },
};

const STORAGE_KEY = 'edc_site_content';

function deepMerge(target: any, source: any): any {
  if (!source) return target;
  const output = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] instanceof Object && !Array.isArray(source[key]) && key in target) {
      output[key] = deepMerge(target[key], source[key]);
    } else {
      output[key] = source[key];
    }
  }
  return output;
}

function sanitizeSiteBrand(content: SiteContent): SiteContent {
  const cleanAcc = (content.brand?.accreditations || []).filter(
    (item) => !/t-?hub|ecosystem partner|\b20\d{2}\b/i.test(item)
  );
  const cleanPartners = (content.brand?.ecosystemPartners || []).filter(
    (item) => !/t-?hub|ecosystem partner|\b20\d{2}\b/i.test(item)
  );
  const cleanBannerBadges = (content.aboutPage?.panoramicBanner?.badges || []).filter(
    (item) => !/t-?hub|innovation hub node/i.test(item)
  );
  const rawFrameworkTag = content.aboutPage?.pillarsSection?.frameworkTag || '';
  return {
    ...content,
    brand: {
      ...content.brand,
      copyrightText: (content.brand?.copyrightText || DEFAULT_SITE_CONTENT.brand.copyrightText)
        .replace(/\b20\d{2}\b[,\s·-]*/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim(),
      accreditations: cleanAcc.length > 0 ? cleanAcc : DEFAULT_SITE_CONTENT.brand.accreditations,
      ecosystemPartners: cleanPartners,
    },
    aboutPage: {
      ...content.aboutPage,
      panoramicBanner: {
        ...content.aboutPage?.panoramicBanner,
        badges:
          cleanBannerBadges.length > 0
            ? cleanBannerBadges
            : DEFAULT_SITE_CONTENT.aboutPage.panoramicBanner.badges,
      },
      pillarsSection: {
        ...content.aboutPage?.pillarsSection,
        frameworkTag: /catalyst framework/i.test(rawFrameworkTag) ? '' : rawFrameworkTag,
      },
    },
  };
}

export function getSiteContent(): SiteContent {
  if (typeof window === 'undefined') return DEFAULT_SITE_CONTENT;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return sanitizeSiteBrand(deepMerge(DEFAULT_SITE_CONTENT, parsed));
    }
  } catch (err) {}
  return DEFAULT_SITE_CONTENT;
}

export function saveSiteContent(content: Partial<SiteContent>): SiteContent {
  const current = getSiteContent();
  const updated = deepMerge(current, content);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('edc_store_updated', { detail: { entity: 'site_content', timestamp: Date.now() } }));
    try {
      localStorage.setItem('edc_store_sync_broadcast', `site_content_${Date.now()}`);
    } catch {}

    saveSiteContentAsync(content).catch((err) => {
      console.error('Background saveSiteContentAsync error:', err);
    });
  }
  return updated;
}

export async function saveSiteContentAsync(content: Partial<SiteContent>): Promise<{ success: boolean; data: SiteContent; error?: any }> {
  const current = getSiteContent();
  const updated = deepMerge(current, content);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('edc_store_updated', { detail: { entity: 'site_content', timestamp: Date.now() } }));
    try {
      localStorage.setItem('edc_store_sync_broadcast', `site_content_${Date.now()}`);
    } catch {}

    // 1. Try server API route with admin credentials
    try {
      const res = await fetch('/api/admin/system-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteContent: updated }),
      });
      if (res.ok) {
        return { success: true, data: updated };
      }
      const errJson = await res.json().catch(() => null);
      return { success: false, data: updated, error: errJson?.error || 'Server rejected CMS content update' };
    } catch (apiErr: any) {
      console.warn('API /api/admin/system-config failed for site content:', apiErr?.message);
      return { success: false, data: updated, error: 'Could not connect to EDC server. Please ensure dev server is running.' };
    }
  }
  return { success: true, data: updated };
}
