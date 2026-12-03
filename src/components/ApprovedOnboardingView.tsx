import React from 'react';
import { AlertCircle, ArrowRight, Check, Code2, Globe, Wallet } from 'lucide-react';
import {
  GuideDoc,
  PartnerCustomer,
  PriceCategory,
  formatNaira,
  getCustomerMonthlyCost,
  getDomainSummary,
} from '../data/partnerData';

interface ApprovedOnboardingViewProps {
  walletBalance: number;
  customers: PartnerCustomer[];
  onGoToWallet: () => void;
  onAddCustomerByHand: () => void;
  onActivateTestCustomer: (customerId: string, neededAmount: number) => void;
  onOpenCustomerDetail: (customerId: string) => void;
  onSkipToOverview: () => void;
  onOpenAllPrices: (category?: 'All' | PriceCategory) => void;
  onOpenGuide: (id: GuideDoc['id']) => void;
}

export const ApprovedOnboardingView: React.FC<ApprovedOnboardingViewProps> = ({
  walletBalance,
  customers,
  onGoToWallet,
  onAddCustomerByHand,
  onActivateTestCustomer,
  onOpenCustomerDetail,
  onSkipToOverview,
  onOpenAllPrices,
  onOpenGuide,
}) => {
  const firstCustomer = customers[0] ?? null;
  const testCustomer = customers.find((c) => c.status === 'Test') ?? null;
  const runningCustomer = customers.find((c) => c.status === 'Running') ?? null;
  const hasCustomer = customers.length > 0;

  const testCost = testCustomer ? getCustomerMonthlyCost(testCustomer) : 0;
  const shortfall = Math.max(0, testCost - walletBalance);
  const payToGoLiveAmount = shortfall > 0 ? shortfall : testCost;
  const dnsLive = Boolean(
    firstCustomer &&
      firstCustomer.domains.length > 0 &&
      firstCustomer.domains.some((d) => getDomainSummary(d).allVerified)
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            You&apos;re approved
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            {!hasCustomer
              ? 'Next: set up your first customer as live right away, or start in test mode at ₦0.'
              : testCustomer
              ? `${testCustomer.name} is a test customer. Pay ${formatNaira(
                  payToGoLiveAmount
                )} when ready to verify DNS and go live.`
              : `${runningCustomer?.name ?? 'Your first customer'} is live. Verify their domain to activate mailboxes.`}
          </p>
        </div>

        <button
          type="button"
          onClick={onSkipToOverview}
          className="self-start text-xs font-medium text-[#6B7280] hover:text-[#111827] hover:underline whitespace-nowrap"
        >
          Skip to overview
        </button>
      </div>

      {/* Chronological 4-Step Partner Runway */}
      <section
        data-tour="approved-hub-entry"
        className="rounded-xl border border-[#E5E7EB] bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Step 1: Apply */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                <Check className="h-3.5 w-3.5" />
              </span>
              <div className="hidden h-px flex-1 bg-[#3830a3] lg:block" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">Apply</p>
            <p className="mt-1 text-xs text-[#6B7280]">Sent 1 December</p>
          </div>

          {/* Step 2: Approved */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                <Check className="h-3.5 w-3.5" />
              </span>
              <div className="hidden h-px flex-1 bg-[#3830a3] lg:block" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">Approved</p>
            <p className="mt-1 text-xs text-[#6B7280]">1 December</p>
          </div>

          {/* Step 3: Set up your first customer */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              {hasCustomer ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#3830a3] bg-[#F4F3FB] text-xs font-semibold text-[#3830a3] tabular-nums">
                  3
                </span>
              )}
              <div
                className={`hidden h-px flex-1 lg:block ${
                  hasCustomer ? 'bg-[#3830a3]' : 'bg-[#E5E7EB]'
                }`}
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">Set up your first customer</p>
            <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
              {hasCustomer
                ? `${firstCustomer.name} (${firstCustomer.services.map((s) => s.product).join(' + ')})`
                : 'Go live immediately or start in test mode at ₦0'}
            </p>
            {!hasCustomer && (
              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={onAddCustomerByHand}
                  className="rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
                >
                  Set up customer
                </button>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#3830a3]">
                  <button
                    type="button"
                    onClick={() => onOpenGuide('wallet-billing')}
                    className="hover:underline whitespace-nowrap"
                  >
                    Billing sync
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGuide('api-webhooks')}
                    className="hover:underline whitespace-nowrap"
                  >
                    API guide
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step 4: Fund wallet & go live */}
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              {runningCustomer ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : hasCustomer ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#3830a3] bg-[#F4F3FB] text-xs font-semibold text-[#3830a3] tabular-nums">
                  4
                </span>
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#6B7280] tabular-nums">
                  4
                </span>
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">Pay to go live</p>
            <p className="mt-1 text-xs leading-relaxed text-[#6B7280] tabular-nums">
              {runningCustomer
                ? `Live · ${formatNaira(walletBalance)} wallet left`
                : testCustomer
                ? `${formatNaira(testCost)}/mo to go live with ${testCustomer.name}`
                : walletBalance > 0
                ? `${formatNaira(walletBalance)} ready in wallet`
                : 'Pay only when ready to verify DNS & launch'}
            </p>

            {testCustomer && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onActivateTestCustomer(testCustomer.id, shortfall > 0 ? shortfall : 0)
                  }
                  className="rounded-lg bg-[#3830a3] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
                >
                  Pay {formatNaira(payToGoLiveAmount)} to go live
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCustomerDetail(testCustomer.id)}
                  className="text-xs font-medium text-[#3830a3] hover:underline whitespace-nowrap"
                >
                  Open test customer
                </button>
              </div>
            )}

            {runningCustomer && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => onOpenCustomerDetail(runningCustomer.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#3830a3] hover:underline whitespace-nowrap"
                >
                  {dnsLive ? 'Manage mailboxes' : 'Verify domain & mailboxes'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Test Customer Notice Banner */}
        {testCustomer && (
          <div className="mt-6 flex flex-col gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-[#92400E]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                <span className="font-semibold">This is a test customer ({testCustomer.name}).</span>{' '}
                Add domains, create test mailboxes, and preview their dashboard at ₦0. Pay{' '}
                <span className="font-semibold tabular-nums">{formatNaira(payToGoLiveAmount)}</span>{' '}
                to verify DNS and go live.
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onGoToWallet}
                className="text-xs font-medium text-[#6B7280] hover:text-[#111827] hover:underline whitespace-nowrap"
              >
                Open Wallet
              </button>
              <button
                type="button"
                onClick={() => onOpenCustomerDetail(testCustomer.id)}
                className="text-xs font-medium text-[#B45309] hover:underline whitespace-nowrap"
              >
                Open test workspace
              </button>
              <button
                type="button"
                onClick={() =>
                  onActivateTestCustomer(testCustomer.id, shortfall > 0 ? shortfall : 0)
                }
                className="rounded-lg bg-[#D97706] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#B45309] whitespace-nowrap"
              >
                Pay {formatNaira(payToGoLiveAmount)} to go live
              </button>
            </div>
          </div>
        )}
      </section>

      {/* What You Pay Wholesale Summary (exact Mailyte 3-col split card) */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#111827]">What you pay</h2>
          <button
            type="button"
            onClick={() => onOpenAllPrices('All')}
            className="text-xs font-medium text-[#3830a3] hover:underline"
          >
            View all 165 prices
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] md:grid-cols-3 md:divide-x md:divide-y-0">
          <button
            type="button"
            onClick={() => onOpenAllPrices('Mailboxes')}
            className="p-6 text-left hover:bg-[#F9FAFB] transition-colors"
          >
            <p className="text-xs text-[#6B7280]">Mailbox</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#111827] tabular-nums">
              {formatNaira(714)}{' '}
              <span className="text-xs font-normal text-[#6B7280]">a month</span>
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">The cheapest of 4 plans</p>
          </button>

          <button
            type="button"
            onClick={() => onOpenAllPrices('Sending')}
            className="p-6 text-left hover:bg-[#F9FAFB] transition-colors"
          >
            <p className="text-xs text-[#6B7280]">Sending · 25,000 emails</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#111827] tabular-nums">
              {formatNaira(3185)}{' '}
              <span className="text-xs font-normal text-[#6B7280]">a month</span>
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">The cheapest of 12 plans</p>
          </button>

          <button
            type="button"
            onClick={() => onOpenAllPrices('Marketing')}
            className="p-6 text-left hover:bg-[#F9FAFB] transition-colors"
          >
            <p className="text-xs text-[#6B7280]">Marketing · 1,000 emails</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#111827] tabular-nums">
              {formatNaira(2030)}{' '}
              <span className="text-xs font-normal text-[#6B7280]">a month</span>
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">The cheapest of 149 plans</p>
          </button>
        </div>
      </section>

      {/* Connected Setup Guides Bar */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 text-xs text-[#6B7280]">Setup guides</span>
          <button
            type="button"
            onClick={() => onOpenGuide('domain-dns')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5 text-[#3830a3]" />
            Client domains &amp; DNS
          </button>
          <button
            type="button"
            onClick={() => onOpenGuide('wallet-billing')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
          >
            <Wallet className="h-3.5 w-3.5 text-[#3830a3]" />
            Wallet &amp; renewals
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenGuide('api-webhooks')}
          className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-[#6B7280] hover:text-[#3830a3] transition-colors whitespace-nowrap lg:self-auto"
        >
          <Code2 className="h-3.5 w-3.5" />
          API keys &amp; webhooks · Developer
        </button>
      </section>
    </div>
  );
};
