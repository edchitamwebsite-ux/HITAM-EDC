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
    const baseStyles = "inline-flex items-center justify-center font-medium rounded-md transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#437BC1] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.99]";

    const variants = {
      // High-Contrast Isolated Button Styles
      "white-primary": "bg-white hover:bg-slate-100 text-[#1D3461] font-bold border border-transparent shadow-sm",
      "outline-dark": "bg-transparent hover:bg-white/10 text-white font-medium border border-[#376996]",
      "steel-primary": "bg-[#437BC1] hover:bg-[#174581] text-white font-bold border border-[#174581] shadow-sm",
      "outline-light": "bg-white hover:bg-slate-50 text-[#1D3461] font-medium border border-[#E2E8F0] shadow-sm",
      
      // Standard & Brand Styles
      primary: "bg-[#437BC1] hover:bg-[#174581] text-white font-semibold border border-[#174581] shadow-sm",
      steel: "bg-[#437BC1] hover:bg-[#174581] text-white font-semibold border border-[#174581] shadow-sm",
      azure: "bg-[#174581] hover:bg-[#1D3461] text-white font-semibold border border-[#1D3461] shadow-sm",
      indigo: "bg-[#1D3461] hover:bg-[#174581] text-white font-semibold border border-[#0d1c38] shadow-sm",
      navy: "bg-[#1D3461] hover:bg-[#174581] text-white font-semibold border border-[#0d1c38] shadow-sm",
      secondary: "bg-[#F8FAFC] hover:bg-slate-200 text-slate-800 border border-[#E2E8F0]",
      outline: "bg-white hover:bg-slate-50 text-slate-800 border border-[#E2E8F0] shadow-sm",
      ghost: "bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-900",
      danger: "bg-red-600 hover:bg-red-700 text-white border border-red-700 shadow-sm",
      teal: "bg-[#437BC1] hover:bg-[#174581] text-white border border-[#174581] shadow-sm",
    };

    const sizes = {
      sm: "text-xs px-3 py-1.5 min-h-[36px] gap-1.5",
      md: "text-sm px-4 py-2 min-h-[44px] gap-2",
      lg: "text-base px-6 py-2.5 min-h-[48px] gap-2.5",
      icon: "h-9 w-9 p-0",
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
