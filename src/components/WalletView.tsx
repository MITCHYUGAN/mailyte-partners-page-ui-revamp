import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { PriceCategory, WalletTransaction, formatNaira } from '../data/partnerData';

interface WalletViewProps {
  balance: number;
  monthlyRunRate: number;
  customerCount: number;
  transactions: WalletTransaction[];
  onTopUpSuccess: (amount: number) => void;
  onOpenAllPrices: (category?: 'All' | PriceCategory) => void;
  onDownloadStatement: (msg: string) => void;
}

const PRESET_AMOUNTS = [20000, 50000, 100000, 250000];

export const WalletView: React.FC<WalletViewProps> = ({
  balance,
  monthlyRunRate,
  customerCount,
  transactions,
  onTopUpSuccess,
  onOpenAllPrices,
  onDownloadStatement,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<number | 'other'>(50000);
  const [customAmount, setCustomAmount] = useState('5000');
  const [historyTab, setHistoryTab] = useState<'activity' | 'statements'>('activity');
  const [formError, setFormError] = useState('');

  const activeAmount =
    selectedPreset === 'other'
      ? Math.max(0, Number(customAmount.replace(/\D/g, '')) || 0)
      : selectedPreset;

  const monthsCovered =
    monthlyRunRate > 0 ? Math.floor(balance / monthlyRunRate) : null;

  const handlePayNow = () => {
    if (activeAmount < 1000) {
      setFormError('Minimum wallet top-up is ₦1,000.');
      return;
    }
    setFormError('');
    onTopUpSuccess(activeAmount);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Wallet</h1>
        <p className="mt-1 text-sm text-[#6B7280] tabular-nums">
          {balance === 0 ? (
            'Top up anytime by card, or fund exact amounts as you launch customers. Renewals pull on the 1st.'
          ) : monthlyRunRate > 0 && monthsCovered !== null ? (
            <>
              Your balance covers{' '}
              <span className="font-semibold text-[#111827]">
                about {monthsCovered} {monthsCovered === 1 ? 'month' : 'months'}
              </span>{' '}
              of renewals. The next run is on{' '}
              <span className="font-semibold text-[#111827]">1 January 2027</span>.
            </>
          ) : (
            'Wallet funded and ready. Renewals come out of this balance on the 1st of each month.'
          )}
        </p>
      </div>

      {/* Top Up Card matching Mailyte staging Wallet */}
      <section
        data-tour="wallet-section"
        className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
      >
        <div className="border-b border-[#F3F4F6] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#111827]">Top up</h2>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left: Balance */}
          <div className="lg:col-span-5 p-6">
            <p className="text-xs text-[#6B7280]">Balance</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-[#111827] tabular-nums">
              {formatNaira(balance)}
            </p>
            <p className="mt-2 text-xs text-[#6B7280] tabular-nums">
              {customerCount > 0
                ? `Renewals ${formatNaira(monthlyRunRate)} a month · ${customerCount} ${
                    customerCount === 1 ? 'customer' : 'customers'
                  }`
                : 'Nothing is deducted until you add a customer.'}
            </p>
          </div>

          {/* Right: Amount + Payment Method */}
          <div className="lg:col-span-7 p-6 space-y-4">
            <div>
              <p className="text-xs font-medium text-[#111827]">Amount</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {PRESET_AMOUNTS.map((amt) => {
                  const selected = selectedPreset === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(amt);
                        setFormError('');
                      }}
                      className={`rounded-lg px-3.5 py-2 text-xs font-medium tabular-nums transition-colors ${
                        selected
                          ? 'border-[1.5px] border-[#3830a3] bg-white text-[#111827] font-semibold'
                          : 'border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]'
                      }`}
                    >
                      {formatNaira(amt)}
                    </button>
                  );
                })}

                <div
                  className={`flex items-center rounded-lg px-3 py-2 transition-colors ${
                    selectedPreset === 'other'
                      ? 'border-[1.5px] border-[#3830a3] bg-white'
                      : 'border border-[#E5E7EB] bg-white'
                  }`}
                >
                  {selectedPreset === 'other' ? (
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-[#6B7280]">₦</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={customAmount}
                        onChange={(e) => {
                          setCustomAmount(e.target.value.replace(/\D/g, ''));
                          setFormError('');
                        }}
                        aria-label="Custom top up amount"
                        className="w-20 bg-transparent text-xs font-medium text-[#111827] focus:outline-none tabular-nums"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedPreset('other')}
                      className="text-xs font-medium text-[#6B7280] hover:text-[#111827]"
                    >
                      Other
                    </button>
                  )}
                </div>
              </div>
            </div>

            {formError && <p className="text-xs font-medium text-[#DC2626]">{formError}</p>}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-1">
                <button
                  type="button"
                  className="rounded-md bg-[#F4F3FB] px-3 py-1.5 text-xs font-medium text-[#3830a3]"
                >
                  Card
                </button>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="Bank transfer top-ups are coming soon"
                  className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#9CA3AF]"
                >
                  <Lock className="h-3 w-3" />
                  Bank transfer · Coming soon
                </button>
              </div>

              <button
                type="button"
                onClick={handlePayNow}
                className="inline-flex items-center justify-center rounded-lg bg-[#3830a3] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
              >
                Add {formatNaira(activeAmount)}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Info Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-[#E5E7EB] bg-white p-6">
          <h2 className="text-sm font-semibold text-[#111827]">How the wallet works</h2>
          <ol className="mt-4 space-y-3 text-xs text-[#6B7280]">
            <li className="flex items-start gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-medium text-[#6B7280] tabular-nums">
                1
              </span>
              <span className="pt-0.5">You top up by card (bank transfer coming soon).</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-medium text-[#6B7280] tabular-nums">
                2
              </span>
              <span className="pt-0.5">Each customer renews from this balance on the 1st.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[13px] font-medium text-[#6B7280] tabular-nums">
                3
              </span>
              <span className="pt-0.5">
                If it runs short, we send you a payment link. At zero, customers get 7 days&apos;
                grace.
              </span>
            </li>
          </ol>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-[#E5E7EB] bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#111827]">You pay</h2>
              <button
                type="button"
                onClick={() => onOpenAllPrices('All')}
                className="text-xs font-medium text-[#3830a3] hover:underline"
              >
                All 165 prices
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#F3F4F6] text-xs">
              <div className="flex items-center justify-between py-2.5">
                <span className="font-medium text-[#111827]">Mailbox</span>
                <span className="text-[#6B7280] tabular-nums">
                  from <span className="font-semibold text-[#111827]">{formatNaira(714)}</span> a
                  month
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="font-medium text-[#111827]">
                  Sending <span className="font-normal text-[#6B7280]">25,000 emails a month</span>
                </span>
                <span className="text-[#6B7280] tabular-nums">
                  from <span className="font-semibold text-[#111827]">{formatNaira(3185)}</span> a
                  month
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="font-medium text-[#111827]">
                  Marketing <span className="font-normal text-[#6B7280]">1,000 emails</span>
                </span>
                <span className="text-[#6B7280] tabular-nums">
                  from <span className="font-semibold text-[#111827]">{formatNaira(2030)}</span> a
                  month
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 border-t border-[#F3F4F6] pt-3 text-xs text-[#6B7280]">
            30% off the list price.
          </p>
        </section>
      </div>

      {/* History Card */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-[#111827]">History</h2>
          <div className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-1">
            <button
              type="button"
              onClick={() => setHistoryTab('activity')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                historyTab === 'activity'
                  ? 'bg-[#F4F3FB] text-[#3830a3] font-semibold'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              Activity
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('statements')}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                historyTab === 'statements'
                  ? 'bg-[#F4F3FB] text-[#3830a3] font-semibold'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              Statements
            </button>
          </div>
        </div>

        {historyTab === 'activity' ? (
          transactions.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-[#E5E7EB] bg-[#F9FAFB] px-4 py-8 text-center">
              <p className="text-xs font-medium text-[#111827]">No wallet activity yet</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Top up above or fund directly when launching your first customer.
              </p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">What</th>
                    <th className="px-4 py-2.5 text-right font-medium">Amount</th>
                    <th className="py-2.5 pl-4 text-right font-medium">Balance after</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3 pr-4 text-[#6B7280] tabular-nums">{tx.date}</td>
                      <td className="px-4 py-3 font-medium text-[#111827]">{tx.description}</td>
                      <td
                        className={`px-4 py-3 text-right font-semibold tabular-nums ${
                          tx.type === 'topup' ? 'text-[#111827]' : 'text-[#6B7280]'
                        }`}
                      >
                        {tx.type === 'topup' ? '+' : '−'}
                        {formatNaira(Math.abs(tx.amount))}
                      </td>
                      <td className="py-3 pl-4 text-right text-[#6B7280] tabular-nums">
                        {formatNaira(tx.balanceAfter)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#111827]">December 2026 Partner Statement</p>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Includes all wholesale top-ups and customer invoice deductions for reconciliation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDownloadStatement('December 2026 CSV statement ready.')}
              className="self-start rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] whitespace-nowrap sm:self-auto"
            >
              Download CSV
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
