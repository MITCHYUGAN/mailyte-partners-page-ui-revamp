import React from 'react';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import {
  PARTNER_STORIES,
  PriceCategory,
  formatNaira,
} from '../data/partnerData';
import { MarkupSimulationState } from './SimulateMarkupDrawer';
import { SubmittedApplication } from './ApplyToResellView';

interface PartnerOverviewProps {
  onNavigateApply: () => void;
  onOpenAllPrices: (category?: 'All' | PriceCategory) => void;
  onOpenSimulateMarkup: (preset?: MarkupSimulationState) => void;
  onViewOnboardingStatus?: () => void;
  partnerStage: 'unapplied' | 'pending' | 'approved';
  simulation: MarkupSimulationState;
  submittedApplication: SubmittedApplication | null;
}

const WHOLESALE_PER_MAILBOX = 714;

export const PartnerOverview: React.FC<PartnerOverviewProps> = ({
  onNavigateApply,
  onOpenAllPrices,
  onOpenSimulateMarkup,
  onViewOnboardingStatus,
  partnerStage,
  simulation,
  submittedApplication,
}) => {
  const activeStory = PARTNER_STORIES[0];

  const totalMailboxes = simulation.clients * simulation.mailboxesPerClient;
  const clientUnit = Math.round(WHOLESALE_PER_MAILBOX * (1 + simulation.markupPct / 100));
  const clientPaysTotal = totalMailboxes * clientUnit;
  const mailyteCostTotal = totalMailboxes * WHOLESALE_PER_MAILBOX;
  const keepTotal = clientPaysTotal - mailyteCostTotal;

  const isDefaultSim =
    simulation.clients === 1 &&
    simulation.mailboxesPerClient === 10 &&
    Math.abs(simulation.markupPct - 42.9) < 0.2;

  const chronologicalSteps = [
    {
      step: '1',
      title: 'Apply in 3 short steps',
      desc: 'Pick Mailboxes, Sending, or Marketing and how you sell.',
    },
    {
      step: '2',
      title: 'Get approved',
      desc: 'Reviewed within 2 working days with no upfront commitment.',
    },
    {
      step: '3',
      title: 'Set up your first customer',
      desc: 'Bundle services and add their domain — ₦0 charged until launch.',
    },
    {
      step: '4',
      title: 'Fund wallet & go live',
      desc: 'Top up only what you need, verify DNS, and create mailboxes.',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Contextual Status Strip */}
      {partnerStage !== 'unapplied' && onViewOnboardingStatus && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-[#374151]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#3830a3] mr-2 align-middle" />
            {partnerStage === 'approved'
              ? 'Your wholesale partner account is approved. Continue your setup runway.'
              : `Reseller application sent for ${submittedApplication?.company ?? 'your workspace'} · Reply within 2 working days.`}
          </p>
          <button
            type="button"
            onClick={onViewOnboardingStatus}
            className="inline-flex items-center gap-1.5 self-start text-[15px] font-medium text-[#3830a3] hover:underline whitespace-nowrap sm:self-auto"
          >
            {partnerStage === 'approved' ? 'Return to setup runway' : 'View application status'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* A. Hero + Right "How wholesale works" Timeline */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Left Hero Card */}
        <div
          data-tour="partner-hero"
          className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-7"
        >
          <div>
            <p className="text-xs font-medium text-[#3830a3]">
              Track 1 · 30% wholesale discount
            </p>

            <h1 className="mt-2 max-w-lg text-2xl font-bold tracking-tight text-[#111827] sm:text-[36px] sm:leading-[1.15] [text-wrap:balance]">
              Sell business email under your own name.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B7280]">
              Buy Mailboxes, Sending, and Marketing at 30% off list price. Set your own client
              rate and pay in Naira with no monthly minimum.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onNavigateApply}
                className="inline-flex items-center gap-2 rounded-lg bg-[#3830a3] px-4 py-2.5 text-[15px] font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap shrink-0"
              >
                {submittedApplication ? 'Edit application' : 'Apply to resell'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenAllPrices('All')}
                className="text-[15px] font-medium text-[#3830a3] hover:underline whitespace-nowrap shrink-0"
              >
                View all 165 prices
              </button>
            </div>
          </div>

          {/* Simplified "One client, one month" Card */}
          <div
            data-tour="margin-snapshot"
            className="mt-6 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#111827]">
                {isDefaultSim
                  ? 'One client, one month'
                  : `${simulation.clients} ${simulation.clients === 1 ? 'client' : 'clients'}, one month`}
              </p>
              <button
                type="button"
                onClick={() => onOpenSimulateMarkup()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#3830a3]" />
                Simulate markup
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 divide-x divide-[#E5E7EB] border-t border-[#E5E7EB] pt-3 text-xs">
              <div className="pr-3">
                <p className="text-[#6B7280]">Your client pays</p>
                <p className="mt-0.5 text-sm font-bold text-[#111827] tabular-nums">
                  {formatNaira(clientPaysTotal)}
                </p>
              </div>
              <div className="px-3">
                <p className="text-[#6B7280]">You pay Mailyte</p>
                <p className="mt-0.5 text-sm font-bold text-[#111827] tabular-nums">
                  {formatNaira(mailyteCostTotal)}
                </p>
              </div>
              <div className="pl-3">
                <p className="text-[#6B7280]">You keep</p>
                <p className="mt-0.5 text-sm font-bold text-[#059669] tabular-nums">
                  {formatNaira(keepTotal)}
                </p>
              </div>
            </div>

            <p className="mt-3 border-t border-[#E5E7EB] pt-2.5 text-[13px] text-[#6B7280] tabular-nums">
              {isDefaultSim
                ? '10 mailboxes at list price. You can charge what you like.'
                : `${totalMailboxes} mailboxes at ${simulation.markupPct.toFixed(1)}% markup. You can charge what you like.`}
            </p>
          </div>
        </div>

        {/* Right Vertical "How wholesale works" Card */}
        <div
          data-tour="how-it-works"
          className="lg:col-span-5 rounded-xl border border-[#E5E7EB] bg-white p-6"
        >
          <h2 className="text-sm font-semibold text-[#111827]">How wholesale works</h2>

          <ol className="mt-5 space-y-4">
            {chronologicalSteps.map((item, idx) => (
              <li key={item.step} className="relative flex items-start gap-3.5">
                {idx < chronologicalSteps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 top-7 h-[calc(100%-6px)] w-px bg-[#E5E7EB]"
                  />
                )}
                <span
                  className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                    idx === 0
                      ? 'bg-[#3830a3] text-white'
                      : 'border border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280]'
                  }`}
                >
                  {item.step}
                </span>
                <div className="pt-0.5">
                  <p className="text-[15px] font-medium text-[#111827]">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280]">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* B. Realistic Client Setup Preview by Role */}
      <section
        data-tour="client-preview"
        className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
      >
        <div className="flex flex-col gap-3 border-b border-[#E5E7EB] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              What one live client setup looks like
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">{activeStory.personaSubtitle}</p>
          </div>

          <span className="self-start text-xs font-medium text-[#3830a3] sm:self-auto">
            Web Agency
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#6B7280]">Client &amp; domain</p>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                DNS Active
              </span>
            </div>
            <p className="mt-2 text-base font-bold text-[#111827]">{activeStory.exampleClient}</p>
            <p className="mt-1.5 text-xs text-[#6B7280]">
              MX, SPF, DKIM &amp; DMARC verified under your partner console.
            </p>
          </div>

          <div className="p-6">
            <p className="text-xs text-[#6B7280]">Provisioned bundle</p>
            <p className="mt-2 text-base font-bold text-[#111827]">{activeStory.examplePlan}</p>
            <p className="mt-1.5 text-xs text-[#6B7280]">{activeStory.after}</p>
          </div>

          <div className="p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#6B7280]">Monthly spread</p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[#111827] tabular-nums">
                +{formatNaira(activeStory.monthlyProfit)}
                <span className="ml-1 text-xs font-normal text-[#6B7280]">a month</span>
              </p>
              <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                {formatNaira(activeStory.annualSpread)}/yr at wholesale {formatNaira(activeStory.wholesaleCost)}/mo
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenSimulateMarkup(activeStory.simulatorPreset)}
              className="mt-3 inline-flex items-center gap-1 self-start text-xs font-medium text-[#3830a3] hover:underline"
            >
              Load into simulator
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
