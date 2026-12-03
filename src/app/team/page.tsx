'use client';

import * as React from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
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

  const facultyList = mentors.filter((m) => m.category === 'Faculty Advisory' || m.category === 'Industry Mentor');
  const studentList = mentors.filter(
    (m) => m.category === 'Student Steering Committee' || m.category === 'Executive Council'
  );

  return (
    <div className="bg-[#070D10] text-[#E4ECEF] min-h-screen pb-16">
      <PageHeader
        eyebrow={team.eyebrow}
        title={team.title}
        description={team.description}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white transition-colors"
          >
            Contact Board
          </Link>
        }
      />

      {/* Faculty Governance Board */}
      <section className="py-12 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-emerald-400 font-semibold">
                Board Section 01
              </span>
              <h2 className="text-xl font-semibold text-[#F3F6F7] font-heading">
                Faculty Advisory &amp; Incubation Board
              </h2>
            </div>
            <span className="text-xs font-mono text-[#7F939C]">HITAM Academic Senate</span>
          </div>

          <div className="border border-white/10 rounded-2xl overflow-hidden bg-[#0C1519] divide-y divide-white/[0.08]">
            {facultyList.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#9CB0B8] font-mono">
                Faculty advisory board and incubation council appointments for the current session will be announced shortly.
              </div>
            ) : (
              facultyList.map((item) => (
                <div
                  key={item.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-start gap-4 max-w-2xl">
                    <div className="h-16 w-16 rounded-xl border border-white/15 bg-[#070D10] text-white font-semibold text-base flex items-center justify-center shrink-0 overflow-hidden">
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
                        <span>
                          {item.name
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-semibold uppercase text-emerald-400 block">
                        {item.role} · {item.category}
                      </span>
                      <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">{item.name}</h3>
                      <p className="text-xs text-[#7F939C] font-mono">
                        {[item.department, item.affiliation].filter(Boolean).join(' · ')}
                      </p>
                      {(item.responsibility || item.bio) && (
                        <p className="text-xs text-[#9CB0B8] leading-relaxed pt-1">
                          {item.responsibility || item.bio}
                        </p>
                      )}
                      {item.responsibility && item.bio && item.bio !== item.responsibility && (
                        <p className="text-[11px] text-[#7F939C] leading-relaxed">{item.bio}</p>
                      )}
                    </div>
                  </div>
                  {item.email && (
                    <div className="shrink-0 text-left sm:text-right">
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-white/[0.05] text-xs font-mono text-white hover:bg-white/[0.12] transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5 text-emerald-400" />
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
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-emerald-400 font-semibold">
                Board Section 02
              </span>
              <h2 className="text-xl font-semibold text-[#F3F6F7] font-heading">
                Executive Council &amp; Student Steering Committee
              </h2>
            </div>
            <span className="text-xs font-mono text-[#7F939C]">Student Leadership</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studentList.length === 0 ? (
              <div className="col-span-full border border-dashed border-white/15 rounded-2xl p-8 text-center text-xs text-[#9CB0B8] font-mono bg-[#0C1519]">
                Student steering committee appointments for the current session will be announced shortly.
              </div>
            ) : (
              studentList.map((member) => (
                <div
                  key={member.id}
                  className="p-5 rounded-2xl border border-white/10 bg-[#0C1519] flex items-start gap-4 hover:border-emerald-400/30 transition-colors"
                >
                  <div className="h-16 w-16 rounded-xl border border-white/15 bg-[#070D10] text-white font-semibold text-base flex items-center justify-center shrink-0 overflow-hidden">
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
                      <span>
                        {member.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                      <span className="text-[10px] font-mono font-semibold text-emerald-400 uppercase">
                        {member.role}
                      </span>
                      <span className="text-[10px] font-mono text-[#7F939C]">{member.department}</span>
                    </div>
                    <h4 className="text-base font-semibold text-[#F3F6F7] font-heading">{member.name}</h4>
                    {member.affiliation && (
                      <p className="text-[11px] font-mono text-[#7F939C]">{member.affiliation}</p>
                    )}
                    <p className="text-xs text-[#9CB0B8] leading-relaxed">
                      {member.responsibility || member.bio || 'Steering committee operations & leadership.'}
                    </p>
                    {member.email && (
                      <div className="pt-1">
                        <a
                          href={`mailto:${member.email}`}
                          className="text-[11px] font-mono text-emerald-400 hover:underline"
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
