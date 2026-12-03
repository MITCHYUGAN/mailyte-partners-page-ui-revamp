import React from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import {
  PartnerCustomer,
  PriceCategory,
  WalletTransaction,
  formatNaira,
  getCustomerMailboxQuota,
  getCustomerMonthlyCost,
  getDomainSummary,
} from '../data/partnerData';

interface ActivePartnerHubViewProps {
  walletBalance: number;
  customers: PartnerCustomer[];
  transactions: WalletTransaction[];
  onAddCustomer: () => void;
  onGoToCustomers: (filter?: 'All' | PriceCategory) => void;
  onSelectCustomer: (customerId: string) => void;
  onGoToWallet: () => void;
  onViewProgramOverview: () => void;
}

export const ActivePartnerHubView: React.FC<ActivePartnerHubViewProps> = ({
  walletBalance,
  customers,
  transactions,
  onAddCustomer,
  onGoToCustomers,
  onSelectCustomer,
  onGoToWallet,
  onViewProgramOverview,
}) => {
  const runningCustomers = customers.filter((c) => c.status === 'Running');
  const monthlyRenewals = runningCustomers.reduce(
    (sum, c) => sum + getCustomerMonthlyCost(c),
    0
  );
  const chargedThisMonth = transactions
    .filter((t) => t.type === 'charge')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const lastTopUp = transactions.find((t) => t.type === 'topup');
  const monthsCovered =
    monthlyRenewals > 0 ? Math.floor(walletBalance / monthlyRenewals) : null;

  const mailboxCustomers = customers.filter((c) =>
    c.services.some((s) => s.product === 'Mailboxes')
  );
  const totalMailboxesAllocated = mailboxCustomers.reduce(
    (sum, c) => sum + getCustomerMailboxQuota(c),
    0
  );
  const totalMailboxesInUse = mailboxCustomers.reduce(
    (sum, c) => sum + c.mailboxes.length,
    0
  );

  const sendingCustomers = customers.filter((c) =>
    c.services.some((s) => s.product === 'Sending')
  );
  const marketingCustomers = customers.filter((c) =>
    c.services.some((s) => s.product === 'Marketing')
  );

  const getStatusIssueLabel = (c: PartnerCustomer): string => {
    if (c.status === 'Test') return 'Test customer · Pay to go live';
    if (c.domains.length === 0) return 'No domain yet';
    const summary = getDomainSummary(c.domains[0]);
    if (!summary.allVerified) return 'DNS not verified';
    return 'No mailbox created';
  };

  const getNextActionLabel = (c: PartnerCustomer): string => {
    if (c.status === 'Test') return 'Pay to go live';
    const usesMailbox = c.services.some((s) => s.product === 'Mailboxes');
    if (c.domains.length === 0) return 'Add domain';
    const firstDom = c.domains[0];
    const summary = getDomainSummary(firstDom);
    if (!summary.allVerified) return 'Verify DNS';
    if (usesMailbox && c.mailboxes.length === 0) return 'Create mailbox';
    return 'Manage';
  };

  const customersNeedingSetup = customers.filter((c) => {
    if (c.status === 'Test') return true;
    const usesMailbox = c.services.some((s) => s.product === 'Mailboxes');
    if (c.domains.length === 0) return true;
    if (!getDomainSummary(c.domains[0]).allVerified) return true;
    if (usesMailbox && c.mailboxes.length === 0) return true;
    return false;
  });

  return (
    <div className="space-y-5">
      {/* Header matching Mailyte staging Partners hub */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Partners</h1>
          <p className="mt-1 text-sm text-[#6B7280] tabular-nums">
            {monthsCovered !== null ? (
              <>
                Your wallet covers{' '}
                <span className="font-semibold text-[#111827]">
                  about {monthsCovered} {monthsCovered === 1 ? 'month' : 'months'}
                </span>{' '}
                of renewals.{' '}
              </>
            ) : (
              'Your wholesale wallet is funded. '
            )}
            <span className="font-semibold text-[#111827]">
              {customersNeedingSetup.length > 0
                ? `${customersNeedingSetup.length} ${
                    customersNeedingSetup.length === 1 ? 'customer needs' : 'customers need'
                  } you.`
                : 'Every customer is running.'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={onViewProgramOverview}
            className="text-xs font-medium text-[#6B7280] hover:text-[#111827] hover:underline whitespace-nowrap"
          >
            Margin calculator
          </button>
          <button
            type="button"
            onClick={onAddCustomer}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3830a3] px-4 py-2 text-[15px] font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Add customer
          </button>
        </div>
      </div>

      {/* 3-Column Financial Flow Summary with Mailyte Arrow Connectors */}
      <section
        data-tour="approved-hub-entry"
        className="relative rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
      >
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="relative p-6">
            <p className="text-xs text-[#6B7280]">Charged in December</p>
            <p className="mt-2 text-[30px] font-bold tracking-tight text-[#111827] tabular-nums">
              {formatNaira(chargedThisMonth)}
            </p>
            <p className="mt-1.5 text-xs text-[#6B7280]">1 to 3 December</p>

            <span
              aria-hidden="true"
              className="hidden md:flex absolute -right-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#9CA3AF]"
            >
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <div className="relative p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#6B7280]">Wallet</p>
              <button
                type="button"
                onClick={onGoToWallet}
                className="text-xs font-medium text-[#3830a3] hover:underline"
              >
                Top up
              </button>
            </div>
            <p className="mt-2 text-[30px] font-bold tracking-tight text-[#111827] tabular-nums">
              {formatNaira(walletBalance)}
            </p>
            <p className="mt-1.5 text-xs text-[#6B7280]">
              {lastTopUp ? `Last top-up ${lastTopUp.date}` : 'Ready for renewals'}
            </p>

            <span
              aria-hidden="true"
              className="hidden md:flex absolute -right-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#9CA3AF]"
            >
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>

          <div className="p-6">
            <p className="text-xs text-[#6B7280]">Renewals</p>
            <p className="mt-2 text-[30px] font-bold tracking-tight text-[#111827] tabular-nums">
              {formatNaira(monthlyRenewals)}{' '}
              <span className="text-xs font-normal text-[#6B7280]">a month</span>
            </p>
            <p className="mt-1.5 text-xs text-[#6B7280] tabular-nums">
              {runningCustomers.length}{' '}
              {runningCustomers.length === 1 ? 'customer' : 'customers'} · next run 1 January 2027
            </p>
          </div>
        </div>
      </section>

      {/* Needs You Card (Exact Mailyte staging pattern) */}
      {customersNeedingSetup.length > 0 && (
        <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#F3F4F6] px-6 py-3.5">
            <h2 className="text-sm font-semibold text-[#111827]">Needs you</h2>
          </div>

          <div className="divide-y divide-[#F3F4F6]">
            {customersNeedingSetup.slice(0, 4).map((c) => (
              <div
                key={c.id}
                className="flex flex-col gap-2 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#111827]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                    {c.name}
                  </span>
                  <span className="text-[#6B7280]">{getStatusIssueLabel(c)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCustomer(c.id)}
                  className="self-start text-xs font-medium text-[#3830a3] hover:underline whitespace-nowrap sm:self-auto"
                >
                  {getNextActionLabel(c)}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Your Customers Card */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#111827]">Your customers</h2>
          <button
            type="button"
            onClick={() => onGoToCustomers('All')}
            className="text-xs font-medium text-[#3830a3] hover:underline"
          >
            All customers
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] md:grid-cols-3 md:divide-x md:divide-y-0">
          <button
            type="button"
            onClick={() => onGoToCustomers('Mailboxes')}
            className="p-6 text-left hover:bg-[#F9FAFB] transition-colors"
          >
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[#111827]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3830a3]" />
              Mailboxes
            </p>
            <p className="mt-2 text-xs text-[#6B7280] tabular-nums">
              <span className="text-2xl font-bold tracking-tight text-[#111827]">
                {totalMailboxesInUse}
              </span>{' '}
              {totalMailboxesAllocated > 0 ? `of ${totalMailboxesAllocated} in use` : 'in use'}
            </p>
            <p className="mt-1.5 text-xs text-[#6B7280] tabular-nums">
              {mailboxCustomers.length}{' '}
              {mailboxCustomers.length === 1 ? 'customer' : 'customers'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onGoToCustomers('Sending')}
            className="p-6 text-left hover:bg-[#F9FAFB] transition-colors"
          >
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[#111827]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              Sending
            </p>
            <p className="mt-2 text-xs text-[#6B7280] tabular-nums">
              <span className="text-2xl font-bold tracking-tight text-[#111827]">
                {sendingCustomers.length}
              </span>{' '}
              {sendingCustomers.length === 1 ? 'plan' : 'plans'}
            </p>
            <p className="mt-1.5 text-xs text-[#6B7280] tabular-nums">
              {sendingCustomers.length}{' '}
              {sendingCustomers.length === 1 ? 'customer' : 'customers'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onGoToCustomers('Marketing')}
            className="p-6 text-left hover:bg-[#F9FAFB] transition-colors"
          >
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[#111827]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
              Marketing
            </p>
            <p className="mt-2 text-xs text-[#6B7280] tabular-nums">
              <span className="text-2xl font-bold tracking-tight text-[#111827]">
                {marketingCustomers.length}
              </span>{' '}
              {marketingCustomers.length === 1 ? 'plan' : 'plans'}
            </p>
            <p className="mt-1.5 text-xs text-[#6B7280] tabular-nums">
              {marketingCustomers.length}{' '}
              {marketingCustomers.length === 1 ? 'customer' : 'customers'}
            </p>
          </button>
        </div>
      </section>

      {/* Latest Wallet Activity */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#111827]">Latest</h2>
          <button
            type="button"
            onClick={onGoToWallet}
            className="text-xs font-medium text-[#3830a3] hover:underline"
          >
            Wallet
          </button>
        </div>

        {transactions.length === 0 ? (
          <p className="px-6 py-5 text-xs text-[#6B7280]">No wallet activity yet.</p>
        ) : (
          <div className="divide-y divide-[#F3F4F6]">
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-xs"
              >
                <div className="flex items-center gap-6 min-w-0">
                  <span className="w-24 shrink-0 text-[#6B7280] tabular-nums">{tx.date}</span>
                  <span className="truncate font-medium text-[#111827]">{tx.description}</span>
                </div>
                <span
                  className={`font-semibold tabular-nums ${
                    tx.type === 'topup' ? 'text-[#111827]' : 'text-[#6B7280]'
                  }`}
                >
                  {tx.type === 'topup' ? '+' : '−'}
                  {formatNaira(Math.abs(tx.amount))}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
