"use client";

import { create } from "zustand";
import { PROMO_CODES } from "@/data/mock-cinema-data";
import type {
  BookingConfirmation,
  CameraPreset,
  ScreenPreviewMode,
} from "@/types/cinema";

export type AuditoriumRenderMode = "3d" | "2d";

interface BookingState {
  selectedChainId: string;
  selectedLocationId: string;
  selectedMovieId: string;
  selectedDate: string;
  selectedScreeningId: string;
  selectedSeatIds: string[];
  activePreviewSeatId: string | null;
  hoveredSeatId: string | null;
  cameraPreset: CameraPreset;
  cameraResetNonce: number;
  screenPreviewMode: ScreenPreviewMode;
  isScreenVideoPlaying: boolean;
  isGazeLocked: boolean;
  viewMode: AuditoriumRenderMode;
  appliedPromoCode: string | null;
  promoDiscountPercent: number;
  isCheckoutOpen: boolean;
  confirmation: BookingConfirmation | null;

  // Actions
  setChainId: (chainId: string, defaultLocationId: string) => void;
  setLocationId: (locationId: string) => void;
  setMovieId: (movieId: string) => void;
  setDate: (date: string) => void;
  setScreeningId: (screeningId: string) => void;
  toggleSeat: (seatId: string) => void;
  removeSeat: (seatId: string) => void;
  clearSeats: () => void;
  setHoveredSeatId: (seatId: string | null) => void;
  focusSeatPreview: (seatId: string) => void;
  stepSeatPreview: (direction: "prev" | "next") => void;
  returnToOverview: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
  triggerCameraReset: () => void;
  setScreenPreviewMode: (mode: ScreenPreviewMode) => void;
  setScreenVideoPlaying: (playing: boolean) => void;
  toggleScreenVideoPlaying: () => void;
  setGazeLocked: (locked: boolean) => void;
  toggleGazeLocked: () => void;
  setViewMode: (mode: AuditoriumRenderMode) => void;
  applyPromoCode: (rawCode: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  setCheckoutOpen: (open: boolean) => void;
  setConfirmation: (confirmation: BookingConfirmation | null) => void;
  resetBookingFlow: () => void;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  selectedChainId: "chain-lumina",
  selectedLocationId: "loc-lumina-west",
  selectedMovieId: "mov-solaris",
  selectedDate: "2026-12-19",
  selectedScreeningId: "scr-sol-1",
  selectedSeatIds: [],
  activePreviewSeatId: null,
  hoveredSeatId: null,
  cameraPreset: "overview",
  cameraResetNonce: 0,
  screenPreviewMode: "trailer",
  isScreenVideoPlaying: true,
  isGazeLocked: true,
  viewMode: "2d",
  appliedPromoCode: null,
  promoDiscountPercent: 0,
  isCheckoutOpen: false,
  confirmation: null,

  setChainId: (chainId, defaultLocationId) =>
    set({
      selectedChainId: chainId,
      selectedLocationId: defaultLocationId,
      selectedSeatIds: [],
      activePreviewSeatId: null,
      cameraPreset: "overview",
    }),

  setLocationId: (locationId) =>
    set({
      selectedLocationId: locationId,
      selectedSeatIds: [],
      activePreviewSeatId: null,
      cameraPreset: "overview",
    }),

  setMovieId: (movieId) =>
    set({
      selectedMovieId: movieId,
      selectedSeatIds: [],
      activePreviewSeatId: null,
      cameraPreset: "overview",
    }),

  setDate: (date) =>
    set({
      selectedDate: date,
      selectedSeatIds: [],
      activePreviewSeatId: null,
      cameraPreset: "overview",
    }),

  setScreeningId: (screeningId) =>
    set({
      selectedScreeningId: screeningId,
      selectedSeatIds: [],
      activePreviewSeatId: null,
      cameraPreset: "overview",
    }),

  toggleSeat: (seatId) => {
    const { selectedSeatIds, activePreviewSeatId } = get();
    const exists = selectedSeatIds.includes(seatId);

    if (exists) {
      const nextIds = selectedSeatIds.filter((id) => id !== seatId);
      const nextPreview =
        activePreviewSeatId === seatId
          ? nextIds[nextIds.length - 1] ?? null
          : activePreviewSeatId;

      set({
        selectedSeatIds: nextIds,
        activePreviewSeatId: nextPreview,
        cameraPreset: nextPreview ? "seat" : "overview",
      });
      return;
    }

    // Cap at 8 seats per demo order for realistic UX
    const capped =
      selectedSeatIds.length >= 8
        ? [...selectedSeatIds.slice(1), seatId]
        : [...selectedSeatIds, seatId];

    set({
      selectedSeatIds: capped,
      activePreviewSeatId: seatId,
      cameraPreset: "seat",
      isScreenVideoPlaying: true,
      isGazeLocked: true,
    });
  },

  removeSeat: (seatId) => {
    const { selectedSeatIds, activePreviewSeatId } = get();
    const nextIds = selectedSeatIds.filter((id) => id !== seatId);
    const nextPreview =
      activePreviewSeatId === seatId
        ? nextIds[nextIds.length - 1] ?? null
        : activePreviewSeatId;

    set({
      selectedSeatIds: nextIds,
      activePreviewSeatId: nextPreview,
      cameraPreset: nextPreview ? "seat" : "overview",
    });
  },

  clearSeats: () =>
    set({
      selectedSeatIds: [],
      activePreviewSeatId: null,
      cameraPreset: "overview",
    }),

  setHoveredSeatId: (seatId) => set({ hoveredSeatId: seatId }),

  focusSeatPreview: (seatId) =>
    set((state) => ({
      activePreviewSeatId: seatId,
      cameraPreset: "seat",
      isScreenVideoPlaying: true,
      isGazeLocked: true,
      cameraResetNonce: state.cameraResetNonce + 1,
    })),

  stepSeatPreview: (direction) => {
    const { selectedSeatIds, activePreviewSeatId } = get();
    if (selectedSeatIds.length === 0) return;

    const currentIdx = activePreviewSeatId
      ? selectedSeatIds.indexOf(activePreviewSeatId)
      : 0;
    const safeIdx = currentIdx === -1 ? 0 : currentIdx;
    const nextIdx =
      direction === "next"
        ? (safeIdx + 1) % selectedSeatIds.length
        : (safeIdx - 1 + selectedSeatIds.length) % selectedSeatIds.length;

    set({
      activePreviewSeatId: selectedSeatIds[nextIdx],
      cameraPreset: "seat",
    });
  },

  returnToOverview: () =>
    set((state) => ({
      activePreviewSeatId: null,
      cameraPreset: "overview",
      cameraResetNonce: state.cameraResetNonce + 1,
    })),

  setCameraPreset: (preset) =>
    set((state) => ({
      cameraPreset: preset,
      activePreviewSeatId: preset === "seat" ? state.activePreviewSeatId : null,
      cameraResetNonce: state.cameraResetNonce + 1,
    })),

  triggerCameraReset: () =>
    set((state) => ({
      cameraPreset: "overview",
      activePreviewSeatId: null,
      cameraResetNonce: state.cameraResetNonce + 1,
    })),

  setScreenPreviewMode: (mode) => set({ screenPreviewMode: mode }),

  setScreenVideoPlaying: (playing) => set({ isScreenVideoPlaying: playing }),

  toggleScreenVideoPlaying: () =>
    set((state) => ({ isScreenVideoPlaying: !state.isScreenVideoPlaying })),

  setGazeLocked: (locked) =>
    set((state) => ({
      isGazeLocked: locked,
      cameraResetNonce: locked ? state.cameraResetNonce + 1 : state.cameraResetNonce,
    })),

  toggleGazeLocked: () =>
    set((state) => {
      const next = !state.isGazeLocked;
      return {
        isGazeLocked: next,
        cameraResetNonce: next ? state.cameraResetNonce + 1 : state.cameraResetNonce,
      };
    }),

  setViewMode: (mode) => set({ viewMode: mode }),

  applyPromoCode: (rawCode) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: "Enter a promo code to apply." };
    }
    const found = PROMO_CODES.find((p) => p.code === normalized);
    if (!found) {
      return {
        ok: false,
        message: "Code not recognized. Try PREMIERE15 or VIP20.",
      };
    }
    set({
      appliedPromoCode: found.code,
      promoDiscountPercent: found.discountPercent,
    });
    return {
      ok: true,
      message: `${found.description} applied.`,
    };
  },

  clearPromoCode: () =>
    set({ appliedPromoCode: null, promoDiscountPercent: 0 }),

  setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),

  setConfirmation: (confirmation) =>
    set({
      confirmation,
      isCheckoutOpen: false,
    }),

  resetBookingFlow: () =>
    set((state) => ({
      selectedSeatIds: [],
      activePreviewSeatId: null,
      cameraPreset: "overview",
      cameraResetNonce: state.cameraResetNonce + 1,
      appliedPromoCode: null,
      promoDiscountPercent: 0,
      isCheckoutOpen: false,
      confirmation: null,
    })),
}));
