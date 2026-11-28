import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "navy" | "teal" | "amber" | "outline" | "danger" | "hitam" | "glaucous" | "baltic" | "steel" | "azure" | "indigo";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-slate-100 text-slate-700 border-slate-200",
    navy: "bg-[#1D3461]/10 text-[#1D3461] border-[#1D3461]/25",
    teal: "bg-teal-50 text-teal-800 border-teal-200",
    hitam: "bg-teal-50 text-teal-800 border-teal-200", // backward compatibility alias
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-red-50 text-red-700 border-red-200",
    outline: "bg-white text-slate-700 border-slate-300",
    glaucous: "bg-[#5A83B5]/15 text-[#174581] border-[#5A83B5]/30",
    baltic: "bg-[#376996]/15 text-[#1D3461] border-[#376996]/30",
    steel: "bg-[#437BC1]/15 text-[#174581] border-[#437BC1]/30",
    azure: "bg-[#174581] text-white border-[#174581]",
    indigo: "bg-[#1D3461] text-white border-[#1D3461]",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border font-mono tracking-tight",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
