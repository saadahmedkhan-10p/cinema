"use client";

import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Grid,
  Grid2X2,
  Lock,
  Monitor,
  Move,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCategoryLabel } from "@/lib/auditorium-math";
import type { ScreenPreviewMode, SeatRuntimeState } from "@/types/cinema";

interface SeatPreviewViewportControlsProps {
  activeSeat: SeatRuntimeState | null;
  selectedSeats: SeatRuntimeState[];
  screenPreviewMode: ScreenPreviewMode;
  isScreenVideoPlaying: boolean;
  isGazeLocked: boolean;
  onStepSeat: (dir: "prev" | "next") => void;
  onToggleScreenMode: (mode: ScreenPreviewMode) => void;
  onToggleVideoPlaying: () => void;
  onToggleGazeLocked: () => void;
  onBackToSeatMap: () => void;
  onReturnToOverview: () => void;
}

/**
 * Minimal top-right HUD inside the 3D viewport so the seat view,
 * front rows, aisles, and stage remain completely unobstructed.
 */
export function SeatPreviewViewportControls({
  activeSeat,
  selectedSeats,
  screenPreviewMode,
  isScreenVideoPlaying,
  isGazeLocked,
  onStepSeat,
  onToggleScreenMode,
  onToggleVideoPlaying,
  onToggleGazeLocked,
  onBackToSeatMap,
  onReturnToOverview,
}: SeatPreviewViewportControlsProps) {
  return (
    <AnimatePresence>
      {activeSeat && (
        <motion.div
          key="seat-preview-controls"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="pointer-events-auto absolute top-3.5 left-3.5 right-3.5 sm:left-auto z-20 flex flex-wrap items-center justify-end gap-1.5 sm:gap-2"
        >
          {selectedSeats.length > 1 && (
            <div className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/65 px-2 py-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => onStepSeat("prev")}
                aria-label="Previous selected seat"
                className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-300 hover:bg-white/12 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1 font-mono text-[11px] font-semibold text-[#E8CC75]">
                {activeSeat.id}
              </span>
              <button
                type="button"
                onClick={() => onStepSeat("next")}
                aria-label="Next selected seat"
                className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-300 hover:bg-white/12 hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleGazeLocked}
            aria-pressed={isGazeLocked}
            title={
              isGazeLocked
                ? "Locked to exact calibrated screen perspective (click to glance around)"
                : "Glancing freely (click to re-center & lock to screen)"
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition cursor-pointer ${
              isGazeLocked
                ? "border-[#D4AF37]/50 bg-[#D4AF37]/20 text-[#F4D984] hover:bg-[#D4AF37]/30"
                : "border-white/15 bg-black/70 text-zinc-300 hover:text-white"
            }`}
          >
            {isGazeLocked ? (
              <>
                <Lock className="h-3 w-3" />
                <span>Locked View</span>
              </>
            ) : (
              <>
                <Move className="h-3 w-3" />
                <span>Re-center</span>
              </>
            )}
          </button>

          {screenPreviewMode === "trailer" && (
            <button
              type="button"
              onClick={onToggleVideoPlaying}
              aria-label={isScreenVideoPlaying ? "Pause screen video" : "Play screen video"}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition cursor-pointer ${
                isScreenVideoPlaying
                  ? "border-[#C81E2B]/50 bg-[#C81E2B]/25 text-white hover:bg-[#C81E2B]/40"
                  : "border-white/15 bg-black/70 text-zinc-300 hover:text-white"
              }`}
            >
              {isScreenVideoPlaying ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>Play</span>
                </>
              )}
            </button>
          )}

          <div className="inline-flex rounded-full border border-white/12 bg-black/70 p-0.5 backdrop-blur-md">
            <button
              type="button"
              aria-pressed={screenPreviewMode === "trailer"}
              onClick={() => onToggleScreenMode("trailer")}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                screenPreviewMode === "trailer"
                  ? "bg-white/20 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Monitor className="h-3 w-3" />
              Preview
            </button>
            <button
              type="button"
              aria-pressed={screenPreviewMode === "calibration"}
              onClick={() => onToggleScreenMode("calibration")}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                screenPreviewMode === "calibration"
                  ? "bg-[#D4AF37]/30 text-[#F4D984] shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Grid className="h-3 w-3" />
              Scope Grid
            </button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onBackToSeatMap}
            className="bg-black/65 border-white/15"
          >
            <Grid2X2 className="h-3.5 w-3.5" />
            <span>Seat Map</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={onReturnToOverview}
            className="bg-black/65 border-white/15"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">3D Overview</span>
            <span className="sm:hidden">Overview</span>
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SeatPreviewTelemetryBarProps {
  activeSeat: SeatRuntimeState | null;
  selectedSeats: SeatRuntimeState[];
  isGazeLocked: boolean;
  onSelectPreviewSeat: (seatId: string) => void;
  onStepSeat: (dir: "prev" | "next") => void;
  onBackToSeatMap: () => void;
  onReturnToOverview: () => void;
}

/**
 * Full optical telemetry and multi-seat comparison strip placed cleanly
 * below the 3D viewport so it never covers the auditorium perspective.
 */
export function SeatPreviewTelemetryBar({
  activeSeat,
  selectedSeats,
  isGazeLocked,
  onSelectPreviewSeat,
  onStepSeat,
  onBackToSeatMap,
  onReturnToOverview,
}: SeatPreviewTelemetryBarProps) {
  return (
    <AnimatePresence>
      {activeSeat && (
        <motion.div
          key="seat-telemetry-bar"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="mt-4 rounded-2xl border border-white/12 bg-[#0E0E14] p-4 sm:p-5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="crimson">
                  <Eye className="h-3 w-3" />
                  Your Viewing Experience
                </Badge>
                <Badge variant={activeSeat.category === "vip" ? "gold" : "neutral"}>
                  {getCategoryLabel(activeSeat.category)}
                </Badge>
                <span className="text-xs text-zinc-400">
                  {isGazeLocked
                    ? "Calibrated forward gaze locked to seat eye level"
                    : "Drag gently in viewport to glance left or right from eye level"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:flex sm:flex-wrap sm:items-center">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Row / Seat
                  </span>
                  <span className="font-mono text-base font-semibold text-white">
                    {activeSeat.row} ·{" "}
                    {activeSeat.number.toString().padStart(2, "0")}
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Screen Distance*
                  </span>
                  <span className="font-mono text-base font-semibold text-zinc-100">
                    {activeSeat.screenDistanceMeters} m
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Viewing Angle*
                  </span>
                  <span className="font-mono text-base font-semibold text-zinc-100">
                    {activeSeat.horizontalAngleDeg}° off-axis ·{" "}
                    {activeSeat.verticalAngleDeg >= 0 ? "+" : ""}
                    {activeSeat.verticalAngleDeg}° tilt
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Screen Fill*
                  </span>
                  <span className="font-mono text-base font-semibold text-zinc-100">
                    {activeSeat.screenFovDeg}° FOV
                  </span>
                </div>

                <div className="col-span-2 sm:max-w-xs">
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                    Sightline Profile
                  </span>
                  <span className="text-xs text-[#E8CC75]">
                    {activeSeat.sightlineNote}
                  </span>
                </div>
              </div>

              <p className="text-[10px] text-zinc-500">
                *Illustrative optical measurements computed from 3D auditorium
                coordinates ({activeSeat.eyePosition[0]}m,{" "}
                {activeSeat.eyePosition[1]}m, {activeSeat.eyePosition[2]}m).
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:items-end">
              {selectedSeats.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 inline-flex items-center gap-1 text-[11px] text-zinc-400">
                    <Compass className="h-3 w-3 text-[#D4AF37]" />
                    Compare views:
                  </span>
                  <button
                    type="button"
                    onClick={() => onStepSeat("prev")}
                    aria-label="Previous selected seat"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 bg-white/5 text-zinc-300 hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  {selectedSeats.map((seat) => {
                    const isCurrent = seat.id === activeSeat.id;
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        onClick={() => onSelectPreviewSeat(seat.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition cursor-pointer ${
                          isCurrent
                            ? "bg-[#C81E2B] text-white shadow"
                            : "border border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/30"
                        }`}
                      >
                        <span>{seat.id}</span>
                        <span className="opacity-70 text-[10px]">
                          {seat.screenDistanceMeters}m · {seat.horizontalAngleDeg}°
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onStepSeat("next")}
                    aria-label="Next selected seat"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 bg-white/5 text-zinc-300 hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onBackToSeatMap}
                >
                  <Grid2X2 className="h-3.5 w-3.5" />
                  Back to Seat Map
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onReturnToOverview}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  3D Auditorium Overview
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
