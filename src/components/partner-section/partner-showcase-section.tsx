"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Layers,
  PlugZap,
  Smartphone,
  TicketCheck,
} from "lucide-react";
import React, { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBookingStore } from "@/store/use-booking-store";
import type { CinemaChainBrand } from "@/types/cinema";

gsap.registerPlugin(ScrollTrigger);

interface PartnerShowcaseSectionProps {
  chains: CinemaChainBrand[];
}

interface OperatorCapability {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  status: "implemented" | "proposed";
  statusLabel: string;
}

const OPERATOR_CAPABILITIES: OperatorCapability[] = [
  {
    icon: Building2,
    title: "White-label branding",
    description:
      "Deploy under each cinema chain's identity with custom venue names, accent color palettes, gold trim tokens, and editorial typography.",
    status: "implemented",
    statusLabel: "Implemented in Demo",
  },
  {
    icon: Layers,
    title: "Configurable auditorium layouts",
    description:
      "Parameterized JSON schemas define screen curvature, row pitch, step elevation, aisle gaps, and seat coordinates for any hall geometry.",
    status: "implemented",
    statusLabel: "Implemented in Demo",
  },
  {
    icon: TicketCheck,
    title: "Seat categories & dynamic pricing",
    description:
      "Distinct 3D seat finishes and pricing multipliers for Standard, Prime Center, and VIP Recliners synchronized live with the booking summary.",
    status: "implemented",
    statusLabel: "Implemented in Demo",
  },
  {
    icon: Smartphone,
    title: "Responsive customer experience",
    description:
      "GPU-adaptive 3D viewport with touch camera controls, mobile sticky booking sheet, and an instant 2D auditorium plan fallback.",
    status: "implemented",
    statusLabel: "Implemented in Demo",
  },
  {
    icon: CalendarClock,
    title: "Showtime & seat inventory integration",
    description:
      "Modular async data layer ready to connect with Vista, Veezi, or proprietary cinema schedule feeds and real-time seat lock WebSockets.",
    status: "proposed",
    statusLabel: "Proposed Integration",
  },
  {
    icon: PlugZap,
    title: "Booking-system & payment handoff",
    description:
      "Checkout state and Zod-validated guest payloads structured for tokenized payment gateways, loyalty points, and POS barcode issuance.",
    status: "proposed",
    statusLabel: "Proposed Integration",
  },
];

export function PartnerShowcaseSection({
  chains,
}: PartnerShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const selectedChainId = useBookingStore((s) => s.selectedChainId);
  const setChainId = useBookingStore((s) => s.setChainId);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-partner-card]", {
        y: 18,
        duration: 0.55,
        stagger: 0.06,
        ease: "power2.out",
        immediateRender: false,
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="partner-showcase"
      ref={sectionRef}
      className="relative border-t border-white/8 bg-[#07070A] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Badge variant="gold">For Cinema Partners & Operators</Badge>
            <h2 className="mt-4 font-editorial text-4xl font-medium tracking-tight text-white sm:text-5xl">
              Built to be deployed under your cinema brand.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400">
              CINÉVIEW turns seat selection into your strongest merchandising
              moment—eliminating sightline uncertainty and encouraging guests to
              upgrade to Prime Center and VIP seats with confidence.
            </p>
          </div>

          {/* Interactive White-Label Brand Switcher */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/12 bg-[#101016] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-zinc-400 uppercase">
                  Live White-Label Brand Preview
                </span>
                <Badge variant="emerald">Active in Demo</Badge>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {chains.map((chain) => {
                  const active = chain.id === selectedChainId;
                  return (
                    <button
                      key={chain.id}
                      type="button"
                      onClick={() => {
                        setChainId(chain.id, chain.locations[0]?.id ?? "");
                        document
                          .getElementById("auditorium-experience")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        active
                          ? "border-[#D4AF37]/60 bg-[#D4AF37]/10"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          {chain.shortName}
                        </span>
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: chain.accentHex }}
                        />
                      </div>
                      <span className="mt-1 text-[11px] text-zinc-400">
                        {chain.locations.length} venue
                        {chain.locations.length > 1 ? "s" : ""} ·{" "}
                        {chain.badgeText}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 6 Operator Capabilities with explicit Implemented vs Proposed status */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {OPERATOR_CAPABILITIES.map((pillar) => {
            const Icon = pillar.icon;
            const isImplemented = pillar.status === "implemented";

            return (
              <div
                key={pillar.title}
                data-partner-card
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D0D12] p-6 transition hover:border-white/20 hover:bg-[#111118]"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C81E2B]/35 bg-[#C81E2B]/12 text-[#F5989F]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant={isImplemented ? "emerald" : "gold"}>
                      {isImplemented && <CheckCircle2 className="h-3 w-3" />}
                      {pillar.statusLabel}
                    </Badge>
                  </div>

                  <h3 className="text-base font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-gradient-to-r from-[#141016] via-[#101015] to-[#15120D] p-7 sm:flex-row sm:items-center sm:p-9">
          <div>
            <h3 className="font-editorial text-2xl font-medium text-white sm:text-3xl">
              Experience the auditorium through your guests&apos; eyes.
            </h3>
            <p className="mt-1.5 text-sm text-zinc-400">
              Compare Row B Standard, Row F Prime Center, and Row I VIP
              perspectives side by side in the 3D auditorium.
            </p>
          </div>
          <Button
            variant="gold"
            size="lg"
            onClick={() =>
              document
                .getElementById("auditorium-experience")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Launch 3D Auditorium
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
