import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Code2,
  Copy,
  FileText,
  Globe,
  Wallet,
} from 'lucide-react';
import { GuideDoc } from '../data/partnerData';
import { SubmittedApplication } from './ApplyToResellView';

interface ApplicationReceivedViewProps {
  application: SubmittedApplication;
  onEditApplication: () => void;
  onViewOverview: () => void;
  onSimulateApproval: () => void;
  onOpenGuide: (id: GuideDoc['id']) => void;
  onOpenAllPrices: () => void;
  onNavigateReferrals: () => void;
}

const REFERRAL_LINK = 'https://staging.mailyte.com/auth/register?ref=J0PML7HH';

function hasProvidedWebsite(url: string): boolean {
  const cleaned = url.trim().replace(/^https?:\/\//i, '');
  return cleaned.length > 2 && cleaned.includes('.');
}

export const ApplicationReceivedView: React.FC<ApplicationReceivedViewProps> = ({
  application,
  onEditApplication,
  onViewOverview,
  onSimulateApproval,
  onOpenGuide,
  onOpenAllPrices,
  onNavigateReferrals,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(REFERRAL_LINK).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reviewDetail = hasProvidedWebsite(application.website)
    ? 'We look at your website & profile'
    : 'We review your partner profile';

  const steps = [
    {
      step: '1',
      title: 'Apply',
      desc: `Sent ${application.submittedDate}`,
      state: 'done' as const,
    },
    {
      step: '2',
      title: 'In review',
      desc: reviewDetail,
      state: 'active' as const,
    },
    {
      step: '3',
      title: 'Set up a test customer',
      desc: 'Add domain & mailboxes in test mode (₦0)',
      state: 'upcoming' as const,
    },
    {
      step: '4',
      title: 'Pay to go live',
      desc: 'Fund when ready to verify DNS & launch',
      state: 'upcoming' as const,
    },
  ];

  const prepResources = [
    {
      id: 'domain-dns',
      title: 'Client domains & DNS',
      desc: 'Publish MX, SPF, DKIM & DMARC in minutes',
      icon: Globe,
      onClick: () => onOpenGuide('domain-dns'),
    },
    {
      id: 'wallet-billing',
      title: 'Wallet & renewals',
      desc: 'Top-ups, 1st-of-month billing & 7-day grace window',
      icon: Wallet,
      onClick: () => onOpenGuide('wallet-billing'),
    },
    {
      id: 'api-webhooks',
      title: 'API keys & webhooks · Developer',
      desc: 'Scoped keys, events & sandbox testing',
      icon: Code2,
      onClick: () => onOpenGuide('api-webhooks'),
    },
    {
      id: 'prices',
      title: 'Browse all 165 wholesale prices',
      desc: 'Check Mailboxes, Sending & Marketing at 30% off',
      icon: FileText,
      onClick: onOpenAllPrices,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Application received
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            We reply by <span className="font-medium text-[#111827]">Thursday 3 December</span>.
            Your referral link works already.
          </p>
          <p className="mt-2 text-xs text-[#6B7280]">
            <span>{application.company}</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{application.products.join(', ')}</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{application.country}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start shrink-0">
          <button
            type="button"
            onClick={onViewOverview}
            className="rounded-lg px-3 py-2 text-xs font-medium text-[#6B7280] hover:bg-white hover:text-[#111827] transition-colors whitespace-nowrap"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={onEditApplication}
            className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
          >
            Edit application
          </button>
          <button
            type="button"
            data-tour="pending-simulate"
            onClick={onSimulateApproval}
            className="rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
          >
            Simulate approval →
          </button>
        </div>
      </div>

      {/* 4-Step Progress Tracker */}
      <section
        data-tour="pending-tracker"
        className="rounded-xl border border-[#E5E7EB] bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, idx) => (
            <div key={item.step} className="flex flex-col">
              <div className="flex items-center gap-3">
                {item.state === 'done' ? (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3830a3] text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                ) : item.state === 'active' ? (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#3830a3] bg-[#F4F3FB] text-xs font-semibold text-[#3830a3] tabular-nums">
                    {item.step}
                  </span>
                ) : (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#6B7280] tabular-nums">
                    {item.step}
                  </span>
                )}

                {idx < steps.length - 1 && (
                  <div
                    className={`hidden h-px flex-1 lg:block ${
                      item.state === 'done' ? 'bg-[#3830a3]' : 'bg-[#E5E7EB]'
                    }`}
                  />
                )}
              </div>

              <p
                className={`mt-3 text-sm font-semibold ${
                  item.state === 'upcoming' ? 'text-[#374151]' : 'text-[#111827]'
                }`}
              >
                {item.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom 2-Column Area */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] px-6 py-4">
            <h2 className="text-sm font-semibold text-[#111827]">While you wait</h2>
          </div>

          <div className="divide-y divide-[#F3F4F6]">
            {prepResources.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#F9FAFB] transition-colors group"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#3830a3]" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111827] group-hover:text-[#3830a3] transition-colors">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B7280]">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF] group-hover:text-[#3830a3]" />
                </button>
              );
            })}
          </div>
        </section>

        <section
          data-tour="pending-track2"
          className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#D4D1F2] bg-[#F9FAFB] p-6"
        >
          <div>
            <p className="text-xs font-semibold text-[#3830a3]">
              Track 2 · Referral Partner
            </p>
            <h2 className="mt-1.5 text-base font-semibold text-[#111827]">
              Earn while Track 1 is in review
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
              Track 2 works right away with no approval needed. Share your referral link and earn
              monthly payouts when teams subscribe.
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2">
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#111827]">
                {REFERRAL_LINK}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy referral link"
                className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-1 text-xs font-medium text-[#111827] hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#059669]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#6B7280]" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-4">
            <span className="text-xs text-[#6B7280]">Separate from wholesale</span>
            <button
              type="button"
              onClick={onNavigateReferrals}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3830a3] hover:underline"
            >
              Open Track 2 Referrals
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
