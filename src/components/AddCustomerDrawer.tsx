import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, CreditCard, X } from 'lucide-react';
import {
  CustomerServicePlan,
  PriceCategory,
  RESELLER_SELECTABLE_PLANS,
  buildMailyteDnsRecords,
  formatNaira,
} from '../data/partnerData';

interface AddCustomerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  walletBalance: number;
  onGoToWallet: () => void;
  onCreateCustomer: (payload: {
    name: string;
    services: CustomerServicePlan[];
    domains: ReturnType<typeof buildDomainPayload>;
    reference: string;
    asTest?: boolean;
    instantTopUpAmount?: number;
  }) => void;
}

function buildDomainPayload(domainStr: string) {
  const cleaned = domainStr.trim().toLowerCase().replace(/^https?:\/\//, '');
  if (!cleaned) return [];
  return [
    {
      domain: cleaned,
      ownershipVerified: true,
      records: buildMailyteDnsRecords(cleaned, false),
    },
  ];
}

function isDomainFormatValid(raw: string): boolean {
  const cleaned = raw.trim().toLowerCase().replace(/^https?:\/\//, '');
  if (!cleaned) return true; // optional field
  return !cleaned.includes(' ') && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleaned);
}

const SERVICE_OPTIONS: Array<{
  id: PriceCategory;
  fromPrice: string;
  hint: string;
}> = [
  { id: 'Mailboxes', fromPrice: 'from ₦357', hint: 'Company email' },
  { id: 'Sending', fromPrice: 'from ₦3,185', hint: 'SMTP & API' },
  { id: 'Marketing', fromPrice: 'from ₦2,030', hint: 'Campaigns' },
];

export const AddCustomerDrawer: React.FC<AddCustomerDrawerProps> = ({
  isOpen,
  onClose,
  walletBalance,
  onGoToWallet,
  onCreateCustomer,
}) => {
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [customerMode, setCustomerMode] = useState<'live' | 'test'>('live');
  const [selectedServices, setSelectedServices] = useState<PriceCategory[]>(['Mailboxes']);
  const [planIndices, setPlanIndices] = useState<Record<PriceCategory, number>>({
    Mailboxes: 1, // Standard mailbox ₦714 default
    Sending: 0,
    Marketing: 0,
  });
  const [mailboxQty, setMailboxQty] = useState(5);
  const [domain, setDomain] = useState('');
  const [reference, setReference] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setNameTouched(false);
    setCustomerMode('live');
    setSelectedServices(['Mailboxes']);
    setPlanIndices({ Mailboxes: 1, Sending: 0, Marketing: 0 });
    setMailboxQty(5);
    setDomain('');
    setReference('');

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleService = (service: PriceCategory) => {
    setSelectedServices((prev) => {
      if (prev.includes(service)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== service);
      }
      return [...prev, service];
    });
  };

  const activeServicePlans: CustomerServicePlan[] = SERVICE_OPTIONS.filter((s) =>
    selectedServices.includes(s.id)
  ).map((s) => {
    const plans = RESELLER_SELECTABLE_PLANS[s.id];
    const plan = plans[planIndices[s.id]] ?? plans[0];
    const qty = s.id === 'Mailboxes' ? Math.max(1, mailboxQty) : 1;
    return {
      product: s.id,
      planName: plan.name,
      unitPrice: plan.unitPrice,
      quantity: qty,
    };
  });

  const totalMonthlyCost = activeServicePlans.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const shortfall = Math.max(0, totalMonthlyCost - walletBalance);
  const insufficientFunds = shortfall > 0;

  const trimmedName = name.trim();
  const domainValid = isDomainFormatValid(domain);
  const mailboxesValid = !selectedServices.includes('Mailboxes') || mailboxQty >= 1;
  const isFormValid =
    trimmedName.length > 0 && selectedServices.length > 0 && mailboxesValid && domainValid;

  const nameError =
    nameTouched && trimmedName.length === 0 ? 'Enter your customer or company name.' : '';
  const domainError = !domainValid ? 'Enter a valid domain such as adebayo-law.com.' : '';

  const disabledReason =
    trimmedName.length === 0
      ? 'Enter a customer name above to continue.'
      : !domainValid
      ? 'Fix the domain format to continue.'
      : !mailboxesValid
      ? 'Set at least 1 mailbox.'
      : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNameTouched(true);
    if (!isFormValid) return;

    const options =
      customerMode === 'test'
        ? { asTest: true }
        : insufficientFunds
        ? { asTest: false, instantTopUpAmount: shortfall }
        : { asTest: false };

    onCreateCustomer({
      name: trimmedName,
      services: activeServicePlans,
      domains: buildDomainPayload(domain),
      reference: reference.trim(),
      asTest: options.asTest,
      instantTopUpAmount: options.instantTopUpAmount,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Add customer"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[540px] flex-col border-l border-[#E5E7EB] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">Add customer</h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Launch a live customer immediately, or toggle test mode to preview at ₦0 first.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add customer drawer"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:border-[#3830a3] hover:text-[#3830a3] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Customer Name with immediate inline error */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="cust-name" className="block text-xs font-semibold text-[#111827]">
                  Customer <span className="text-[#DC2626]">*</span>
                </label>
                {nameError && (
                  <span className="text-[12px] font-medium text-[#DC2626]">{nameError}</span>
                )}
              </div>
              <input
                id="cust-name"
                type="text"
                value={name}
                onBlur={() => setNameTouched(true)}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Adebayo Law"
                aria-invalid={Boolean(nameError)}
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#B5BBC4] focus:outline-none focus:ring-2 ${
                  nameError
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-[#E5E7EB] focus:border-[#3830a3] focus:ring-[#3830a3]/15'
                }`}
              />
            </div>

            {/* Setup Mode Toggle: Live vs Test */}
            <div>
              <span className="block text-xs font-semibold text-[#111827]">Setup mode</span>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCustomerMode('live')}
                  aria-pressed={customerMode === 'live'}
                  className={`rounded-lg p-3 text-left transition-colors ${
                    customerMode === 'live'
                      ? 'border-[1.5px] border-[#3830a3] bg-[#F4F3FB]/50'
                      : 'border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#111827]">Live customer</p>
                  <p className="mt-0.5 text-[13px] text-[#6B7280]">
                    Go live &amp; verify DNS right away
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCustomerMode('test')}
                  aria-pressed={customerMode === 'test'}
                  className={`rounded-lg p-3 text-left transition-colors ${
                    customerMode === 'test'
                      ? 'border-[1.5px] border-[#3830a3] bg-[#F4F3FB]/50'
                      : 'border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#111827]">Test customer (₦0)</p>
                  <p className="mt-0.5 text-[13px] text-[#6B7280]">
                    Add domain &amp; mailboxes before paying
                  </p>
                </button>
              </div>
            </div>

            {/* Multi-Service Selection */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#111827]">
                  Services <span className="font-normal text-[#6B7280]">(pick one or more)</span>
                </span>
                {selectedServices.length < 3 && (
                  <button
                    type="button"
                    onClick={() => setSelectedServices(['Mailboxes', 'Sending', 'Marketing'])}
                    className="text-xs font-semibold text-[#3830a3] hover:underline"
                  >
                    Bundle all 3
                  </button>
                )}
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2.5">
                {SERVICE_OPTIONS.map((item) => {
                  const active = selectedServices.includes(item.id);
                  const dotColor =
                    item.id === 'Mailboxes'
                      ? 'bg-[#3830a3]'
                      : item.id === 'Sending'
                      ? 'bg-[#2563EB]'
                      : 'bg-[#DC2626]';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleService(item.id)}
                      aria-pressed={active}
                      className={`rounded-lg p-3 text-left transition-colors ${
                        active
                          ? 'border-[1.5px] border-[#3830a3] bg-white'
                          : 'border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                          {item.id}
                        </span>
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            active
                              ? 'border-[#3830a3] bg-[#3830a3] text-white'
                              : 'border-[#D1D5DB] bg-white'
                          }`}
                        >
                          {active && <Check className="h-2.5 w-2.5" />}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] font-medium text-[#4B5563] tabular-nums">
                        {item.fromPrice}
                      </p>
                      <p className="text-[13px] text-[#6B7280]">{item.hint}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Per-Service Plan Configuration */}
            <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              {SERVICE_OPTIONS.filter((s) => selectedServices.includes(s.id)).map((svc, idx) => {
                const plans = RESELLER_SELECTABLE_PLANS[svc.id];
                return (
                  <div
                    key={svc.id}
                    className={
                      idx > 0 ? 'border-t border-[#E5E7EB] pt-3 space-y-2.5' : 'space-y-2.5'
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#111827]">{svc.id} plan</span>
                      {selectedServices.length > 1 && (
                        <button
                          type="button"
                          onClick={() => toggleService(svc.id)}
                          className="text-[13px] font-medium text-[#6B7280] hover:text-[#DC2626]"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <select
                      value={planIndices[svc.id]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPlanIndices((prev) => ({ ...prev, [svc.id]: val }));
                      }}
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium text-[#111827] focus:border-[#3830a3] focus:outline-none"
                    >
                      {plans.map((p, pIdx) => (
                        <option key={p.name} value={pIdx}>
                          {p.name} · {formatNaira(p.unitPrice)} a month
                        </option>
                      ))}
                    </select>

                    {svc.id === 'Mailboxes' && (
                      <div className="flex items-center justify-between gap-3">
                        <label htmlFor="cust-qty" className="text-xs text-[#4B5563]">
                          Number of mailboxes
                        </label>
                        <input
                          id="cust-qty"
                          type="number"
                          min={1}
                          max={500}
                          value={mailboxQty}
                          onChange={(e) =>
                            setMailboxQty(Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-24 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-right text-xs font-medium text-[#111827] tabular-nums focus:border-[#3830a3] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Domain & Reference */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cust-domain" className="block text-xs font-semibold text-[#111827]">
                  Domain <span className="font-normal text-[#9CA3AF]">(optional)</span>
                </label>
                <input
                  id="cust-domain"
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g. adebayo-law.com"
                  aria-invalid={Boolean(domainError)}
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-[#B5BBC4] focus:outline-none focus:ring-2 ${
                    domainError
                      ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                      : 'border-[#E5E7EB] focus:border-[#3830a3] focus:ring-[#3830a3]/15'
                  }`}
                />
                {domainError && (
                  <p className="mt-1 text-[12px] font-medium text-[#DC2626]">{domainError}</p>
                )}
              </div>

              <div>
                <label htmlFor="cust-ref" className="block text-xs font-semibold text-[#111827]">
                  Your reference <span className="font-normal text-[#9CA3AF]">(optional)</span>
                </label>
                <input
                  id="cust-ref"
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="e.g. INV-204"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-[#B5BBC4] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
                />
              </div>
            </div>

            {/* Itemized Cost Summary & Just-in-Time Funding Gate */}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-2.5">
              <div className="space-y-1.5 text-xs">
                {activeServicePlans.map((item) => (
                  <div key={item.product} className="flex items-center justify-between">
                    <span className="text-[#4B5563]">
                      {item.product}: {item.planName}
                      {item.product === 'Mailboxes' ? ` (${item.quantity}×)` : ''}
                    </span>
                    <span className="font-medium text-[#111827] tabular-nums">
                      {formatNaira(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-baseline justify-between border-t border-[#E5E7EB] pt-2.5">
                <span className="text-xs font-semibold text-[#111827]">
                  {customerMode === 'test' ? 'Due today (Test mode)' : 'You pay'}
                </span>
                <span className="text-lg font-bold text-[#111827] tabular-nums">
                  {customerMode === 'test' ? '₦0' : formatNaira(totalMonthlyCost)}{' '}
                  <span className="text-xs font-normal text-[#6B7280]">
                    {customerMode === 'test'
                      ? `(${formatNaira(totalMonthlyCost)}/mo when live)`
                      : 'a month'}
                  </span>
                </span>
              </div>

              {customerMode === 'test' ? (
                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E] tabular-nums">
                  <span className="font-semibold">Test mode:</span> add domains, test mailboxes, and
                  open their dashboard at ₦0. Pay {formatNaira(totalMonthlyCost)} whenever you want
                  to verify DNS and go live.
                </div>
              ) : !insufficientFunds ? (
                <p className="text-[13px] leading-relaxed text-[#4B5563] tabular-nums">
                  Taken now from your wallet ({formatNaira(walletBalance)}), then monthly on the 1st.
                </p>
              ) : (
                <div className="rounded-lg border border-[#D4D1F2] bg-[#F4F3FB] p-3 space-y-2">
                  <div className="flex items-start gap-2 text-xs text-[#374151] tabular-nums">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3830a3]" />
                    <span>
                      Wallet balance is{' '}
                      <span className="font-semibold text-[#111827]">
                        {formatNaira(walletBalance)}
                      </span>
                      . Pay{' '}
                      <span className="font-semibold text-[#111827]">{formatNaira(shortfall)}</span>{' '}
                      by card to go live now, or toggle Test customer above for ₦0.
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setCustomerMode('test')}
                      className="font-semibold text-[#3830a3] hover:underline"
                    >
                      Switch to Test mode (₦0)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToWallet();
                      }}
                      className="font-medium text-[#6B7280] hover:text-[#111827]"
                    >
                      Open Wallet →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Footer with immediate validation hint + disabled CTA until valid */}
          <div className="border-t border-[#E5E7EB] bg-white px-6 py-4 space-y-2.5">
            {!isFormValid && (
              <div className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                <span>{disabledReason}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!isFormValid}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3830a3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2E278B] disabled:cursor-not-allowed disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                {customerMode === 'test' ? (
                  'Create test customer (₦0)'
                ) : insufficientFunds ? (
                  <>
                    <CreditCard className="h-3.5 w-3.5" />
                    Pay {formatNaira(shortfall)} &amp; go live
                  </>
                ) : (
                  <>
                    <CreditCard className="h-3.5 w-3.5" />
                    Create &amp; go live
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
