'use client';

import * as React from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { getMentors, MentorMember } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProtectedImage } from '@/components/security/ProtectedImage';
import { KineticHeading, MaskedReveal, ImageMaskReveal, TiltCard } from '@/components/motion/MotionPrimitives';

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
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen">
      <PageHeader
        eyebrow={team.eyebrow}
        title={team.title}
        description={team.description}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#15191A] hover:bg-[#F5F2E9] text-xs font-semibold transition-colors shadow-sm"
          >
            Contact Board
          </Link>
        }
      />

      {/* Faculty Governance Board on Warm Ivory (#F5F2E9) */}
      <section className="py-12 bg-[#F5F2E9] text-[#15191A] border-b border-[#15191A]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#15191A]/10 pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#65A88A] font-semibold">
                Board Section 01
              </span>
              <KineticHeading as="h2" className="text-xl sm:text-2xl font-semibold text-[#15191A] font-heading">
                Faculty Advisory &amp; Incubation Board
              </KineticHeading>
            </div>
            <span className="text-xs font-mono text-[#424B4D]">HITAM Academic Senate</span>
          </div>

          <div className="border border-[#15191A]/10 rounded-2xl overflow-hidden bg-white divide-y divide-[#15191A]/10 shadow-card">
            {facultyList.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#424B4D] font-mono">
                Faculty advisory board and incubation council appointments for the current session will be announced shortly.
              </div>
            ) : (
              facultyList.map((item, idx) => (
                <MaskedReveal key={item.id} delay={idx * 0.05}>
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5F2E9]/60 transition-colors">
                    <div className="flex items-start gap-4 max-w-2xl">
                      <div className="h-16 w-16 rounded-xl border border-[#15191A]/15 bg-[#102F35] text-white font-semibold text-base flex items-center justify-center shrink-0 overflow-hidden">
                        {item.image ? (
                          <ImageMaskReveal className="w-16 h-16 rounded-xl">
                            <ProtectedImage
                              src={item.image}
                              alt={item.name}
                              objectFit="cover"
                              aspectRatioClass="w-16 h-16"
                              showWatermark={false}
                              enableAntiCapture={true}
                            />
                          </ImageMaskReveal>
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
                        <span className="text-[10px] font-mono font-semibold uppercase text-[#65A88A] block">
                          {item.role} · {item.category}
                        </span>
                        <h3 className="text-base font-semibold text-[#15191A] font-heading">{item.name}</h3>
                        <p className="text-xs text-[#424B4D] font-mono">
                          {[item.department, item.affiliation].filter(Boolean).join(' · ')}
                        </p>
                        {(item.responsibility || item.bio) && (
                          <p className="text-xs text-[#424B4D] leading-relaxed pt-1">
                            {item.responsibility || item.bio}
                          </p>
                        )}
                        {item.responsibility && item.bio && item.bio !== item.responsibility && (
                          <p className="text-[11px] text-[#424B4D]/80 leading-relaxed">{item.bio}</p>
                        )}
                      </div>
                    </div>
                    {item.email && (
                      <div className="shrink-0 text-left sm:text-right">
                        <a
                          href={`mailto:${item.email}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#15191A]/15 bg-[#F5F2E9] text-xs font-mono text-[#15191A] hover:bg-[#102F35] hover:text-white transition-colors"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#65A88A]" />
                          <span>Contact</span>
                        </a>
                      </div>
                    )}
                  </div>
                </MaskedReveal>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Student Steering Group on Deep Cinematic Teal (#102F35) */}
      <section className="py-16 bg-[#102F35] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#65A88A] font-semibold">
                Board Section 02
              </span>
              <KineticHeading as="h2" className="text-xl sm:text-2xl font-semibold text-white font-heading">
                Executive Council &amp; Student Steering Committee
              </KineticHeading>
            </div>
            <span className="text-xs font-mono text-[#D5A45D]">Student Leadership</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studentList.length === 0 ? (
              <div className="col-span-full border border-dashed border-white/20 rounded-2xl p-8 text-center text-xs text-[#F5F2E9]/75 font-mono bg-[#15191A]">
                Student steering committee appointments for the current session will be announced shortly.
              </div>
            ) : (
              studentList.map((member, idx) => (
                <MaskedReveal key={member.id} delay={0.05 * (idx % 4)}>
                  <TiltCard className="h-full">
                    <div className="h-full p-5 rounded-2xl border border-white/15 bg-[#15191A] flex items-start gap-4 hover:border-[#65A88A] transition-colors shadow-card">
                      <div className="h-16 w-16 rounded-xl border border-white/15 bg-[#102F35] text-white font-semibold text-base flex items-center justify-center shrink-0 overflow-hidden">
                        {member.image ? (
                          <ImageMaskReveal className="w-16 h-16 rounded-xl">
                            <ProtectedImage
                              src={member.image}
                              alt={member.name}
                              objectFit="cover"
                              aspectRatioClass="w-16 h-16"
                              showWatermark={false}
                              enableAntiCapture={true}
                            />
                          </ImageMaskReveal>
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
                          <span className="text-[10px] font-mono font-semibold text-[#65A88A] uppercase">
                            {member.role}
                          </span>
                          <span className="text-[10px] font-mono text-[#D5A45D]">{member.department}</span>
                        </div>
                        <h4 className="text-base font-semibold text-white font-heading">{member.name}</h4>
                        {member.affiliation && (
                          <p className="text-[11px] font-mono text-white/60">{member.affiliation}</p>
                        )}
                        <p className="text-xs text-[#F5F2E9]/75 leading-relaxed">
                          {member.responsibility || member.bio || 'Steering committee operations & leadership.'}
                        </p>
                        {member.email && (
                          <div className="pt-1">
                            <a
                              href={`mailto:${member.email}`}
                              className="text-[11px] font-mono text-[#65A88A] hover:underline"
                            >
                              {member.email}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </TiltCard>
                </MaskedReveal>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
