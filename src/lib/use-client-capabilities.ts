"use client";

import { useSyncExternalStore } from "react";
import { detectWebGLAvailable } from "@/components/auditorium-3d/webgl-error-boundary";

const emptySubscribe = () => () => {};

let cachedWebGL: boolean | null = null;

function getWebGLClientSnapshot(): boolean {
  if (cachedWebGL === null) {
    cachedWebGL = detectWebGLAvailable();
  }
  return cachedWebGL;
}

export function useWebGLSupport(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    getWebGLClientSnapshot,
    () => true,
  );
}

function subscribeMediaQuery(query: string, callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(query);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMediaQuerySnapshot(query: string): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(query).matches;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const MOBILE_GPU_QUERY = "(max-width: 767px), (pointer: coarse)";

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery(REDUCED_MOTION_QUERY, cb),
    () => getMediaQuerySnapshot(REDUCED_MOTION_QUERY),
    () => false,
  );
}

export function useIsMobileDevice(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery(MOBILE_GPU_QUERY, cb),
    () => getMediaQuerySnapshot(MOBILE_GPU_QUERY),
    () => false,
  );
}
