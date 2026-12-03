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
    <div className="w-full border border-white/15 rounded-2xl bg-[#15191A] overflow-hidden shadow-elevated text-white">
      <div className="grid grid-cols-12 px-5 py-3.5 bg-[#0D1112] border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-white/55 font-semibold">
        <div className="col-span-5 md:col-span-4">Role &amp; Venture</div>
        <div className="hidden md:block md:col-span-4">Technical Stack &amp; Stack BOM</div>
        <div className="hidden lg:block lg:col-span-2">Commitment</div>
        <div className="col-span-7 md:col-span-4 lg:col-span-2 text-right">Action</div>
      </div>

      <div className="divide-y divide-white/10">
        {roles.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#65A88A] font-semibold block">
              Co-Founder Network
            </span>
            <h4 className="text-sm font-semibold text-white font-heading">
              No Open Roles Listed Yet
            </h4>
            <p className="text-xs text-[#F5F2E9]/75 max-w-sm mx-auto leading-relaxed">
              Student venture founders will post open engineering, firmware, and business development positions here.
            </p>
          </div>
        ) : (
          roles.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-12 px-5 py-4 items-center gap-2 hover:bg-[#102F35]/55 transition-colors"
            >
              <div className="col-span-7 md:col-span-4 space-y-0.5">
                <span className="text-xs font-semibold text-white block leading-tight font-heading">
                  {item.title}
                </span>
                <div className="text-[11px] text-white/60 font-mono">
                  <span className="font-semibold text-[#65A88A]">{item.startup}</span> · {item.founderLead}
                </div>
              </div>

              <div className="hidden md:flex md:col-span-4 flex-wrap gap-1.5">
                {(item.stack || []).map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.06] border border-white/15 text-[#F5F2E9]"
                  >
                    {s}
                  </span>
                ))}
              </div>

              <div className="hidden lg:block lg:col-span-2 text-[11px] font-mono text-white/60">
                <span className="block font-medium text-white">{item.commitment}</span>
                <span className="text-[10px] text-[#D5A45D]">{item.compensation}</span>
              </div>

              <div className="col-span-5 md:col-span-4 lg:col-span-2 text-right">
                <Button
                  variant="white-primary"
                  size="sm"
                  onClick={() => handleApply(item.title, item.startup)}
                  className="text-xs font-mono font-semibold"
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
