'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  Lightbulb, 
  Wrench, 
  FileCheck, 
  TrendingUp, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function VentureLifecycleStepper() {
  const [activeStep, setActiveStep] = React.useState(0);

  const steps = [
    {
      id: '01',
      title: 'Problem Discovery & Ideation',
      subtitle: 'From Classroom Observation to Validated Need',
      icon: Lightbulb,
      tag: 'Weeks 1–4',
      badge: 'Ideation Stage',
      summary: 'Students identify real industrial and regional bottlenecks across agriculture, clean energy, autonomous robotics, and edge computing.',
      deliverables: [
        'Weekly Design Thinking Workshops & Problem Sprints',
        'Customer Discovery Audits with Medchal Agro & Industrial Corridors',
        'Faculty Advisor Research Alignment & Preliminary Feasibility',
        'EDC Catalyst Registry Induction with dedicated Mentor Matching'
      ],
      equipment: 'Maker Ideation Lounge, Whiteboard Bays, Market Research Databases',
      ctaText: 'Submit Your Idea',
      ctaHref: '/startups/submit'
    },
    {
      id: '02',
      title: 'Hardware Prototyping & Maker Bay',
      subtitle: 'Physical & Digital Rapid Iteration',
      icon: Wrench,
      tag: 'Weeks 5–12',
      badge: 'MVP Building',
      summary: '24/7 access to HITAM advanced makerspaces. Turn CAD schematics into functional hardware prototypes and cloud-deployed software architectures.',
      deliverables: [
        'High-Precision 3D Printing & CNC Laser Cutting access',
        'IoT Embedded Electronics, Microcontroller & Sensor Kits',
        'Free Cloud Compute Credits (Supabase, AWS, Google Cloud)',
        'Prototype Seed Grants up to ₹50,000 for verified hardware BOM'
      ],
      equipment: 'Maker Bay 4, Electronics Fab Lab, 4-Axis CNC, PCB Millers',
      ctaText: 'Explore Maker Labs',
      ctaHref: '/about'
    },
    {
      id: '03',
      title: 'Patent Filing & DPIIT Incorporation',
      subtitle: 'Protecting Student Intellectual Property',
      icon: FileCheck,
      tag: 'Weeks 13–20',
      badge: 'IP & Legal',
      summary: 'HITAM IPR Cell provides legal funding and patent attorney guidance so student inventions are protected under Indian and International patent treaties.',
      deliverables: [
        '100% Institutional Subsidy on Indian Patent Filing Fees',
        'DPIIT Startup India Certification & MSME Udyam Registration',
        'Founder Equity Agreements & Safe Harbor Advisory',
        'Bank Account Setup & Corporate Legal Entity Structuring'
      ],
      equipment: 'HITAM IPR Legal Cell, Patent Search Databases, Legal Counsel',
      ctaText: 'View IP Charter',
      ctaHref: '/about'
    },
    {
      id: '04',
      title: 'Angel Syndicates & T-Hub Acceleration',
      subtitle: 'Institutional Venture Capital Access',
      icon: TrendingUp,
      tag: 'Weeks 21+',
      badge: 'Seed & Scale',
      summary: 'Graduate from HITAM campus into India’s premier innovation ecosystems: T-Hub, WE Hub, and NITI Aayog Atal Incubation Centers.',
      deliverables: [
        'Closed-Door Pitch Showdowns with Hyderabad Angel Networks',
        'Direct Pipeline into T-Hub Lab32 & T-Angel Cohorts',
        'National Conclave Representation (Concept Fusion, IIT E-Summits)',
        'Up to ₹10 Lakhs Seed Support from Government Grant Schemes'
      ],
      equipment: 'Venture Boardroom, T-Hub Partner Desk, Investor Pitch Arena',
      ctaText: 'Explore Startups',
      ctaHref: '/startups'
    }
  ];

  const current = steps[activeStep];
  const StepIcon = current.icon;

  return (
    <div className="w-full">
      
      {/* Stepper Tabs Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-8">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx === activeStep;
          return (
            <button
              key={step.id}
              onClick={() => setActiveStep(idx)}
              className={`text-left p-4 rounded-2xl border transition-all relative flex flex-col justify-between ${
                isActive
                  ? 'bg-[#174581] border-[#1D3461] text-white shadow-lg ring-2 ring-[#437BC1]/60'
                  : 'bg-white border-[#376996]/30 text-slate-700 hover:border-[#376996]/60 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-3">
                <span className={`text-xs font-mono font-bold ${isActive ? 'text-[#5A83B5]' : 'text-slate-400'}`}>
                  Phase {step.id}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  isActive ? 'bg-[#1D3461] text-slate-100 border border-[#376996]' : 'bg-slate-100 text-slate-600'
                }`}>
                  {step.tag}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl shrink-0 ${
                  isActive ? 'bg-[#437BC1] text-white font-bold' : 'bg-slate-100 text-slate-600'
                }`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="font-bold text-xs sm:text-sm font-heading line-clamp-1">
                  {step.title.split('&')[0]}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Step Showcase Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-card transition-all">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Details & Deliverables */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="teal" className="text-[10px]">
                  {current.badge}
                </Badge>
                <span className="text-xs font-mono font-semibold text-slate-400">
                  Timeline: {current.tag}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-900 font-heading">
                {current.title}
              </h3>
              <p className="text-sm font-semibold text-teal-700">
                {current.subtitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                {current.summary}
              </p>
            </div>

            {/* Structured Deliverables Checklist */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-500 font-sans">
                Key Support & Tangible Milestones:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {current.deliverables.map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                    <span className="font-medium leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Facilities & Action Card */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-6">
            
            <div className="space-y-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Allocated Campus Infrastructure:
              </span>
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-navy-900 shadow-subtle flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-teal-600 shrink-0" />
                <span>{current.equipment}</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Supervised by faculty mentors, student technical leads, and visiting venture builders.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <Link href={current.ctaHref} className="w-full">
                <Button variant="azure" size="md" className="w-full justify-center text-xs gap-2 font-bold shadow-sm">
                  {current.ctaText}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
