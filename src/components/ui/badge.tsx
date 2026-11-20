import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
        secondary:
          "border-transparent bg-navy-800 text-slate-300 border border-slate-700/60",
        gold:
          "border-amber-500/40 bg-amber-500/15 text-amber-300",
        verified:
          "border-emerald-500/40 bg-emerald-950/60 text-emerald-300",
        outline:
          "text-slate-300 border-slate-700",
        destructive:
          "border-red-500/30 bg-red-950/50 text-red-400",
        position:
          "border-blue-500/30 bg-blue-950/50 text-blue-300 font-mono tracking-wider",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
