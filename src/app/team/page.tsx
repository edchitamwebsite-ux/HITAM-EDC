'use client';

import * as React from 'react';
import Link from 'next/link';
import { ShieldCheck, Mail, ArrowUpRight, Award } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getMentors, MentorMember } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProtectedImage } from '@/components/security/ProtectedImage';

export default function TeamPage() {
  const [mentors, setMentors] = React.useState<MentorMember[]>([]);
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);

  const loadData = React.useCallback(() => {
    setMentors(getMentors());
    setSiteContent(getSiteContent());
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  const team = siteContent?.teamPage || DEFAULT_SITE_CONTENT.teamPage;

  const facultyList = mentors.filter(m => m.category === 'Faculty Advisory' || m.category === 'Industry Mentor');
  const studentList = mentors.filter(m => m.category === 'Student Steering Committee' || m.category === 'Executive Council');

  return (
    <div className="bg-white text-slate-700 min-h-screen pb-16">
      <PageHeader
        eyebrow={team.eyebrow}
        title={team.title}
        description={team.description}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-slate-50 text-xs font-semibold text-[#1D3461] transition-colors"
          >
            Contact Board
          </Link>
        }
      />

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
            {facultyList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-mono">
                Faculty advisory board and incubation council appointments for the current session will be announced shortly.
              </div>
            ) : (
              facultyList.map((item) => (
              <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors">
                <div className="flex items-start gap-4 max-w-2xl">
                  <div className="h-16 w-16 rounded-md border border-[#E2E8F0] bg-[#1D3461] text-white font-bold text-base flex items-center justify-center shrink-0 overflow-hidden">
                    {item.image ? (
                      <ProtectedImage
                        src={item.image}
                        alt={item.name}
                        objectFit="cover"
                        aspectRatioClass="w-16 h-16"
                        showWatermark={false}
                        enableAntiCapture={true}
                      />
                    ) : (
                      <span>{item.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#437BC1] block">
                      {item.role} · {item.category}
                    </span>
                    <h3 className="text-base font-bold text-[#1D3461] font-heading">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      {[item.department, item.affiliation].filter(Boolean).join(' · ')}
                    </p>
                    {(item.responsibility || item.bio) && (
                      <p className="text-xs text-slate-600 leading-relaxed pt-1">
                        {item.responsibility || item.bio}
                      </p>
                    )}
                    {item.responsibility && item.bio && item.bio !== item.responsibility && (
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {item.bio}
                      </p>
                    )}
                  </div>
                </div>
                {item.email && (
                  <div className="shrink-0 text-left sm:text-right">
                    <a
                      href={`mailto:${item.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E2E8F0] bg-white text-xs font-mono text-[#174581] hover:bg-slate-50 transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#5A83B5]" />
                      <span>Contact</span>
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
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
                Executive Council & Student Steering Committee
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">Student Leadership</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studentList.length === 0 ? (
              <div className="col-span-full border border-dashed border-[#E2E8F0] rounded-md p-8 text-center text-xs text-slate-500 font-mono bg-[#F8FAFC]">
                Student steering committee appointments for the current session will be announced shortly.
              </div>
            ) : (
              studentList.map((member) => (
              <div
                key={member.id}
                className="p-5 rounded-md border border-[#E2E8F0] bg-white shadow-xs flex items-start gap-4 hover:border-[#376996]/50 transition-colors"
              >
                <div className="h-16 w-16 rounded-md border border-[#E2E8F0] bg-[#1D3461] text-white font-bold text-base flex items-center justify-center shrink-0 overflow-hidden">
                  {member.image ? (
                    <ProtectedImage
                      src={member.image}
                      alt={member.name}
                      objectFit="cover"
                      aspectRatioClass="w-16 h-16"
                      showWatermark={false}
                      enableAntiCapture={true}
                    />
                  ) : (
                    <span>{member.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}</span>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-1.5">
                    <span className="text-[10px] font-mono font-bold text-[#174581] uppercase">
                      {member.role}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {member.department}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-[#1D3461] font-heading">
                    {member.name}
                  </h4>
                  {member.affiliation && (
                    <p className="text-[11px] font-mono text-slate-500">{member.affiliation}</p>
                  )}
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {member.responsibility || member.bio || 'Steering committee operations & leadership.'}
                  </p>
                  {member.email && (
                    <div className="pt-1">
                      <a
                        href={`mailto:${member.email}`}
                        className="text-[11px] font-mono text-[#437BC1] hover:underline"
                      >
                        {member.email}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          </div>
        </div>
      </section>

    </div>
  );
}
