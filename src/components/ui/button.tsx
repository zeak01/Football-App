import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-emerald-600 text-white shadow-lg hover:bg-emerald-500 shadow-emerald-950/40 hover:shadow-emerald-900/60",
        emerald:
          "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg hover:from-emerald-500 hover:to-teal-500 shadow-emerald-950/40",
        gold:
          "bg-gradient-to-r from-amber-500 to-amber-600 text-navy-950 font-bold shadow-lg hover:from-amber-400 hover:to-amber-500 shadow-amber-950/40",
        outline:
          "border border-slate-700 bg-navy-900/60 text-slate-100 hover:bg-navy-800 hover:border-emerald-500/50 hover:text-white",
        secondary:
          "bg-navy-800 text-slate-100 hover:bg-navy-750 border border-navy-700",
        ghost:
          "text-slate-300 hover:bg-navy-800/80 hover:text-white",
        link:
          "text-emerald-400 underline-offset-4 hover:underline",
        destructive:
          "bg-red-600 text-white hover:bg-red-500 shadow-sm",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base font-bold",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
