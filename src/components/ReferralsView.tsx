import React, { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Building2,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Search,
} from 'lucide-react';
import { PayoutBankAccount } from './BankAccountModal';
import { formatNaira } from '../data/partnerData';

interface ReferralsViewProps {
  bankAccount: PayoutBankAccount | null;
  onOpenBankModal: () => void;
  onBackToOverview: () => void;
  onShowToast?: (msg: string) => void;
}

type ReferralStatus = 'Paying' | 'Trial' | 'Past due' | 'Signed up';
type PlanFilter = 'All' | 'Mailboxes' | 'Sending' | 'Marketing' | 'No plan yet';
type StatusFilter = 'All' | ReferralStatus;
type SortOption = 'newest' | 'highest_earning' | 'highest_bill';

interface ReferralPerson {
  email: string;
  joined: string;
  joinedOrder: number;
  plan: string | null;
  productTags: Array<'Mailboxes' | 'Sending' | 'Marketing'>;
  theyPayMonthly: number;
  status: ReferralStatus;
}

const REFERRAL_LINK = 'https://staging.mailyte.com/auth/register?ref=J0PML7HH';
const COMMISSION_RATE = 0.15;

const SIMULATED_FIVE_REFERRALS: ReferralPerson[] = [
  {
    email: 'damkitnft@gmail.com',
    joined: 'Joined 7 Dec',
    joinedOrder: 5,
    plan: null,
    productTags: [],
    theyPayMonthly: 0,
    status: 'Signed up',
  },
  {
    email: 'amaka@verveclay.co',
    joined: 'Joined 5 Dec',
    joinedOrder: 4,
    plan: 'Growth · 500 contacts',
    productTags: ['Marketing'],
    theyPayMonthly: 8142,
    status: 'Past due',
  },
  {
    email: 'tunde@lagosstudio.ng',
    joined: 'Joined 4 Dec',
    joinedOrder: 3,
    plan: '10 Standard mailboxes · 14-day trial',
    productTags: ['Mailboxes'],
    theyPayMonthly: 0,
    status: 'Trial',
  },
  {
    email: 'chidi@paybridge.africa',
    joined: 'Joined 2 Dec',
    joinedOrder: 2,
    plan: 'Scale 100k · Sending',
    productTags: ['Sending'],
    theyPayMonthly: 48250,
    status: 'Paying',
  },
  {
    email: 'augustjunior122@gmail.com',
    joined: 'Joined 30 Nov',
    joinedOrder: 1,
    plan: 'Pro mailbox, Growth · 500 contacts, Pro 25k',
    productTags: ['Mailboxes', 'Sending', 'Marketing'],
    theyPayMonthly: 56142,
    status: 'Paying',
  },
];

function maskAccountNumber(accountNumber: string): string {
  const digits = accountNumber.replace(/\D/g, '');
  if (digits.length < 4) return accountNumber;
  return `•••• ••${digits.slice(-4)}`;
}

const STATUS_STYLE: Record<ReferralStatus, { dot: string; text: string }> = {
  Paying: { dot: 'bg-[#059669]', text: 'text-[#059669]' },
  Trial: { dot: 'bg-[#3830a3]', text: 'text-[#3830a3]' },
  'Past due': { dot: 'bg-[#D97706]', text: 'text-[#D97706]' },
  'Signed up': { dot: 'bg-[#9CA3AF]', text: 'text-[#6B7280]' },
};

export const ReferralsView: React.FC<ReferralsViewProps> = ({
  bankAccount,
  onOpenBankModal,
  onBackToOverview,
  onShowToast,
}) => {
  const [copied, setCopied] = useState(false);
  const [hasSimulatedReferrals, setHasSimulatedReferrals] = useState(false);
  const [payoutRequested, setPayoutRequested] = useState(false);

  // Filters for "People you referred"
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<PlanFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const people = hasSimulatedReferrals ? SIMULATED_FIVE_REFERRALS : [];

  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = people.filter((person) => {
      if (q && !person.email.toLowerCase().includes(q) && !(person.plan ?? '').toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter !== 'All' && person.status !== statusFilter) {
        return false;
      }
      if (planFilter !== 'All') {
        if (planFilter === 'No plan yet' && person.plan !== null) return false;
        if (planFilter !== 'No plan yet' && !person.productTags.includes(planFilter)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'highest_earning') {
        const earnA = a.status === 'Paying' ? Math.round(a.theyPayMonthly * COMMISSION_RATE) : 0;
        const earnB = b.status === 'Paying' ? Math.round(b.theyPayMonthly * COMMISSION_RATE) : 0;
        return earnB - earnA;
      }
      if (sortBy === 'highest_bill') {
        return b.theyPayMonthly - a.theyPayMonthly;
      }
      return b.joinedOrder - a.joinedOrder;
    });
  }, [people, searchQuery, planFilter, statusFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || planFilter !== 'All' || statusFilter !== 'All' || sortBy !== 'newest';

  const resetFilters = () => {
    setSearchQuery('');
    setPlanFilter('All');
    setStatusFilter('All');
    setSortBy('newest');
  };

  const signedUpCount = people.length;
  const payingCount = people.filter((p) => p.status === 'Paying').length;
  const monthlyCommission = people.reduce(
    (sum, p) => sum + (p.status === 'Paying' ? Math.round(p.theyPayMonthly * COMMISSION_RATE) : 0),
    0
  );

  const toBePaid = payoutRequested ? 0 : monthlyCommission;
  const paidOut = payoutRequested ? monthlyCommission : 0;

  const handleToggleSimulation = () => {
    setHasSimulatedReferrals((prev) => {
      const next = !prev;
      setPayoutRequested(false);
      resetFilters();
      onShowToast?.(
        next
          ? 'Simulated 5 referred people across Paying, Trial, Past due, and Signed up states.'
          : 'Cleared simulated referrals back to empty state.'
      );
      return next;
    });
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(REFERRAL_LINK).catch(() => {});
    setCopied(true);
    onShowToast?.('Referral link copied to clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRequestPayout = () => {
    if (!bankAccount) {
      onOpenBankModal();
      return;
    }
    if (toBePaid <= 0) return;
    setPayoutRequested(true);
    onShowToast?.(
      `Payout of ${formatNaira(toBePaid)} requested to ${bankAccount.bankName} (${maskAccountNumber(bankAccount.accountNumber)}).`
    );
  };

  const subtitleCopy = !hasSimulatedReferrals
    ? 'Nobody has used your link yet. Share it to start earning.'
    : payoutRequested
      ? `${formatNaira(paidOut)} payout requested · ${payingCount} paying customers.`
      : `${payingCount} of ${signedUpCount} referrals paying · ${formatNaira(toBePaid)} ready for payout.`;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#3830a3]">Track 2 · Referral Partner</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827]">Referrals</h1>
          <p className="mt-1 text-sm text-[#6B7280]">{subtitleCopy}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleSimulation}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              hasSimulatedReferrals
                ? 'border-[#DFDCF6] bg-[#F5F4FB] text-[#3830a3] hover:bg-[#ECEAF9]'
                : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
            }`}
          >
            {hasSimulatedReferrals ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset simulated referrals
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-[#3830a3]" />
                Simulate 5 referred people
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#6B7280]" />
            Wholesale Overview
          </button>
        </div>
      </div>

      {/* 1. Referral Link Hero Card */}
      <section
        data-tour="referrals-section"
        className="rounded-xl border border-[#DFDCF6] bg-[#F5F4FB] p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-semibold text-[#111827]">Your referral link</p>

            <div className="flex items-center rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5">
              <code className="truncate font-mono text-sm font-medium text-[#111827]">
                {REFERRAL_LINK}
              </code>
            </div>

            <p className="text-xs text-[#6B7280]">
              Earn on every customer it brings. No approval.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#3830a3] px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap sm:w-auto"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied link
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy link
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 2. Chronological Story (Empty) OR Live 4-Stage Funnel (Active) */}
      {!hasSimulatedReferrals ? (
        <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
            <h2 className="text-sm font-semibold text-[#111827]">How referral payouts work</h2>
            <span className="text-xs text-[#6B7280]">₦0 setup · Paid in Naira</span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Share your link',
                desc: 'Anyone can sign up with it—no reseller application needed.',
              },
              {
                step: '2',
                title: 'They pick a paid plan',
                desc: 'You start earning once they subscribe to Mailboxes, Sending, or Marketing.',
              },
              {
                step: '3',
                title: 'You get paid',
                desc: 'Earnings land on the 1st. Request a payout straight to your bank.',
              },
            ].map((item, idx) => (
              <div key={item.step} className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      idx === 0
                        ? 'bg-[#3830a3] text-white'
                        : 'border border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280]'
                    }`}
                  >
                    {item.step}
                  </span>
                  <div className="hidden h-px flex-1 bg-[#E5E7EB] md:block" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[#111827]">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {/* Step 1: Signed up */}
            <div className="relative p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#6B7280]">Signed up</p>
                <span className="h-2 w-2 rounded-full bg-[#3830a3]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#111827] tabular-nums">{signedUpCount}</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {signedUpCount - payingCount} not yet paying
              </p>
              <span
                aria-hidden="true"
                className="hidden lg:flex absolute -right-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#9CA3AF]"
              >
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>

            {/* Step 2: Paying */}
            <div className="relative p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#6B7280]">Paying</p>
                <span className="h-2 w-2 rounded-full bg-[#059669]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#111827] tabular-nums">{payingCount}</p>
              <p className="mt-1 text-xs text-[#6B7280]">Active paid subscriptions</p>
              <span
                aria-hidden="true"
                className="hidden lg:flex absolute -right-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#9CA3AF]"
              >
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>

            {/* Step 3: Earned */}
            <div className="relative p-6">
              <p className="text-xs font-medium text-[#6B7280]">Earned</p>
              <p className="mt-2 text-2xl font-bold text-[#059669] tabular-nums">
                {formatNaira(monthlyCommission)}
              </p>
              <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                {formatNaira(monthlyCommission)} this month
              </p>
              <span
                aria-hidden="true"
                className="hidden lg:flex absolute -right-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#9CA3AF]"
              >
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>

            {/* Step 4: Paid out */}
            <div className="p-6">
              <p className="text-xs font-medium text-[#6B7280]">Paid out</p>
              <p className="mt-2 text-2xl font-bold text-[#111827] tabular-nums">
                {formatNaira(paidOut)}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {paidOut > 0 ? 'Sent to your bank account' : 'Settled monthly on the 1st'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. Payout & Bank Account Card */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] px-6 py-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[#111827]">Payout</h2>
          {payoutRequested && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Payout requested
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* Left: To be paid + Action */}
          <div className="flex flex-col justify-between gap-4 p-6">
            <div>
              <p className="text-xs font-medium text-[#6B7280]">To be paid</p>
              <p className="mt-1.5 text-2xl font-bold text-[#111827] tabular-nums">
                {formatNaira(toBePaid)}
              </p>
              <p className="mt-1.5 text-xs text-[#6B7280]">
                {payoutRequested && bankAccount
                  ? `${formatNaira(paidOut)} transfer queued to ${bankAccount.bankName}. Settles within 24 hours.`
                  : toBePaid > 0
                    ? bankAccount
                      ? 'Ready to settle. Request now or let it land automatically on the 1st.'
                      : 'Earnings ready—add a Naira bank account so we can pay you.'
                    : 'Earnings land here on the 1st once referred customers move to a paid plan.'}
              </p>
            </div>

            {toBePaid > 0 && (
              <div>
                <button
                  type="button"
                  onClick={handleRequestPayout}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
                >
                  <Banknote className="h-3.5 w-3.5" />
                  {bankAccount ? `Request ${formatNaira(toBePaid)} payout` : 'Add bank to request payout'}
                </button>
              </div>
            )}
          </div>

          {/* Right: Paid to Bank Account */}
          <div className="flex items-start justify-between gap-4 p-6">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-medium text-[#6B7280]">Paid to</p>
              {bankAccount ? (
                <>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 shrink-0 text-[#3830a3]" />
                    <p className="text-sm font-semibold text-[#111827] truncate">
                      {bankAccount.bankName}
                    </p>
                  </div>
                  <p className="font-mono text-xs text-[#4B5563] tabular-nums">
                    {maskAccountNumber(bankAccount.accountNumber)}{' '}
                    <span className="font-sans text-[#6B7280]">· {bankAccount.accountName}</span>
                  </p>
                  <p className="text-xs text-[#6B7280]">Checked before the first payout.</p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-[#111827]">No bank account yet</p>
                  <p className="text-xs text-[#6B7280]">
                    Add any Nigerian bank account for monthly Naira payouts.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenBankModal}
              className="shrink-0 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#3830a3] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
            >
              {bankAccount ? 'Change' : 'Add'}
            </button>
          </div>
        </div>
      </section>

      {/* 4. People You Referred Table + Scalable Filters */}
      {people.length > 0 && (
        <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] px-6 py-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-[#111827]">People you referred</h2>
                <span className="text-xs font-medium text-[#6B7280] tabular-nums">
                  {filteredPeople.length === people.length
                    ? people.length
                    : `${filteredPeople.length} of ${people.length}`}
                </span>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#3830a3] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Filter & Sort Controls */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search email or plan"
                  aria-label="Search referred people by email or plan"
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] py-2 pl-8 pr-3 text-xs text-[#111827] placeholder-[#9CA3AF] focus:border-[#3830a3] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value as PlanFilter)}
                aria-label="Filter by plan"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#3830a3] focus:outline-none"
              >
                <option value="All">All plans</option>
                <option value="Mailboxes">Mailboxes</option>
                <option value="Sending">Sending</option>
                <option value="Marketing">Marketing</option>
                <option value="No plan yet">No plan yet</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                aria-label="Filter by status"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#3830a3] focus:outline-none"
              >
                <option value="All">All statuses</option>
                <option value="Paying">Paying</option>
                <option value="Trial">Trial</option>
                <option value="Past due">Past due</option>
                <option value="Signed up">Signed up</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort referred people"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#111827] focus:border-[#3830a3] focus:outline-none"
              >
                <option value="newest">Sort: Newest first</option>
                <option value="highest_earning">Sort: Highest earning</option>
                <option value="highest_bill">Sort: Highest plan spend</option>
              </select>
            </div>
          </div>

          {filteredPeople.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280]">
                    <th className="py-3 pl-6 pr-4 font-medium">Who</th>
                    <th className="py-3 px-4 font-medium">Plan</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 text-right font-medium">They pay</th>
                    <th className="py-3 pl-4 pr-6 text-right font-medium">You earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {filteredPeople.map((person) => {
                    const isPaying = person.status === 'Paying';
                    const earning = isPaying
                      ? Math.round(person.theyPayMonthly * COMMISSION_RATE)
                      : 0;
                    const statusStyle = STATUS_STYLE[person.status];
                    return (
                      <tr key={person.email} className="hover:bg-[#F9FAFB] transition-colors">
                        <td className="py-4 pl-6 pr-4">
                          <p className="font-medium text-[#111827]">{person.email}</p>
                          <p className="mt-0.5 text-xs text-[#6B7280]">{person.joined}</p>
                        </td>
                        <td className="py-4 px-4 text-[#4B5563]">
                          {person.plan ?? <span className="text-[#9CA3AF]">No plan yet</span>}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${statusStyle.text}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                            {person.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right text-[#374151] tabular-nums">
                          {person.theyPayMonthly > 0
                            ? `${formatNaira(person.theyPayMonthly)}/mo`
                            : formatNaira(0)}
                        </td>
                        <td
                          className={`py-4 pl-4 pr-6 text-right font-semibold tabular-nums ${
                            earning > 0 ? 'text-[#059669]' : 'text-[#6B7280]'
                          }`}
                        >
                          {earning > 0 ? `+${formatNaira(earning)}/mo` : formatNaira(0)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-[#111827]">No referred people match your filters</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Try clearing your search or switching plan/status filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3830a3] hover:bg-[#F9FAFB]"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
