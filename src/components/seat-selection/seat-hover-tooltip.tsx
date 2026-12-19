"use client";

import { AnimatePresence, motion } from "motion/react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { getCategoryLabel } from "@/lib/auditorium-math";
import { formatCurrency } from "@/lib/utils";
import type { SeatRuntimeState } from "@/types/cinema";

interface SeatHoverTooltipProps {
  seat: SeatRuntimeState | null;
  isSelected: boolean;
  hidden?: boolean;
}

export function SeatHoverTooltip({
  seat,
  isSelected,
  hidden = false,
}: SeatHoverTooltipProps) {
  return (
    <AnimatePresence>
      {seat && !hidden && (
        <motion.div
          key={seat.id}
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-none absolute left-4 bottom-4 z-20 w-72 rounded-2xl border border-white/14 bg-[#0D0D12]/90 p-3.5 backdrop-blur-xl shadow-[0_20px_48px_rgba(0,0,0,0.8)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-sm font-semibold text-white">
                Row {seat.row} · Seat {seat.number.toString().padStart(2, "0")}
              </span>
              <p className="text-[11px] text-zinc-400">
                {getCategoryLabel(seat.category)}
              </p>
            </div>
            <Badge
              variant={
                isSelected
                  ? "crimson"
                  : seat.status === "available"
                    ? "emerald"
                    : "subtle"
              }
            >
              {isSelected ? "Selected" : seat.status}
            </Badge>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-2.5 text-[11px]">
            <div>
              <span className="block text-zinc-500">Ticket</span>
              <span className="font-mono font-semibold text-white">
                {formatCurrency(seat.price)}
              </span>
            </div>
            <div>
              <span className="block text-zinc-500">Distance*</span>
              <span className="font-mono text-zinc-200">
                {seat.screenDistanceMeters} m
              </span>
            </div>
            <div>
              <span className="block text-zinc-500">Angle*</span>
              <span className="font-mono text-zinc-200">
                {seat.horizontalAngleDeg}°
              </span>
            </div>
          </div>

          <p className="mt-2 text-[10px] text-zinc-400">
            {seat.status === "available"
              ? "Click seat to select & enter 1st-person view"
              : "This seat is unavailable for the selected showtime"}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
