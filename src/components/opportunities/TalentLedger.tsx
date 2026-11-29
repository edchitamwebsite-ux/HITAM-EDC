'use client';

import * as React from 'react';
import { ArrowRight, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getRoles, TalentRole } from '@/lib/data-store';

export function TalentLedger() {
  const [roles, setRoles] = React.useState<TalentRole[]>([]);

  const loadData = React.useCallback(() => {
    setRoles(getRoles());
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  const handleApply = (roleTitle: string, startupName: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open_role_apply_modal', {
        detail: {
          roleTitle,
          startupName,
        }
      }));
    }
  };

  return (
    <div className="w-full border border-[#E2E8F0] rounded-md bg-white overflow-hidden shadow-xs">
      
      {/* Table Header */}
      <div className="grid grid-cols-12 px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
        <div className="col-span-5 md:col-span-4">Role & Venture</div>
        <div className="hidden md:block md:col-span-4">Technical Stack & Stack BOM</div>
        <div className="hidden lg:block lg:col-span-2">Commitment</div>
        <div className="col-span-7 md:col-span-4 lg:col-span-2 text-right">Action</div>
      </div>

      {/* Ledger Rows */}
      <div className="divide-y divide-[#E2E8F0]">
        {roles.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#437BC1] font-bold block">
            Co-Founder Network
          </span>
          <h4 className="text-sm font-bold text-[#1D3461] font-heading">
            No Open Roles Listed Yet
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Student venture founders will post open engineering, firmware, and business development positions here.
          </p>
        </div>
      ) : (
        roles.map((item) => (
          <div
            key={item.id}
            className="grid grid-cols-12 px-5 py-4 items-center gap-2 hover:bg-[#F8FAFC] transition-colors"
          >
            {/* Title & Venture */}
            <div className="col-span-7 md:col-span-4 space-y-0.5">
              <span className="text-xs font-bold text-[#1D3461] block leading-tight font-heading">
                {item.title}
              </span>
              <div className="text-[11px] text-slate-500 font-mono">
                <span className="font-semibold text-[#174581]">{item.startup}</span> · {item.founderLead}
              </div>
            </div>

            {/* Stack Tags */}
            <div className="hidden md:flex md:col-span-4 flex-wrap gap-1">
              {(item.stack || []).map((s, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600"
                >
                  {s}
                </span>
              ))}
            </div>

            {/* Commitment / Compensation */}
            <div className="hidden lg:block lg:col-span-2 text-[11px] font-mono text-slate-500">
              <span className="block font-medium text-slate-700">{item.commitment}</span>
              <span className="text-[10px] text-[#5A83B5]">{item.compensation}</span>
            </div>

            {/* Apply Action Button */}
            <div className="col-span-5 md:col-span-4 lg:col-span-2 text-right">
              <Button
                variant="outline-light"
                size="sm"
                onClick={() => handleApply(item.title, item.startup)}
                className="text-xs font-mono font-semibold text-[#437BC1] hover:text-white hover:bg-[#437BC1] border-[#437BC1]/40"
              >
                Apply →
              </Button>
            </div>
          </div>
        )))}
      </div>

    </div>
  );
}
