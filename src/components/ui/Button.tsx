import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "teal"
    | "navy"
    | "steel"
    | "azure"
    | "indigo"
    | "white-primary"
    | "outline-dark"
    | "steel-primary"
    | "outline-light";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65A88A] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.985]";

    const variants = {
      "white-primary": "bg-white hover:bg-[#F5F2E9] text-[#15191A] font-semibold border border-transparent shadow-sm",
      "outline-dark": "bg-white/[0.08] hover:bg-white/[0.18] text-white font-medium border border-white/25 backdrop-blur-md",
      "steel-primary": "bg-[#102F35] hover:bg-[#163F47] text-white font-semibold border border-[#65A88A]/40 shadow-sm",
      "outline-light": "bg-white hover:bg-[#F5F2E9] text-[#15191A] font-medium border border-[#15191A]/15 shadow-sm",

      primary: "bg-[#102F35] hover:bg-[#163F47] text-white font-semibold border border-[#65A88A]/35 shadow-sm",
      steel: "bg-[#65A88A] hover:bg-[#529477] text-[#15191A] font-semibold border border-transparent shadow-sm",
      azure: "bg-[#102F35] hover:bg-[#163F47] text-white font-semibold border border-white/15 shadow-sm",
      indigo: "bg-[#15191A] hover:bg-[#232A2C] text-white font-semibold border border-white/15 shadow-sm",
      navy: "bg-[#15191A] hover:bg-[#232A2C] text-white font-semibold border border-white/15 shadow-sm",
      secondary: "bg-[#EDE8DC] hover:bg-[#E2DCCD] text-[#15191A] border border-[#15191A]/10",
      outline: "bg-transparent hover:bg-[#15191A]/5 text-[#15191A] border border-[#15191A]/20",
      ghost: "bg-transparent hover:bg-white/10 text-current",
      danger: "bg-rose-600 hover:bg-rose-700 text-white border border-rose-500/60 shadow-sm",
      teal: "bg-[#65A88A] hover:bg-[#529477] text-[#15191A] font-semibold border border-transparent shadow-sm",
    };

    const sizes = {
      sm: "text-xs px-4 py-1.5 min-h-[36px] gap-1.5",
      md: "text-sm px-5 py-2 min-h-[42px] gap-2",
      lg: "text-sm px-7 py-3 min-h-[46px] gap-2.5",
      icon: "h-10 w-10 p-0",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
