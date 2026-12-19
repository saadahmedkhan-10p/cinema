import {
  AVAILABLE_DATES,
  CINEMA_CHAINS,
  MOVIES,
  PROMO_CODES,
  SCREENINGS,
} from "@/data/mock-cinema-data";
import type {
  AuditoriumConfig,
  CinemaChainBrand,
  CinemaLocation,
  Movie,
  Screening,
} from "@/types/cinema";

export interface CinemaCatalogPayload {
  chains: CinemaChainBrand[];
  movies: Movie[];
  dates: typeof AVAILABLE_DATES;
  screenings: Screening[];
  promoCodes: typeof PROMO_CODES;
  isDemoMode: true;
}

/**
 * Simulated async cinema data adapter.
 * Structured so a real cinema POS / Vista / Veezi API client can drop in cleanly.
 */
export async function fetchCinemaCatalog(): Promise<CinemaCatalogPayload> {
  return {
    chains: CINEMA_CHAINS,
    movies: MOVIES,
    dates: AVAILABLE_DATES,
    screenings: SCREENINGS,
    promoCodes: PROMO_CODES,
    isDemoMode: true,
  };
}

export function resolveLocationAndAuditorium(
  chains: CinemaChainBrand[],
  chainId: string,
  locationId: string,
  auditoriumId: string,
): {
  chain: CinemaChainBrand;
  location: CinemaLocation;
  auditorium: AuditoriumConfig;
} {
  const chain = chains.find((c) => c.id === chainId) ?? chains[0];
  const location =
    chain.locations.find((l) => l.id === locationId) ?? chain.locations[0];
  const auditorium =
    location.auditoriums.find((a) => a.id === auditoriumId) ??
    location.auditoriums[0];

  return { chain, location, auditorium };
}
