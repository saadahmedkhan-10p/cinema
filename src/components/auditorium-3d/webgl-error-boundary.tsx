"use client";

import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, Grid2X2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  onFallbackTo2D?: () => void;
}

interface State {
  hasError: boolean;
}

export function detectWebGLAvailable(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl")),
    );
  } catch {
    return false;
  }
}

export class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("3D Auditorium fallback triggered:", error.message, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[420px] w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0D0D11] p-8 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-medium text-white">
            3D Viewport Unavailable on This Device
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            WebGL rendering could not be initialized. You can still select seats
            and inspect viewing telemetry using the 2D auditorium plan.
          </p>
          {this.props.onFallbackTo2D && (
            <Button
              variant="primary"
              className="mt-6"
              onClick={this.props.onFallbackTo2D}
            >
              <Grid2X2 className="h-4 w-4" />
              Switch to 2D Seat Map
            </Button>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
