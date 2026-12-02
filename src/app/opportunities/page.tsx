'use client';

import * as React from 'react';
import { TalentLedger } from '@/components/opportunities/TalentLedger';
import { getGrants, getRoles, OpportunityGrant, TalentRole } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { sanitizeExternalUrl } from '@/lib/utils';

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
    // Consider deadline valid through the end of that calendar day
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
    <div className="bg-white text-slate-700 min-h-screen pb-16">
      <PageHeader
        eyebrow={opp.eyebrow}
        title={opp.title}
        description={opp.description}
      >
        <div className="mt-8 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('roles')}
            className={`text-xs font-semibold py-1.5 border-b-2 transition-colors ${
              activeTab === 'roles'
                ? 'border-[#437BC1] text-[#1D3461]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Open Technical, Intern &amp; Co-Founder Roles ({rolesList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('grants')}
            className={`text-xs font-semibold py-1.5 border-b-2 transition-colors ${
              activeTab === 'grants'
                ? 'border-[#437BC1] text-[#1D3461]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Grants, Competitions &amp; Accelerators ({grantsList.length})
          </button>
        </div>
      </PageHeader>

      {/* Content */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'roles' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 border-b border-[#E2E8F0] pb-2">
                <span>Direct Applications forwarded to Student Founder Teams</span>
                <span className="text-[#174581] font-bold">Confidentiality Assured</span>
              </div>
              <TalentLedger />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Grant Category & Expiry Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E2E8F0]">
                <div className="flex flex-wrap items-center gap-2">
                  {grantCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGrantCategory(cat)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                        grantCategory === cat
                          ? 'bg-[#1D3461] text-white'
                          : 'bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600 hover:text-[#1D3461]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-mono text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showExpiredGrants}
                    onChange={(e) => setShowExpiredGrants(e.target.checked)}
                    className="rounded border-slate-300 text-[#174581]"
                  />
                  <span>Show Expired Listings</span>
                </label>
              </div>

              <div className="border border-[#E2E8F0] rounded-md overflow-hidden bg-white shadow-xs">
                <div className="hidden md:grid grid-cols-12 px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                  <div className="col-span-4">Program &amp; Host</div>
                  <div className="col-span-4">Scope &amp; Award</div>
                  <div className="col-span-2">Deadline &amp; Status</div>
                  <div className="col-span-2 text-right">Portal</div>
                </div>

                <div className="divide-y divide-[#E2E8F0]">
                  {filteredGrants.length === 0 ? (
                    <div className="p-10 text-center space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#437BC1] font-bold block">
                        Opportunity Registry
                      </span>
                      <h2 className="text-sm font-bold text-[#1D3461] font-heading">
                        No Active Grants or Programs in This Filter
                      </h2>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                        Upcoming institutional seed grants, state accelerators, and competitions will appear here when posted by administration.
                      </p>
                    </div>
                  ) : filteredGrants.map((item) => {
                    const expired = isDeadlineExpired(item.deadline);
                    const safeUrl = sanitizeExternalUrl(item.link_url);
                    return (
                      <div
                        key={item.id}
                        className={`grid grid-cols-1 md:grid-cols-12 px-5 py-4 md:items-center gap-3 transition-colors ${
                          expired ? 'bg-slate-50/70 opacity-75' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="md:col-span-4 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <strong className="text-xs font-bold text-[#1D3461] font-heading">{item.title}</strong>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600">
                              {item.category}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 font-mono block">{item.organization}</span>
                        </div>

                        <div className="md:col-span-4 text-xs text-slate-600 space-y-0.5">
                          <p className="line-clamp-2 md:line-clamp-1">{item.description}</p>
                          {item.grant_or_prize && (
                            <span className="text-[11px] font-mono font-semibold text-[#174581] block">
                              {item.grant_or_prize}
                            </span>
                          )}
                        </div>

                        <div className="md:col-span-2 text-[11px] font-mono space-y-1">
                          <span className="block text-slate-600">
                            <span className="md:hidden font-bold text-slate-400 mr-1">Deadline:</span>
                            {item.deadline && !isNaN(new Date(item.deadline).getTime())
                              ? new Date(item.deadline).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
                              : 'Rolling'}
                          </span>
                          {expired ? (
                            <span className="inline-block text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                              Expired
                            </span>
                          ) : (
                            <span className="inline-block text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Active
                            </span>
                          )}
                        </div>

                        <div className="md:col-span-2 md:text-right">
                          {expired ? (
                            <span className="text-[11px] font-mono text-slate-400">Closed</span>
                          ) : safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#437BC1] hover:underline"
                            >
                              <span>Apply</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-400">Via Campus Desk</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
