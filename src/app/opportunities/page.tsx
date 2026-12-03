'use client';

import * as React from 'react';
import { TalentLedger } from '@/components/opportunities/TalentLedger';
import { getGrants, getRoles, OpportunityGrant, TalentRole } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { sanitizeExternalUrl } from '@/lib/utils';
import { MaskedReveal } from '@/components/motion/MotionPrimitives';

export default function OpportunitiesPage() {
  const [activeTab, setActiveTab] = React.useState<'roles' | 'grants'>('roles');
  const [grantCategory, setGrantCategory] = React.useState<string>('All');
  const [showExpiredGrants, setShowExpiredGrants] = React.useState<boolean>(true);
  const [grantsList, setGrantsList] = React.useState<OpportunityGrant[]>([]);
  const [rolesList, setRolesList] = React.useState<TalentRole[]>([]);
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);

  const loadData = React.useCallback(() => {
    setGrantsList(getGrants());
    setRolesList(getRoles());
    setSiteContent(getSiteContent());
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  const opp = siteContent?.opportunitiesPage || DEFAULT_SITE_CONTENT.opportunitiesPage;

  const isDeadlineExpired = (deadline?: string) => {
    if (!deadline) return false;
    const d = new Date(deadline);
    if (isNaN(d.getTime())) return false;
    d.setHours(23, 59, 59, 999);
    return d.getTime() < Date.now();
  };

  const grantCategories = ['All', 'Grant', 'Incubation', 'Hackathon', 'Fellowship'];

  const filteredGrants = grantsList.filter((item) => {
    const matchesCategory = grantCategory === 'All' || item.category === grantCategory;
    const expired = isDeadlineExpired(item.deadline);
    const matchesStatus = showExpiredGrants || !expired;
    return matchesCategory && matchesStatus;
  });

  return (
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen pb-16">
      <PageHeader eyebrow={opp.eyebrow} title={opp.title} description={opp.description}>
        <div className="mt-8 pt-4 border-t border-white/10 flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('roles')}
            className={`text-xs font-semibold py-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'roles'
                ? 'border-[#65A88A] text-white'
                : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            Open Technical, Intern &amp; Co-Founder Roles ({rolesList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('grants')}
            className={`text-xs font-semibold py-1.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'grants'
                ? 'border-[#D5A45D] text-white'
                : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            Grants, Competitions &amp; Accelerators ({grantsList.length})
          </button>
        </div>
      </PageHeader>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'roles' ? (
            <MaskedReveal immediate>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#424B4D] border-b border-[#15191A]/10 pb-2">
                  <span>Direct Applications forwarded to Student Founder Teams</span>
                  <span className="text-[#102F35] font-semibold">Confidentiality Assured</span>
                </div>
                <TalentLedger />
              </div>
            </MaskedReveal>
          ) : (
            <MaskedReveal immediate>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#15191A]/10">
                  <div className="flex flex-wrap items-center gap-2">
                    {grantCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setGrantCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          grantCategory === cat
                            ? 'bg-[#102F35] text-white'
                            : 'bg-white border border-[#15191A]/15 text-[#424B4D] hover:text-[#15191A]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-mono text-[#424B4D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showExpiredGrants}
                      onChange={(e) => setShowExpiredGrants(e.target.checked)}
                      className="rounded border-[#15191A]/20 text-[#102F35]"
                    />
                    <span>Show Expired Listings</span>
                  </label>
                </div>

                <div className="border border-[#15191A]/10 rounded-2xl overflow-hidden bg-white shadow-card">
                  <div className="hidden md:grid grid-cols-12 px-5 py-3.5 bg-[#102F35] text-white border-b border-white/10 text-[10px] font-mono uppercase tracking-wider font-semibold">
                    <div className="col-span-4">Program &amp; Host</div>
                    <div className="col-span-4">Scope &amp; Award</div>
                    <div className="col-span-2">Deadline &amp; Status</div>
                    <div className="col-span-2 text-right">Portal</div>
                  </div>

                  <div className="divide-y divide-[#15191A]/10">
                    {filteredGrants.length === 0 ? (
                      <div className="p-10 text-center space-y-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#65A88A] font-semibold block">
                          Opportunity Registry
                        </span>
                        <h2 className="text-sm font-semibold text-[#15191A] font-heading">
                          No Active Grants or Programs in This Filter
                        </h2>
                        <p className="text-xs text-[#424B4D] max-w-sm mx-auto leading-relaxed">
                          Upcoming institutional seed grants, state accelerators, and competitions will appear here when posted by administration.
                        </p>
                      </div>
                    ) : (
                      filteredGrants.map((item) => {
                        const expired = isDeadlineExpired(item.deadline);
                        const safeUrl = sanitizeExternalUrl(item.link_url);
                        return (
                          <div
                            key={item.id}
                            className={`grid grid-cols-1 md:grid-cols-12 px-5 py-4 md:items-center gap-3 transition-colors ${
                              expired ? 'bg-[#EDE8DC]/50 opacity-70' : 'hover:bg-[#F5F2E9]/70'
                            }`}
                          >
                            <div className="md:col-span-4 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <strong className="text-xs font-semibold text-[#15191A] font-heading">
                                  {item.title}
                                </strong>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#F5F2E9] border border-[#15191A]/15 text-[#15191A]">
                                  {item.category}
                                </span>
                              </div>
                              <span className="text-[11px] text-[#424B4D] font-mono block">
                                {item.organization}
                              </span>
                            </div>

                            <div className="md:col-span-4 text-xs text-[#424B4D] space-y-0.5">
                              <p className="line-clamp-2 md:line-clamp-1">{item.description}</p>
                              {item.grant_or_prize && (
                                <span className="text-[11px] font-mono font-semibold text-[#102F35] block">
                                  {item.grant_or_prize}
                                </span>
                              )}
                            </div>

                            <div className="md:col-span-2 text-[11px] font-mono space-y-1">
                              <span className="block text-[#15191A]">
                                <span className="md:hidden font-semibold text-[#424B4D] mr-1">Deadline:</span>
                                {item.deadline && !isNaN(new Date(item.deadline).getTime())
                                  ? new Date(item.deadline).toLocaleDateString('en-IN', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })
                                  : 'Rolling'}
                              </span>
                              {expired ? (
                                <span className="inline-block text-[9px] font-semibold uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 border border-rose-500/30">
                                  Expired
                                </span>
                              ) : (
                                <span className="inline-block text-[9px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#65A88A]/20 text-[#102F35] border border-[#65A88A]/40">
                                  Active
                                </span>
                              )}
                            </div>

                            <div className="md:col-span-2 md:text-right">
                              {expired ? (
                                <span className="text-[11px] font-mono text-[#424B4D]">Closed</span>
                              ) : safeUrl ? (
                                <a
                                  href={safeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#102F35] hover:text-[#65A88A] hover:underline"
                                >
                                  <span>Apply</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                <span className="text-[11px] font-mono text-[#424B4D]">Via Campus Desk</span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </MaskedReveal>
          )}
        </div>
      </section>
    </div>
  );
}
