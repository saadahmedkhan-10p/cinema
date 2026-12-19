import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E2B]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-[#C81E2B] text-white shadow-[0_8px_28px_-6px_rgba(200,30,43,0.6)] hover:bg-[#DC2634] active:scale-[0.98]",
        secondary:
          "border border-white/15 bg-white/[0.05] text-zinc-100 backdrop-blur-md hover:border-white/30 hover:bg-white/[0.1] active:scale-[0.98]",
        gold:
          "bg-gradient-to-r from-[#C8A24D] to-[#E2C26F] text-zinc-950 font-semibold shadow-[0_8px_24px_-6px_rgba(212,175,55,0.45)] hover:brightness-110 active:scale-[0.98]",
        ghost:
          "text-zinc-300 hover:bg-white/[0.06] hover:text-white",
        outline:
          "border border-white/12 bg-transparent text-zinc-200 hover:border-white/25 hover:bg-white/[0.04]",
      },
      size: {
        sm: "h-8 px-3.5 text-xs",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-sm tracking-wide",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
