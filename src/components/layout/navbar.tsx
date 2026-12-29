"use client";

import { Building2, Film, Sparkles, Ticket } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBookingStore } from "@/store/use-booking-store";
import type { CinemaChainBrand } from "@/types/cinema";

interface NavbarProps {
  chains: CinemaChainBrand[];
  onOpenCheckout: () => void;
}

export function Navbar({ chains, onOpenCheckout }: NavbarProps) {
  const selectedChainId = useBookingStore((s) => s.selectedChainId);
  const selectedSeatIds = useBookingStore((s) => s.selectedSeatIds);
  const setChainId = useBookingStore((s) => s.setChainId);

  const activeChain = chains.find((c) => c.id === selectedChainId) ?? chains[0];

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-white/8 bg-[#08080B]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <a
            href="#hero"
            className="group flex items-center gap-2.5 focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C81E2B]/50 bg-[#C81E2B]/15 text-[#F6989E] shadow-[0_0_20px_rgba(200,30,43,0.25)] transition group-hover:bg-[#C81E2B]/25">
              <Film className="h-4 w-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-[0.2em] text-white">
                CINÉVIEW
              </span>
              <span className="text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
                {activeChain.shortName}
              </span>
            </div>
          </a>

          <Badge variant="subtle" className="hidden xl:inline-flex whitespace-nowrap">
            Interactive Pitch Demo
          </Badge>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-xs font-medium tracking-wide text-zinc-400">
          <button
            type="button"
            onClick={() => scrollTo("movie-selection")}
            className="whitespace-nowrap hover:text-white transition-colors cursor-pointer"
          >
            Showtimes
          </button>
          <button
            type="button"
            onClick={() => scrollTo("auditorium-experience")}
            className="whitespace-nowrap hover:text-white transition-colors cursor-pointer"
          >
            3D Auditorium
          </button>
          <button
            type="button"
            onClick={() => scrollTo("partner-showcase")}
            className="whitespace-nowrap hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            For Cinema Partners
          </button>
        </nav>

        {/* Partner Brand Switcher & Seat Bag */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {chains.length > 1 && (
            <button
              type="button"
              onClick={() => {
                const currentIdx = chains.findIndex(
                  (c) => c.id === activeChain.id,
                );
                const nextChain = chains[(currentIdx + 1) % chains.length];
                setChainId(nextChain.id, nextChain.locations[0]?.id ?? "");
              }}
              className="inline-flex lg:hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-white/25 transition cursor-pointer"
              title="Switch white-label cinema brand"
            >
              <Building2 className="h-3 w-3 text-[#D4AF37]" />
              <span className="max-w-[90px] truncate">{activeChain.shortName}</span>
            </button>
          )}

          <div className="hidden lg:flex items-center rounded-full border border-white/10 bg-white/[0.03] p-0.5">
            {chains.map((chain) => {
              const active = chain.id === activeChain.id;
              return (
                <button
                  key={chain.id}
                  type="button"
                  onClick={() =>
                    setChainId(chain.id, chain.locations[0]?.id ?? "")
                  }
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? "bg-white/12 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                  title={`Switch white-label preview to ${chain.name}`}
                >
                  <Building2 className="h-3 w-3 opacity-75" />
                  <span>{chain.shortName}</span>
                </button>
              );
            })}
          </div>

          <Button
            variant={selectedSeatIds.length > 0 ? "primary" : "secondary"}
            size="sm"
            onClick={() => {
              if (selectedSeatIds.length > 0) {
                onOpenCheckout();
              } else {
                scrollTo("auditorium-experience");
              }
            }}
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>
              {selectedSeatIds.length > 0
                ? `${selectedSeatIds.length} Seat${selectedSeatIds.length > 1 ? "s" : ""}`
                : "Select Seats"}
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
