"use client";

import gsap from "gsap";
import { ArrowDownRight, Compass, Play } from "lucide-react";
import dynamic from "next/dynamic";
import React, { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const HeroAuditoriumCanvas = dynamic(
  () => import("@/components/auditorium-3d/hero-auditorium-canvas"),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,30,43,0.16)_0%,rgba(8,8,11,0.98)_70%)]" />
    ),
  },
);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-reveal]", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden pt-16"
    >
      {/* Live 3D Auditorium Backdrop */}
      <HeroAuditoriumCanvas />

      {/* Atmospheric vignette overlays for editorial legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08080B] via-[#08080B]/75 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080B] via-transparent to-[#08080B]/65" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div data-hero-reveal className="mb-6 flex flex-wrap items-center gap-2.5">
            <Badge variant="crimson">Real-Time 3D Seat Preview</Badge>
            <Badge variant="gold">See Your Seat · Book With Confidence</Badge>
          </div>

          <h1
            data-hero-reveal
            className="font-editorial text-5xl leading-[1.03] font-medium tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            Your perfect seat.{" "}
            <span className="block text-zinc-300/90 italic font-normal">
              Before the opening scene.
            </span>
          </h1>

          <p
            data-hero-reveal
            className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg"
          >
            Explore the auditorium in 3D. Discover your view. Choose the seat
            that makes every movie unforgettable.
          </p>

          <div
            data-hero-reveal
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Button
              size="lg"
              variant="primary"
              onClick={() => scrollTo("auditorium-experience")}
            >
              <Play className="h-4 w-4 fill-current" />
              Explore the experience
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => scrollTo("partner-showcase")}
            >
              <Compass className="h-4 w-4" />
              Discover how it works
            </Button>
          </div>

          {/* Subtle architectural metadata strip */}
          <div
            data-hero-reveal
            className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6"
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                Perspective
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">
                1:1 Eye-Level
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                Auditorium
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">
                126 Interactive Seats
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                Compatibility
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-200">
                3D + 2D Fallback
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <button
        type="button"
        onClick={() => scrollTo("movie-selection")}
        aria-label="Scroll to movie selection"
        className="absolute bottom-7 right-6 z-10 hidden items-center gap-2 rounded-full border border-white/12 bg-black/50 px-4 py-2 text-xs text-zinc-300 backdrop-blur-md transition hover:border-white/30 hover:text-white sm:inline-flex cursor-pointer"
      >
        <span>Select screening</span>
        <ArrowDownRight className="h-3.5 w-3.5 text-[#D4AF37]" />
      </button>
    </section>
  );
}
