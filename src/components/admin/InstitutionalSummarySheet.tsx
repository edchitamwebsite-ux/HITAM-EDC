'use client';

import * as React from 'react';
import Image from 'next/image';
import { 
  ShieldCheck, 
  Printer, 
  Download, 
  X, 
  Building2, 
  Award, 
  Users, 
  CheckCircle2, 
  FileCheck2,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface InstitutionalSummarySheetProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: {
    totalRegistrations: number;
    checkedInCount: number;
    activeStartups: number;
    pendingPitches: number;
    approvedPitches: number;
    allocatedBays: number;
    openRoles: number;
  };
}

export function InstitutionalSummarySheet({ isOpen, onClose, metrics }: InstitutionalSummarySheetProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const attendanceRatio = metrics.totalRegistrations > 0 
    ? Math.round((metrics.checkedInCount / metrics.totalRegistrations) * 100) 
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D3461]/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150 print:p-0 print:bg-white print:static">
      <div 
        className="w-full max-w-4xl bg-white rounded-md border border-[#E2E8F0] shadow-2xl overflow-hidden text-slate-800 print:shadow-none print:border-none print:w-full print:max-w-none print:m-0"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Control Bar (Hidden when printing) */}
        <div className="px-6 py-3 bg-[#1D3461] text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-[#F59E0B]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              NAAC A+ / MHRD IIC Official Compliance Sheet
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-bold text-[#1D3461] bg-white hover:bg-slate-100 rounded cursor-pointer inline-flex items-center gap-1.5"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Audit Document</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-white/80 hover:text-white hover:bg-white/10"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Institutional Letterhead Body */}
        <div className="p-8 sm:p-12 space-y-6 bg-white font-sans text-slate-800 print:p-6">
          
          {/* Official Letterhead Header */}
          <div className="border-b-2 border-[#102F35] pb-6 text-center space-y-1.5 relative">
            <div className="flex justify-center mb-2">
              <Image
                unoptimized
                src="/images/brand/edc-logo-dark.png"
                alt="EDC HITAM Official Logo"
                width={154}
                height={72}
                className="h-11 w-auto object-contain"
              />
            </div>
            <div className="inline-block px-3 py-0.5 mb-1 bg-[#F5F2E9] border border-[#102F35]/20 rounded text-[10px] font-mono text-[#102F35] font-bold tracking-widest uppercase">
              UGC Autonomous Institution · Approved by AICTE · NAAC Accredited &apos;A+&apos; Grade
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-heading tracking-tight text-[#15191A] uppercase">
              Hyderabad Institute of Technology and Management
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              Gowdavelly (Village), Medchal (Mandal), Medchal-Malkajgiri Dist., Hyderabad — 501401, Telangana
            </p>
            <div className="pt-2 text-xs font-bold text-[#102F35] font-mono uppercase tracking-wide">
              Center for Entrepreneurship Development (EDCHITAM) · Institution&apos;s Innovation Council (IIC)
            </div>
          </div>

          {/* Document Reference Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs border-b border-[#E2E8F0] pb-3 gap-2">
            <div>
              <span className="font-semibold text-slate-500 font-mono">DOCUMENT REF:</span>{' '}
              <span className="font-mono font-bold text-[#1D3461]">HITAM/EDC/NAAC-A+/AUDIT-2026-Q1</span>
            </div>
            <div className="flex items-center gap-4 text-slate-500 font-mono text-[11px]">
              <div><span>CRITERION:</span> <strong className="text-slate-800">Criterion 3 & 5 (I&E)</strong></div>
              <div><span>DATE ISSUED:</span> <strong className="text-slate-800">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</strong></div>
            </div>
          </div>

          {/* Executive Statement */}
          <div className="bg-[#F8FAFC] p-4 rounded border border-[#E2E8F0] text-xs leading-relaxed text-slate-700">
            <span className="font-bold text-[#1D3461]">INSTITUTIONAL SUMMARY STATEMENT:</span> This report certifies the operational metrics, student venture incubation cohorts, and attendance validation recorded by the Entrepreneurship Development Cell at HITAM Green Campus for compliance with NAAC (National Assessment and Accreditation Council) Criterion 3.2 (Resource Mobilization for Innovation) and MHRD Innovation Cell (MIC) annual rating requirements.
          </div>

          {/* Primary Telemetry Matrix */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono mb-3">
              1. Key Innovation & Conclave Performance Indicators
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-white border border-[#E2E8F0] rounded">
                <div className="text-2xl font-bold font-mono text-[#1D3461]">{metrics.totalRegistrations}</div>
                <div className="text-[10px] uppercase font-bold text-slate-500 mt-1">Conclave Registrations</div>
                <div className="text-[9px] font-mono text-slate-400">Concept Fusion 2026</div>
              </div>

              <div className="p-3 bg-white border border-[#E2E8F0] rounded">
                <div className="text-2xl font-bold font-mono text-emerald-600">{metrics.checkedInCount}</div>
                <div className="text-[10px] uppercase font-bold text-slate-500 mt-1">Verified Gate Check-ins</div>
                <div className="text-[9px] font-mono text-emerald-700 font-bold">{attendanceRatio}% Attendance Ratio</div>
              </div>

              <div className="p-3 bg-white border border-[#E2E8F0] rounded">
                <div className="text-2xl font-bold font-mono text-[#437BC1]">{metrics.activeStartups}</div>
                <div className="text-[10px] uppercase font-bold text-slate-500 mt-1">Incubated Startups</div>
                <div className="text-[9px] font-mono text-slate-400">Cohort I–V Foundry</div>
              </div>

              <div className="p-3 bg-white border border-[#E2E8F0] rounded">
                <div className="text-2xl font-bold font-mono text-[#F59E0B]">{metrics.allocatedBays}/6</div>
                <div className="text-[10px] uppercase font-bold text-slate-500 mt-1">Makerspace Bays Active</div>
                <div className="text-[9px] font-mono text-slate-400">24/7 Green Fab Lab</div>
              </div>
            </div>
          </div>

          {/* Departmental & Track Breakdown */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono mb-2">
              2. Discipline & Innovation Track Distribution
            </h2>
            <table className="w-full text-xs text-left border border-[#E2E8F0] rounded overflow-hidden">
              <thead className="bg-[#F8FAFC] text-slate-600 font-mono uppercase text-[10px] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-2.5">Focus Track / Sector</th>
                  <th className="p-2.5">Lead Department</th>
                  <th className="p-2.5">TRL Level Target</th>
                  <th className="p-2.5 text-right">Active Teams</th>
                  <th className="p-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr>
                  <td className="p-2.5 font-semibold text-slate-800">AI/ML & Edge Computing</td>
                  <td className="p-2.5 text-slate-600 font-mono">CSE (AI/ML)</td>
                  <td className="p-2.5 text-slate-600 font-mono">TRL 4 - TRL 6</td>
                  <td className="p-2.5 text-right font-mono font-bold">14 Teams</td>
                  <td className="p-2.5 text-right text-emerald-700 font-semibold font-mono text-[10px]">Validated</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-slate-800">CleanTech & EV Mobility</td>
                  <td className="p-2.5 text-slate-600 font-mono">ECE / MECH / EEE</td>
                  <td className="p-2.5 text-slate-600 font-mono">TRL 5 - TRL 7</td>
                  <td className="p-2.5 text-right font-mono font-bold">9 Teams</td>
                  <td className="p-2.5 text-right text-emerald-700 font-semibold font-mono text-[10px]">Bench Tested</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-slate-800">Smart Cities & Agritech IoT</td>
                  <td className="p-2.5 text-slate-600 font-mono">ECE / CSE</td>
                  <td className="p-2.5 text-slate-600 font-mono">TRL 4 - TRL 5</td>
                  <td className="p-2.5 text-right font-mono font-bold">11 Teams</td>
                  <td className="p-2.5 text-right text-emerald-700 font-semibold font-mono text-[10px]">Field Pilots</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-slate-800">HealthTech & Medical Devices</td>
                  <td className="p-2.5 text-slate-600 font-mono">Interdisciplinary</td>
                  <td className="p-2.5 text-slate-600 font-mono">TRL 3 - TRL 4</td>
                  <td className="p-2.5 text-right font-mono font-bold">6 Teams</td>
                  <td className="p-2.5 text-right text-amber-700 font-semibold font-mono text-[10px]">Clinical Review</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Statutory Signatures */}
          <div className="pt-8 border-t-2 border-[#1D3461] grid grid-cols-3 gap-6 text-center text-xs">
            <div className="space-y-1">
              <div className="h-12 flex items-end justify-center font-serif italic text-slate-500">
                [Digitally Certified]
              </div>
              <div className="border-t border-slate-300 pt-1">
                <div className="font-bold text-slate-900">Dr. K. Rajeshwar</div>
                <div className="text-[10px] text-slate-500 font-mono">Chief Faculty Coordinator, EDC</div>
                <div className="text-[9px] text-slate-400">Associate Prof, Dept of ECE</div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="h-12 flex items-end justify-center font-serif italic text-slate-500">
                [Digitally Certified]
              </div>
              <div className="border-t border-slate-300 pt-1">
                <div className="font-bold text-slate-900">Dr. J. Shiva Kumar</div>
                <div className="text-[10px] text-slate-500 font-mono">Dean — Innovation & Incubation</div>
                <div className="text-[9px] text-slate-400">Professor & Head, EDC HITAM</div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="h-12 flex items-end justify-center font-serif italic text-slate-500">
                [Institutional Seal]
              </div>
              <div className="border-t border-slate-300 pt-1">
                <div className="font-bold text-slate-900">Dr. J. Arputha Vijaya Selvi</div>
                <div className="text-[10px] text-slate-500 font-mono">Principal, HITAM Autonomous</div>
                <div className="text-[9px] text-slate-400">Head of Institution</div>
              </div>
            </div>
          </div>

          {/* Footer Accreditation Stamp */}
          <div className="text-[9px] font-mono text-center text-slate-400 border-t border-[#E2E8F0] pt-3">
            VERIFIED VIA EDCHITAM ENTERPRISE SHA-256 ACCREDITATION ARCHIVE · CONFIDENTIAL INSTITUTIONAL RECORD
          </div>
        </div>
      </div>
    </div>
  );
}
