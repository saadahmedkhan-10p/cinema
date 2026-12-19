import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase transition-colors",
  {
    variants: {
      variant: {
        neutral: "border-white/12 bg-white/[0.04] text-zinc-300",
        crimson: "border-[#C81E2B]/40 bg-[#C81E2B]/15 text-[#F6989E]",
        gold: "border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#E8CC75]",
        emerald: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
        subtle: "border-white/8 bg-zinc-900/70 text-zinc-400",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
