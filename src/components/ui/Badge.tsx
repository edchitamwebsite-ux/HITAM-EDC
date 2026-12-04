import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "navy" | "teal" | "amber" | "outline" | "danger" | "hitam" | "glaucous" | "baltic" | "steel" | "azure" | "indigo";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-[#EDE8DC] text-[#15191A] border-[#15191A]/15",
    navy: "bg-[#15191A] text-white border-[#15191A]",
    teal: "bg-[#E2F2EB] text-[#102F35] border-[#65A88A]/45",
    hitam: "bg-[#E2F2EB] text-[#102F35] border-[#65A88A]/45",
    amber: "bg-[#F7EBD3] text-[#5C3A16] border-[#D5A45D]/55",
    danger: "bg-rose-100 text-rose-800 border-rose-300",
    outline: "bg-transparent text-current border-current/25",
    glaucous: "bg-[#E2F2EB] text-[#102F35] border-[#65A88A]/45",
    baltic: "bg-[#E7EEF3] text-[#102F35] border-[#102F35]/20",
    steel: "bg-[#E2F2EB] text-[#102F35] border-[#65A88A]/45",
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
