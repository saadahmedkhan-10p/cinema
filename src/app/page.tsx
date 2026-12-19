import { Suspense } from "react";
import { CineviewApp } from "@/components/cineview-app";
import {
  AVAILABLE_DATES,
  CINEMA_CHAINS,
  MOVIES,
  PROMO_CODES,
  SCREENINGS,
} from "@/data/mock-cinema-data";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#08080B] text-xs tracking-[0.2em] text-zinc-500 uppercase">
          Loading CINÉVIEW Experience…
        </div>
      }
    >
      <CineviewApp
        initialCatalog={{
          chains: CINEMA_CHAINS,
          movies: MOVIES,
          dates: AVAILABLE_DATES,
          screenings: SCREENINGS,
          promoCodes: PROMO_CODES,
          isDemoMode: true,
        }}
      />
    </Suspense>
  );
}
