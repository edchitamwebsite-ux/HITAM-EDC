'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function VentureLifecycleStepper() {
  const [activeStep, setActiveStep] = React.useState(0);

  const steps = [
    {
      id: '01',
      title: 'Problem Discovery',
      timeline: 'Weeks 1–4',
      headline: 'From Classroom Observation to Validated Need',
      narrative: 'Students identify concrete regional and industrial bottlenecks across Medchal agro-corridors, manufacturing clusters in Jeedimetla, and renewable micro-grids.',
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
      narrative: '24/7 access to HITAM makerspaces. Turn engineering schematics into functional hardware proof-of-concepts, IoT telemetry rigs, and software architectures.',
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
      narrative: 'Complete institutional backing for patent prior-art searches, drafting, and registration. Incorporate as Private Limited entities with dedicated legal support.',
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
      narrative: 'Direct pathways to external accelerators, T-Hub partnerships, and seed angel networks across Hyderabad, Bengaluru, and the national circuit.',
      milestones: [
        'Direct Fast-Track to T-Hub Innovation & Incubation Cohorts',
        'Bi-Annual Investor Demo Day & Angel Syndicate Pitching',
        'Government Grant Pipeline: Startup India Seed Fund & MSME Grants',
        'Alumni Founder Mentorship & Commercial Scale-up Roadmaps',
      ],
      infrastructure: 'Venture Boardroom, T-Hub Partner Desk, Investor Pitch Arena',
      ctaText: 'View Incubated Startups',
      ctaAction: 'startups',
    },
  ];

  const current = steps[activeStep];

  const handleCta = (action: string) => {
    if (action === 'pitch' && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_pitch_modal'));
    }
  };

  return (
    <div className="w-full">
      
      {/* 4-Tab Step-Ledger */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-b border-[#E2E8F0]">
        {steps.map((step, idx) => {
          const isActive = idx === activeStep;
          return (
            <button
              key={step.id}
              onClick={() => setActiveStep(idx)}
              className={`text-left p-4 border-b-2 transition-all relative ${
                isActive
                  ? 'border-[#437BC1] bg-[#F8FAFC]'
                  : 'border-transparent hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[10px] font-mono font-bold ${isActive ? 'text-[#437BC1]' : 'text-slate-400'}`}>
                  Phase {step.id}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {step.timeline}
                </span>
              </div>
              <div className={`text-xs font-bold font-heading truncate ${isActive ? 'text-[#1D3461]' : 'text-slate-700'}`}>
                {step.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* 2-Column Content Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        
        {/* Left Column Narrative */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase text-[#5A83B5] font-semibold">
              Phase {current.id} Focus
            </span>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1D3461] font-heading">
              {current.headline}
            </h3>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {current.narrative}
          </p>

          <div className="pt-2 space-y-2">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
              Tangible Milestones:
            </span>
            <ul className="space-y-2 text-xs text-slate-700">
              {current.milestones.map((milestone, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#437BC1] shrink-0 mt-0.5" />
                  <span>{milestone}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column Infrastructure Panel */}
        <div className="lg:col-span-5 p-6 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
              Allocated Campus Infrastructure:
            </span>
            <div className="p-3 rounded border border-[#E2E8F0] bg-white text-xs font-medium text-[#1D3461] flex items-start gap-2.5 shadow-xs">
              <Building2 className="h-4 w-4 text-[#437BC1] shrink-0 mt-0.5" />
              <span>{current.infrastructure}</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Fully supervised by HITAM faculty coordinators, technical lab assistants, and visiting industry venture leads.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0]">
            {current.ctaAction === 'pitch' ? (
              <Button
                variant="steel-primary"
                size="sm"
                onClick={() => handleCta('pitch')}
                className="w-full text-xs font-bold gap-1.5"
              >
                {current.ctaText} →
              </Button>
            ) : (
              <Link href={current.ctaAction === 'startups' ? '/startups' : '/about'}>
                <Button
                  variant="steel-primary"
                  size="sm"
                  className="w-full text-xs font-bold gap-1.5"
                >
                  {current.ctaText} →
                </Button>
              </Link>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
