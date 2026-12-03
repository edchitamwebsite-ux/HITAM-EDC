import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "navy" | "teal" | "amber" | "outline" | "danger" | "hitam" | "glaucous" | "baltic" | "steel" | "azure" | "indigo";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-white/[0.06] text-[#B4C3CA] border-white/15",
    navy: "bg-white/[0.08] text-[#F3F6F7] border-white/15",
    teal: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    hitam: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/25",
    danger: "bg-rose-500/10 text-rose-300 border-rose-500/25",
    outline: "bg-transparent text-[#B4C3CA] border-white/20",
    glaucous: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    baltic: "bg-white/[0.07] text-[#E4ECEF] border-white/15",
    steel: "bg-emerald-500/12 text-emerald-300 border-emerald-400/30",
    azure: "bg-[#102026] text-white border-white/15",
    indigo: "bg-[#0B1418] text-white border-white/15",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border font-mono tracking-tight",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
