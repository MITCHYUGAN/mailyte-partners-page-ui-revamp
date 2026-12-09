import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Plus, Search, Users } from 'lucide-react';
import {
  PartnerCustomer,
  PriceCategory,
  formatNaira,
  getCustomerMailboxQuota,
  getCustomerMonthlyCost,
  getDomainSummary,
} from '../data/partnerData';

interface CustomersViewProps {
  customers: PartnerCustomer[];
  walletBalance: number;
  initialFilter?: 'All' | PriceCategory;
  onOpenAddCustomer: () => void;
  onSelectCustomer: (customerId: string) => void;
  onGoToWallet: () => void;
  onOpenBillingGuide: () => void;
}

type CustomerFilter = 'All' | PriceCategory | 'Suspended';

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  walletBalance,
  initialFilter = 'All',
  onOpenAddCustomer,
  onSelectCustomer,
  onGoToWallet,
  onOpenBillingGuide,
}) => {
  const [query, setQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState<CustomerFilter>(initialFilter);

  useEffect(() => {
    setServiceFilter(initialFilter);
  }, [initialFilter]);

  const counts = useMemo(
    () => ({
      All: customers.length,
      Mailboxes: customers.filter((c) => c.services.some((s) => s.product === 'Mailboxes')).length,
      Sending: customers.filter((c) => c.services.some((s) => s.product === 'Sending')).length,
      Marketing: customers.filter((c) => c.services.some((s) => s.product === 'Marketing')).length,
      Suspended: customers.filter((c) => c.status === 'Suspended').length,
    }),
    [customers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesService =
        serviceFilter === 'All'
          ? true
          : serviceFilter === 'Suspended'
          ? c.status === 'Suspended'
          : c.services.some((s) => s.product === serviceFilter);
      if (!matchesService) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.reference.toLowerCase().includes(q) ||
        c.domains.some((d) => d.domain.toLowerCase().includes(q)) ||
        c.services.some(
          (s) => s.product.toLowerCase().includes(q) || s.planName.toLowerCase().includes(q)
        )
      );
    });
  }, [customers, query, serviceFilter]);

  const totalMonthlyRenewals = customers
    .filter((c) => c.status === 'Running')
    .reduce((sum, c) => sum + getCustomerMonthlyCost(c), 0);

  const getCustomerStatusDisplay = (c: PartnerCustomer) => {
    const primaryDomain = c.domains[0];
    const domainSummary = primaryDomain ? getDomainSummary(primaryDomain) : null;

    if (c.status === 'Test') {
      return { label: 'Test customer', dot: 'bg-[#D97706]' };
    }
    if (c.status === 'Suspended') {
      return { label: 'Suspended', dot: 'bg-[#DC2626]' };
    }
    if (!primaryDomain) {
      return { label: 'Needs domain', dot: 'bg-[#D97706]' };
    }
    if (!domainSummary?.allVerified) {
      return { label: 'DNS not done', dot: 'bg-[#D97706]' };
    }
    return { label: 'Running', dot: 'bg-[#059669]' };
  };

  const suspendedCount = counts.Suspended;
  const needsDomainCount = customers.filter(
    (c) => c.status === 'Running' && c.domains.length === 0
  ).length;
  const dnsNotDoneCount = customers.filter(
    (c) => c.status === 'Running' && c.domains.length > 0 && !getDomainSummary(c.domains[0]).allVerified
  ).length;
  const testCount = customers.filter((c) => c.status === 'Test').length;

  const statusSummaryLine = (() => {
    if (customers.length === 0) return '';
    if (suspendedCount > 0) {
      return `${suspendedCount} ${suspendedCount === 1 ? 'customer is' : 'customers are'} suspended. Mail is paused until resumed.`;
    }
    if (needsDomainCount > 0 || dnsNotDoneCount > 0) {
      const pendingSetup = needsDomainCount + dnsNotDoneCount;
      return `${pendingSetup} ${pendingSetup === 1 ? 'customer needs' : 'customers need'} domain or DNS setup.`;
    }
    if (testCount > 0) {
      return `${testCount} ${testCount === 1 ? 'test customer' : 'test customers'} in ₦0 preview.`;
    }
    return 'Every customer is running.';
  })();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Customers</h1>
          <p className="mt-1 text-sm text-[#6B7280] tabular-nums">
            {customers.length > 0 ? (
              <>
                <span className="font-medium text-[#111827]">{statusSummaryLine}</span> Wallet:{' '}
                <button
                  type="button"
                  onClick={onGoToWallet}
                  className="font-medium text-[#3830a3] hover:underline"
                >
                  {formatNaira(walletBalance)}
                </button>
                {` · ${formatNaira(totalMonthlyRenewals)}/mo renewals.`}
              </>
            ) : (
              <>
                Each customer gets their own Mailyte space billed from your Naira wallet (
                <button
                  type="button"
                  onClick={onGoToWallet}
                  className="font-medium text-[#3830a3] hover:underline"
                >
                  {formatNaira(walletBalance)} balance
                </button>
                ).
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddCustomer}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-[#3830a3] px-4 py-2 text-[15px] font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add customer
        </button>
      </div>

      {customers.length === 0 ? (
        <section
          data-tour="customers-section"
          className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-14 text-center"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F3FB] text-[#3830a3]">
            <Users className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-sm font-semibold text-[#111827]">No customers yet</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Each customer is billed at 30% off list price from your partner wallet.
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAddCustomer}
              className="rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
            >
              Add customer
            </button>
            <button
              type="button"
              onClick={onOpenBillingGuide}
              className="text-xs text-[#6B7280] hover:text-[#3830a3]"
            >
              Or bring them in{' '}
              <span className="font-medium text-[#3830a3] hover:underline">
                from your billing system
              </span>
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {/* Filter Bar matching Mailyte Customers + Suspended pill */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] p-1">
                {(['All', 'Mailboxes', 'Sending', 'Marketing'] as const).map((tab) => {
                  const active = serviceFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setServiceFilter(tab)}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                        active
                          ? 'bg-[#F4F3FB] text-[#3830a3] font-semibold'
                          : 'text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      {tab} {counts[tab]}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setServiceFilter((prev) => (prev === 'Suspended' ? 'All' : 'Suspended'))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  serviceFilter === 'Suspended'
                    ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
                    : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F9FAFB]'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                Suspended {counts.Suspended}
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customers"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white py-1.5 pl-9 pr-3 text-xs text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#3830a3] focus:outline-none"
              />
            </div>
          </div>

          <section
            data-tour="customers-section"
            className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-[#6B7280]">
                    <th className="py-3 pl-6 pr-3 font-medium">Customer</th>
                    <th className="px-3 py-3 font-medium">Product</th>
                    <th className="px-3 py-3 font-medium">Usage</th>
                    <th className="px-3 py-3 font-medium">Domain</th>
                    <th className="px-3 py-3 text-right font-medium">You pay</th>
                    <th className="py-3 pl-3 pr-6 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-xs text-[#6B7280]">
                        No customers match this search or filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => {
                      const monthly = getCustomerMonthlyCost(c);
                      const quota = getCustomerMailboxQuota(c);
                      const primaryDomain = c.domains[0];
                      const domainSummary = primaryDomain
                        ? getDomainSummary(primaryDomain)
                        : null;
                      const usagePct =
                        quota > 0
                          ? Math.min(100, Math.round((c.mailboxes.length / quota) * 100))
                          : 0;
                      const firstProduct = c.services[0]?.product ?? 'Mailboxes';
                      const dotColor =
                        firstProduct === 'Mailboxes'
                          ? 'bg-[#3830a3]'
                          : firstProduct === 'Sending'
                          ? 'bg-[#2563EB]'
                          : 'bg-[#DC2626]';
                      const statusInfo = getCustomerStatusDisplay(c);

                      return (
                        <tr
                          key={c.id}
                          onClick={() => onSelectCustomer(c.id)}
                          className="cursor-pointer hover:bg-[#F9FAFB] transition-colors"
                        >
                          <td className="py-4 pl-6 pr-3 font-semibold text-[#111827]">
                            {c.name}
                          </td>
                          <td className="px-3 py-4 text-[#4B5563]">
                            <p className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                              <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                              {c.services.map((s) => s.product).join(' + ')}
                            </p>
                            <p className="mt-0.5 text-[13px] text-[#6B7280]">
                              {c.services.map((s) => s.planName).join(' · ')}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            {quota > 0 ? (
                              <div className="w-36 space-y-1.5">
                                <p className="font-medium text-[#111827] tabular-nums">
                                  {c.mailboxes.length} of {quota} mailboxes
                                </p>
                                <div className="h-1 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                                  <div
                                    className="h-full rounded-full bg-[#D97706]"
                                    style={{ width: `${Math.max(usagePct, 4)}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-[#6B7280]">1 plan</span>
                            )}
                          </td>
                          <td className="px-3 py-4">
                            {!primaryDomain ? (
                              <span className="text-[#6B7280]">No domain yet</span>
                            ) : (
                              <div>
                                <span className="font-medium text-[#111827]">
                                  {primaryDomain.domain}
                                </span>
                                <p
                                  className={`text-[13px] tabular-nums ${
                                    domainSummary?.allVerified
                                      ? 'text-[#059669]'
                                      : 'text-[#6B7280]'
                                  }`}
                                >
                                  {domainSummary?.allVerified
                                    ? 'DNS active'
                                    : `${domainSummary?.verifiedCount}/${domainSummary?.totalCount} DNS records`}
                                </p>
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-4 text-right font-semibold text-[#111827] tabular-nums">
                            {c.status === 'Suspended' ? formatNaira(0) : `${formatNaira(monthly)}/mo`}
                          </td>
                          <td className="py-4 pl-3 pr-6 text-right">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                              <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                              <span>{statusInfo.label}</span>
                              <ArrowRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
