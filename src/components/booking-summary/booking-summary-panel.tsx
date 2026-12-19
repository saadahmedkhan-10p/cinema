"use client";

import { Eye, Sparkles, Tag, Ticket, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategoryLabel } from "@/lib/auditorium-math";
import { formatCurrency } from "@/lib/utils";
import { promoCodeSchema } from "@/lib/validation";
import type {
  AuditoriumConfig,
  CinemaChainBrand,
  CinemaLocation,
  Movie,
  Screening,
  SeatRuntimeState,
} from "@/types/cinema";

interface BookingSummaryPanelProps {
  chain: CinemaChainBrand;
  location: CinemaLocation;
  auditorium: AuditoriumConfig;
  movie: Movie;
  screening: Screening;
  selectedSeats: SeatRuntimeState[];
  activePreviewSeatId: string | null;
  appliedPromoCode: string | null;
  promoDiscountPercent: number;
  onFocusSeat: (seatId: string) => void;
  onRemoveSeat: (seatId: string) => void;
  onClearSeats: () => void;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  onClearPromo: () => void;
  onCheckout: () => void;
}

export function computeBookingTotals(
  selectedSeats: SeatRuntimeState[],
  discountPercent: number,
) {
  const subtotal = selectedSeats.reduce((acc, seat) => acc + seat.price, 0);
  const bookingFee = selectedSeats.length > 0 ? selectedSeats.length * 1.5 : 0;
  const discountAmount = Number(
    ((subtotal * discountPercent) / 100).toFixed(2),
  );
  const total = Math.max(0, subtotal + bookingFee - discountAmount);
  return { subtotal, bookingFee, discountAmount, total };
}

export function BookingSummaryPanel({
  chain,
  location,
  auditorium,
  movie,
  screening,
  selectedSeats,
  activePreviewSeatId,
  appliedPromoCode,
  promoDiscountPercent,
  onFocusSeat,
  onRemoveSeat,
  onClearSeats,
  onApplyPromo,
  onClearPromo,
  onCheckout,
}: BookingSummaryPanelProps) {
  const [promoInput, setPromoInput] = useState("");
  const [promoMessage, setPromoMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const { subtotal, bookingFee, discountAmount, total } = computeBookingTotals(
    selectedSeats,
    promoDiscountPercent,
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = promoCodeSchema.safeParse(promoInput);
    if (!parsed.success) {
      setPromoMessage({
        ok: false,
        text: parsed.error.issues[0]?.message ?? "Invalid promo code.",
      });
      return;
    }
    const result = onApplyPromo(parsed.data);
    setPromoMessage({ ok: result.ok, text: result.message });
    if (result.ok) {
      setPromoInput("");
    }
  };

  return (
    <aside className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#101015]/92 p-5 backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
      <div className="space-y-5">
        {/* Movie & Screening Header */}
        <div className="flex items-start gap-3.5 border-b border-white/8 pb-4">
          <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg border border-white/12 bg-zinc-900">
            <Image
              src={movie.posterUrl}
              alt={movie.title}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-semibold tracking-[0.16em] text-[#D4AF37] uppercase">
              {chain.shortName}
            </span>
            <h3 className="truncate font-editorial text-xl font-semibold text-white">
              {movie.title}
            </h3>
            <p className="mt-0.5 truncate text-xs text-zinc-400">
              {location.name}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-300">
              <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono">
                {screening.dateLabel} · {screening.time}
              </span>
              <Badge variant="subtle">{auditorium.name}</Badge>
            </div>
          </div>
        </div>

        {/* Selected Seats List */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-medium tracking-wider text-zinc-300 uppercase">
              Selected Seats ({selectedSeats.length})
            </span>
            {selectedSeats.length > 0 && (
              <button
                type="button"
                onClick={onClearSeats}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Clear all
              </button>
            )}
          </div>

          {selectedSeats.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/12 bg-white/[0.02] p-5 text-center">
              <Ticket className="mx-auto h-5 w-5 text-zinc-500" />
              <p className="mt-2 text-xs font-medium text-zinc-300">
                No seats selected yet
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Click any glowing seat in the 3D auditorium to preview your
                exact sightline and add it to your booking.
              </p>
            </div>
          ) : (
            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {selectedSeats.map((seat) => {
                  const isFocused = seat.id === activePreviewSeatId;
                  return (
                    <motion.div
                      key={seat.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.18 }}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2.5 transition ${
                        isFocused
                          ? "border-[#C81E2B]/65 bg-[#C81E2B]/12"
                          : "border-white/8 bg-white/[0.03]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-white">
                            {seat.id}
                          </span>
                          <Badge
                            variant={seat.category === "vip" ? "gold" : "neutral"}
                          >
                            {getCategoryLabel(seat.category)}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                          ~{seat.screenDistanceMeters}m ·{" "}
                          {seat.horizontalAngleDeg}° angle
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-zinc-100">
                          {formatCurrency(seat.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onFocusSeat(seat.id)}
                          title={`Preview view from seat ${seat.id}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 hover:border-[#D4AF37]/60 hover:text-[#E8CC75] transition cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSeat(seat.id)}
                          title={`Remove seat ${seat.id}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 hover:border-red-500/40 hover:text-red-300 transition cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Promo Code */}
        <div className="border-t border-white/8 pt-4">
          {appliedPromoCode ? (
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-300">
                <Tag className="h-3.5 w-3.5" />
                <span className="font-mono font-semibold">
                  {appliedPromoCode}
                </span>
                <span>({promoDiscountPercent}% off)</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClearPromo();
                  setPromoMessage(null);
                }}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                Remove
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyPromo} className="space-y-1.5">
              <div className="flex gap-2">
                <Input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. PREMIERE15)"
                  className="h-9 text-xs"
                />
                <Button type="submit" variant="outline" size="sm" className="h-9 shrink-0">
                  Apply
                </Button>
              </div>
              {promoMessage && (
                <p
                  className={`text-[11px] ${
                    promoMessage.ok ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {promoMessage.text}
                </p>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Pricing & CTA */}
      <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-zinc-400">
            <span>Tickets Subtotal</span>
            <span className="font-mono text-zinc-200">
              {formatCurrency(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Convenience Fee ($1.50 / seat)</span>
            <span className="font-mono text-zinc-200">
              {formatCurrency(bookingFee)}
            </span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Promo Discount ({promoDiscountPercent}%)</span>
              <span className="font-mono">-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between border-t border-white/10 pt-2.5">
            <span className="text-sm font-medium text-white">Total (Demo)</span>
            <span className="font-mono text-xl font-semibold text-white">
              {formatCurrency(total)}
            </span>
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          className="w-full"
          disabled={selectedSeats.length === 0}
          onClick={onCheckout}
        >
          <Sparkles className="h-4 w-4" />
          Continue to Simulated Checkout
        </Button>

        <p className="text-center text-[10px] text-zinc-500">
          Simulated pitch checkout · No real payment or seat hold is processed.
        </p>
      </div>
    </aside>
  );
}
