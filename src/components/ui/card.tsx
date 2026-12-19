import * as React from "react";
import { cn } from "@/lib/utils";

export function SurfaceCard({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-[#111115]/85 backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]",
        className,
      )}
      {...props}
    />
  );
}
