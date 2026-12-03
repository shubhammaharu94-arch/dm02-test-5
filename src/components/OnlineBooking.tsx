import { FormEvent, useMemo, useState } from 'react';
import { Calendar, Check, Clock, Download, Tag, Trash2 } from 'lucide-react';
import {
  ADD_ONS,
  ARTISTS,
  AVAILABLE_TIME_SLOTS,
  LoyaltyReward,
  SERVICES,
} from '../data/salonData';

export interface BookingDraft {
  serviceId: string;
  artistId: string;
  notes: string;
}

export interface ConfirmedBooking {
  id: string;
  serviceName: string;
  artistName: string;
  dateLabel: string;
  timeSlot: string;
  durationMin: number;
  finalPrice: number;
  pointsEarned: number;
  clientName: string;
  notes: string;
  promoApplied?: string;
}

interface OnlineBookingProps {
  draft: BookingDraft;
  onDraftChange: (draft: BookingDraft) => void;
  promoCodeInput: string;
  onPromoCodeInputChange: (code: string) => void;
  redeemedRewards: LoyaltyReward[];
  selectedRewardId: string | null;
  onSelectRewardId: (id: string | null) => void;
  bookings: ConfirmedBooking[];
  onConfirmBooking: (booking: ConfirmedBooking) => void;
  onCancelBooking: (id: string) => void;
}

const PROMO_CODES: Record<string, { percent: number; label: string }> = {
  WINTER20: { percent: 20, label: 'Winter Solstice 20% Off' },
  ATELIER15: { percent: 15, label: 'Same-Day Atelier 15% Off' },
  BDAYART: { percent: 15, label: 'Birthday Month 15% Off' },
};

function getUpcomingDays(): { iso: string; dayName: string; dateNum: string; fullLabel: string }[] {
  const days = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    days.push({
      iso: d.toISOString().split('T')[0],
      dayName: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullLabel: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    });
  }
  return days;
}

function downloadIcsFile(booking: ConfirmedBooking) {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatStamp = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T140000Z`;
  const end = new Date(start.getTime() + booking.durationMin * 60000);

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rare Nail & Beauty//Atelier Booking//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@rarenailandbeauty.com`,
    `DTSTAMP:${formatStamp(new Date())}`,
    `DTSTART:${formatStamp(start)}`,
    `DTEND:${formatStamp(end)}`,
    `SUMMARY:Rare Nail & Beauty — ${booking.serviceName}`,
    `DESCRIPTION:Artist: ${booking.artistName}\\nNotes: ${booking.notes || 'Standard prep'}\\nReference: ${booking.id}`,
    'LOCATION:Rare Nail & Beauty SoHo Atelier, 142 Mercer St, New York',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rare-nail-booking-${booking.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function OnlineBooking({
  draft,
  onDraftChange,
  promoCodeInput,
  onPromoCodeInputChange,
  redeemedRewards,
  selectedRewardId,
  onSelectRewardId,
  bookings,
  onConfirmBooking,
  onCancelBooking,
}: OnlineBookingProps) {
  const days = useMemo(() => getUpcomingDays(), []);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [selectedDayIso, setSelectedDayIso] = useState<string>(days[0].iso);
  const [selectedTime, setSelectedTime] = useState<string>(AVAILABLE_TIME_SLOTS[3]);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [justConfirmed, setJustConfirmed] = useState<ConfirmedBooking | null>(null);

  const selectedService =
    SERVICES.find((s) => s.id === draft.serviceId) || SERVICES[0];
  const selectedArtist = ARTISTS.find((a) => a.id === draft.artistId);
  const activeDay = days.find((d) => d.iso === selectedDayIso) || days[0];

  const addOnObjects = ADD_ONS.filter((a) => selectedAddOns.includes(a.id));
  const addOnsPrice = addOnObjects.reduce((sum, a) => sum + a.price, 0);
  const addOnsDuration = addOnObjects.reduce((sum, a) => sum + a.durationMin, 0);

  const subtotal = selectedService.price + addOnsPrice;
  const totalDuration = selectedService.durationMin + addOnsDuration;

  const normalizedPromo = promoCodeInput.trim().toUpperCase();
  const promoMeta = PROMO_CODES[normalizedPromo];
  const promoDiscount = promoMeta ? Math.round((subtotal * promoMeta.percent) / 100) : 0;

  const activeReward = redeemedRewards.find((r) => r.id === selectedRewardId) || null;
  const rewardDiscount = activeReward ? activeReward.discountAmount : 0;

  const finalTotal = Math.max(0, subtotal - promoDiscount - rewardDiscount);

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim()) {
      setFormError('Please enter your name and email to hold your atelier table.');
      return;
    }
    setFormError(null);

    const newBooking: ConfirmedBooking = {
      id: `RNB-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceName: selectedService.name,
      artistName: selectedArtist ? selectedArtist.name : 'First Available Architect',
      dateLabel: activeDay.fullLabel,
      timeSlot: selectedTime,
      durationMin: totalDuration,
      finalPrice: finalTotal,
      pointsEarned: selectedService.pointsEarned,
      clientName: clientName.trim(),
      notes: draft.notes.trim(),
      promoApplied: promoMeta ? normalizedPromo : activeReward?.code,
    };

    onConfirmBooking(newBooking);
    setJustConfirmed(newBooking);
  };

  return (
    <section id="book" className="py-16 md:py-24 border-t border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7A2E3A] mb-2">
            Reserve Your Table
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1C1917] text-balance leading-tight">
            Online Atelier Booking
          </h2>
          <p className="mt-3 text-[15px] text-[#57534E] leading-relaxed">
            Select your manicure ritual, preferred artist, and appointment window. Seasonal offers
            and Rare Club vouchers apply directly at summary.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-2xl p-6 md:p-8 space-y-8"
          >
            {/* 1. Service */}
            <div>
              <h3 className="font-serif text-2xl text-[#1C1917] mb-4">
                01. Choose Treatment
              </h3>
              <div className="space-y-2.5">
                {SERVICES.map((service) => {
                  const active = service.id === selectedService.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() =>
                        onDraftChange({ ...draft, serviceId: service.id })
                      }
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#7A2E3A] bg-[#FAF8F5]'
                          : 'border-[#E5DEC9] hover:border-[#C9BFAF]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#57534E]">
                            {service.category} · +{service.pointsEarned} pts
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">
                            {service.name}
                          </p>
                          <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                            {service.description}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono text-sm font-medium tabular-nums text-[#1C1917]">
                            ${service.price}
                          </span>
                          <span className="block font-mono text-[11px] tabular-nums text-[#57534E] mt-0.5">
                            {service.durationMin}m
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Add-Ons */}
              <div className="mt-4">
                <p className="text-xs font-medium text-[#57534E] mb-2">
                  Optional Ritual Add-Ons
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ADD_ONS.map((addon) => {
                    const checked = selectedAddOns.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddOn(addon.id)}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[42px] text-xs rounded-lg border transition-colors text-left cursor-pointer ${
                          checked
                            ? 'bg-[#1C1917] text-white border-[#1C1917]'
                            : 'bg-[#FAF8F5] text-[#1C1917] border-[#E5DEC9] hover:border-[#C9BFAF]'
                        }`}
                      >
                        <span className="truncate">{addon.name}</span>
                        <span className="font-mono tabular-nums shrink-0">+${addon.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Artist */}
            <div className="pt-6 border-t border-[#E5DEC9]">
              <h3 className="font-serif text-2xl text-[#1C1917] mb-4">
                02. Nail Architect
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onDraftChange({ ...draft, artistId: 'any' })}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    draft.artistId === 'any' || !draft.artistId
                      ? 'border-[#7A2E3A] bg-[#FAF8F5]'
                      : 'border-[#E5DEC9] hover:border-[#C9BFAF]'
                  }`}
                >
                  <p className="text-sm font-medium text-[#1C1917]">First Available Architect</p>
                  <p className="text-xs text-[#57534E] mt-0.5">Fastest confirmation</p>
                </button>
                {ARTISTS.map((artist) => {
                  const active = draft.artistId === artist.id;
                  return (
                    <button
                      key={artist.id}
                      type="button"
                      onClick={() => onDraftChange({ ...draft, artistId: artist.id })}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#7A2E3A] bg-[#FAF8F5]'
                          : 'border-[#E5DEC9] hover:border-[#C9BFAF]'
                      }`}
                    >
                      <p className="text-sm font-medium text-[#1C1917]">{artist.name}</p>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {artist.specialty} · {artist.nextAvailable}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Date & Time */}
            <div className="pt-6 border-t border-[#E5DEC9]">
              <h3 className="font-serif text-2xl text-[#1C1917] mb-4">
                03. Date & Time
              </h3>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-4">
                {days.map((day) => {
                  const active = day.iso === selectedDayIso;
                  return (
                    <button
                      key={day.iso}
                      type="button"
                      onClick={() => setSelectedDayIso(day.iso)}
                      className={`py-2.5 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1C1917] text-white border-[#1C1917]'
                          : 'bg-[#FAF8F5] text-[#1C1917] border-[#E5DEC9] hover:border-[#C9BFAF]'
                      }`}
                    >
                      <span className="block text-[11px] opacity-75">{day.dayName}</span>
                      <span className="block text-xs font-mono tabular-nums mt-0.5">
                        {day.dateNum}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                {AVAILABLE_TIME_SLOTS.map((slot, idx) => {
                  const active = slot === selectedTime;
                  const unavailable =
                    (selectedDayIso.endsWith('2') || selectedDayIso.endsWith('5')) &&
                    idx === 1;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setSelectedTime(slot)}
                      className={`px-3.5 py-2 min-h-[40px] text-xs font-mono tabular-nums rounded-lg border transition-colors whitespace-nowrap ${
                        unavailable
                          ? 'bg-[#F2EDE6] text-[#A8A29E] border-[#E5DEC9] line-through cursor-not-allowed'
                          : active
                            ? 'bg-[#7A2E3A] text-white border-[#7A2E3A] cursor-pointer'
                            : 'bg-white text-[#1C1917] border-[#E5DEC9] hover:border-[#7A2E3A] cursor-pointer'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Guest Details */}
            <div className="pt-6 border-t border-[#E5DEC9]">
              <h3 className="font-serif text-2xl text-[#1C1917] mb-4">
                04. Guest Details & Shade Notes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="booking-name" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Clara Sterling"
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>
                <div>
                  <label htmlFor="booking-email" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="clara@example.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="booking-phone" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                    Mobile Number (for SMS arrival check-in)
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="(212) 555-0194"
                    className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="booking-notes" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                    Shade, Shape & Try-On Notes
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    value={draft.notes}
                    onChange={(e) => onDraftChange({ ...draft, notes: e.target.value })}
                    placeholder="Preferred nail shape, allergies, or look from our gallery..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>
              </div>
            </div>

            {formError && (
              <p className="text-xs font-medium text-[#7A2E3A]" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 min-h-[48px] text-sm font-medium bg-[#7A2E3A] text-white rounded-xl hover:bg-[#61222C] transition-colors cursor-pointer"
            >
              Confirm Reservation · ${finalTotal}
            </button>
          </form>

          {/* Right 5 Columns: Live Summary + Confirmation + Upcoming */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            {/* Summary Card */}
            <div className="bg-[#F2EDE6] border border-[#E5DEC9] rounded-2xl p-6 md:p-7 space-y-5">
              <h3 className="font-serif text-2xl text-[#1C1917]">Reservation Summary</h3>

              <dl className="space-y-3 text-sm border-b border-[#E5DEC9] pb-4">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Treatment</dt>
                  <dd className="font-medium text-[#1C1917] text-right">{selectedService.name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Artist</dt>
                  <dd className="font-medium text-[#1C1917]">
                    {selectedArtist ? selectedArtist.name : 'First Available'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Window</dt>
                  <dd className="font-mono text-xs tabular-nums text-[#1C1917] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                    {activeDay.fullLabel} · {selectedTime}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Estimated Duration</dt>
                  <dd className="font-mono tabular-nums text-[#1C1917]">{totalDuration} min</dd>
                </div>
              </dl>

              {/* Promo Code & Loyalty Voucher */}
              <div className="space-y-3">
                <label htmlFor="promo-code-field" className="block text-xs font-medium text-[#1C1917]">
                  Seasonal Offer Code
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="promo-code-field"
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => onPromoCodeInputChange(e.target.value)}
                      placeholder="Try WINTER20"
                      className="w-full pl-8 pr-3 py-2 min-h-[40px] text-xs font-mono uppercase bg-white border border-[#E5DEC9] rounded-lg focus:outline-none focus:border-[#7A2E3A]"
                    />
                  </div>
                  {promoCodeInput && (
                    <button
                      type="button"
                      onClick={() => onPromoCodeInputChange('')}
                      className="px-3 py-2 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {promoMeta && (
                  <p className="text-xs text-[#7A2E3A] font-medium">
                    Applied: {promoMeta.label} (-${promoDiscount})
                  </p>
                )}

                {redeemedRewards.length > 0 && (
                  <div className="pt-2">
                    <label
                      htmlFor="loyalty-voucher-select"
                      className="block text-xs font-medium text-[#1C1917] mb-1.5"
                    >
                      Apply Redeemed Rare Club Perk
                    </label>
                    <select
                      id="loyalty-voucher-select"
                      value={selectedRewardId || ''}
                      onChange={(e) => onSelectRewardId(e.target.value || null)}
                      className="w-full px-3 py-2 min-h-[40px] text-xs bg-white border border-[#E5DEC9] rounded-lg text-[#1C1917] cursor-pointer"
                    >
                      <option value="">No loyalty voucher applied</option>
                      {redeemedRewards.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} (-${r.discountAmount})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="pt-4 border-t border-[#E5DEC9] space-y-2 text-sm">
                <div className="flex justify-between text-[#57534E]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">${subtotal}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-[#7A2E3A]">
                    <span>Seasonal Offer ({normalizedPromo})</span>
                    <span className="font-mono tabular-nums">-${promoDiscount}</span>
                  </div>
                )}
                {rewardDiscount > 0 && (
                  <div className="flex justify-between text-[#7A2E3A]">
                    <span>Rare Club Perk</span>
                    <span className="font-mono tabular-nums">-${rewardDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2 border-t border-[#E5DEC9] text-[#1C1917]">
                  <span className="font-medium">Estimated Total (pay in-atelier)</span>
                  <span className="font-mono text-xl font-medium tabular-nums">
                    ${finalTotal}
                  </span>
                </div>
                <p className="text-xs text-[#57534E]">
                  You will earn{' '}
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    +{selectedService.pointsEarned}
                  </span>{' '}
                  Rare Club points upon visit completion.
                </p>
              </div>
            </div>

            {/* Confirmation Card */}
            {justConfirmed && (
              <div
                className="bg-white border border-[#7A2E3A] rounded-2xl p-6 space-y-4"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A2E3A]">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Confirmed · Ref {justConfirmed.id}
                    </p>
                    <h4 className="font-serif text-xl text-[#1C1917] mt-1">
                      Table Reserved for {justConfirmed.clientName}
                    </h4>
                  </div>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  {justConfirmed.serviceName} with {justConfirmed.artistName} on{' '}
                  {justConfirmed.dateLabel} at {justConfirmed.timeSlot}.
                </p>
                <button
                  type="button"
                  onClick={() => downloadIcsFile(justConfirmed)}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium bg-[#1C1917] text-white rounded-lg hover:bg-[#332E2A] transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Add to Calendar (.ics)
                </button>
              </div>
            )}

            {/* Upcoming Bookings */}
            {bookings.length > 0 && (
              <div className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-lg text-[#1C1917] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#7A2E3A]" aria-hidden="true" />
                    Your Upcoming Visits ({bookings.length})
                  </h4>
                </div>
                <div className="divide-y divide-[#F2EDE6]">
                  {bookings.map((b) => (
                    <div key={b.id} className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-mono text-[#57534E]">
                          {b.id} · {b.dateLabel} at {b.timeSlot}
                        </p>
                        <p className="text-sm font-medium text-[#1C1917] mt-0.5">
                          {b.serviceName}
                        </p>
                        <p className="text-xs text-[#57534E]">
                          {b.artistName} · ${b.finalPrice}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCancelBooking(b.id)}
                        aria-label={`Cancel reservation ${b.id}`}
                        className="p-2 text-[#57534E] hover:text-[#7A2E3A] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
