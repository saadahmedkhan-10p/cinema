"use client";

import { useQuery } from "@tanstack/react-query";
import React from "react";
import { AuditoriumWorkspace } from "@/components/auditorium-3d/auditorium-workspace";
import { ConfirmationModal } from "@/components/booking-confirmation/confirmation-modal";
import { CheckoutModal } from "@/components/checkout/checkout-modal";
import { HeroSection } from "@/components/hero/hero-section";
import { Navbar } from "@/components/layout/navbar";
import { MovieSelectionSection } from "@/components/movie-selection/movie-selection-section";
import { PartnerShowcaseSection } from "@/components/partner-section/partner-showcase-section";
import {
  type CinemaCatalogPayload,
  fetchCinemaCatalog,
} from "@/lib/cinema-queries";
import { useBookingStore } from "@/store/use-booking-store";

interface CineviewAppProps {
  initialCatalog: CinemaCatalogPayload;
}

export function CineviewApp({ initialCatalog }: CineviewAppProps) {
  const setCheckoutOpen = useBookingStore((s) => s.setCheckoutOpen);

  const { data: catalog } = useQuery({
    queryKey: ["cinema-catalog"],
    queryFn: fetchCinemaCatalog,
    initialData: initialCatalog,
  });

  return (
    <div className="min-h-screen bg-[#08080B] text-zinc-100 pb-16 md:pb-0">
      <Navbar
        chains={catalog.chains}
        onOpenCheckout={() => setCheckoutOpen(true)}
      />

      <main>
        <HeroSection />

        <MovieSelectionSection
          chains={catalog.chains}
          movies={catalog.movies}
          dates={catalog.dates}
          screenings={catalog.screenings}
        />

        <AuditoriumWorkspace
          chains={catalog.chains}
          movies={catalog.movies}
          screenings={catalog.screenings}
        />

        <PartnerShowcaseSection chains={catalog.chains} />
      </main>

      <footer className="border-t border-white/8 bg-[#060608] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-semibold tracking-[0.2em] text-zinc-200">
              CINÉVIEW
            </span>
            <span className="ml-3 text-zinc-500">
              See your seat. Feel the experience. Book with confidence.
            </span>
          </div>
          <p>
            Interactive B2B & Guest Pitch Prototype · Simulated schedules,
            availability & illustrative 3D auditorium metrics.
          </p>
        </div>
      </footer>

      <CheckoutModal
        chains={catalog.chains}
        movies={catalog.movies}
        screenings={catalog.screenings}
      />

      <ConfirmationModal />
    </div>
  );
}
