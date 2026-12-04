import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "navy" | "teal" | "amber" | "outline" | "danger" | "hitam" | "glaucous" | "baltic" | "steel" | "azure" | "indigo";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-[#15191A]/5 text-[#15191A] border-[#15191A]/15",
    navy: "bg-[#15191A] text-white border-[#15191A]",
    teal: "bg-[#65A88A]/15 text-[#102F35] border-[#65A88A]/35",
    hitam: "bg-[#65A88A]/15 text-[#102F35] border-[#65A88A]/35",
    amber: "bg-[#D5A45D]/15 text-[#69441D] border-[#D5A45D]/40",
    danger: "bg-rose-500/15 text-rose-700 border-rose-500/30",
    outline: "bg-transparent text-[#15191A] border-[#15191A]/20",
    glaucous: "bg-[#65A88A]/15 text-[#102F35] border-[#65A88A]/35",
    baltic: "bg-[#102F35]/10 text-[#102F35] border-[#102F35]/20",
    steel: "bg-[#65A88A]/15 text-[#102F35] border-[#65A88A]/35",
    azure: "bg-[#102F35] text-white border-[#102F35]",
    indigo: "bg-[#15191A] text-white border-[#15191A]",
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
