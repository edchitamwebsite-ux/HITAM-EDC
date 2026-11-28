'use client';

import * as React from 'react';
import Link from 'next/link';
import { ShieldCheck, Mail, ArrowUpRight, Award } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function TeamPage() {
  const leadership = [
    {
      role: 'Dean — Innovation, Incubation & Entrepreneurship',
      name: 'Dr. J. Shiva Kumar',
      affiliation: 'Professor & Dean, HITAM',
      responsibility: 'Overall institutional incubation strategy, university patent funding allocation, and T-Hub liaison.',
      email: 'dean.innovation@hitam.org',
    },
    {
      role: 'Chief Faculty Coordinator — EDC HITAM',
      name: 'Dr. K. Rajeshwar',
      affiliation: 'Associate Professor, Department of ECE',
      responsibility: 'Makerspace lab governance, hardware seed grant reviews, and NITI Aayog AIC pipeline curation.',
      email: 'edc.coordinator@hitam.org',
    },
    {
      role: 'Head of Industry Relations & Venture Mentorship',
      name: 'Prof. V. Sunitha',
      affiliation: 'Department of Computer Science',
      responsibility: 'Corporate sponsor alliances, angel syndicate Demo Day invitations, and MSME cluster outreach.',
      email: 'alliances.edc@hitam.org',
    },
  ];

  const steeringGroup = [
    {
      position: 'President — Student Steering Committee',
      name: 'Arun Kumar',
      department: 'CSE · Class of 2026',
      focus: 'General operations, conclave track logistics, and student venture intake.',
    },
    {
      position: 'Vice President — Prototyping & Hardware Bays',
      name: 'Divya Srikanth',
      department: 'ECE · Class of 2026',
      focus: '24/7 Green Makerspace management, PCB miller allocations, and IoT testing rigs.',
    },
    {
      position: 'Head — Capital Access & Pitch Days',
      name: 'Sai Kiran Reddy',
      department: 'ECE · Class of 2026',
      focus: 'Concept Fusion investor demo decks, pitch clinics, and seed grant compliance.',
    },
    {
      position: 'Lead — Community & Talent Matching',
      name: 'Sneha Patel',
      department: 'MECH · Class of 2026',
      focus: 'Cross-department founder team formation, CAD workshop facilitation, and hackathon sprints.',
    },
  ];

  return (
    <div className="bg-white text-slate-700 min-h-screen pb-20">
      
      {/* Header */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider">
              Governance & Operations
            </span>
            <h1 className="text-3xl font-extrabold text-[#1D3461] tracking-tight font-heading">
              Cell Governance & Leadership
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Supervised jointly by HITAM institutional leadership and the Student Steering Group under the university entrepreneurship charter.
            </p>
          </div>
        </div>
      </section>

      {/* Faculty Governance Board */}
      <section className="py-12 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#5A83B5] font-bold">
                Board Section 01
              </span>
              <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                Faculty Advisory & Incubation Board
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">HITAM Academic Senate</span>
          </div>

          <div className="border border-[#E2E8F0] rounded-md overflow-hidden bg-white shadow-xs divide-y divide-[#E2E8F0]">
            {leadership.map((item, idx) => (
              <div key={idx} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors">
                <div className="space-y-1 max-w-xl">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#437BC1] block">
                    {item.role}
                  </span>
                  <h3 className="text-base font-bold text-[#1D3461] font-heading">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {item.affiliation}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">
                    {item.responsibility}
                  </p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <a
                    href={`mailto:${item.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E2E8F0] bg-white text-xs font-mono text-[#174581] hover:bg-slate-50 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#5A83B5]" />
                    <span>Contact</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Steering Group */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#5A83B5] font-bold">
                Board Section 02
              </span>
              <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                Student Steering Committee (2025–2026)
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">Elected Student Body</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {steeringGroup.map((member, idx) => (
              <div
                key={idx}
                className="p-5 rounded-md border border-[#E2E8F0] bg-white shadow-xs space-y-2 hover:border-[#376996]/50 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <span className="text-[10px] font-mono font-bold text-[#174581] uppercase">
                    {member.position}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {member.department}
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#1D3461] font-heading">
                  {member.name}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Focus: {member.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
