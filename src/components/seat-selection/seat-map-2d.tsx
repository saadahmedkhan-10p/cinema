"use client";

import { Eye } from "lucide-react";
import React, { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { getCategoryLabel } from "@/lib/auditorium-math";
import { formatCurrency } from "@/lib/utils";
import type { AuditoriumConfig, SeatRuntimeState } from "@/types/cinema";

interface SeatMap2DProps {
  config: AuditoriumConfig;
  seats: SeatRuntimeState[];
  selectedSeatIds: string[];
  hoveredSeatId: string | null;
  onHoverSeat: (seatId: string | null) => void;
  onSelectSeat: (seatId: string) => void;
  onPreviewSeatIn3D?: (seatId: string) => void;
}

export function SeatMap2D({
  config,
  seats,
  selectedSeatIds,
  hoveredSeatId,
  onHoverSeat,
  onSelectSeat,
  onPreviewSeatIn3D,
}: SeatMap2DProps) {
  const selectedSet = useMemo(() => new Set(selectedSeatIds), [selectedSeatIds]);

  const seatsByRow = useMemo(() => {
    return config.rows.map((rowCfg) => ({
      rowCfg,
      seats: seats
        .filter((s) => s.row === rowCfg.rowLabel)
        .sort((a, b) => a.colIndex - b.colIndex),
    }));
  }, [config.rows, seats]);

  const inspectedSeat = useMemo(
    () =>
      seats.find((s) => s.id === hoveredSeatId) ??
      seats.find((s) => s.id === selectedSeatIds[selectedSeatIds.length - 1]) ??
      null,
    [seats, hoveredSeatId, selectedSeatIds],
  );

  return (
    <div className="flex h-full min-h-[520px] flex-col justify-between rounded-2xl border border-white/10 bg-[#0A0A0E] p-4 sm:p-7">
      {/* Screen arc header */}
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
        <div className="h-2.5 w-4/5 rounded-t-full bg-gradient-to-r from-transparent via-[#E8CC75]/75 to-transparent shadow-[0_6px_30px_rgba(232,204,117,0.35)]" />
        <span className="mt-2 font-mono text-[10px] tracking-[0.26em] text-zinc-400 uppercase">
          Screen · {config.screenWidth}m × {config.screenHeight}m
        </span>
      </div>

      {/* Interactive Grid */}
      <div className="my-6 overflow-x-auto py-2">
        <div className="mx-auto flex min-w-[540px] max-w-2xl flex-col gap-2">
          {seatsByRow.map(({ rowCfg, seats: rowSeats }) => (
            <div
              key={rowCfg.rowLabel}
              className="flex items-center justify-center gap-2"
            >
              <span className="w-6 text-right font-mono text-xs font-medium text-zinc-500">
                {rowCfg.rowLabel}
              </span>

              <div className="flex items-center gap-1.5">
                {rowSeats.map((seat) => {
                  const isSelected = selectedSet.has(seat.id);
                  const isInteractive = seat.status === "available";
                  const hasAisleAfter = config.aisleAfterColumns.includes(
                    seat.colIndex,
                  );

                  let seatClass =
                    "border-white/15 bg-zinc-800/80 text-zinc-300 hover:border-emerald-400/70 hover:bg-emerald-500/20";
                  if (seat.category === "premium") {
                    seatClass =
                      "border-[#8F2836] bg-[#5E1621]/85 text-rose-100 hover:border-[#D4AF37]";
                  } else if (seat.category === "vip") {
                    seatClass =
                      "border-[#D4AF37]/45 bg-[#6E1824]/95 text-[#F6DFA0] hover:border-[#FBE08E]";
                  }

                  if (isSelected) {
                    seatClass =
                      "border-[#F5C451] bg-[#C81E2B] text-white shadow-[0_0_14px_rgba(200,30,43,0.75)] scale-105";
                  } else if (seat.status === "occupied") {
                    seatClass =
                      "border-white/5 bg-zinc-900/90 text-zinc-600 cursor-not-allowed";
                  } else if (seat.status === "unavailable") {
                    seatClass =
                      "border-white/5 bg-zinc-950/70 text-zinc-700 opacity-45 cursor-not-allowed";
                  }

                  return (
                    <React.Fragment key={seat.id}>
                      <button
                        type="button"
                        disabled={!isInteractive}
                        onMouseEnter={() => onHoverSeat(seat.id)}
                        onMouseLeave={() => onHoverSeat(null)}
                        onClick={() => isInteractive && onSelectSeat(seat.id)}
                        aria-label={`Row ${seat.row} Seat ${seat.number}, ${getCategoryLabel(seat.category)}, ${seat.status}, ${formatCurrency(seat.price)}`}
                        className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md border font-mono text-[10px] font-medium transition-all ${isInteractive ? "cursor-pointer" : ""} ${seatClass}`}
                      >
                        {seat.number}
                      </button>
                      {hasAisleAfter && <div className="w-4 sm:w-6" />}
                    </React.Fragment>
                  );
                })}
              </div>

              <span className="w-6 text-left font-mono text-xs font-medium text-zinc-500">
                {rowCfg.rowLabel}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Inspected Seat Footer in 2D */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center">
        {inspectedSeat ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-sm font-semibold text-white">
                Row {inspectedSeat.row} · Seat{" "}
                {inspectedSeat.number.toString().padStart(2, "0")}
              </span>
              <Badge variant={inspectedSeat.category === "vip" ? "gold" : "neutral"}>
                {getCategoryLabel(inspectedSeat.category)}
              </Badge>
              <span className="text-xs text-zinc-400">
                ~{inspectedSeat.screenDistanceMeters}m ·{" "}
                {inspectedSeat.horizontalAngleDeg}° off-axis ·{" "}
                {formatCurrency(inspectedSeat.price)}
              </span>
            </div>
            {onPreviewSeatIn3D && inspectedSeat.status === "available" && (
              <button
                type="button"
                onClick={() => onPreviewSeatIn3D(inspectedSeat.id)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8CC75] hover:text-white transition cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview seat in 3D
              </button>
            )}
          </>
        ) : (
          <p className="text-xs text-zinc-400">
            Select or hover any available seat to inspect distance, angle, and
            pricing. Switch to 3D anytime for eye-level screen perspective.
          </p>
        )}
      </div>
    </div>
  );
}
