import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  Mail,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  CustomerDomain,
  DnsRecordEntry,
  PartnerCustomer,
  PriceCategory,
  RESELLER_SELECTABLE_PLANS,
  buildMailyteDnsRecords,
  formatNaira,
  getCustomerMailboxQuota,
  getCustomerMonthlyCost,
  getDomainSummary,
} from '../data/partnerData';

interface CustomerDetailViewProps {
  customer: PartnerCustomer;
  walletBalance: number;
  onBack: () => void;
  onUpdateCustomer: (updated: PartnerCustomer, message: string) => void;
  onRemoveCustomer: (customerId: string) => void;
  onOpenCustomerWorkspace: (customerId: string) => void;
  onActivateTestCustomer: (customerId: string, topUpShortfall: number) => void;
  onShowToast: (msg: string) => void;
}

type DnsGroupFilter = 'All' | 'Sending' | 'Receiving' | 'Mail apps' | 'Protection';

function getRecordTitle(rec: DnsRecordEntry): string {
  if (rec.id.endsWith('-dkim')) return 'DKIM signing key';
  if (rec.id.endsWith('-spf')) return 'SPF sender policy';
  if (rec.id.endsWith('-mx')) return 'MX incoming mail';
  if (rec.id.endsWith('-autodiscover')) return 'Mail app autodiscover';
  if (rec.id.endsWith('-autoconfig')) return 'Mail app autoconfig';
  if (rec.id.endsWith('-dmarc')) return 'DMARC policy';
  if (rec.id.endsWith('-srv')) return 'Mail client SRV';
  return rec.group;
}

export const CustomerDetailView: React.FC<CustomerDetailViewProps> = ({
  customer,
  walletBalance,
  onBack,
  onUpdateCustomer,
  onRemoveCustomer,
  onOpenCustomerWorkspace,
  onActivateTestCustomer,
  onShowToast,
}) => {
  const mailboxService = customer.services.find((s) => s.product === 'Mailboxes');
  const [seatInput, setSeatInput] = useState(String(mailboxService?.quantity ?? 1));
  const [domainInput, setDomainInput] = useState('');
  const [addingAnotherDomain, setAddingAnotherDomain] = useState(false);
  const [expandedDomain, setExpandedDomain] = useState<string | null>(
    customer.domains[0]?.domain ?? null
  );
  const [dnsFilter, setDnsFilter] = useState<DnsGroupFilter>('All');
  const [expandedValues, setExpandedValues] = useState<Record<string, boolean>>({});
  const [verifyingDomainName, setVerifyingDomainName] = useState<string | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedCustomerId, setCopiedCustomerId] = useState(false);

  const [showAddMailbox, setShowAddMailbox] = useState(false);
  const [mailboxLocal, setMailboxLocal] = useState('');
  const [mailboxDomain, setMailboxDomain] = useState(customer.domains[0]?.domain ?? '');
  const [mailboxDisplayName, setMailboxDisplayName] = useState('');

  const [showAddService, setShowAddService] = useState(false);
  const [newServiceType, setNewServiceType] = useState<PriceCategory>('Sending');
  const [newServicePlanIdx, setNewServicePlanIdx] = useState(0);

  const [confirmSuspend, setConfirmSuspend] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    setExpandedDomain(customer.domains[0]?.domain ?? null);
    setMailboxDomain(customer.domains[0]?.domain ?? '');
  }, [customer.id, customer.domains.length]);

  const isTest = customer.status === 'Test';
  const hasDomain = customer.domains.length > 0;
  const primaryDomain = customer.domains[0];
  const anyDomainVerified = customer.domains.some((d) => getDomainSummary(d).allVerified);
  const hasMailbox = customer.mailboxes.length > 0;
  const allMailboxesActive =
    hasMailbox && customer.mailboxes.every((m) => m.status === 'Active');

  const totalMonthly = getCustomerMonthlyCost(customer);
  const shortfall = Math.max(0, totalMonthly - walletBalance);
  const payToGoLiveAmount = shortfall > 0 ? shortfall : totalMonthly;
  const mailboxQuota = getCustomerMailboxQuota(customer);
  const missingServices = (['Mailboxes', 'Sending', 'Marketing'] as PriceCategory[]).filter(
    (p) => !customer.services.some((s) => s.product === p)
  );

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleCopyId = () => {
    navigator.clipboard?.writeText(customer.id).catch(() => {});
    setCopiedCustomerId(true);
    setTimeout(() => setCopiedCustomerId(false), 1600);
  };

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = domainInput.trim().toLowerCase().replace(/^https?:\/\//, '');
    if (!cleaned || !cleaned.includes('.')) {
      onShowToast('Enter a valid domain such as adebayo-law.com.');
      return;
    }
    if (customer.domains.some((d) => d.domain === cleaned)) {
      onShowToast(`${cleaned} is already added to ${customer.name}.`);
      return;
    }

    const newDomain: CustomerDomain = {
      domain: cleaned,
      ownershipVerified: true,
      records: buildMailyteDnsRecords(cleaned, false),
    };

    onUpdateCustomer(
      { ...customer, domains: [...customer.domains, newDomain] },
      isTest
        ? `Domain ${cleaned} added in test mode. Pay to go live when ready to verify DNS.`
        : `Domain ${cleaned} added. Publish the DNS records below, then click Verify domain.`
    );
    setDomainInput('');
    setAddingAnotherDomain(false);
    setExpandedDomain(cleaned);
    setMailboxDomain(cleaned);
  };

  const handleVerifyDns = (domainName: string) => {
    if (isTest) {
      onShowToast(
        `This is a test customer. Pay ${formatNaira(payToGoLiveAmount)} to go live before verifying DNS.`
      );
      return;
    }
    if (verifyingDomainName) return;

    setVerifyingDomainName(domainName);

    // Step 1: Verify DNS propagation, then move any pending/test mailboxes into Verifying -> Active
    setTimeout(() => {
      const updatedDomains = customer.domains.map((dom) => {
        if (dom.domain !== domainName) return dom;
        return {
          ...dom,
          ownershipVerified: true,
          records: dom.records.map((r) => ({ ...r, verified: true })),
        };
      });

      const hasMailboxesToVerify = customer.mailboxes.some((m) =>
        m.address.endsWith(`@${domainName}`)
      );

      const verifyingMailboxes = customer.mailboxes.map((mb) =>
        mb.address.endsWith(`@${domainName}`)
          ? { ...mb, status: 'Verifying' as const }
          : mb
      );

      setVerifyingDomainName(null);
      onUpdateCustomer(
        {
          ...customer,
          domains: updatedDomains,
          mailboxes: verifyingMailboxes,
        },
        hasMailboxesToVerify
          ? `DNS verified for ${domainName}. Verifying mailboxes now...`
          : `All 7 DNS records verified for ${domainName}. Ready to create active mailboxes.`
      );

      if (hasMailboxesToVerify) {
        setTimeout(() => {
          const activeMailboxes = customer.mailboxes.map((mb) =>
            mb.address.endsWith(`@${domainName}`)
              ? { ...mb, status: 'Active' as const }
              : mb
          );
          onUpdateCustomer(
            {
              ...customer,
              domains: updatedDomains,
              mailboxes: activeMailboxes,
            },
            `Mailboxes on ${domainName} are verified and live.`
          );
        }, 900);
      }
    }, 900);
  };

  const handleUpdateSeats = () => {
    if (!mailboxService) return;
    const parsed = Math.max(customer.mailboxes.length || 1, Number(seatInput) || 1);
    const updatedServices = customer.services.map((s) =>
      s.product === 'Mailboxes' ? { ...s, quantity: parsed } : s
    );
    onUpdateCustomer(
      { ...customer, services: updatedServices },
      `Mailbox quota updated to ${parsed} (${formatNaira(
        mailboxService.unitPrice * parsed
      )}/mo).`
    );
  };

  const handleCreateMailbox = (e: React.FormEvent) => {
    e.preventDefault();
    const targetDomain = mailboxDomain || customer.domains[0]?.domain;
    const local = mailboxLocal.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!targetDomain || !local) {
      onShowToast('Enter a valid mailbox name such as info or hello.');
      return;
    }
    const address = `${local}@${targetDomain}`;
    if (customer.mailboxes.some((m) => m.address === address)) {
      onShowToast(`${address} already exists.`);
      return;
    }

    let updatedServices = customer.services;
    if (mailboxService && customer.mailboxes.length + 1 > mailboxService.quantity) {
      const nextQty = customer.mailboxes.length + 1;
      updatedServices = customer.services.map((s) =>
        s.product === 'Mailboxes' ? { ...s, quantity: nextQty } : s
      );
      setSeatInput(String(nextQty));
    }

    const domainObj = customer.domains.find((d) => d.domain === targetDomain);
    const isTargetDomainVerified = Boolean(domainObj && getDomainSummary(domainObj).allVerified);

    const initialMailboxStatus = isTest
      ? ('Test' as const)
      : isTargetDomainVerified
      ? ('Verifying' as const)
      : ('Pending' as const);

    const createdMailbox = {
      address,
      displayName: mailboxDisplayName.trim() || local,
      status: initialMailboxStatus,
      createdAt: 'Just now',
    };

    const nextMailboxes = [...customer.mailboxes, createdMailbox];

    onUpdateCustomer(
      {
        ...customer,
        services: updatedServices,
        mailboxes: nextMailboxes,
      },
      isTest
        ? `Test mailbox ${address} added. Pay to go live to verify and route mail.`
        : isTargetDomainVerified
        ? `Creating and verifying ${address}...`
        : `Mailbox ${address} created (waiting on DNS verification).`
    );

    if (!isTest && isTargetDomainVerified) {
      setTimeout(() => {
        onUpdateCustomer(
          {
            ...customer,
            services: updatedServices,
            mailboxes: nextMailboxes.map((mb) =>
              mb.address === address ? { ...mb, status: 'Active' as const } : mb
            ),
          },
          `${address} is verified and ready for webmail.`
        );
      }, 850);
    }

    setMailboxLocal('');
    setMailboxDisplayName('');
    setShowAddMailbox(false);
  };

  const handleAddServiceToCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const plans = RESELLER_SELECTABLE_PLANS[newServiceType];
    const plan = plans[newServicePlanIdx] ?? plans[0];
    onUpdateCustomer(
      {
        ...customer,
        services: [
          ...customer.services,
          {
            product: newServiceType,
            planName: plan.name,
            unitPrice: plan.unitPrice,
            quantity: 1,
          },
        ],
      },
      `Added ${newServiceType} (${plan.name}) to ${customer.name}.`
    );
    setShowAddService(false);
  };

  const handleToggleSuspend = () => {
    if (customer.status === 'Running') {
      setConfirmSuspend(true);
      return;
    }
    onUpdateCustomer(
      { ...customer, status: 'Running' },
      `${customer.name} resumed. Billing and mail delivery are active.`
    );
  };

  const handleConfirmSuspend = () => {
    setConfirmSuspend(false);
    onUpdateCustomer(
      { ...customer, status: 'Suspended' },
      'Suspended. Their mail stops. Nothing is deleted.'
    );
  };

  const seatPct =
    mailboxQuota > 0
      ? Math.min(100, Math.round((customer.mailboxes.length / mailboxQuota) * 100))
      : 0;

  return (
    <div className="space-y-5">
      {/* Back + Header */}
      <div data-tour="customer-header-action">
        <button
          type="button"
          onClick={onBack}
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Customers
        </button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-[#111827]">{customer.name}</h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  isTest
                    ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                    : customer.status === 'Suspended'
                    ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                    : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#374151]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    customer.status === 'Suspended'
                      ? 'bg-[#DC2626]'
                      : isTest || !hasDomain || !anyDomainVerified
                      ? 'bg-[#D97706]'
                      : 'bg-[#059669]'
                  }`}
                />
                {isTest
                  ? 'Test customer'
                  : customer.status === 'Suspended'
                  ? 'Suspended'
                  : !hasDomain
                  ? 'Needs domain'
                  : !anyDomainVerified
                  ? 'DNS not done'
                  : 'Running'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#6B7280]">
              {customer.status === 'Suspended' ? (
                'Their mail is paused and nothing is deleted.'
              ) : (
                <>
                  {isTest ? 'Previewing ' : 'On '}
                  <span className="font-medium text-[#374151]">
                    {customer.services.map((s) => `${s.product} · ${s.planName}`).join(' · ')}
                  </span>
                  {!isTest && (
                    <>
                      {' '}
                      since <span className="font-medium text-[#374151]">{customer.startedDate}</span>.
                      Renews <span className="font-medium text-[#374151]">{customer.nextRenewal}</span>{' '}
                      from your wallet.
                    </>
                  )}
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
            {!isTest && (
              <button
                type="button"
                onClick={handleToggleSuspend}
                className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
              >
                {customer.status === 'Running' ? 'Suspend' : 'Resume'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenCustomerWorkspace(customer.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
            >
              Open their dashboard
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dedicated Test Customer Pay-to-go-live Banner */}
        {isTest && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#92400E]">
                  This is a test customer.
                </p>
                <p className="text-xs text-[#92400E]/90 tabular-nums">
                  Add their domain, inspect DNS records, create test mailboxes, and open their
                  dashboard at ₦0. Pay to verify DNS and go live.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onActivateTestCustomer(customer.id, shortfall > 0 ? shortfall : 0)
              }
              className="self-start rounded-lg bg-[#D97706] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 sm:self-auto"
            >
              Pay {formatNaira(payToGoLiveAmount)} to go live
            </button>
          </div>
        )}
      </div>

      {/* 3-Step Client Setup Stepper */}
      <section
        data-tour="customer-stepper"
        className="rounded-xl border border-[#E5E7EB] bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              {hasDomain ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#3830a3] bg-white text-xs font-semibold text-[#3830a3]">
                  1
                </span>
              )}
              <div
                className={`hidden h-px flex-1 md:block ${
                  hasDomain ? 'bg-[#3830a3]' : 'bg-[#E5E7EB]'
                }`}
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">Add their domain</p>
            <p className="mt-1 text-xs text-[#6B7280]">
              {hasDomain ? primaryDomain.domain : 'Add now even in test mode'}
            </p>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              {anyDomainVerified ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : hasDomain ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#3830a3] bg-white text-xs font-semibold text-[#3830a3]">
                  2
                </span>
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#6B7280]">
                  2
                </span>
              )}
              <div
                className={`hidden h-px flex-1 md:block ${
                  anyDomainVerified ? 'bg-[#3830a3]' : 'bg-[#E5E7EB]'
                }`}
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">
              {isTest ? 'Go live & verify DNS' : 'Verify DNS records'}
            </p>
            <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
              {!hasDomain
                ? 'Listed once the domain is added'
                : isTest
                ? 'Pay to go live to verify DNS'
                : anyDomainVerified
                ? 'All 7 DNS records verified'
                : `${getDomainSummary(primaryDomain).verifiedCount} of ${
                    getDomainSummary(primaryDomain).totalCount
                  } records verified`}
            </p>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              {allMailboxesActive ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : hasDomain ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#3830a3] bg-white text-xs font-semibold text-[#3830a3]">
                  3
                </span>
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#6B7280]">
                  3
                </span>
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">Mailboxes verified</p>
            <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
              {allMailboxesActive
                ? `${customer.mailboxes.length} active & ready`
                : hasMailbox
                ? `${customer.mailboxes.length} ${isTest ? 'in test mode' : 'waiting on DNS'}`
                : 'Add anytime after domain'}
            </p>
          </div>
        </div>
      </section>

      {/* Plan & Services Card */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-[#111827]">Plan</h2>
            {missingServices.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setNewServiceType(missingServices[0]);
                  setNewServicePlanIdx(0);
                  setShowAddService((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3830a3] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                {showAddService ? 'Close service picker' : 'Add Sending or Marketing'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {customer.services.map((s) => (
              <span
                key={s.product}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111827]"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    s.product === 'Mailboxes'
                      ? 'bg-[#3830a3]'
                      : s.product === 'Sending'
                      ? 'bg-[#2563EB]'
                      : 'bg-[#DC2626]'
                  }`}
                />
                {s.product}
              </span>
            ))}
          </div>
        </div>

        {showAddService && missingServices.length > 0 && (
          <form
            onSubmit={handleAddServiceToCustomer}
            className="flex flex-wrap items-end gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4"
          >
            <div>
              <label className="block text-[13px] font-semibold text-[#374151]">Service</label>
              <select
                value={newServiceType}
                onChange={(e) => {
                  setNewServiceType(e.target.value as PriceCategory);
                  setNewServicePlanIdx(0);
                }}
                className="mt-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs text-[#111827]"
              >
                {missingServices.map((svc) => (
                  <option key={svc} value={svc}>
                    {svc}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-[220px] flex-1">
              <label className="block text-[13px] font-semibold text-[#374151]">Plan</label>
              <select
                value={newServicePlanIdx}
                onChange={(e) => setNewServicePlanIdx(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs text-[#111827]"
              >
                {RESELLER_SELECTABLE_PLANS[newServiceType].map((p, idx) => (
                  <option key={p.name} value={idx}>
                    {p.name} · {formatNaira(p.unitPrice)} / mo
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-[#3830a3] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2E278B]"
            >
              Add service
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] md:grid-cols-3 md:divide-x md:divide-y-0">
          {/* Column 1 */}
          <div className="p-6 space-y-3">
            {mailboxService ? (
              <>
                <p className="text-xs text-[#6B7280]">Mailboxes in use</p>
                <p className="text-sm text-[#6B7280] tabular-nums">
                  <span className="text-2xl font-bold text-[#111827]">
                    {customer.mailboxes.length}
                  </span>{' '}
                  of {mailboxQuota}
                </p>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      seatPct >= 100 ? 'bg-[#D97706]' : 'bg-[#3830a3]'
                    }`}
                    style={{ width: `${seatPct}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min={Math.max(1, customer.mailboxes.length)}
                    value={seatInput}
                    onChange={(e) => setSeatInput(e.target.value)}
                    aria-label="Update mailbox seat count"
                    className="w-20 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs text-[#111827] tabular-nums focus:border-[#3830a3] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleUpdateSeats}
                    className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:border-[#3830a3] hover:text-[#3830a3]"
                  >
                    Change
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-[#6B7280]">Active services</p>
                <div className="space-y-1.5 pt-1">
                  {customer.services.map((s) => (
                    <p key={s.product} className="text-xs font-semibold text-[#111827]">
                      {s.product} · <span className="font-normal text-[#4B5563]">{s.planName}</span>
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Column 2 */}
          <div className="p-6 space-y-2">
            <p className="text-xs text-[#6B7280]">{isTest ? 'Live monthly cost' : 'You pay'}</p>
            <p className="text-2xl font-bold tracking-tight text-[#111827] tabular-nums">
              {customer.status === 'Suspended' ? formatNaira(0) : formatNaira(totalMonthly)}{' '}
              <span className="text-xs font-normal text-[#6B7280]">a month</span>
            </p>
            <div className="space-y-0.5 text-xs text-[#6B7280] tabular-nums">
              {customer.status === 'Suspended' ? (
                <p>Paused while suspended</p>
              ) : (
                customer.services.map((s) => (
                  <p key={s.product}>
                    {customer.services.length > 1 ? `${s.product}: ` : ''}
                    {s.quantity} × {formatNaira(s.unitPrice)}
                  </p>
                ))
              )}
            </div>
          </div>

          {/* Column 3 */}
          <div className="p-6 space-y-2">
            <p className="text-xs text-[#6B7280]">Your reference</p>
            <p className="text-sm font-semibold text-[#111827]">
              {customer.reference || 'None'}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
              <span className="font-mono truncate">ID {customer.id}</span>
              <button
                type="button"
                onClick={handleCopyId}
                aria-label="Copy customer ID"
                className="rounded p-1 hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#111827]"
              >
                {copiedCustomerId ? (
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Domain & Redesigned DNS Records Card */}
      <section
        data-tour="customer-domain-dns"
        className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#111827]">Domain &amp; DNS</h2>
          {isTest && hasDomain && (
            <span className="text-xs font-medium text-[#B45309]">
              Test preview · Pay to go live to verify
            </span>
          )}
        </div>

        {!hasDomain ? (
          <div className="p-6 space-y-4">
            <p className="text-xs text-[#6B7280]">
              No domain yet.{' '}
              {customer.services.map((s) => s.product).join(', ')}{' '}
              needs a domain to generate DNS records.
            </p>
            <form onSubmit={handleAddDomain} className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="e.g. adebayo-law.com"
                className="w-full max-w-xs rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-xs text-[#111827] placeholder:text-[#B5BBC4] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
              />
              <button
                type="submit"
                disabled={!domainInput.trim()}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  domainInput.trim()
                    ? 'bg-[#3830a3] text-white hover:bg-[#2E278B]'
                    : 'cursor-not-allowed bg-[#F4F3FB] text-[#3830a3]/50'
                }`}
              >
                Add domain
              </button>
            </form>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {customer.domains.map((dom) => {
              const summary = getDomainSummary(dom);
              const isExpanded = expandedDomain === dom.domain;
              const isCheckingThisDomain = verifyingDomainName === dom.domain;
              const visibleRecords =
                dnsFilter === 'All'
                  ? dom.records
                  : dom.records.filter((r) => r.group === dnsFilter);

              return (
                <div key={dom.domain}>
                  {/* Domain Summary Header */}
                  <div className="flex flex-col gap-3 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="text-sm font-semibold text-[#111827]">
                        {dom.domain}
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-0.5 text-[13px] font-medium text-[#374151]">
                        {isCheckingThisDomain ? (
                          <Loader2 className="h-3 w-3 animate-spin text-[#3830a3]" />
                        ) : (
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              summary.allVerified ? 'bg-[#059669]' : 'bg-[#D97706]'
                            }`}
                          />
                        )}
                        {isCheckingThisDomain
                          ? 'Checking DNS...'
                          : summary.allVerified
                          ? 'DNS active'
                          : isTest
                          ? `${summary.totalCount} records ready`
                          : `${summary.totalCount - summary.verifiedCount} records missing`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDomain(isExpanded ? null : dom.domain)
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#3830a3] hover:text-[#2E278B]"
                      >
                        {isExpanded ? (
                          <>
                            Hide records
                            <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            Show records
                            <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>

                      {!summary.allVerified &&
                        (isTest ? (
                          <button
                            type="button"
                            onClick={() =>
                              onActivateTestCustomer(
                                customer.id,
                                shortfall > 0 ? shortfall : 0
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] transition-colors whitespace-nowrap"
                          >
                            <Lock className="h-3 w-3 text-[#D97706]" />
                            Pay {formatNaira(payToGoLiveAmount)} to verify
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isCheckingThisDomain}
                            onClick={() => handleVerifyDns(dom.domain)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3830a3] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2E278B] disabled:opacity-60 transition-colors whitespace-nowrap"
                          >
                            {isCheckingThisDomain ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Verifying...
                              </>
                            ) : (
                              <>
                                <RefreshCw className="h-3 w-3" />
                                Verify domain
                              </>
                            )}
                          </button>
                        ))}
                    </div>
                  </div>

                  {/* Clean Structured DNS Cards */}
                  {isExpanded && (
                    <div className="border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-5 space-y-4">
                      {/* Group Filters + Progress Bar */}
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(
                            ['All', 'Sending', 'Receiving', 'Mail apps', 'Protection'] as DnsGroupFilter[]
                          ).map((group) => {
                            const active = dnsFilter === group;
                            const count =
                              group === 'All'
                                ? dom.records.length
                                : dom.records.filter((r) => r.group === group).length;
                            return (
                              <button
                                key={group}
                                type="button"
                                onClick={() => setDnsFilter(group)}
                                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                                  active
                                    ? 'bg-[#3830a3] text-white'
                                    : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827]'
                                }`}
                              >
                                {group} ({count})
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2.5 text-xs text-[#6B7280] tabular-nums">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#E5E7EB]">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                summary.allVerified ? 'bg-[#059669]' : 'bg-[#3830a3]'
                              }`}
                              style={{
                                width: `${Math.round(
                                  (summary.verifiedCount / Math.max(1, summary.totalCount)) * 100
                                )}%`,
                              }}
                            />
                          </div>
                          <span>
                            {summary.verifiedCount}/{summary.totalCount} verified
                          </span>
                        </div>
                      </div>

                      {/* Scannable Record Cards */}
                      <div className="space-y-3">
                        {visibleRecords.map((rec) => {
                          const isLongValue = rec.value.length > 90;
                          const valueExpanded = Boolean(expandedValues[rec.id]);
                          const hostCopied = copiedKey === `${rec.id}-host`;
                          const valCopied = copiedKey === `${rec.id}-val`;

                          return (
                            <div
                              key={rec.id}
                              className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3"
                            >
                              {/* Card Top Row */}
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded-md bg-[#F4F3FB] px-2 py-0.5 font-mono text-xs font-semibold text-[#3830a3]">
                                    {rec.type}
                                    {rec.priority !== undefined ? ` ${rec.priority}` : ''}
                                  </span>
                                  <span className="text-xs font-semibold text-[#111827]">
                                    {getRecordTitle(rec)}
                                  </span>
                                  <span className="text-xs text-[#6B7280]">· {rec.group}</span>
                                  <span className="text-xs text-[#9CA3AF]">
                                    · {rec.group === 'Mail apps' || rec.type === 'SRV' ? 'Optional (mail apps)' : 'Required'} · TTL 3600
                                  </span>
                                </div>

                                {isCheckingThisDomain ? (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3830a3]">
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    Checking...
                                  </span>
                                ) : rec.verified ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#059669]">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Verified
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                                    {isTest ? 'Test preview' : 'Missing'}
                                  </span>
                                )}
                              </div>

                              {/* Clean 2-Field Copy Grid */}
                              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                                {/* Host Field */}
                                <div className="md:col-span-5 space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[12px] font-medium text-[#6B7280]">
                                      Host / Name
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyText(`${rec.id}-host`, rec.host)}
                                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#3830a3] hover:underline"
                                    >
                                      {hostCopied ? (
                                        <>
                                          <Check className="h-3 w-3 text-[#059669]" />
                                          Copied
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3 w-3" />
                                          Copy
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 font-mono text-xs text-[#111827] break-all">
                                    {rec.host}
                                  </div>
                                </div>

                                {/* Value Field */}
                                <div className="md:col-span-7 space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[12px] font-medium text-[#6B7280]">
                                      Value
                                    </span>
                                    <div className="flex items-center gap-3">
                                      {isLongValue && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setExpandedValues((prev) => ({
                                              ...prev,
                                              [rec.id]: !prev[rec.id],
                                            }))
                                          }
                                          className="text-[12px] font-medium text-[#6B7280] hover:text-[#111827]"
                                        >
                                          {valueExpanded ? 'Collapse' : 'Show full'}
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleCopyText(`${rec.id}-val`, rec.value)}
                                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#3830a3] hover:underline"
                                      >
                                        {valCopied ? (
                                          <>
                                            <Check className="h-3 w-3 text-[#059669]" />
                                            Copied
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="h-3 w-3" />
                                            Copy
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                  <div
                                    className={`rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 font-mono text-xs text-[#111827] break-all ${
                                      isLongValue && !valueExpanded ? 'line-clamp-2' : ''
                                    }`}
                                  >
                                    {rec.value}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add Another Domain Inline Toggle */}
            <div className="px-6 py-4">
              {addingAnotherDomain ? (
                <form onSubmit={handleAddDomain} className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="e.g. adebayo-law.com"
                    className="w-full max-w-xs rounded-lg border border-[#E5E7EB] px-3.5 py-2 text-xs text-[#111827] placeholder:text-[#B5BBC4] focus:border-[#3830a3] focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2E278B]"
                  >
                    Add domain
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingAnotherDomain(false);
                      setDomainInput('');
                    }}
                    className="text-xs font-medium text-[#4B5563] hover:text-[#111827]"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingAnotherDomain(true)}
                  className="text-xs font-semibold text-[#3830a3] hover:text-[#2E278B] hover:underline"
                >
                  Add another domain
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Mailboxes Card */}
      <section
        data-tour="customer-mailboxes"
        className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[#111827]">Mailboxes</h2>
            <span className="text-xs font-medium text-[#6B7280] tabular-nums">
              {customer.mailboxes.length}
            </span>
          </div>

          <button
            type="button"
            disabled={!hasDomain}
            onClick={() => {
              setMailboxDomain(customer.domains[0]?.domain ?? '');
              setShowAddMailbox((prev) => !prev);
            }}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              hasDomain
                ? 'bg-[#3830a3] text-white hover:bg-[#2E278B]'
                : 'cursor-not-allowed bg-[#F4F3FB] text-[#3830a3]/50'
            }`}
          >
            Add mailbox
          </button>
        </div>

        {/* Inline Add Mailbox Form */}
        {showAddMailbox && hasDomain && (
          <form
            onSubmit={handleCreateMailbox}
            className="flex flex-wrap items-end gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4"
          >
            <div>
              <label className="block text-[13px] font-semibold text-[#374151]">
                Email address
              </label>
              <div className="mt-1 flex items-center rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 focus-within:border-[#3830a3]">
                <input
                  type="text"
                  value={mailboxLocal}
                  onChange={(e) => setMailboxLocal(e.target.value)}
                  placeholder="info"
                  className="w-28 bg-transparent font-mono text-xs text-[#111827] focus:outline-none"
                  autoFocus
                />
                <span className="font-mono text-xs text-[#6B7280]">@</span>
                <select
                  value={mailboxDomain}
                  onChange={(e) => setMailboxDomain(e.target.value)}
                  className="bg-transparent font-mono text-xs font-medium text-[#111827] focus:outline-none"
                >
                  {customer.domains.map((d) => (
                    <option key={d.domain} value={d.domain}>
                      {d.domain}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#374151]">
                Display name <span className="font-normal text-[#9CA3AF]">(optional)</span>
              </label>
              <input
                type="text"
                value={mailboxDisplayName}
                onChange={(e) => setMailboxDisplayName(e.target.value)}
                placeholder="Adebayo Chambers"
                className="mt-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs text-[#111827] focus:border-[#3830a3] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-lg bg-[#3830a3] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2E278B]"
              >
                {isTest ? 'Add test mailbox' : 'Create mailbox'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddMailbox(false)}
                className="px-2 py-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {customer.mailboxes.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F3FB] text-[#3830a3]">
              <Mail className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">No mailboxes yet</p>
            <p className="mt-1 text-xs text-[#6B7280]">
              {hasDomain
                ? isTest
                  ? 'Add test mailboxes now. They verify automatically once you go live and verify DNS.'
                  : 'Create mailboxes now—they verify automatically once DNS is live.'
                : 'Add a domain first.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F3F4F6]">
            {customer.mailboxes.map((mb) => {
              const mbStatus = mb.status;
              return (
                <div
                  key={mb.address}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-xs"
                >
                  <div>
                    <p className="font-mono font-semibold text-[#111827]">{mb.address}</p>
                    <p className="text-[13px] text-[#6B7280]">
                      {mb.displayName} · Created {mb.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    {mbStatus === 'Verifying' ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#3830a3]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Verifying mailbox...
                      </span>
                    ) : mbStatus === 'Active' ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#059669]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active · Ready for webmail
                      </span>
                    ) : mbStatus === 'Test' || isTest ? (
                      <span className="font-medium text-[#B45309]">
                        Test · Pay to go live
                      </span>
                    ) : (
                      <span className="font-medium text-[#B45309]">
                        Waiting on DNS verification
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={isTest}
                      onClick={() => onShowToast(`Webmail link copied for ${mb.address}.`)}
                      className={`font-semibold ${
                        isTest
                          ? 'cursor-not-allowed text-[#9CA3AF]'
                          : 'text-[#3830a3] hover:underline'
                      }`}
                    >
                      Copy webmail login
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Remove Customer Card */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#111827]">Remove customer</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            {isTest
              ? 'Deletes this test customer immediately.'
              : 'Billing stops now. Their mail is deleted after 30 days.'}
          </p>
        </div>

        {confirmRemove ? (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setConfirmRemove(false)}
              className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onRemoveCustomer(customer.id)}
              className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C]"
            >
              Confirm removal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmRemove(true)}
            className="self-start rounded-lg border border-[#FECACA] bg-white px-4 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap sm:self-auto"
          >
            Remove customer
          </button>
        )}
      </section>

      {/* Suspend Customer Confirmation Modal */}
      {confirmSuspend && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="suspend-customer-title"
          onClick={() => setConfirmSuspend(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 id="suspend-customer-title" className="text-base font-semibold text-[#111827]">
                Suspend {customer.name}?
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                Their mail stops. Nothing is deleted. Billing pauses until you resume them.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmSuspend(false)}
                className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSuspend}
                className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C]"
              >
                Suspend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
