import { ArrowUpRight, Check, Gift } from 'lucide-react';
import { LOYALTY_REWARDS, LoyaltyReward } from '../data/salonData';

export interface PointsLedgerEntry {
  id: string;
  label: string;
  delta: number;
  date: string;
}

interface LoyaltyRewardsProps {
  points: number;
  redeemedRewards: LoyaltyReward[];
  ledger: PointsLedgerEntry[];
  onRedeemReward: (reward: LoyaltyReward) => void;
  onApplyRewardToBooking: (rewardId: string) => void;
}

export function LoyaltyRewards({
  points,
  redeemedRewards,
  ledger,
  onRedeemReward,
  onApplyRewardToBooking,
}: LoyaltyRewardsProps) {
  const tierName = points >= 1200 ? 'Obsidian' : points >= 600 ? 'Silk' : 'Pearl';
  const nextThreshold = points >= 1200 ? 1500 : points >= 600 ? 1200 : 600;
  const nextTierLabel = points >= 1200 ? 'Obsidian Circle' : points >= 600 ? 'Obsidian' : 'Silk';
  const progressPct = Math.min(100, Math.round((points / nextThreshold) * 100));

  return (
    <section id="rewards" className="py-16 md:py-24 bg-[#F2EDE6]/70 border-t border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7A2E3A] mb-2">
              Membership & Perks
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1C1917] text-balance leading-tight">
              The Rare Club Loyalty Program
            </h2>
            <p className="mt-3 text-[15px] text-[#57534E] leading-relaxed">
              Earn points with every manicure ritual, photo review, and seasonal visit. Redeem
              perks below to unlock complimentary finishes and studio treatments.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 4 Columns: Member Card & Ledger */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#1C1917] text-[#FAF8F5] rounded-2xl p-6 md:p-7 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D6CFC5]">Active Tier · {tierName}</p>
                  <p className="font-serif text-3xl mt-1">Rare Club Member</p>
                </div>
                <Gift className="w-5 h-5 text-[#E6B8BE]" aria-hidden="true" />
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-4xl font-medium tabular-nums">
                    {points.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#D6CFC5]">available points</span>
                </div>

                <div className="mt-4">
                  <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#E6B8BE] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#D6CFC5] font-mono tabular-nums">
                    {Math.max(0, nextThreshold - points)} pts to {nextTierLabel}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="block text-[#D6CFC5]">Manicure</span>
                  <span className="font-mono tabular-nums mt-0.5 block">+120–210 pts</span>
                </div>
                <div>
                  <span className="block text-[#D6CFC5]">Photo Review</span>
                  <span className="font-mono tabular-nums mt-0.5 block">+75 pts</span>
                </div>
                <div>
                  <span className="block text-[#D6CFC5]">Referral</span>
                  <span className="font-mono tabular-nums mt-0.5 block">+200 pts</span>
                </div>
              </div>
            </div>

            {/* Activity Ledger */}
            <div className="bg-white border border-[#E5DEC9] rounded-2xl p-6">
              <h3 className="font-serif text-xl text-[#1C1917] mb-3">Points Activity</h3>
              <div className="divide-y divide-[#F2EDE6]">
                {ledger.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-medium text-[#1C1917]">{entry.label}</p>
                      <p className="text-[#57534E]">{entry.date}</p>
                    </div>
                    <span
                      className={`font-mono tabular-nums font-medium shrink-0 ${
                        entry.delta >= 0 ? 'text-[#1C1917]' : 'text-[#7A2E3A]'
                      }`}
                    >
                      {entry.delta >= 0 ? `+${entry.delta}` : entry.delta} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 8 Columns: Redeemable Perks Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {LOYALTY_REWARDS.map((reward) => {
              const isRedeemed = redeemedRewards.some((r) => r.id === reward.id);
              const canAfford = points >= reward.pointsCost;

              return (
                <div
                  key={reward.id}
                  className="bg-white border border-[#E5DEC9] rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-mono tabular-nums text-[#7A2E3A] font-medium">
                        {reward.pointsCost.toLocaleString()} pts
                      </span>
                      <span className="text-[#57534E] font-mono tabular-nums">
                        ${reward.discountAmount} value
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-[#1C1917]">
                      {reward.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                      {reward.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#F2EDE6]">
                    {isRedeemed ? (
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1917]">
                          <Check className="w-4 h-4 text-[#7A2E3A]" aria-hidden="true" />
                          Unlocked · {reward.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => onApplyRewardToBooking(reward.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#7A2E3A] hover:text-[#61222C] whitespace-nowrap cursor-pointer"
                        >
                          Use in Booking
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onRedeemReward(reward)}
                        className={`w-full py-2.5 px-4 min-h-[42px] text-xs font-medium rounded-lg transition-colors ${
                          canAfford
                            ? 'bg-[#1C1917] text-white hover:bg-[#332E2A] cursor-pointer'
                            : 'bg-[#F2EDE6] text-[#A8A29E] cursor-not-allowed'
                        }`}
                      >
                        {canAfford
                          ? `Redeem for ${reward.pointsCost} pts`
                          : `Need ${reward.pointsCost - points} more pts`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
