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
      "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070D10] disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.985]";

    const variants = {
      // Aurora Cinematic Primary & Pill Variants
      "white-primary": "bg-white hover:bg-white/90 text-[#0A0E12] font-semibold border border-transparent shadow-sm",
      "outline-dark": "bg-white/[0.06] hover:bg-white/[0.14] text-white font-medium border border-white/20 backdrop-blur-md",
      "steel-primary": "bg-emerald-500 hover:bg-emerald-400 text-[#04140F] font-semibold border border-emerald-400/50 shadow-sm",
      "outline-light": "bg-[#0C1519] hover:bg-[#132127] text-[#F3F6F7] font-medium border border-white/15 shadow-sm",

      // Standard & Semantic Variants adapted for Dark Cinematic Surfaces
      primary: "bg-emerald-500 hover:bg-emerald-400 text-[#04140F] font-semibold border border-emerald-400/50 shadow-sm",
      steel: "bg-emerald-500 hover:bg-emerald-400 text-[#04140F] font-semibold border border-emerald-400/50 shadow-sm",
      azure: "bg-[#102026] hover:bg-[#172C34] text-white font-semibold border border-white/15 shadow-sm",
      indigo: "bg-[#0A0B0D] hover:bg-[#16191F] text-white font-semibold border border-white/15 shadow-sm",
      navy: "bg-[#0A0B0D] hover:bg-[#16191F] text-white font-semibold border border-white/15 shadow-sm",
      secondary: "bg-[#111E24] hover:bg-[#182830] text-[#E4ECEF] border border-white/10",
      outline: "bg-transparent hover:bg-white/[0.06] text-[#E4ECEF] border border-white/15 shadow-sm",
      ghost: "bg-transparent hover:bg-white/[0.07] text-[#B4C3CA] hover:text-white",
      danger: "bg-rose-600 hover:bg-rose-500 text-white border border-rose-500/60 shadow-sm",
      teal: "bg-emerald-500 hover:bg-emerald-400 text-[#04140F] border border-emerald-400/50 shadow-sm",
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
