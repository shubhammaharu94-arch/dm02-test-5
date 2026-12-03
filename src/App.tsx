import { useEffect, useState } from 'react';
import { ArrowRight, Bell, Menu, Palette, X } from 'lucide-react';
import { GalleryShowcase } from './components/GalleryShowcase';
import { LoyaltyRewards, PointsLedgerEntry } from './components/LoyaltyRewards';
import {
  BookingDraft,
  ConfirmedBooking,
  OnlineBooking,
} from './components/OnlineBooking';
import { SalonImage } from './components/SalonImage';
import { SeasonalPushAlerts } from './components/SeasonalPushAlerts';
import { VerifiedReviews } from './components/VerifiedReviews';
import { VirtualLookConfig, VirtualTryOn } from './components/VirtualTryOn';
import {
  ClientReview,
  GalleryLook,
  HERO_IMAGE,
  INITIAL_ALERT_CHANNELS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
  LoyaltyReward,
  PushNotificationItem,
  SeasonalAlertChannel,
} from './data/salonData';

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface ActiveToast {
  title: string;
  body: string;
  promoCode?: string;
}

export default function App() {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ActiveToast | null>(null);

  const [tryOnConfig, setTryOnConfig] = useState<VirtualLookConfig>({
    label: 'Iridescent Pearl Glaze',
    skinToneHex: '#E6BEA7',
    skinToneName: 'Warm Alabaster',
    shape: 'Almond',
    length: 'Medium',
    finish: 'chrome',
    shadeHex: '#EED9DF',
    shadeName: 'Opal Milk',
  });

  const [savedLooks, setSavedLooks] = useState<VirtualLookConfig[]>(() =>
    readStorage('rnb_saved_looks', [])
  );

  const [bookingDraft, setBookingDraft] = useState<BookingDraft>({
    serviceId: 'japanese-gel',
    artistId: 'any',
    notes: '',
  });
  const [promoCodeInput, setPromoCodeInput] = useState<string>('');
  const [selectedRewardId, setSelectedRewardId] = useState<string | null>(null);

  const [bookings, setBookings] = useState<ConfirmedBooking[]>(() =>
    readStorage('rnb_bookings', [])
  );

  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(() =>
    readStorage('rnb_points', 640)
  );
  const [redeemedRewards, setRedeemedRewards] = useState<LoyaltyReward[]>(() =>
    readStorage('rnb_redeemed_rewards', [])
  );
  const [pointsLedger, setPointsLedger] = useState<PointsLedgerEntry[]>(() =>
    readStorage('rnb_points_ledger', [
      { id: 'led-1', label: 'Silk Tier Welcome Bonus', delta: 400, date: 'Nov 02, 2026' },
      { id: 'led-2', label: 'Signature Japanese Manicure', delta: 120, date: 'Nov 18, 2026' },
      { id: 'led-3', label: 'Verified Photo Review', delta: 120, date: 'Nov 24, 2026' },
    ])
  );

  const [alertChannels, setAlertChannels] = useState<SeasonalAlertChannel[]>(() =>
    readStorage('rnb_alert_channels', INITIAL_ALERT_CHANNELS)
  );
  const [notifications, setNotifications] = useState<PushNotificationItem[]>(() =>
    readStorage('rnb_notifications', INITIAL_NOTIFICATIONS)
  );
  const [reviews, setReviews] = useState<ClientReview[]>(() =>
    readStorage('rnb_reviews', INITIAL_REVIEWS)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem('rnb_saved_looks', JSON.stringify(savedLooks));
      window.localStorage.setItem('rnb_bookings', JSON.stringify(bookings));
      window.localStorage.setItem('rnb_points', JSON.stringify(loyaltyPoints));
      window.localStorage.setItem('rnb_redeemed_rewards', JSON.stringify(redeemedRewards));
      window.localStorage.setItem('rnb_points_ledger', JSON.stringify(pointsLedger));
      window.localStorage.setItem('rnb_alert_channels', JSON.stringify(alertChannels));
      window.localStorage.setItem('rnb_notifications', JSON.stringify(notifications));
      window.localStorage.setItem('rnb_reviews', JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    savedLooks,
    bookings,
    loyaltyPoints,
    redeemedRewards,
    pointsLedger,
    alertChannels,
    notifications,
    reviews,
  ]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTryLook = (look: GalleryLook) => {
    setTryOnConfig((prev) => ({
      ...prev,
      label: look.title,
      shape: look.shape,
      length: look.length,
      finish: look.finish,
      shadeHex: look.shadeHex,
      shadeName: look.shadeName,
    }));
    scrollToSection('try-on');
  };

  const handleBookLook = (look: GalleryLook) => {
    setBookingDraft({
      serviceId: look.serviceId,
      artistId: look.artistId,
      notes: `Gallery Look: ${look.title} (${look.shape} · ${look.length} · ${look.shadeName})`,
    });
    scrollToSection('book');
  };

  const handleBookCustomLook = (look: VirtualLookConfig) => {
    const recommendedService =
      look.finish === 'velvet'
        ? 'velvet-cateye'
        : look.length === 'Long'
          ? 'gel-x'
          : 'japanese-gel';

    setBookingDraft((prev) => ({
      ...prev,
      serviceId: recommendedService,
      notes: `Virtual Studio Look: ${look.shadeName} (${look.shadeHex.toUpperCase()}), ${look.shape} ${look.length}, ${look.finish} finish.`,
    }));
    scrollToSection('book');
  };

  const handleSaveVirtualLook = (look: VirtualLookConfig) => {
    const entry: VirtualLookConfig = {
      ...look,
      id: `saved-${Date.now()}`,
      label: `${look.shadeName} · ${look.shape}`,
    };
    setSavedLooks((prev) => [entry, ...prev].slice(0, 6));
    setToast({
      title: 'Custom Look Saved',
      body: `${look.shadeName} (${look.shape}) added to your studio tray.`,
    });
  };

  const handleDeleteSavedLook = (id: string) => {
    setSavedLooks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleConfirmBooking = (booking: ConfirmedBooking) => {
    setBookings((prev) => [booking, ...prev]);
    setLoyaltyPoints((prev) => prev + booking.pointsEarned);
    setPointsLedger((prev) => [
      {
        id: `led-${Date.now()}`,
        label: `Reserved: ${booking.serviceName}`,
        delta: booking.pointsEarned,
        date: 'Just now',
      },
      ...prev,
    ]);
    setToast({
      title: `Reservation ${booking.id} Confirmed`,
      body: `${booking.dateLabel} at ${booking.timeSlot} with ${booking.artistName}. +${booking.pointsEarned} pts earned.`,
    });
  };

  const handleCancelBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    setToast({
      title: 'Appointment Cancelled',
      body: `Reservation ${id} has been released from the atelier schedule.`,
    });
  };

  const handleRedeemReward = (reward: LoyaltyReward) => {
    if (loyaltyPoints < reward.pointsCost) return;
    setLoyaltyPoints((prev) => prev - reward.pointsCost);
    setRedeemedRewards((prev) => [...prev, reward]);
    setPointsLedger((prev) => [
      {
        id: `led-${Date.now()}`,
        label: `Redeemed: ${reward.title}`,
        delta: -reward.pointsCost,
        date: 'Just now',
      },
      ...prev,
    ]);
    setToast({
      title: 'Rare Club Perk Unlocked',
      body: `${reward.title} is ready to apply in Online Booking.`,
    });
  };

  const handleApplyRewardToBooking = (rewardId: string) => {
    setSelectedRewardId(rewardId);
    scrollToSection('book');
  };

  const handleToggleChannel = (id: string) => {
    setAlertChannels((prev) =>
      prev.map((ch) => (ch.id === id ? { ...ch, enabled: !ch.enabled } : ch))
    );
  };

  const handleTriggerTestPush = () => {
    const enabledChannels = alertChannels.filter((c) => c.enabled);
    const chosen = enabledChannels[0] || INITIAL_ALERT_CHANNELS[0];
    const promo = chosen.promoCode || 'WINTER20';
    const pct = chosen.discountPercent || 20;

    const pushTitle = `${chosen.title} · ${pct}% Off`;
    const pushBody = `Use seasonal code ${promo} at booking for ${pct}% off Chrome, Velvet, or Sculpted sets this week.`;

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(`Rare Nail & Beauty — ${pushTitle}`, {
          body: pushBody,
        });
      } catch {
        // Fallback to in-app toast cleanly
      }
    }

    const newItem: PushNotificationItem = {
      id: `notif-${Date.now()}`,
      title: pushTitle,
      body: pushBody,
      promoCode: promo,
      discountPercent: pct,
      timestamp: 'Just now',
      read: false,
    };

    setNotifications((prev) => [newItem, ...prev]);
    setToast({
      title: pushTitle,
      body: pushBody,
      promoCode: promo,
    });
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleApplyPromoCode = (code: string) => {
    setPromoCodeInput(code);
    setToast(null);
    scrollToSection('book');
  };

  const handleAddReview = (review: ClientReview) => {
    setReviews((prev) => [review, ...prev]);
    setLoyaltyPoints((prev) => prev + 75);
    setPointsLedger((prev) => [
      {
        id: `led-${Date.now()}`,
        label: 'Verified Photo Review Bonus',
        delta: 75,
        date: 'Just now',
      },
      ...prev,
    ]);
    setToast({
      title: 'Review Published · +75 Points',
      body: 'Thank you for sharing your manicure photo with the Rare Atelier community.',
    });
  };

  const handleMarkHelpful = (id: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
  };

  const unreadAlerts = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
      {/* Slim Dismissible Seasonal Banner (Static, <= 38px) */}
      {bannerVisible && (
        <div className="bg-[#1C1917] text-[#FAF8F5] text-xs py-2 px-4 flex items-center justify-center gap-3">
          <p className="truncate">
            Winter Solstice Offer · 20% off Chrome &amp; Velvet sets with code{' '}
            <span className="font-mono text-[#E6B8BE]">WINTER20</span>
          </p>
          <button
            type="button"
            onClick={() => handleApplyPromoCode('WINTER20')}
            className="underline underline-offset-4 hover:text-[#E6B8BE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Claim Offer
          </button>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss seasonal banner"
            className="p-1 text-[#A8A29E] hover:text-white shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Bar Contract: [Brand Wordmark] — [5 Nav Links] — [1 Primary CTA] */}
      <header className="sticky top-0 z-40 h-16 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5DEC9]">
        <div className="max-w-[1280px] h-full mx-auto px-5 md:px-10 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-serif text-xl md:text-2xl font-medium tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Rare Nail &amp; Beauty
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          >
            <a
              href="#gallery"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
            <a
              href="#try-on"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Try-On
            </a>
            <a
              href="#book"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Book
            </a>
            <a
              href="#rewards"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Rewards
            </a>
            <a
              href="#reviews"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Reviews
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('book')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-xs font-medium bg-[#7A2E3A] text-white rounded-lg hover:bg-[#61222C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Visit
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1C1917] rounded-lg hover:bg-[#F2EDE6] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#FAF8F5] border-b border-[#E5DEC9] px-5 py-4 space-y-2 shadow-lg">
            {[
              { id: 'gallery', label: 'Manicure Gallery' },
              { id: 'try-on', label: 'Virtual Try-On Studio' },
              { id: 'book', label: 'Online Booking' },
              { id: 'rewards', label: 'Rare Club Rewards' },
              { id: 'alerts', label: `Seasonal Push Alerts (${unreadAlerts})` },
              { id: 'reviews', label: 'Verified Client Reviews' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-3 py-3 min-h-[44px] text-sm font-medium text-[#1C1917] hover:bg-[#F2EDE6] rounded-lg cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Editorial Hero Split */}
        <section className="py-10 md:py-16">
          <div className="max-w-[1280px] mx-auto px-5 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Copy */}
              <div className="lg:col-span-5 flex flex-col justify-between py-2">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7A2E3A]">
                    SoHo Nail Atelier · 142 Mercer St
                  </p>
                  <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-medium text-[#1C1917] leading-[1.08] text-balance">
                    Sculptural nail care, tailored to your hand.
                  </h1>
                  <p className="mt-5 text-[15px] md:text-base text-[#57534E] leading-relaxed max-w-md">
                    Japanese soft-gel architecture, custom pearl glazes, and quiet stone tables.
                    Preview finishes on your exact undertone before reserving your seat.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection('book')}
                      className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] text-sm font-medium bg-[#7A2E3A] text-white rounded-xl hover:bg-[#61222C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Book an Appointment
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('try-on')}
                      className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] text-sm font-medium bg-[#F2EDE6] text-[#1C1917] rounded-xl hover:bg-[#E7E0D5] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Palette className="w-4 h-4 text-[#7A2E3A]" aria-hidden="true" />
                      Virtual Try-On
                    </button>
                  </div>
                </div>

                <div className="mt-10 pt-6 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-4 text-xs text-[#57534E]">
                  <span>Tuesday – Sunday · 10:00 AM – 8:00 PM</span>
                  <button
                    type="button"
                    onClick={() => scrollToSection('alerts')}
                    className="inline-flex items-center gap-1.5 text-[#1C1917] font-medium hover:text-[#7A2E3A] cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5 text-[#7A2E3A]" aria-hidden="true" />
                    Seasonal Push Alerts ({unreadAlerts})
                  </button>
                </div>
              </div>

              {/* Right Photography */}
              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#E5DEC9] bg-[#F2EDE6]">
                  <SalonImage
                    src={HERO_IMAGE}
                    alt="Rare Nail and Beauty sunlit travertine manicure table with pearl-glazed almond nails"
                    fallbackTitle="Rare Nail & Beauty SoHo Atelier"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 md:p-7 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-[#FAF8F5] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#E5DEC9]">Featured Winter Ritual</p>
                      <p className="font-serif text-xl md:text-2xl font-medium">
                        Iridescent Pearl Glaze on Almond Gel
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#FAF8F5]">
                      65 min · $105
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Quick-Jump Strip */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E5DEC9] rounded-2xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] overflow-hidden">
              <button
                type="button"
                onClick={() => scrollToSection('gallery')}
                className="p-5 text-left hover:bg-[#FAF8F5] transition-colors cursor-pointer"
              >
                <span className="font-mono text-xs text-[#7A2E3A]">01. Gallery</span>
                <p className="mt-1 font-serif text-xl text-[#1C1917]">Filter by Style &amp; Artist</p>
                <p className="mt-1 text-xs text-[#57534E]">8 curated sets with shade formulas</p>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('try-on')}
                className="p-5 text-left hover:bg-[#FAF8F5] transition-colors cursor-pointer"
              >
                <span className="font-mono text-xs text-[#7A2E3A]">02. Shade Studio</span>
                <p className="mt-1 font-serif text-xl text-[#1C1917]">Virtual Hand Try-On</p>
                <p className="mt-1 text-xs text-[#57534E]">5 undertones, 5 shapes, 5 finishes</p>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('rewards')}
                className="p-5 text-left hover:bg-[#FAF8F5] transition-colors cursor-pointer"
              >
                <span className="font-mono text-xs text-[#7A2E3A]">03. Rare Club</span>
                <p className="mt-1 font-serif text-xl text-[#1C1917]">
                  <span className="font-mono tabular-nums">{loyaltyPoints}</span> pts available
                </p>
                <p className="mt-1 text-xs text-[#57534E]">Redeem chrome, elixir, or Gel-X</p>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('alerts')}
                className="p-5 text-left hover:bg-[#FAF8F5] transition-colors cursor-pointer"
              >
                <span className="font-mono text-xs text-[#7A2E3A]">04. Seasonal Alerts</span>
                <p className="mt-1 font-serif text-xl text-[#1C1917]">Push Discount Drops</p>
                <p className="mt-1 text-xs text-[#57534E]">Instant seasonal savings &amp; openings</p>
              </button>
            </div>
          </div>
        </section>

        {/* Gallery Showcase */}
        <GalleryShowcase onTryLook={handleTryLook} onBookLook={handleBookLook} />

        {/* Virtual Try-On Studio */}
        <VirtualTryOn
          config={tryOnConfig}
          onChange={setTryOnConfig}
          savedLooks={savedLooks}
          onSaveLook={handleSaveVirtualLook}
          onDeleteSavedLook={handleDeleteSavedLook}
          onBookCustomLook={handleBookCustomLook}
        />

        {/* Online Booking */}
        <OnlineBooking
          draft={bookingDraft}
          onDraftChange={setBookingDraft}
          promoCodeInput={promoCodeInput}
          onPromoCodeInputChange={setPromoCodeInput}
          redeemedRewards={redeemedRewards}
          selectedRewardId={selectedRewardId}
          onSelectRewardId={setSelectedRewardId}
          bookings={bookings}
          onConfirmBooking={handleConfirmBooking}
          onCancelBooking={handleCancelBooking}
        />

        {/* Loyalty Rewards Program */}
        <LoyaltyRewards
          points={loyaltyPoints}
          redeemedRewards={redeemedRewards}
          ledger={pointsLedger}
          onRedeemReward={handleRedeemReward}
          onApplyRewardToBooking={handleApplyRewardToBooking}
        />

        {/* Push Notification System for Seasonal Discounts */}
        <SeasonalPushAlerts
          channels={alertChannels}
          onToggleChannel={handleToggleChannel}
          notifications={notifications}
          onTriggerTestPush={handleTriggerTestPush}
          onMarkAllRead={handleMarkAllRead}
          onApplyPromoCode={handleApplyPromoCode}
        />

        {/* Customer Reviews with Verified Photos */}
        <VerifiedReviews
          reviews={reviews}
          onAddReview={handleAddReview}
          onMarkHelpful={handleMarkHelpful}
        />
      </main>

      {/* Editorial Footer */}
      <footer className="bg-[#1C1917] text-[#FAF8F5] py-12 border-t border-[#2E2926]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-serif text-2xl font-medium">Rare Nail &amp; Beauty</p>
            <p className="mt-2 text-xs text-[#D6CFC5] leading-relaxed max-w-xs">
              142 Mercer Street, 2nd Floor · SoHo, New York, NY 10012
            </p>
          </div>
          <div className="text-xs text-[#D6CFC5] space-y-1.5">
            <p className="text-[#FAF8F5] font-medium">Atelier Hours</p>
            <p>Tuesday – Friday: 10:00 AM – 8:00 PM</p>
            <p>Saturday – Sunday: 10:00 AM – 6:30 PM</p>
          </div>
          <div className="flex flex-wrap md:justify-end items-start gap-5 text-xs text-[#D6CFC5]">
            <a href="#gallery" className="hover:text-white">
              Gallery
            </a>
            <a href="#try-on" className="hover:text-white">
              Try-On
            </a>
            <a href="#book" className="hover:text-white">
              Booking
            </a>
            <a href="#rewards" className="hover:text-white">
              Rare Club
            </a>
            <a href="#reviews" className="hover:text-white">
              Reviews
            </a>
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 mt-10 pt-6 border-t border-white/10 text-xs text-[#A8A29E] flex flex-col sm:flex-row justify-between gap-2">
          <span>© 2026 Rare Nail &amp; Beauty. All rights reserved.</span>
          <span>Non-toxic Japanese soft gels · Hospital-grade autoclave sterilization</span>
        </div>
      </footer>

      {/* Live Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-[#1C1917] text-[#FAF8F5] border border-white/15 rounded-2xl p-4 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Bell className="w-4 h-4 text-[#E6B8BE] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-white">{toast.title}</p>
                <p className="text-xs text-[#D6CFC5] mt-1 leading-relaxed">{toast.body}</p>
                {toast.promoCode && (
                  <button
                    type="button"
                    onClick={() => handleApplyPromoCode(toast.promoCode!)}
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#E6B8BE] hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Apply {toast.promoCode} to Booking
                  </button>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 text-[#A8A29E] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
