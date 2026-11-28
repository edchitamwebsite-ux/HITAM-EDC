'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  Users, 
  Sparkles, 
  ArrowRight, 
  Send, 
  Check, 
  Briefcase, 
  Clock, 
  Building2 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

interface RoleListing {
  id: string;
  startupName: string;
  sector: string;
  roleTitle: string;
  commitment: string;
  skills: string[];
  founder: string;
  stage: string;
}

export function CoFounderOpportunityPreview() {
  const [selectedRole, setSelectedRole] = React.useState<RoleListing | null>(null);
  const [applicantName, setApplicantName] = React.useState('');
  const [applicantEmail, setApplicantEmail] = React.useState('');
  const [portfolioLink, setPortfolioLink] = React.useState('');
  const [pitchText, setPitchText] = React.useState('');
  const [isSuccess, setIsSuccess] = React.useState(false);

  const featuredRoles: RoleListing[] = [
    {
      id: 'role-1',
      startupName: 'AgroSense AI',
      sector: 'AgriTech & IoT',
      roleTitle: 'Lead Embedded IoT Firmware Engineer',
      commitment: 'Part-Time / Co-Founder Equity',
      skills: ['ESP32', 'FreeRTOS', 'LoRaWAN', 'Sensors'],
      founder: 'Vikram Reddy (ECE 2026)',
      stage: 'Seed / Field Testing'
    },
    {
      id: 'role-2',
      startupName: 'CleanWatt Dynamics',
      sector: 'CleanTech Hardware',
      roleTitle: 'Mechanical Design & Thermal CAD Lead',
      commitment: 'Core Founding Member',
      skills: ['SolidWorks', 'Ansys Thermal', 'Sheet Metal'],
      founder: 'Sneha Patel (Mech 2026)',
      stage: 'Prototyping Bay'
    },
    {
      id: 'role-3',
      startupName: 'MedPulse Diagnostic',
      sector: 'HealthTech & Edge AI',
      roleTitle: 'Full-Stack Next.js & Edge ML Engineer',
      commitment: 'Technical Co-Founder',
      skills: ['Next.js', 'TensorFlow Lite', 'Tailwind', 'Supabase'],
      founder: 'Shaik Rehan (CSE 2026)',
      stage: 'Catalyst Cohort 5'
    }
  ];

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !applicantEmail) return;

    const application = {
      role_id: selectedRole?.id,
      startup_name: selectedRole?.startupName,
      role_title: selectedRole?.roleTitle,
      applicant_name: applicantName,
      applicant_email: applicantEmail,
      portfolio_link: portfolioLink,
      pitch_text: pitchText,
      timestamp: new Date().toISOString()
    };

    try {
      const existing = JSON.parse(localStorage.getItem('edc_collab_requests') || '[]');
      existing.push(application);
      localStorage.setItem('edc_collab_requests', JSON.stringify(existing));
    } catch {}

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setSelectedRole(null);
      setApplicantName('');
      setApplicantEmail('');
      setPortfolioLink('');
      setPitchText('');
    }, 2200);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {featuredRoles.map((item) => (
          <div 
            key={item.id} 
            className="p-6 rounded-2xl bg-white border border-slate-200 shadow-card hover:shadow-lg transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="teal" className="text-[10px]">
                  {item.sector}
                </Badge>
                <span className="text-[10px] text-slate-500 font-mono font-medium">
                  {item.stage}
                </span>
              </div>

              <div>
                <h4 className="text-base font-bold text-navy-900 font-heading">
                  {item.roleTitle}
                </h4>
                <div className="text-xs text-teal-700 font-semibold flex items-center gap-1.5 mt-0.5">
                  <Building2 className="h-3 w-3" />
                  {item.startupName}
                </div>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                <span>{item.commitment}</span>
              </div>

              {/* Skills Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.skills.map((skill, sIdx) => (
                  <span 
                    key={sIdx} 
                    className="px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700 border border-slate-200/80 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">
                Founder: <strong className="text-slate-600">{item.founder}</strong>
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedRole(item)}
                className="text-xs gap-1 font-semibold text-teal-700 border-teal-200 hover:bg-teal-50"
              >
                Apply
                <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Application Modal */}
      <Modal
        isOpen={Boolean(selectedRole)}
        onClose={() => setSelectedRole(null)}
        maxWidth="md"
      >
        {isSuccess ? (
          <div className="text-center py-6 space-y-3">
            <div className="h-12 w-12 rounded-full bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center mx-auto">
              <Check className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-bold text-navy-900 font-heading">Application Sent!</h4>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Your details and pitch have been delivered to the founders of <strong>{selectedRole?.startupName}</strong>. Check your Student Dashboard for updates.
            </p>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <Badge variant="teal" className="text-[10px] mb-1">
                Co-Founder & Team Application
              </Badge>
              <h4 className="text-lg font-bold text-navy-900 font-heading">
                Apply for {selectedRole?.roleTitle}
              </h4>
              <p className="text-xs text-slate-500">
                Connecting with <strong>{selectedRole?.startupName}</strong> ({selectedRole?.founder})
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shaik Rehan"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">College Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. student@hitam.org"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">GitHub / LinkedIn / Portfolio URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={portfolioLink}
                  onChange={(e) => setPortfolioLink(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Brief Note on How You Can Add Value</label>
                <textarea
                  rows={3}
                  placeholder="Relevant coursework, hardware/coding projects, or past competition experience..."
                  value={pitchText}
                  onChange={(e) => setPitchText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedRole(null)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" variant="teal" size="sm" className="text-xs gap-1.5 font-bold">
                <Send className="h-3.5 w-3.5" />
                Submit Application
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
