import { useState } from 'react';
import { Bell, BellRing, Check, Send, Tag } from 'lucide-react';
import { PushNotificationItem, SeasonalAlertChannel } from '../data/salonData';

interface SeasonalPushAlertsProps {
  channels: SeasonalAlertChannel[];
  onToggleChannel: (id: string) => void;
  notifications: PushNotificationItem[];
  onTriggerTestPush: () => void;
  onMarkAllRead: () => void;
  onApplyPromoCode: (code: string) => void;
}

export function SeasonalPushAlerts({
  channels,
  onToggleChannel,
  notifications,
  onTriggerTestPush,
  onMarkAllRead,
  onApplyPromoCode,
}: SeasonalPushAlertsProps) {
  const [permissionState, setPermissionState] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  const handleEnableBrowserPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionState('in-app');
      onTriggerTestPush();
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setPermissionState(result);
      if (result === 'granted') {
        onTriggerTestPush();
      }
    } catch {
      setPermissionState('in-app');
      onTriggerTestPush();
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <section id="alerts" className="py-16 md:py-24 border-t border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 6 Columns: Push Controls & Channels */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7A2E3A] mb-2">
                Seasonal Offers & Drops
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1C1917] text-balance leading-tight">
                Push Alerts for Seasonal Discounts
              </h2>
              <p className="mt-3 text-[15px] text-[#57534E] leading-relaxed">
                Subscribe to browser and in-app alerts for limited-edition glaze drops, seasonal
                savings, and same-day chair openings.
              </p>
            </div>

            <div className="bg-[#F2EDE6] border border-[#E5DEC9] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <BellRing className="w-5 h-5 text-[#7A2E3A] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-[#1C1917]">
                    {permissionState === 'granted'
                      ? 'Browser Push Notifications Active'
                      : permissionState === 'denied'
                        ? 'In-App Seasonal Alerts Active'
                        : 'Enable Instant Seasonal Push Alerts'}
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    {permissionState === 'granted'
                      ? 'You will receive browser and atelier alerts when seasonal offers drop.'
                      : 'Receive direct browser alerts or preview live seasonal offers right here.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {permissionState !== 'granted' && (
                  <button
                    type="button"
                    onClick={handleEnableBrowserPush}
                    className="px-4 py-2 min-h-[40px] text-xs font-medium bg-[#7A2E3A] text-white rounded-lg hover:bg-[#61222C] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Enable Push
                  </button>
                )}
                <button
                  type="button"
                  onClick={onTriggerTestPush}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#E5DEC9] text-[#1C1917] rounded-lg hover:bg-[#FAF8F5] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  Send Preview Alert
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E5DEC9] rounded-2xl divide-y divide-[#F2EDE6]">
              {channels.map((channel) => (
                <div
                  key={channel.id}
                  className="p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1C1917]">{channel.title}</p>
                    <p className="text-xs text-[#57534E] mt-0.5 leading-relaxed">
                      {channel.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={channel.enabled}
                    aria-label={`Toggle ${channel.title}`}
                    onClick={() => onToggleChannel(channel.id)}
                    className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 cursor-pointer ${
                      channel.enabled ? 'bg-[#7A2E3A]' : 'bg-[#D6CFC5]'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        channel.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right 6 Columns: Live Notification Inbox */}
          <div className="lg:col-span-6 bg-white border border-[#E5DEC9] rounded-2xl p-6 md:p-7 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F2EDE6]">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#7A2E3A]" aria-hidden="true" />
                <h3 className="font-serif text-2xl text-[#1C1917]">
                  Seasonal Inbox ({unreadCount} unread)
                </h3>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="space-y-3">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-colors ${
                    item.read
                      ? 'bg-[#FAF8F5] border-[#E5DEC9]'
                      : 'bg-white border-[#7A2E3A]/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#57534E]">
                        {item.read ? 'Read' : 'New Seasonal Offer'} · {item.timestamp}
                      </p>
                      <h4 className="text-sm font-semibold text-[#1C1917] mt-0.5">
                        {item.title}
                      </h4>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">{item.body}</p>
                  {item.promoCode && (
                    <div className="mt-3 flex items-center justify-between gap-3 pt-3 border-t border-[#F2EDE6]">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1C1917]">
                        <Tag className="w-3.5 h-3.5 text-[#7A2E3A]" aria-hidden="true" />
                        Code: {item.promoCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => onApplyPromoCode(item.promoCode!)}
                        className="px-3 py-1.5 min-h-[34px] text-xs font-medium bg-[#1C1917] text-white rounded-lg hover:bg-[#332E2A] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Apply to Booking
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
