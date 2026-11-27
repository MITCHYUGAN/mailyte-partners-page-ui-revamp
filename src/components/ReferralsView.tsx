import React, { useState } from 'react';
import { Copy, Check, Building2, ArrowLeft } from 'lucide-react';
import { PayoutBankAccount } from './BankAccountModal';
import { formatNaira } from '../data/partnerData';

interface ReferralsViewProps {
  bankAccount: PayoutBankAccount | null;
  onOpenBankModal: () => void;
  onBackToOverview: () => void;
}

const REFERRAL_LINK = 'https://staging.mailyte.com/auth/register?ref=J0PML7HH';

const SAMPLE_REFERRALS = [
  {
    workspace: 'NaijaCart Logistics',
    plan: 'Pro 50k + 12 Standard mailboxes',
    joined: 'Nov 03, 2026',
    monthlySpend: 21340,
    commission: 3201,
    status: 'Settled',
  },
  {
    workspace: 'Verve & Clay Studio',
    plan: '8 Pro mailboxes',
    joined: 'Nov 14, 2026',
    monthlySpend: 19200,
    commission: 2880,
    status: 'Pending 1st payout',
  },
];

export const ReferralsView: React.FC<ReferralsViewProps> = ({
  bankAccount,
  onOpenBankModal,
  onBackToOverview,
}) => {
  const [copied, setCopied] = useState(false);
  const [previewActiveState, setPreviewActiveState] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(REFERRAL_LINK).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Referrals</h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            {previewActiveState
              ? '2 referred workspaces active · Next payout settles on the 1st.'
              : 'Nobody has used your link yet. Share it to start earning.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPreviewActiveState((prev) => !prev)}
            className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#F8F9FB] hover:text-[#111827] transition-colors whitespace-nowrap"
          >
            {previewActiveState ? 'Show empty state' : 'Preview active referrals'}
          </button>
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F8F9FB] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#6B7280]" />
            Wholesale Overview
          </button>
        </div>
      </div>

      {/* Your Referral Link Box */}
      <section className="rounded-xl border border-[#E0E7FF] bg-[#F4F5FF] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-xs font-semibold text-[#4338CA]">Your referral link</p>
            <div className="flex items-center rounded-lg border border-[#E0E7FF] bg-white px-3.5 py-2.5">
              <code className="truncate font-mono text-sm font-medium text-[#111827]">
                {REFERRAL_LINK}
              </code>
            </div>
            <p className="text-xs text-[#4B5563]">
              Earn on every customer it brings. No approval.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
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

      {/* 3-Step Earning Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '1',
              title: '1. Share your link',
              desc: 'Anyone can sign up with it.',
            },
            {
              step: '2',
              title: '2. They pick a paid plan',
              desc: 'You start earning then.',
            },
            {
              step: '3',
              title: '3. You get paid',
              desc: 'Earnings land on the 1st. Request a payout to your bank.',
            },
          ].map((item, idx) => (
            <div key={item.step} className="flex flex-col">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                    idx === 0
                      ? 'bg-[#4F46E5] text-white'
                      : 'border border-[#E5E7EB] bg-[#F8F9FB] text-[#4B5563]'
                  }`}
                >
                  {item.step}
                </span>
                <div className="hidden h-px flex-1 bg-[#E5E7EB] md:block" />
              </div>
              <h2 className="mt-3 text-sm font-semibold text-[#111827]">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Paid To Bank Account Card */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#6B7280]">Paid to</p>
            {bankAccount ? (
              <div className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                <p className="text-sm font-semibold text-[#111827]">
                  {bankAccount.bankName}{' '}
                  <span className="font-mono font-medium text-[#4B5563] tabular-nums">
                    · {bankAccount.accountNumber}
                  </span>{' '}
                  <span className="font-normal text-[#4B5563]">({bankAccount.accountName})</span>
                </p>
              </div>
            ) : (
              <p className="text-sm font-medium text-[#111827]">No bank account yet.</p>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenBankModal}
            className="self-start sm:self-auto rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#4F46E5] hover:border-[#C7D2FE] hover:bg-[#F4F5FF] transition-colors whitespace-nowrap"
          >
            {bankAccount ? 'Change bank' : 'Add'}
          </button>
        </div>
      </section>

      {/* Optional Demo Preview of Populated Referral Earnings */}
      {previewActiveState && (
        <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
          <div className="flex flex-col gap-2 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                Referred customers (Sample preview)
              </h2>
              <p className="text-xs text-[#6B7280]">
                Available for payout on the 1st: {formatNaira(6081)}
              </p>
            </div>
            <span className="inline-flex items-center self-start rounded-md bg-[#ECFDF5] px-2.5 py-1 font-mono text-xs font-semibold text-[#059669] tabular-nums">
              +{formatNaira(6081)} / mo recurring
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                  <th className="py-2.5 pr-4 font-medium">Referred workspace</th>
                  <th className="py-2.5 px-4 font-medium">Active plan</th>
                  <th className="py-2.5 px-4 font-medium">Joined</th>
                  <th className="py-2.5 px-4 text-right font-medium">Monthly bill</th>
                  <th className="py-2.5 px-4 text-right font-medium">Your earning</th>
                  <th className="py-2.5 pl-4 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {SAMPLE_REFERRALS.map((row) => (
                  <tr key={row.workspace} className="hover:bg-[#F8F9FB]">
                    <td className="py-3 pr-4 font-medium text-[#111827]">{row.workspace}</td>
                    <td className="py-3 px-4 text-[#4B5563]">{row.plan}</td>
                    <td className="py-3 px-4 text-[#6B7280] tabular-nums">{row.joined}</td>
                    <td className="py-3 px-4 text-right font-mono text-[#4B5563] tabular-nums">
                      {formatNaira(row.monthlySpend)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#059669] tabular-nums">
                      {formatNaira(row.commission)}
                    </td>
                    <td className="py-3 pl-4 text-right text-[#374151]">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
