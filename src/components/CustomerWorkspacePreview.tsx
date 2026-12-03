import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  Megaphone,
  Send,
  Settings,
} from 'lucide-react';
import {
  PartnerCustomer,
  formatNaira,
  getCustomerMailboxQuota,
  getCustomerMonthlyCost,
  getDomainSummary,
} from '../data/partnerData';

interface CustomerWorkspacePreviewProps {
  customer: PartnerCustomer;
  walletBalance: number;
  onReturnToPartnerOrg: () => void;
  onManageInPartners: () => void;
  onActivateTestCustomer: (customerId: string, neededAmount: number) => void;
  onActionToast: (msg: string) => void;
}

export const CustomerWorkspacePreview: React.FC<CustomerWorkspacePreviewProps> = ({
  customer,
  walletBalance,
  onReturnToPartnerOrg,
  onManageInPartners,
  onActivateTestCustomer,
  onActionToast,
}) => {
  const isTest = customer.status === 'Test';
  const primaryDomain = customer.domains[0];
  const domainSummary = primaryDomain ? getDomainSummary(primaryDomain) : null;
  const mailboxQuota = getCustomerMailboxQuota(customer);
  const hasSending = customer.services.some((s) => s.product === 'Sending');
  const hasMarketing = customer.services.some((s) => s.product === 'Marketing');
  const hasMailboxes = customer.services.some((s) => s.product === 'Mailboxes');

  const monthlyCost = getCustomerMonthlyCost(customer);
  const shortfall = Math.max(0, monthlyCost - walletBalance);
  const payToGoLiveAmount = shortfall > 0 ? shortfall : monthlyCost;

  const allMailboxesActive =
    customer.mailboxes.length > 0 && customer.mailboxes.every((m) => m.status === 'Active');

  const checklistSteps = [
    {
      step: 1,
      label: 'Add your domain',
      done: Boolean(primaryDomain),
      actionLabel: 'Add domain',
    },
    {
      step: 2,
      label: isTest ? 'Pay to go live' : 'Verify DNS',
      done: !isTest && Boolean(domainSummary?.allVerified),
      actionLabel: isTest ? `Pay ${formatNaira(payToGoLiveAmount)}` : 'Verify DNS',
    },
    {
      step: 3,
      label: 'Create mailbox',
      done: customer.mailboxes.length > 0,
      actionLabel: 'Add mailbox',
    },
    {
      step: 4,
      label: 'Mailboxes active',
      done: !isTest && Boolean(domainSummary?.allVerified) && allMailboxesActive,
      actionLabel: 'Check verification',
    },
  ];
  const doneCount = checklistSteps.filter((s) => s.done).length;

  return (
    <div className="space-y-5">
      {/* Scoped Workspace Switcher Banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#D4D1F2] bg-[#F4F3FB] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[#3830a3]">
            {isTest ? 'Test Customer Workspace' : 'Scoped Customer Workspace'} · {customer.name}
          </p>
          <p className="text-xs text-[#4B5563]">
            Viewing Mailyte as {customer.name}. Domain, DNS, and mailbox data here is isolated from
            Bunky Rabbit&apos;s organization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onManageInPartners}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#3830a3] hover:text-[#3830a3] whitespace-nowrap transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
            Manage DNS &amp; billing
          </button>
          <button
            type="button"
            onClick={onReturnToPartnerOrg}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3830a3] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2E278B] whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Bunky Rabbit
          </button>
        </div>
      </div>

      {/* Prominent Test Mode Callout inside Scoped Dashboard */}
      {isTest && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-[#92400E]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              <span className="font-semibold">This is a test customer.</span> Explore the workspace
              free—pay <span className="font-semibold">{formatNaira(payToGoLiveAmount)}</span> when
              ready to verify DNS and activate real email.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onActivateTestCustomer(customer.id, shortfall > 0 ? shortfall : 0)
            }
            className="self-start rounded-lg bg-[#D97706] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B45309] whitespace-nowrap shrink-0 sm:self-auto"
          >
            Pay {formatNaira(payToGoLiveAmount)} to go live
          </button>
        </div>
      )}

      {/* Workspace Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">{customer.name}</h1>
          <p className="mt-1 text-xs text-[#6B7280]">
            Services: {customer.services.map((s) => `${s.product} (${s.planName})`).join(' · ')}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 self-start rounded-full border px-2.5 py-1 text-xs font-medium sm:self-auto ${
            isTest
              ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
              : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#374151]'
          }`}
        >
          {customer.status === 'Running' ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
          ) : (
            <Clock className="h-3.5 w-3.5 text-[#D97706]" />
          )}
          {isTest ? 'Test customer · Not live' : customer.status}
        </span>
      </div>

      {/* Mailyte-style Scoped Client Runway */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              Get {customer.name} live
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Setup progress ({doneCount} of 4 complete).
            </p>
          </div>
          <span className="text-xs font-semibold text-[#3830a3] tabular-nums">
            {doneCount}/4 complete
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {checklistSteps.map((item) => (
            <div
              key={item.step}
              className={`rounded-lg border p-4 ${
                item.done
                  ? 'border-[#3830a3]/30 bg-[#F9FAFB]'
                  : 'border-[#E5E7EB] bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7280] tabular-nums">
                  Step {item.step}
                </span>
                <span
                  className={`text-[13px] font-semibold ${
                    item.done ? 'text-[#059669]' : 'text-[#D97706]'
                  }`}
                >
                  {item.done ? 'Done' : 'Next'}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-[#111827]">{item.label}</p>
              {!item.done && (
                <button
                  type="button"
                  onClick={() => {
                    if (isTest && item.step === 2) {
                      onActivateTestCustomer(customer.id, shortfall > 0 ? shortfall : 0);
                    } else {
                      onManageInPartners();
                    }
                  }}
                  className="mt-3 text-xs font-semibold text-[#3830a3] hover:underline"
                >
                  {item.actionLabel} →
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Scoped Service Modules */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#3830a3]">
            <Globe className="h-4 w-4" />
            Domain &amp; DNS
          </div>
          <p className="text-lg font-bold text-[#111827]">
            {primaryDomain ? primaryDomain.domain : 'Not connected'}
          </p>
          <p className="text-xs text-[#6B7280] tabular-nums">
            {domainSummary
              ? isTest
                ? 'Test mode · Pay to verify DNS'
                : domainSummary.allVerified
                ? 'All 7 DNS records verified'
                : `${domainSummary.verifiedCount} of ${domainSummary.totalCount} records verified`
              : 'Add a domain in Partner setup'}
          </p>
        </section>

        <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#3830a3]">
            <Mail className="h-4 w-4" />
            Mailboxes
          </div>
          <p className="text-lg font-bold text-[#111827] tabular-nums">
            {hasMailboxes ? `${customer.mailboxes.length} / ${mailboxQuota} seats` : 'Not included'}
          </p>
          <p className="text-xs text-[#6B7280]">
            {customer.mailboxes[0]
              ? `${customer.mailboxes[0].address} (${customer.mailboxes[0].status})`
              : hasMailboxes
              ? 'Ready to add mailboxes'
              : 'Can be added anytime'}
          </p>
        </section>

        <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#3830a3]">
            {hasMarketing ? <Megaphone className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            Sending &amp; Marketing
          </div>
          <p className="text-lg font-bold text-[#111827]">
            {hasSending || hasMarketing
              ? [hasSending && 'SMTP / API', hasMarketing && 'Campaigns']
                  .filter(Boolean)
                  .join(' + ')
              : 'Mailboxes only'}
          </p>
          <button
            type="button"
            onClick={() =>
              onActionToast(
                isTest
                  ? `${customer.name} is in test mode. Pay to go live for active API credentials.`
                  : `API keys and campaigns for ${customer.name} stay isolated to this workspace.`
              )
            }
            className="text-xs font-semibold text-[#3830a3] hover:underline"
          >
            View scoped credentials →
          </button>
        </section>
      </div>
    </div>
  );
};
