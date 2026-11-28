'use client';

import * as React from 'react';
import { ArrowRight, Cpu, Layers } from 'lucide-react';

export function VentureShowcaseGrid() {
  const ventures = [
    {
      id: 'agronix',
      name: 'Agronix Intelligence',
      sector: 'AgriTech',
      stage: 'Early Traction',
      cohort: 'Catalyst Cohort III',
      founders: 'Sai Kiran Reddy, Manoj Varma (ECE 2026)',
      summary: 'Autonomous IoT soil nutrient telemetry and edge sensor probes designed for smallholder farmers across Telangana.',
      traction: '₹18.4L ARR • 14 Pilot Villages in Medchal • 1,400 Acres',
      techStack: ['ESP32 Microcontrollers', 'LoRaWAN Long-Range Radio', 'Next.js App Router', 'Python Edge ML'],
      openRoles: ['Lead Embedded IoT Firmware Engineer', 'Regional Agri Field Operations Lead'],
    },
    {
      id: 'solargrid',
      name: 'SolarGrid Pulse',
      sector: 'CleanTech Hardware',
      stage: 'Pre-Seed',
      cohort: 'Catalyst Cohort II',
      founders: 'Divya Srikanth, Karthik Rao (EEE 2026)',
      summary: 'Solid-state rooftop solar panel micro-inverter with integrated AI thermal dissipation and real-time degradation diagnostics.',
      traction: 'Patent Pending • 32 Commercial Rooftops in Medchal',
      techStack: ['SolidWorks CAD', 'Ansys Thermal FEA', 'STM32 Microchips', 'C++ Embedded Firmware'],
      openRoles: ['Mechanical Design & Thermal CAD Lead', 'Power Electronics Intern'],
    },
    {
      id: 'cogniflow',
      name: 'CogniFlow AI',
      sector: 'Enterprise AI & SaaS',
      stage: 'MVP Built',
      cohort: 'Catalyst Cohort IV',
      founders: 'Arun Kumar, Pranay Sharma (CSE 2026)',
      summary: 'Automated assembly line optical defect detection software for small-scale metal stamping and plastic injection factories.',
      traction: '3 Pilot Manufacturing MOUs in Jeedimetla Industrial Corridor',
      techStack: ['PyTorch Vision', 'TensorFlow Lite Edge', 'FastAPI Microservices', 'React / TypeScript'],
      openRoles: ['Full-Stack Next.js & Edge ML Engineer', 'Factory Integration Specialist'],
    },
    {
      id: 'trendyjutes',
      name: 'Trendy Jutes',
      sector: 'Sustainable Consumer D2C',
      stage: 'Seed Funded',
      cohort: 'Catalyst Cohort I',
      founders: 'Manchu Deepa (Alumna Founder)',
      summary: 'Zero-plastic biodegradable lifestyle and corporate packaging products distributed across national institutional clients.',
      traction: '₹50L+ Revenue • 2,50,000 Units Distributed • Exporting to UAE',
      techStack: ['Eco-Textile Supply Chain', 'Custom Shopify ERP', 'DPIIT Registered'],
      openRoles: ['Digital Marketing & B2B Institutional Sales Lead'],
    },
  ];

  const handleOpenDrawer = (startup: any) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open_startup_drawer', {
        detail: { startup }
      }));
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {ventures.map((venture) => (
        <article
          key={venture.id}
          className="rounded-md border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between hover:border-[#376996]/50 transition-colors shadow-xs"
        >
          {/* Top Metadata */}
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5 mb-3">
              <span className="text-[10px] font-mono font-bold text-[#174581] bg-[#174581]/10 px-2 py-0.5 rounded">
                [{venture.cohort} · {venture.stage}]
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                {venture.sector}
              </span>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-[#1D3461] font-heading tracking-tight">
                {venture.name}
              </h4>
              <p className="text-[11px] text-slate-500">
                Founders: {venture.founders}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed pt-1.5">
                {venture.summary}
              </p>
            </div>
          </div>

          {/* Bottom Traction & Drawer Trigger */}
          <div className="mt-4 pt-3 border-t border-[#E2E8F0] space-y-2.5">
            <div className="p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-mono text-[#1D3461] font-semibold truncate">
              {venture.traction}
            </div>

            <button
              type="button"
              onClick={() => handleOpenDrawer(venture)}
              className="w-full flex items-center justify-between text-xs font-semibold text-[#437BC1] hover:text-[#174581] transition-colors py-1 cursor-pointer"
            >
              <span>View Stack & Open Roles</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
