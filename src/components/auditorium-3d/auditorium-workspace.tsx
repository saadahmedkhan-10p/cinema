"use client";

import {
  Box,
  ChevronUp,
  Eye,
  Grid2X2,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import React, { Suspense, useMemo, useState } from "react";
import { WebGLErrorBoundary } from "@/components/auditorium-3d/webgl-error-boundary";
import { useWebGLSupport } from "@/lib/use-client-capabilities";
import {
  BookingSummaryPanel,
  computeBookingTotals,
} from "@/components/booking-summary/booking-summary-panel";
import {
  SeatPreviewTelemetryBar,
  SeatPreviewViewportControls,
} from "@/components/seat-preview/seat-preview-overlay";
import { SeatHoverTooltip } from "@/components/seat-selection/seat-hover-tooltip";
import { SeatMap2D } from "@/components/seat-selection/seat-map-2d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  buildAuditoriumSeats,
  resolveSeatsForScreening,
} from "@/lib/auditorium-math";
import { resolveLocationAndAuditorium } from "@/lib/cinema-queries";
import { formatCurrency } from "@/lib/utils";
import { useBookingStore } from "@/store/use-booking-store";
import type {
  CameraPreset,
  CinemaChainBrand,
  Movie,
  Screening,
} from "@/types/cinema";

const LazyAuditoriumScene = dynamic(
  () => import("@/components/auditorium-3d/auditorium-scene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[540px] w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0A0A0E] text-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C81E2B] border-t-transparent" />
        <p className="mt-4 text-sm font-medium text-zinc-200">
          Initializing 3D Auditorium Geometry…
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Building tiered risers, velvet seating & optical projection plane
        </p>
      </div>
    ),
  },
);

interface AuditoriumWorkspaceProps {
  chains: CinemaChainBrand[];
  movies: Movie[];
  screenings: Screening[];
}

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "front", label: "Front" },
  { id: "center", label: "Center" },
  { id: "rear", label: "Rear" },
];

export function AuditoriumWorkspace({
  chains,
  movies,
  screenings,
}: AuditoriumWorkspaceProps) {
  const {
    selectedChainId,
    selectedLocationId,
    selectedMovieId,
    selectedScreeningId,
    selectedSeatIds,
    activePreviewSeatId,
    hoveredSeatId,
    cameraPreset,
    cameraResetNonce,
    screenPreviewMode,
    isScreenVideoPlaying,
    isGazeLocked,
    viewMode,
    appliedPromoCode,
    promoDiscountPercent,
    toggleSeat,
    removeSeat,
    clearSeats,
    setHoveredSeatId,
    focusSeatPreview,
    stepSeatPreview,
    returnToOverview,
    setCameraPreset,
    triggerCameraReset,
    setScreenPreviewMode,
    toggleScreenVideoPlaying,
    toggleGazeLocked,
    setViewMode,
    applyPromoCode,
    clearPromoCode,
    setCheckoutOpen,
  } = useBookingStore();

  const [isSummaryCollapsed, setIsSummaryCollapsed] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [quickRow, setQuickRow] = useState("F");
  const [quickNum, setQuickNum] = useState(8);
  const webglSupported = useWebGLSupport();
  const effectiveViewMode = webglSupported ? viewMode : "2d";

  const activeMovie = useMemo(
    () => movies.find((m) => m.id === selectedMovieId) ?? movies[0],
    [movies, selectedMovieId],
  );

  const activeScreening = useMemo(
    () =>
      screenings.find((s) => s.id === selectedScreeningId) ??
      screenings.find((s) => s.movieId === activeMovie.id) ??
      screenings[0],
    [screenings, selectedScreeningId, activeMovie.id],
  );

  const { chain, location, auditorium } = useMemo(
    () =>
      resolveLocationAndAuditorium(
        chains,
        selectedChainId,
        selectedLocationId,
        activeScreening.auditoriumId,
      ),
    [chains, selectedChainId, selectedLocationId, activeScreening.auditoriumId],
  );

  const geometrySeats = useMemo(
    () => buildAuditoriumSeats(auditorium),
    [auditorium],
  );

  const seats = useMemo(
    () => resolveSeatsForScreening(geometrySeats, activeScreening),
    [geometrySeats, activeScreening],
  );

  const selectedSeats = useMemo(
    () =>
      selectedSeatIds
        .map((id) => seats.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [selectedSeatIds, seats],
  );

  const hoveredSeat = useMemo(
    () =>
      hoveredSeatId ? seats.find((s) => s.id === hoveredSeatId) ?? null : null,
    [seats, hoveredSeatId],
  );

  const activePreviewSeat = useMemo(
    () =>
      activePreviewSeatId
        ? seats.find((s) => s.id === activePreviewSeatId) ?? null
        : null,
    [seats, activePreviewSeatId],
  );

  const { total } = computeBookingTotals(selectedSeats, promoDiscountPercent);

  const handlePreviewIn3D = (seatId: string) => {
    if (!selectedSeatIds.includes(seatId)) {
      toggleSeat(seatId);
    } else {
      focusSeatPreview(seatId);
    }
    if (webglSupported) {
      setViewMode("3d");
    }
  };

  const handleSelectFrom2DMap = (seatId: string) => {
    const alreadySelected = selectedSeatIds.includes(seatId);
    toggleSeat(seatId);
    if (!alreadySelected && webglSupported) {
      setViewMode("3d");
    }
  };

  const quickTargetSeatId = `${quickRow}-${quickNum.toString().padStart(2, "0")}`;
  const quickTargetSeat = seats.find((s) => s.id === quickTargetSeatId);
  const isQuickSeatAvailable = quickTargetSeat?.status === "available";

  const handleQuickJumpToSeat = () => {
    if (!quickTargetSeat || quickTargetSeat.status !== "available") return;
    handlePreviewIn3D(quickTargetSeat.id);
  };

  return (
    <section
      id="auditorium-experience"
      className="relative border-t border-white/6 bg-[#09090D] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Mode Controls */}
        <div className="mb-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="crimson">Step 02 · Interactive Auditorium</Badge>
              <Badge variant="gold">{auditorium.name}</Badge>
              <Badge variant="subtle">{auditorium.formatLabel}</Badge>
            </div>
            <h2 className="font-editorial text-3xl font-medium tracking-tight text-white sm:text-5xl">
              Explore the hall. Step into any seat.
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm text-zinc-400">
              Orbit freely through the auditorium or click any available seat to
              glide into a 1:1 eye-level preview of the screen, viewing angle,
              and surrounding rows.
            </p>
          </div>

          {/* 3D / 2D Toggle & Camera Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {effectiveViewMode === "3d" && (
              <div className="flex flex-wrap items-center gap-1 rounded-full border border-white/12 bg-white/[0.03] p-1">
                {CAMERA_PRESETS.map((preset) => {
                  const active = cameraPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setCameraPreset(preset.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-white/15 text-white shadow-sm"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={triggerCameraReset}
                  title="Reset camera to overview"
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>
            )}

            {/* Seat Map / 3D Hall Switcher */}
            <div className="inline-flex rounded-full border border-white/12 bg-white/[0.03] p-1">
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  effectiveViewMode === "2d"
                    ? "bg-[#C81E2B] text-white shadow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Grid2X2 className="h-3.5 w-3.5" />
                Seat Map
              </button>
              <button
                type="button"
                disabled={!webglSupported}
                onClick={() => setViewMode("3d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer disabled:opacity-40 ${
                  effectiveViewMode === "3d"
                    ? "bg-white/15 text-white shadow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                3D Hall
              </button>
            </div>

            {/* Collapse/Expand Desktop Summary */}
            <button
              type="button"
              onClick={() => setIsSummaryCollapsed((prev) => !prev)}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs text-zinc-300 hover:border-white/25 hover:text-white transition cursor-pointer"
            >
              {isSummaryCollapsed ? (
                <>
                  <PanelRightOpen className="h-3.5 w-3.5" />
                  Show Booking Panel
                </>
              ) : (
                <>
                  <PanelRightClose className="h-3.5 w-3.5" />
                  Expand Viewport
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Workspace Grid: 3D/2D Viewport + Desktop Floating Summary */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div
            className={
              isSummaryCollapsed ? "xl:col-span-12" : "xl:col-span-8 2xl:col-span-9"
            }
          >
            {/* Seat Legend & Direct Seat-Number Quick-Picker */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0E0E13] px-4 py-2.5 text-[11px] text-zinc-300">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                  Standard Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#6B1A26] ring-1 ring-[#E2B958]" />
                  Prime Center
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.65)]" />
                  VIP Recliner
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C81E2B] ring-1 ring-[#FFE39A]" />
                  Selected
                </span>
                <span className="inline-flex items-center gap-1.5 text-zinc-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  Occupied
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                  Jump to seat
                </span>
                <select
                  aria-label="Select row"
                  value={quickRow}
                  onChange={(e) => setQuickRow(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#15151C] px-2 py-1 font-mono text-xs text-white focus:border-[#D4AF37] focus:outline-none cursor-pointer"
                >
                  {auditorium.rows.map((r) => (
                    <option key={r.rowLabel} value={r.rowLabel}>
                      Row {r.rowLabel}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select seat number"
                  value={quickNum}
                  onChange={(e) => setQuickNum(Number(e.target.value))}
                  className="rounded-lg border border-white/15 bg-[#15151C] px-2 py-1 font-mono text-xs text-white focus:border-[#D4AF37] focus:outline-none cursor-pointer"
                >
                  {Array.from(
                    {
                      length:
                        auditorium.rows.find((r) => r.rowLabel === quickRow)
                          ?.seatCount ?? 14,
                    },
                    (_, i) => i + 1,
                  ).map((num) => (
                    <option key={num} value={num}>
                      #{num.toString().padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!isQuickSeatAvailable}
                  onClick={handleQuickJumpToSeat}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#C81E2B] px-2.5 py-1 text-xs font-medium text-white transition hover:bg-[#D92B38] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 cursor-pointer"
                >
                  <Eye className="h-3 w-3" />
                  <span>{isQuickSeatAvailable ? "View Screen" : "Taken"}</span>
                </button>
              </div>
            </div>

            {/* Viewport Frame */}
            <div className="relative h-[430px] sm:h-[580px] lg:h-[660px] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#07070A] shadow-[0_32px_90px_-32px_rgba(0,0,0,0.95)]">
              {effectiveViewMode === "3d" ? (
                <WebGLErrorBoundary onFallbackTo2D={() => setViewMode("2d")}>
                  <Suspense
                    fallback={
                      <div className="flex h-full items-center justify-center text-sm text-zinc-400">
                        Loading 3D Auditorium…
                      </div>
                    }
                  >
                    <LazyAuditoriumScene
                      config={auditorium}
                      seats={seats}
                      movie={activeMovie}
                      selectedSeatIds={selectedSeatIds}
                      hoveredSeatId={hoveredSeatId}
                      activePreviewSeatId={activePreviewSeatId}
                      cameraPreset={cameraPreset}
                      cameraResetNonce={cameraResetNonce}
                      screenPreviewMode={screenPreviewMode}
                      isScreenVideoPlaying={isScreenVideoPlaying}
                      isGazeLocked={isGazeLocked}
                      accentHex={chain.accentHex}
                      goldHex={chain.goldHex}
                      onHoverSeat={setHoveredSeatId}
                      onSelectSeat={toggleSeat}
                    />
                  </Suspense>
                </WebGLErrorBoundary>
              ) : (
                <SeatMap2D
                  config={auditorium}
                  seats={seats}
                  selectedSeatIds={selectedSeatIds}
                  hoveredSeatId={hoveredSeatId}
                  onHoverSeat={setHoveredSeatId}
                  onSelectSeat={handleSelectFrom2DMap}
                  onPreviewSeatIn3D={
                    webglSupported ? handlePreviewIn3D : undefined
                  }
                />
              )}

              {/* Top-left Active Movie & Screening HUD badge inside viewport */}
              {effectiveViewMode === "3d" && (
                <div
                  className={`pointer-events-none absolute top-3.5 left-3.5 z-10 flex-wrap items-center gap-2 ${
                    cameraPreset === "seat" ? "hidden sm:flex" : "flex"
                  }`}
                >
                  <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/60 px-3 py-1.5 text-xs text-zinc-200 backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-[#C81E2B]" />
                    <span className="font-medium">{activeMovie.title}</span>
                    <span className="text-zinc-500">·</span>
                    <span className="font-mono text-zinc-300">
                      {activeScreening.time}
                    </span>
                  </div>

                  {selectedSeatIds.length > 0 && cameraPreset !== "seat" && (
                    <button
                      type="button"
                      onClick={() =>
                        focusSeatPreview(
                          activePreviewSeatId ??
                            selectedSeatIds[selectedSeatIds.length - 1],
                        )
                      }
                      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1.5 text-xs font-medium text-[#F5DB86] backdrop-blur-md hover:bg-[#D4AF37]/25 transition cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Resume Seat View
                    </button>
                  )}
                </div>
              )}

              {/* Hover Seat Tooltip (when in Overview / Preset modes) */}
              {effectiveViewMode === "3d" && (
                <SeatHoverTooltip
                  seat={hoveredSeat}
                  isSelected={
                    hoveredSeat ? selectedSeatIds.includes(hoveredSeat.id) : false
                  }
                  hidden={cameraPreset === "seat" && Boolean(activePreviewSeat)}
                />
              )}

              {/* Minimal top-right seat view controls inside viewport */}
              {effectiveViewMode === "3d" && cameraPreset === "seat" && (
                <SeatPreviewViewportControls
                  activeSeat={activePreviewSeat}
                  selectedSeats={selectedSeats}
                  screenPreviewMode={screenPreviewMode}
                  isScreenVideoPlaying={isScreenVideoPlaying}
                  isGazeLocked={isGazeLocked}
                  onStepSeat={stepSeatPreview}
                  onToggleScreenMode={setScreenPreviewMode}
                  onToggleVideoPlaying={toggleScreenVideoPlaying}
                  onToggleGazeLocked={toggleGazeLocked}
                  onBackToSeatMap={() => setViewMode("2d")}
                  onReturnToOverview={returnToOverview}
                />
              )}
            </div>

            {/* Unobstructed Viewing Experience Telemetry Bar below viewport */}
            {effectiveViewMode === "3d" && cameraPreset === "seat" && (
              <SeatPreviewTelemetryBar
                activeSeat={activePreviewSeat}
                selectedSeats={selectedSeats}
                isGazeLocked={isGazeLocked}
                onSelectPreviewSeat={focusSeatPreview}
                onStepSeat={stepSeatPreview}
                onBackToSeatMap={() => setViewMode("2d")}
                onReturnToOverview={returnToOverview}
              />
            )}
          </div>

          {/* Desktop / Tablet Side Summary Panel */}
          {!isSummaryCollapsed && (
            <div className="hidden xl:block xl:col-span-4 2xl:col-span-3">
              <BookingSummaryPanel
                chain={chain}
                location={location}
                auditorium={auditorium}
                movie={activeMovie}
                screening={activeScreening}
                selectedSeats={selectedSeats}
                activePreviewSeatId={activePreviewSeatId}
                appliedPromoCode={appliedPromoCode}
                promoDiscountPercent={promoDiscountPercent}
                onFocusSeat={handlePreviewIn3D}
                onRemoveSeat={removeSeat}
                onClearSeats={clearSeats}
                onApplyPromo={applyPromoCode}
                onClearPromo={clearPromoCode}
                onCheckout={() => setCheckoutOpen(true)}
              />
            </div>
          )}
        </div>

        {/* Tablet inline summary (md to xl) */}
        <div className="mt-6 hidden md:block xl:hidden">
          <BookingSummaryPanel
            chain={chain}
            location={location}
            auditorium={auditorium}
            movie={activeMovie}
            screening={activeScreening}
            selectedSeats={selectedSeats}
            activePreviewSeatId={activePreviewSeatId}
            appliedPromoCode={appliedPromoCode}
            promoDiscountPercent={promoDiscountPercent}
            onFocusSeat={handlePreviewIn3D}
            onRemoveSeat={removeSeat}
            onClearSeats={clearSeats}
            onApplyPromo={applyPromoCode}
            onClearPromo={clearPromoCode}
            onCheckout={() => setCheckoutOpen(true)}
          />
        </div>
      </div>

      {/* Mobile Sticky Compact Bottom Summary Bar + Expandable Sheet */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-[#0B0B10]/95 px-4 py-3 backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsMobileSheetOpen((v) => !v)}
            className="flex flex-col text-left cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
              {selectedSeats.length > 0
                ? `${selectedSeats.length} seat${selectedSeats.length > 1 ? "s" : ""} selected`
                : "No seats selected"}
              <ChevronUp
                className={`h-3.5 w-3.5 transition-transform ${isMobileSheetOpen ? "rotate-180" : ""}`}
              />
            </span>
            <span className="font-mono text-base font-semibold text-white">
              {formatCurrency(total)}
            </span>
          </button>

          <Button
            variant="primary"
            size="sm"
            disabled={selectedSeats.length === 0}
            onClick={() => setCheckoutOpen(true)}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Checkout
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-end bg-black/75 backdrop-blur-sm md:hidden"
            onClick={() => setIsMobileSheetOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl border-t border-white/15 bg-[#101015] p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="mx-auto h-1 w-10 rounded-full bg-white/20" />
                <button
                  type="button"
                  onClick={() => setIsMobileSheetOpen(false)}
                  aria-label="Close booking summary"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/5 text-zinc-300 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <BookingSummaryPanel
                chain={chain}
                location={location}
                auditorium={auditorium}
                movie={activeMovie}
                screening={activeScreening}
                selectedSeats={selectedSeats}
                activePreviewSeatId={activePreviewSeatId}
                appliedPromoCode={appliedPromoCode}
                promoDiscountPercent={promoDiscountPercent}
                onFocusSeat={(id) => {
                  handlePreviewIn3D(id);
                  setIsMobileSheetOpen(false);
                }}
                onRemoveSeat={removeSeat}
                onClearSeats={clearSeats}
                onApplyPromo={applyPromoCode}
                onClearPromo={clearPromoCode}
                onCheckout={() => {
                  setIsMobileSheetOpen(false);
                  setCheckoutOpen(true);
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
