import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Code2,
  FileText,
  Globe,
  Layers,
  Mail,
  Megaphone,
  Send,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react';
import {
  COUNTRIES,
  DELIVERY_ARCHETYPES,
  GuideDoc,
  PriceCategory,
  SCENARIO_PRESETS,
  SELL_CHANNELS,
  formatNaira,
} from '../data/partnerData';

export interface SubmittedApplication {
  company: string;
  website: string;
  country: string;
  sellChannel: string;
  whatsapp: string;
  products: PriceCategory[];
  submittedAt: string;
}

interface PartnerOverviewProps {
  onOpenAllPrices: (category?: 'All' | PriceCategory) => void;
  onOpenGuide: (guideId: GuideDoc['id']) => void;
  onOpenTerms: () => void;
  onNavigateReferrals: () => void;
  submittedApplication: SubmittedApplication | null;
  onSubmitApplication: (app: SubmittedApplication) => void;
  onResetApplication: () => void;
  selectedProducts: PriceCategory[];
  onToggleProduct: (product: PriceCategory) => void;
  tourActive: boolean;
  onDismissTour: () => void;
}

export const PartnerOverview: React.FC<PartnerOverviewProps> = ({
  onOpenAllPrices,
  onOpenGuide,
  onOpenTerms,
  onNavigateReferrals,
  submittedApplication,
  onSubmitApplication,
  onResetApplication,
  selectedProducts,
  onToggleProduct,
  tourActive,
  onDismissTour,
}) => {
  // Section A: Interactive Scenario Calculator State
  const [activeScenarioId, setActiveScenarioId] = useState<'10' | '50' | '150'>('10');
  const [showCustomMarkup, setShowCustomMarkup] = useState(false);
  const [customUnitPrice, setCustomUnitPrice] = useState<number>(1020);

  // Section C: Client Delivery Preview Archetype
  const [activeArchetypeId, setActiveArchetypeId] = useState<'agency' | 'msp' | 'developer'>('agency');

  // Section D: Apply to Resell Form State
  const [company, setCompany] = useState('Bunky Rabbit');
  const [website, setWebsite] = useState('https://');
  const [country, setCountry] = useState('Nigeria');
  const [sellChannel, setSellChannel] = useState(SELL_CHANNELS[0]);
  const [whatsapp, setWhatsapp] = useState('+234 ');
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [formError, setFormError] = useState('');

  const formSectionRef = useRef<HTMLElement | null>(null);
  const companyInputRef = useRef<HTMLInputElement | null>(null);

  const activeScenario =
    SCENARIO_PRESETS.find((s) => s.id === activeScenarioId) ?? SCENARIO_PRESETS[0];

  const effectiveUnitPrice = showCustomMarkup ? customUnitPrice : activeScenario.unitListPrice;
  const clientPaysMonthly = effectiveUnitPrice * activeScenario.mailboxes;
  const partnerPaysMonthly = activeScenario.partnerPaysMonthly;
  const monthlyProfit = clientPaysMonthly - partnerPaysMonthly;
  const annualSpread = monthlyProfit * 12;
  const marginPct =
    clientPaysMonthly > 0 ? Math.round((monthlyProfit / clientPaysMonthly) * 100) : 0;

  const activeArchetype =
    DELIVERY_ARCHETYPES.find((a) => a.id === activeArchetypeId) ?? DELIVERY_ARCHETYPES[0];

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      companyInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProducts.length === 0) {
      setFormError('Select at least one product to resell (Mailboxes, Sending, or Marketing).');
      return;
    }
    if (!company.trim()) {
      setFormError('Enter your company or agency name.');
      return;
    }
    if (!whatsapp.replace(/\D/g, '') || whatsapp.replace(/\D/g, '').length < 8) {
      setFormError('Enter a valid WhatsApp number with country code so our team can reach you.');
      return;
    }
    if (!termsAgreed) {
      setFormError('Please agree to the partner terms before sending your application.');
      return;
    }

    setFormError('');
    onSubmitApplication({
      company: company.trim(),
      website: website.trim(),
      country,
      sellChannel,
      whatsapp: whatsapp.trim(),
      products: selectedProducts,
      submittedAt: 'Just now',
    });
  };

  return (
    <div className="space-y-5">
      {/* Optional Interactive Tour Strip */}
      {tourActive && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#3730A3]">
              Partner Overview Tour · 3 highlights
            </p>
            <p className="text-xs text-[#4338CA]">
              Switch between 10, 50, and 150 mailboxes in the calculator, inspect all 165 wholesale Naira rates in the drawer, or test the Reseller Application below.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAllPrices('All')}
              className="rounded-lg border border-[#C7D2FE] bg-white px-3 py-1.5 text-xs font-medium text-[#4338CA] hover:bg-[#F4F5FF] whitespace-nowrap"
            >
              Open 165 prices
            </button>
            <button
              type="button"
              onClick={onDismissTour}
              className="rounded-lg bg-[#4F46E5] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#4338CA] whitespace-nowrap"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* A. Hero Section + Client Value Story Card (Two-Column Top Banner) */}
      <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Left Column — Story & Value Proposition */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-6 lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#4F46E5]">
              PARTNER PROGRAM · 30% WHOLESALE DISCOUNT
            </p>

            <h1 className="mt-3 max-w-xl text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl [text-wrap:balance]">
              Bundle business email under your brand. Keep the recurring margin.
            </h1>

            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#4B5563]">
              Buy Mailboxes, Sending, and Marketing at 30% off list price in Naira. Package them
              for your clients at your own price—with no monthly minimum.
            </p>

            {/* Unboxed Feature Line (Clean Typography + Check Icons) */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#374151]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                30% off list price
              </span>
              <span className="text-[#D1D5DB]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                Pay in Naira
              </span>
              <span className="text-[#D1D5DB]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#059669]" />
                No monthly minimum
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 pt-4 border-t border-[#F3F4F6]">
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
            >
              Apply to resell
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAllPrices('All')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-medium text-[#111827] hover:bg-[#F8F9FB] transition-colors whitespace-nowrap shrink-0"
            >
              View all 165 prices
            </button>
          </div>
        </div>

        {/* Right Column — Interactive Profit & Scenario Preview Card */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E0E7FF] bg-[#F4F5FF] p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#111827]">Margin preview</h2>
              <button
                type="button"
                onClick={() => {
                  setShowCustomMarkup((prev) => !prev);
                  if (!showCustomMarkup) {
                    setCustomUnitPrice(1250);
                  } else {
                    setCustomUnitPrice(1020);
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3 w-3" />
                {showCustomMarkup ? 'Use list price' : 'Simulate markup'}
              </button>
            </div>

            {/* Scenario Switcher Tabs */}
            <div
              className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-white/80 p-1 border border-[#E0E7FF]"
              role="tablist"
              aria-label="Client scale scenarios"
            >
              {SCENARIO_PRESETS.map((preset) => {
                const isSelected = preset.id === activeScenarioId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveScenarioId(preset.id)}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                      isSelected
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Optional Custom Client Price Slider */}
            {showCustomMarkup && (
              <div className="mt-3 rounded-lg border border-[#E0E7FF] bg-white px-3.5 py-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#4B5563]">Your client price / mailbox</span>
                  <span className="font-mono font-semibold text-[#111827] tabular-nums">
                    {formatNaira(customUnitPrice)} / mo
                  </span>
                </div>
                <input
                  type="range"
                  min={850}
                  max={2500}
                  step={50}
                  value={customUnitPrice}
                  onChange={(e) => setCustomUnitPrice(Number(e.target.value))}
                  aria-label="Custom client price per mailbox"
                  className="mt-2 w-full accent-[#4F46E5]"
                />
              </div>
            )}

            {/* Financial Math Breakdown */}
            <div className="mt-5 space-y-3 border-b border-[#E0E7FF] pb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#4B5563]">
                  {showCustomMarkup
                    ? 'Client pays (your custom price)'
                    : 'Client pays (at list price)'}
                </span>
                <span className="font-mono font-medium text-[#111827] tabular-nums">
                  {formatNaira(clientPaysMonthly)} / mo
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#4B5563]">You pay Mailyte (30% off)</span>
                <span className="font-mono font-medium text-[#111827] tabular-nums">
                  {formatNaira(partnerPaysMonthly)} / mo
                </span>
              </div>
            </div>
          </div>

          {/* Highlighted Profit Row */}
          <div className="mt-4 rounded-lg border border-[#D1FAE5] bg-white px-4 py-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-[#111827]">Your monthly profit</span>
              <span className="inline-flex items-center rounded-md bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#059669] tabular-nums">
                +{marginPct}% margin
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-bold tracking-tight text-[#059669] tabular-nums">
                {formatNaira(monthlyProfit)} / mo
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#4B5563] tabular-nums">
              {formatNaira(annualSpread)} / yr gross spread · Set your own client price
            </p>
          </div>
        </div>
      </section>

      {/* B. "How It Works" + Connected Setup Guides Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-[#111827]">How the wholesale program works</h2>
          <span className="text-xs text-[#6B7280]">From application to your first live client domain</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '1',
              title: 'Apply',
              meta: 'Now',
              desc: 'Takes two minutes',
            },
            {
              step: '2',
              title: 'Review',
              meta: 'Within 2 business days',
              desc: 'We confirm your partner setup',
            },
            {
              step: '3',
              title: 'Fund your wallet',
              meta: 'Naira wallet',
              desc: 'Top up in Naira; renewals pull on the 1st',
            },
            {
              step: '4',
              title: 'Onboard clients',
              meta: 'Dashboard or API',
              desc: 'Add by hand, API, or billing flow',
            },
          ].map((item, idx) => (
            <div key={item.step} className="relative flex flex-col">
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
                <div className="hidden h-px flex-1 bg-[#E5E7EB] lg:block" />
              </div>
              <div className="mt-3">
                <p className="text-sm font-semibold text-[#111827]">
                  {item.title}{' '}
                  <span className="font-normal text-xs text-[#6B7280]">({item.meta})</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Connected Guides Bar */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[#E5E7EB] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <span className="text-xs font-medium text-[#6B7280]">Connected setup guides</span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenGuide('domain-dns')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-1.5 text-xs font-medium text-[#111827] hover:border-[#C7D2FE] hover:bg-[#F4F5FF] hover:text-[#4338CA] transition-colors whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5 text-[#4F46E5]" />
              Guide: Domain &amp; DNS setup for clients
            </button>
            <button
              type="button"
              onClick={() => onOpenGuide('wallet-billing')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-1.5 text-xs font-medium text-[#111827] hover:border-[#C7D2FE] hover:bg-[#F4F5FF] hover:text-[#4338CA] transition-colors whitespace-nowrap"
            >
              <Wallet className="h-3.5 w-3.5 text-[#4F46E5]" />
              Guide: How wallet top-ups &amp; billing work
            </button>
            <button
              type="button"
              onClick={() => onOpenGuide('api-webhooks')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-1.5 text-xs font-medium text-[#111827] hover:border-[#C7D2FE] hover:bg-[#F4F5FF] hover:text-[#4338CA] transition-colors whitespace-nowrap"
            >
              <Code2 className="h-3.5 w-3.5 text-[#4F46E5]" />
              Docs: Provisioning via API &amp; webhooks
            </button>
          </div>
        </div>
      </section>

      {/* C. Clean Client Delivery Preview */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">
              How partners deliver email in practice
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              {activeArchetype.description}
            </p>
          </div>

          <div
            className="flex items-center gap-1 self-start rounded-lg bg-[#F8F9FB] p-1 border border-[#E5E7EB] shrink-0"
            role="tablist"
            aria-label="Partner delivery model"
          >
            {DELIVERY_ARCHETYPES.map((arch) => {
              const active = arch.id === activeArchetypeId;
              return (
                <button
                  key={arch.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveArchetypeId(arch.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {arch.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Simple 3-Node Architecture Flow */}
        <div className="mt-5 grid grid-cols-1 items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] p-4 md:grid-cols-11">
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-3.5 md:col-span-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
              <Building2 className="h-4 w-4 text-[#4F46E5]" />
              Agency / MSP
            </div>
            <p className="mt-1 text-xs text-[#6B7280]">
              Your client contract, pricing &amp; monthly invoice
            </p>
          </div>

          <div className="flex items-center justify-center text-[#9CA3AF] md:col-span-1">
            <ArrowRight className="h-4 w-4 rotate-90 md:rotate-0" />
          </div>

          <div className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] p-3.5 md:col-span-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#3730A3]">
              <Layers className="h-4 w-4 text-[#4F46E5]" />
              30% Wholesale Pool
            </div>
            <p className="mt-1 text-xs text-[#4338CA]">
              Funded in Naira · Renews active seats on the 1st
            </p>
          </div>

          <div className="flex items-center justify-center text-[#9CA3AF] md:col-span-1">
            <ArrowRight className="h-4 w-4 rotate-90 md:rotate-0" />
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-white p-3.5 md:col-span-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
              <Mail className="h-4 w-4 text-[#4F46E5]" />
              Client Domains &amp; Inboxes
            </div>
            <p className="mt-1 text-xs text-[#6B7280]">
              Isolated DNS, mailboxes &amp; sending per domain
            </p>
          </div>
        </div>

        {/* Example Client Roster Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                <th className="py-2.5 pr-4 font-medium">Example client domain</th>
                <th className="py-2.5 px-4 font-medium">Provisioned Mailyte bundle</th>
                <th className="py-2.5 px-4 text-right font-medium">Wholesale cost</th>
                <th className="py-2.5 px-4 text-right font-medium">Your client fee</th>
                <th className="py-2.5 pl-4 text-right font-medium">Monthly spread</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {activeArchetype.sampleClients.map((client) => {
                const spread = client.clientBilled - client.wholesale;
                return (
                  <tr key={client.domain} className="hover:bg-[#F8F9FB] transition-colors">
                    <td className="py-2.5 pr-4 font-mono font-medium text-[#111827]">
                      {client.domain}
                    </td>
                    <td className="py-2.5 px-4 text-[#4B5563]">{client.service}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-[#4B5563] tabular-nums">
                      {formatNaira(client.wholesale)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-[#111827] tabular-nums">
                      {formatNaira(client.clientBilled)}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono font-semibold text-[#059669] tabular-nums">
                      +{formatNaira(spread)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* D. "Apply to Resell" Form */}
      <section
        id="apply-to-resell"
        ref={formSectionRef}
        className="rounded-xl border border-[#E5E7EB] bg-white p-6 scroll-mt-20"
      >
        <div className="border-b border-[#E5E7EB] pb-4">
          <h2 className="text-lg font-semibold text-[#111827]">Apply to resell</h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Mailyte gives you 30% off list price. You set and collect whatever price you charge
            your clients outside this form—no price approval required here.
          </p>
        </div>

        {submittedApplication ? (
          <div className="mt-6 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5]/60 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#065F46]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#059669] text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  Reseller application received for {submittedApplication.company}
                </div>
                <p className="text-sm text-[#047857]">
                  Our partner team reviews applications within 2 working days and will message{' '}
                  <span className="font-mono font-medium">{submittedApplication.whatsapp}</span> on
                  WhatsApp once your 30% wholesale wallet is active.
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#065F46]">
                  <span>Products: {submittedApplication.products.join(', ')}</span>
                  <span aria-hidden="true">·</span>
                  <span>Country: {submittedApplication.country}</span>
                  <span aria-hidden="true">·</span>
                  <span>Channel: {submittedApplication.sellChannel}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onResetApplication}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[#A7F3D0] bg-white px-3.5 py-2 text-xs font-medium text-[#065F46] hover:bg-[#ECFDF5]"
              >
                Edit application
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="mt-5 space-y-6">
            {/* Product Selection Checkboxes */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#111827]">
                  What do you want to sell?
                </span>
                <button
                  type="button"
                  onClick={() => onOpenAllPrices('All')}
                  className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] hover:underline"
                >
                  See all 165 prices
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                {(
                  [
                    {
                      id: 'Mailboxes' as PriceCategory,
                      title: 'Mailboxes',
                      rate: 'from ₦714 / mailbox / mo · 30% off',
                      icon: Mail,
                    },
                    {
                      id: 'Sending' as PriceCategory,
                      title: 'Sending',
                      rate: 'from ₦3,185 / 25k emails / mo · 30% off',
                      icon: Send,
                    },
                    {
                      id: 'Marketing' as PriceCategory,
                      title: 'Marketing',
                      rate: 'from ₦2,030 / 1k emails / mo · 30% off',
                      icon: Megaphone,
                    },
                  ]
                ).map((product) => {
                  const checked = selectedProducts.includes(product.id);
                  const Icon = product.icon;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        onToggleProduct(product.id);
                        setFormError('');
                      }}
                      aria-pressed={checked}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                        checked
                          ? 'border-[#4F46E5] bg-[#F4F5FF]'
                          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F8F9FB]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                            : 'border-[#D1D5DB] bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Icon className="h-3.5 w-3.5 text-[#4F46E5]" />
                          <span className="text-sm font-semibold text-[#111827]">
                            {product.title}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#4B5563] tabular-nums">{product.rate}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2-Column Input Grid */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="partner-company" className="block text-xs font-medium text-[#374151]">
                  Company
                </label>
                <input
                  ref={companyInputRef}
                  id="partner-company"
                  type="text"
                  value={company}
                  onChange={(e) => {
                    setCompany(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Your agency or business name"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                />
              </div>

              <div>
                <label htmlFor="partner-website" className="block text-xs font-medium text-[#374151]">
                  Website
                </label>
                <input
                  id="partner-website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://youragency.com"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                />
              </div>

              <div>
                <label htmlFor="partner-country" className="block text-xs font-medium text-[#374151]">
                  Country
                </label>
                <select
                  id="partner-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="partner-channel" className="block text-xs font-medium text-[#374151]">
                  How will you sell?
                </label>
                <select
                  id="partner-channel"
                  value={sellChannel}
                  onChange={(e) => setSellChannel(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                >
                  {SELL_CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 lg:col-span-1">
                <label htmlFor="partner-whatsapp" className="block text-xs font-medium text-[#374151]">
                  WhatsApp
                </label>
                <input
                  id="partner-whatsapp"
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => {
                    setWhatsapp(e.target.value);
                    setFormError('');
                  }}
                  placeholder="+234 803 000 0000"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                />
              </div>
            </div>

            {formError && (
              <p className="rounded-lg bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]">
                {formError}
              </p>
            )}

            {/* Terms & Submit Footer */}
            <div className="flex flex-col gap-4 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#374151]">
                  <input
                    type="checkbox"
                    checked={termsAgreed}
                    onChange={(e) => {
                      setTermsAgreed(e.target.checked);
                      setFormError('');
                    }}
                    className="h-4 w-4 rounded border-[#D1D5DB] text-[#4F46E5] focus:ring-[#4F46E5]"
                  />
                  <span>
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={onOpenTerms}
                      className="font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline"
                    >
                      partner terms
                    </button>
                    .
                  </span>
                </label>
                <p className="text-xs text-[#6B7280]">We reply within 2 working days.</p>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-[#4F46E5] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
              >
                Send application
              </button>
            </div>
          </form>
        )}
      </section>

      {/* E. Two-Track Partner Split */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-6">
          <div>
            <p className="text-xs font-semibold text-[#4F46E5]">Track 01 · Client Billing</p>
            <h3 className="mt-1.5 text-base font-semibold text-[#111827]">
              Wholesale Reseller
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
              Buy at 30% off, bill clients yourself. Ideal for web agencies, MSPs, and developers
              who manage client domains and package business email into retainers.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#F3F4F6] flex items-center justify-between">
            <span className="text-xs text-[#6B7280]">Requires 2-minute application</span>
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] whitespace-nowrap"
            >
              {submittedApplication ? 'View submitted application' : 'Apply above'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-6">
          <div>
            <p className="text-xs font-semibold text-[#6B7280]">Track 02 · Hands-Off Payouts</p>
            <h3 className="mt-1.5 text-base font-semibold text-[#111827]">
              Referral Partner
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
              Share your link, earn automatically with no approval. Mailyte bills the customer
              directly and credits your referral payout balance on the 1st of each month.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#F3F4F6] flex items-center justify-between">
            <span className="text-xs text-[#6B7280]">Ready immediately · No approval</span>
            <button
              type="button"
              onClick={onNavigateReferrals}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3.5 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#C7D2FE] hover:bg-[#F4F5FF] hover:text-[#4338CA] transition-colors whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5 text-[#4F46E5]" />
              Open Referrals
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
