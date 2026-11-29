'use client';

import * as React from 'react';
import { TalentLedger } from '@/components/opportunities/TalentLedger';
import { getGrants, getRoles, OpportunityGrant, TalentRole } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { Button } from '@/components/ui/Button';
import { ExternalLink, Sparkles, Trophy, Calendar } from 'lucide-react';

export default function OpportunitiesPage() {
  const [activeTab, setActiveTab] = React.useState<'roles' | 'grants'>('roles');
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

  return (
    <div className="bg-white text-slate-700 min-h-screen pb-20">
      
      {/* Header */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider">
              {opp.eyebrow}
            </span>
            <h1 className="text-3xl font-extrabold text-[#1D3461] tracking-tight font-heading">
              {opp.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {opp.description}
            </p>
          </div>

          {/* Underline Tabs */}
          <div className="mt-8 pt-6 border-t border-[#E2E8F0] flex items-center gap-6">
            <button
              onClick={() => setActiveTab('roles')}
              className={`text-xs font-semibold py-1 border-b-2 transition-colors ${
                activeTab === 'roles'
                  ? 'border-[#437BC1] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Open Technical & Co-Founder Roles ({rolesList.length})
            </button>
            <button
              onClick={() => setActiveTab('grants')}
              className={`text-xs font-semibold py-1 border-b-2 transition-colors ${
                activeTab === 'grants'
                  ? 'border-[#437BC1] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Institutional Grants & State Accelerators ({grantsList.length})
            </button>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'roles' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 border-b border-[#E2E8F0] pb-2">
                <span>Direct Applications forwarded to Student Founder Teams</span>
                <span className="text-[#174581] font-bold">Confidentiality Assured</span>
              </div>
              <TalentLedger />
            </div>
          ) : (
            <div className="border border-[#E2E8F0] rounded-md overflow-hidden bg-white shadow-xs">
              <div className="grid grid-cols-12 px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                <div className="col-span-4">Program & Host</div>
                <div className="col-span-4">Scope & Grant Size</div>
                <div className="col-span-2">Deadline</div>
                <div className="col-span-2 text-right">Portal</div>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {grantsList.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#437BC1] font-bold block">
                      Grant Registry
                    </span>
                    <h4 className="text-sm font-bold text-[#1D3461] font-heading">
                      No State Accelerators or Grants Currently Listed
                    </h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                      Upcoming institutional seed grants and state catalyst applications will be posted here by the secretariat.
                    </p>
                  </div>
                ) : grantsList.map((opp) => (
                  <div key={opp.id} className="grid grid-cols-12 px-5 py-4 items-center gap-2 hover:bg-[#F8FAFC] transition-colors">
                    <div className="col-span-4 space-y-0.5">
                      <strong className="text-xs font-bold text-[#1D3461] block font-heading">{opp.title}</strong>
                      <span className="text-[11px] text-slate-500 font-mono">{opp.organization}</span>
                    </div>

                    <div className="col-span-4 text-xs text-slate-600 line-clamp-1">
                      {opp.description}
                    </div>

                    <div className="col-span-2 text-[11px] font-mono text-slate-500">
                      {new Date(opp.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>

                    <div className="col-span-2 text-right">
                      <a
                        href={opp.link_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#437BC1] hover:underline"
                      >
                        <span>Apply</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
