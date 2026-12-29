"use client";

import { Lock, ShieldCheck, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useMemo, useState } from "react";
import { computeBookingTotals } from "@/components/booking-summary/booking-summary-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildAuditoriumSeats,
  getCategoryLabel,
  resolveSeatsForScreening,
} from "@/lib/auditorium-math";
import { resolveLocationAndAuditorium } from "@/lib/cinema-queries";
import { formatCurrency, generateDemoReference } from "@/lib/utils";
import { checkoutFormSchema } from "@/lib/validation";
import { useBookingStore } from "@/store/use-booking-store";
import type { CinemaChainBrand, Movie, Screening } from "@/types/cinema";

interface CheckoutModalProps {
  chains: CinemaChainBrand[];
  movies: Movie[];
  screenings: Screening[];
}

export function CheckoutModal({
  chains,
  movies,
  screenings,
}: CheckoutModalProps) {
  const {
    isCheckoutOpen,
    setCheckoutOpen,
    selectedChainId,
    selectedLocationId,
    selectedMovieId,
    selectedScreeningId,
    selectedSeatIds,
    appliedPromoCode,
    promoDiscountPercent,
    setConfirmation,
  } = useBookingStore();

  const [fullName, setFullName] = useState("Alex Mercer");
  const [email, setEmail] = useState("alex.mercer@example.com");
  const [acceptDemoTerms, setAcceptDemoTerms] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const activeMovie = useMemo(
    () => movies.find((m) => m.id === selectedMovieId) ?? movies[0],
    [movies, selectedMovieId],
  );

  const activeScreening = useMemo(
    () =>
      screenings.find((s) => s.id === selectedScreeningId) ??
      screenings.find((s) => s.movieId === activeMovie.id) ??
      screenings[0],
    [screenings, selectedScreeningId, activeMovie.id],
  );

  const { chain, location, auditorium } = useMemo(
    () =>
      resolveLocationAndAuditorium(
        chains,
        selectedChainId,
        selectedLocationId,
        activeScreening.auditoriumId,
      ),
    [chains, selectedChainId, selectedLocationId, activeScreening.auditoriumId],
  );

  const selectedSeats = useMemo(() => {
    const seats = resolveSeatsForScreening(
      buildAuditoriumSeats(auditorium),
      activeScreening,
    );
    return selectedSeatIds
      .map((id) => seats.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, [auditorium, activeScreening, selectedSeatIds]);

  const { subtotal, bookingFee, discountAmount, total } = computeBookingTotals(
    selectedSeats,
    promoDiscountPercent,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = checkoutFormSchema.safeParse({
      fullName,
      email,
      acceptDemoTerms,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});

    setConfirmation({
      reference: generateDemoReference(),
      createdAtIso: new Date().toISOString(),
      chainName: chain.name,
      locationName: location.name,
      auditoriumName: auditorium.name,
      movie: activeMovie,
      screening: activeScreening,
      seats: selectedSeats.map((s) => ({
        id: s.id,
        row: s.row,
        number: s.number,
        category: s.category,
        price: s.price,
      })),
      subtotal,
      bookingFee,
      discountAmount,
      total,
      promoCode: appliedPromoCode,
      customerName: parsed.data.fullName,
      customerEmail: parsed.data.email,
      isSimulated: true,
    });
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setCheckoutOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            className="relative max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0F0F14] p-5 sm:p-8 shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              aria-label="Close simulated checkout"
              className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5">
              <Badge variant="gold">Simulated Pitch Checkout</Badge>
              <h3 className="mt-2.5 font-editorial text-3xl font-medium text-white">
                Complete your demo reservation
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                {activeMovie.title} · {location.name} ·{" "}
                {activeScreening.dateLabel} at {activeScreening.time}
              </p>
            </div>

            {/* Selected seats pill summary */}
            <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex flex-wrap gap-2">
                {selectedSeats.map((seat) => (
                  <span
                    key={seat.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/40 px-3 py-1 font-mono text-xs text-zinc-200"
                  >
                    <span>{seat.id}</span>
                    <span className="text-zinc-500">·</span>
                    <span className="text-[#E8CC75]">
                      {getCategoryLabel(seat.category)}
                    </span>
                    <span className="text-zinc-500">·</span>
                    <span>{formatCurrency(seat.price)}</span>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-3 text-sm">
                <span className="text-zinc-400">Simulated Order Total</span>
                <span className="font-mono text-lg font-semibold text-white">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Guest Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter guest name"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Demo Pass Email
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guest@example.com"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptDemoTerms}
                  onChange={(e) => setAcceptDemoTerms(e.target.checked)}
                  className="mt-0.5 accent-[#C81E2B]"
                />
                <span>
                  I understand this is a{" "}
                  <strong className="text-white">simulated checkout</strong>{" "}
                  for product demonstration. No payment is charged and no real
                  cinema seat is reserved.
                </span>
              </label>
              {fieldErrors.acceptDemoTerms && (
                <p className="text-xs text-rose-400">
                  {fieldErrors.acceptDemoTerms}
                </p>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Zero card details required</span>
                </div>

                <Button type="submit" variant="primary" size="lg">
                  <Sparkles className="h-4 w-4" />
                  Generate Demo Pass
                </Button>
              </div>
            </form>

            <div className="mt-4 flex items-center gap-1.5 text-[10px] text-zinc-500">
              <Lock className="h-3 w-3" />
              <span>
                Production deployments connect via cinema POS / Vista / Veezi
                webhook & tokenization adapters.
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
