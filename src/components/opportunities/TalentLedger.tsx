'use client';

import * as React from 'react';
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
      window.dispatchEvent(
        new CustomEvent('open_role_apply_modal', {
          detail: {
            roleTitle,
            startupName,
          },
        })
      );
    }
  };

  return (
    <div className="w-full border border-white/10 rounded-2xl bg-[#0C1519] overflow-hidden shadow-md">
      {/* Table Header */}
      <div className="grid grid-cols-12 px-5 py-3.5 bg-[#091014] border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-[#7F939C] font-semibold">
        <div className="col-span-5 md:col-span-4">Role &amp; Venture</div>
        <div className="hidden md:block md:col-span-4">Technical Stack &amp; Stack BOM</div>
        <div className="hidden lg:block lg:col-span-2">Commitment</div>
        <div className="col-span-7 md:col-span-4 lg:col-span-2 text-right">Action</div>
      </div>

      {/* Ledger Rows */}
      <div className="divide-y divide-white/[0.08]">
        {roles.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold block">
              Co-Founder Network
            </span>
            <h4 className="text-sm font-semibold text-[#F3F6F7] font-heading">
              No Open Roles Listed Yet
            </h4>
            <p className="text-xs text-[#9CB0B8] max-w-sm mx-auto leading-relaxed">
              Student venture founders will post open engineering, firmware, and business development positions here.
            </p>
          </div>
        ) : (
          roles.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 px-5 py-4 items-center gap-2 hover:bg-white/[0.03] transition-colors"
            >
              {/* Title & Venture */}
              <div className="col-span-7 md:col-span-4 space-y-0.5">
                <span className="text-xs font-semibold text-[#F3F6F7] block leading-tight font-heading">
                  {item.title}
                </span>
                <div className="text-[11px] text-[#7F939C] font-mono">
                  <span className="font-semibold text-emerald-400">{item.startup}</span> · {item.founderLead}
                </div>
              </div>

              {/* Stack Tags */}
              <div className="hidden md:flex md:col-span-4 flex-wrap gap-1.5">
                {(item.stack || []).map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.05] border border-white/10 text-[#B4C3CA]"
                  >
                    {s}
                  </span>
                ))}
              </div>

              {/* Commitment / Compensation */}
              <div className="hidden lg:block lg:col-span-2 text-[11px] font-mono text-[#7F939C]">
                <span className="block font-medium text-[#E4ECEF]">{item.commitment}</span>
                <span className="text-[10px] text-emerald-400">{item.compensation}</span>
              </div>

              {/* Apply Action Button */}
              <div className="col-span-5 md:col-span-4 lg:col-span-2 text-right">
                <Button
                  variant="outline-dark"
                  size="sm"
                  onClick={() => handleApply(item.title, item.startup)}
                  className="text-xs font-mono font-semibold text-white hover:bg-white hover:text-[#0B0F12] border-white/20"
                >
                  Apply →
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
