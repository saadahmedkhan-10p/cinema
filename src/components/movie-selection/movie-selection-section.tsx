"use client";

import { Calendar, Clock, MapPin, MonitorPlay, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import React, { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/utils";
import { useBookingStore } from "@/store/use-booking-store";
import type { CinemaChainBrand, Movie, Screening } from "@/types/cinema";

interface MovieSelectionSectionProps {
  chains: CinemaChainBrand[];
  movies: Movie[];
  dates: Array<{ date: string; label: string }>;
  screenings: Screening[];
}

export function MovieSelectionSection({
  chains,
  movies,
  dates,
  screenings,
}: MovieSelectionSectionProps) {
  const selectedChainId = useBookingStore((s) => s.selectedChainId);
  const selectedLocationId = useBookingStore((s) => s.selectedLocationId);
  const selectedMovieId = useBookingStore((s) => s.selectedMovieId);
  const selectedDate = useBookingStore((s) => s.selectedDate);
  const selectedScreeningId = useBookingStore((s) => s.selectedScreeningId);

  const setLocationId = useBookingStore((s) => s.setLocationId);
  const setMovieId = useBookingStore((s) => s.setMovieId);
  const setDate = useBookingStore((s) => s.setDate);
  const setScreeningId = useBookingStore((s) => s.setScreeningId);

  const activeChain =
    chains.find((c) => c.id === selectedChainId) ?? chains[0];
  const activeLocation =
    activeChain.locations.find((l) => l.id === selectedLocationId) ??
    activeChain.locations[0];
  const activeMovie =
    movies.find((m) => m.id === selectedMovieId) ?? movies[0];

  // Screenings matching selected movie (and preferring selected location/date, with fallback)
  const movieScreenings = useMemo(() => {
    const forMovie = screenings.filter((s) => s.movieId === activeMovie.id);
    const matchingDate = forMovie.filter((s) => s.date === selectedDate);
    return matchingDate.length > 0 ? matchingDate : forMovie;
  }, [screenings, activeMovie.id, selectedDate]);

  const activeScreening =
    screenings.find((s) => s.id === selectedScreeningId) ??
    movieScreenings[0] ??
    screenings[0];

  const handleSelectMovie = (movie: Movie) => {
    setMovieId(movie.id);
    const firstScr =
      screenings.find(
        (s) => s.movieId === movie.id && s.date === selectedDate,
      ) ?? screenings.find((s) => s.movieId === movie.id);
    if (firstScr) {
      setScreeningId(firstScr.id);
    }
  };

  const handleEnterAuditorium = () => {
    document
      .getElementById("auditorium-experience")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="movie-selection"
      className="relative border-t border-white/6 bg-[#08080B] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="neutral">Step 01 · Curated Slate</Badge>
              <Badge variant="subtle">
                Demo Schedule · Simulated Availability
              </Badge>
            </div>
            <h2 className="font-editorial text-3xl font-medium tracking-tight text-white sm:text-5xl">
              Select your film & screening
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Choose a feature, venue, and showtime below. The 3D auditorium
              updates dynamically with the film&apos;s projection screen and
              live simulated seat inventory.
            </p>
          </div>

          {/* Venue & Date Controls */}
          <div className="flex flex-col gap-2.5 sm:items-end">
            <div className="flex flex-wrap items-center gap-2">
              {activeChain.locations.map((loc) => {
                const active = loc.id === activeLocation.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setLocationId(loc.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      active
                        ? "border-[#D4AF37]/50 bg-[#D4AF37]/12 text-[#F3D882]"
                        : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{loc.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {dates.map((d) => {
                const active = d.date === selectedDate;
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => {
                      setDate(d.date);
                      const match = screenings.find(
                        (s) => s.movieId === activeMovie.id && s.date === d.date,
                      );
                      if (match) setScreeningId(match.id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition cursor-pointer ${
                      active
                        ? "border-white/30 bg-white/12 text-white"
                        : "border-white/8 bg-transparent text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Calendar className="h-3 w-3 opacity-75" />
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Movie Cards Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {movies.map((movie) => {
            const isSelected = movie.id === activeMovie.id;
            const countForMovie = screenings.filter(
              (s) => s.movieId === movie.id,
            ).length;

            return (
              <motion.button
                key={movie.id}
                type="button"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22 }}
                onClick={() => handleSelectMovie(movie)}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#C81E2B]/80 bg-[#141217] shadow-[0_18px_48px_-18px_rgba(200,30,43,0.45)]"
                    : "border-white/10 bg-[#0E0E12] hover:border-white/25"
                }`}
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
                  <Image
                    src={movie.posterUrl}
                    alt={`${movie.title} theatrical poster`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E12] via-transparent to-black/30" />

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="rounded-md border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-200 backdrop-blur-md">
                      {movie.ageRating}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C81E2B] px-2.5 py-0.5 text-[10px] font-semibold text-white shadow">
                        <Sparkles className="h-2.5 w-2.5" />
                        Selected
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                      {movie.genre}
                    </p>
                    <h3 className="mt-1 font-editorial text-xl font-semibold text-white leading-tight">
                      {movie.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                      {movie.synopsis}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-white/8 pt-3">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(movie.durationMinutes)}
                      </span>
                      <span>{countForMovie} screenings</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {movie.formats.slice(0, 2).map((fmt) => (
                        <span
                          key={fmt}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-300"
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Movie Showtime Strip */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#101015]/90 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="font-medium text-[#E8CC75]">
                  {activeMovie.title}
                </span>
                <span>·</span>
                <span>{activeMovie.language}</span>
                <span>·</span>
                <span>Dir. {activeMovie.director}</span>
              </div>
              <p className="text-sm text-zinc-300">
                Choose a showtime & format to load its auditorium layout in 3D:
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {movieScreenings.map((scr) => {
                const isActive = scr.id === activeScreening.id;
                const loc =
                  chains
                    .flatMap((c) => c.locations)
                    .find((l) => l.id === scr.locationId)?.name ??
                  activeLocation.name;

                return (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => setScreeningId(scr.id)}
                    className={`flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition cursor-pointer ${
                      isActive
                        ? "border-[#C81E2B] bg-[#C81E2B]/15 text-white shadow-[0_0_24px_-6px_rgba(200,30,43,0.5)]"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-semibold">
                        {scr.time}
                      </span>
                      <Badge variant={isActive ? "crimson" : "subtle"}>
                        {scr.format}
                      </Badge>
                    </div>
                    <span className="mt-1 text-[11px] text-zinc-400">
                      {scr.dateLabel} · {loc.split("—")[0]} · From $
                      {scr.basePrice}
                    </span>
                  </button>
                );
              })}

              <Button
                variant="gold"
                size="md"
                onClick={handleEnterAuditorium}
                className="ml-auto"
              >
                <MonitorPlay className="h-4 w-4" />
                Enter 3D Auditorium
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
