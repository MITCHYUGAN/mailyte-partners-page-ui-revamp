import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  Globe,
  HelpCircle,
  Wallet,
} from 'lucide-react';
import { COUNTRIES, GuideDoc, PriceCategory, SELL_CHANNELS } from '../data/partnerData';

export interface SubmittedApplication {
  company: string;
  website: string;
  country: string;
  sellChannel: string;
  whatsapp: string;
  products: PriceCategory[];
  submittedDate: string;
}

interface ApplyToResellViewProps {
  selectedProducts: PriceCategory[];
  onToggleProduct: (product: PriceCategory) => void;
  onSetProducts: (products: PriceCategory[]) => void;
  onOpenAllPrices: () => void;
  onOpenTerms: () => void;
  onOpenGuide: (guideId: GuideDoc['id']) => void;
  onCancel: () => void;
  existingApplication: SubmittedApplication | null;
  onSubmitApplication: (app: SubmittedApplication, isUpdate: boolean) => void;
}

const WIZARD_STEPS = [
  {
    id: 1,
    title: 'Products',
    subtitle: 'What you will resell',
  },
  {
    id: 2,
    title: 'Business',
    subtitle: 'Company & channel',
  },
  {
    id: 3,
    title: 'Review',
    subtitle: 'Confirm & send',
  },
];

export const ApplyToResellView: React.FC<ApplyToResellViewProps> = ({
  selectedProducts,
  onToggleProduct,
  onSetProducts,
  onOpenAllPrices,
  onOpenTerms,
  onOpenGuide,
  onCancel,
  existingApplication,
  onSubmitApplication,
}) => {
  const isEditing = Boolean(existingApplication);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [company, setCompany] = useState(existingApplication?.company ?? 'Aug Jun');
  const [website, setWebsite] = useState(existingApplication?.website ?? '');
  const [country, setCountry] = useState(existingApplication?.country ?? 'Nigeria');
  const [sellChannel, setSellChannel] = useState(
    existingApplication?.sellChannel ?? SELL_CHANNELS[0]
  );
  const [whatsapp, setWhatsapp] = useState(existingApplication?.whatsapp ?? '');
  const [termsAgreed, setTermsAgreed] = useState(isEditing);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (existingApplication) {
      setCompany(existingApplication.company);
      setWebsite(existingApplication.website);
      setCountry(existingApplication.country);
      setSellChannel(existingApplication.sellChannel);
      setWhatsapp(existingApplication.whatsapp);
      setTermsAgreed(true);
      onSetProducts(existingApplication.products);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingApplication]);

  const handleNext = () => {
    setFormError('');
    if (step === 1) {
      if (selectedProducts.length === 0) {
        setFormError('Select at least one product to resell (Mailboxes, Sending, or Marketing).');
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!company.trim()) {
        setFormError('Enter your company or agency name.');
        return;
      }
      setStep(3);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProducts.length === 0) {
      setStep(1);
      setFormError('Select at least one product to resell.');
      return;
    }
    if (!company.trim()) {
      setStep(2);
      setFormError('Enter your company or agency name.');
      return;
    }
    if (!termsAgreed) {
      setFormError('Please agree to the partner terms before continuing.');
      return;
    }

    setFormError('');
    onSubmitApplication(
      {
        company: company.trim(),
        website: website.trim(),
        country,
        sellChannel,
        whatsapp: whatsapp.trim(),
        products: selectedProducts,
        submittedDate: existingApplication?.submittedDate ?? '1 December',
      },
      isEditing
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            {isEditing ? 'Edit your application' : 'Apply to resell'}
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            {isEditing
              ? 'Update your details below.'
              : '30% off Mailboxes, Sending, and Marketing. ₦0 due today.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 self-start text-xs font-medium text-[#6B7280] hover:text-[#111827] whitespace-nowrap sm:self-auto"
        >
          Exit
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 3-Column Guided Wizard */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Step Rail */}
        <aside className="lg:col-span-3 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <p className="text-xs font-semibold text-[#111827]">Steps</p>

          <ol className="mt-4 space-y-2">
            {WIZARD_STEPS.map((item) => {
              const isDone = step > item.id;
              const isCurrent = step === item.id;
              const canJump = isEditing || item.id <= step;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => {
                      if (canJump) {
                        setFormError('');
                        setStep(item.id as 1 | 2 | 3);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition-colors ${
                      isCurrent
                        ? 'border border-[#3830a3] bg-[#F4F3FB]'
                        : canJump
                        ? 'border border-transparent hover:bg-[#F9FAFB]'
                        : 'border border-transparent opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                        isDone
                          ? 'bg-[#3830a3] text-white'
                          : isCurrent
                          ? 'border-[1.5px] border-[#3830a3] bg-white text-[#3830a3]'
                          : 'border border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280]'
                      }`}
                    >
                      {isDone ? <Check className="h-3 w-3" /> : item.id}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold ${
                          isCurrent ? 'text-[#3830a3]' : 'text-[#111827]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[13px] text-[#6B7280]">{item.subtitle}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Center Focused Step Card */}
        <section
          data-tour="apply-wizard"
          className="lg:col-span-6 rounded-xl border border-[#E5E7EB] bg-white p-6"
        >
          <form onSubmit={handleFormSubmit} className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#6B7280]">Step 1 of 3</p>
                  <h2 className="mt-1 text-base font-semibold text-[#111827]">
                    Pick products to resell
                  </h2>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Select one or more. You can change or bundle later.
                  </p>
                </div>

                <div className="space-y-3">
                  {(
                    [
                      {
                        id: 'Mailboxes' as PriceCategory,
                        title: 'Mailboxes',
                        dotColor: 'bg-[#3830a3]',
                        rate: 'from ₦714 / mailbox',
                        detail: 'Custom-domain company inboxes and webmail.',
                      },
                      {
                        id: 'Sending' as PriceCategory,
                        title: 'Sending',
                        dotColor: 'bg-[#2563EB]',
                        rate: 'from ₦3,185 / 25k emails',
                        detail: 'Transactional SMTP & email APIs.',
                      },
                      {
                        id: 'Marketing' as PriceCategory,
                        title: 'Marketing',
                        dotColor: 'bg-[#DC2626]',
                        rate: 'from ₦2,030 / 1k emails',
                        detail: 'Newsletters and audience campaigns.',
                      },
                    ]
                  ).map((product) => {
                    const checked = selectedProducts.includes(product.id);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          onToggleProduct(product.id);
                          setFormError('');
                        }}
                        aria-pressed={checked}
                        className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                          checked
                            ? 'border-[1.5px] border-[#3830a3] bg-white'
                            : 'border-[#E5E7EB] bg-white hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'border-[#3830a3] bg-[#3830a3] text-white'
                              : 'border-[#D1D5DB] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#111827]">
                              <span className={`h-2 w-2 rounded-full ${product.dotColor}`} />
                              {product.title}
                            </span>
                            <span className="text-xs font-medium text-[#111827] tabular-nums">
                              {product.rate}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#6B7280]">{product.detail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onOpenAllPrices}
                  className="text-xs font-medium text-[#3830a3] hover:underline"
                >
                  View all 165 prices
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#6B7280]">Step 2 of 3</p>
                  <h2 className="mt-1 text-base font-semibold text-[#111827]">
                    Your business
                  </h2>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Company, country, and how you sell. Website and WhatsApp are optional.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apply-company"
                      className="block text-xs font-medium text-[#374151]"
                    >
                      Company or agency name
                    </label>
                    <input
                      id="apply-company"
                      type="text"
                      value={company}
                      onChange={(e) => {
                        setCompany(e.target.value);
                        setFormError('');
                      }}
                      className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="apply-country"
                      className="block text-xs font-medium text-[#374151]"
                    >
                      Country
                    </label>
                    <select
                      id="apply-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/10"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="apply-channel" className="block text-xs font-medium text-[#374151]">
                    How will you add &amp; manage clients?
                  </label>
                  <select
                    id="apply-channel"
                    value={sellChannel}
                    onChange={(e) => setSellChannel(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/10"
                  >
                    {SELL_CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apply-website"
                      className="block text-xs font-medium text-[#374151]"
                    >
                      Website <span className="font-normal text-[#9CA3AF]">(optional)</span>
                    </label>
                    <input
                      id="apply-website"
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourcompany.com"
                      className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="apply-whatsapp"
                      className="block text-xs font-medium text-[#374151]"
                    >
                      WhatsApp <span className="font-normal text-[#9CA3AF]">(optional)</span>
                    </label>
                    <input
                      id="apply-whatsapp"
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(e.target.value);
                        setFormError('');
                      }}
                      placeholder="+234"
                      className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] tabular-nums placeholder:text-[#9CA3AF] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/10"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-medium text-[#6B7280]">Step 3 of 3</p>
                  <h2 className="mt-1 text-base font-semibold text-[#111827]">
                    Review &amp; send
                  </h2>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Once approved, you can test customer setup before funding your wallet.
                  </p>
                </div>

                <div className="divide-y divide-[#F3F4F6] rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">Products selected</span>
                    <span className="font-semibold text-[#111827]">
                      {selectedProducts.join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">Company</span>
                    <span className="font-semibold text-[#111827]">
                      {company} · {country}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">Provisioning method</span>
                    <span className="font-medium text-[#111827]">{sellChannel}</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">Website / WhatsApp</span>
                    <span className="text-[#4B5563]">
                      {[website.trim() || 'No website', whatsapp.trim() || 'No WhatsApp'].join(
                        ' · '
                      )}
                    </span>
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#374151]">
                  <input
                    type="checkbox"
                    checked={termsAgreed}
                    onChange={(e) => {
                      setTermsAgreed(e.target.checked);
                      setFormError('');
                    }}
                    className="h-4 w-4 rounded border-[#D1D5DB] text-[#3830a3] focus:ring-[#3830a3]"
                  />
                  <span>
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={onOpenTerms}
                      className="font-medium text-[#3830a3] hover:underline"
                    >
                      partner terms
                    </button>
                    .
                  </span>
                </label>
              </div>
            )}

            {formError && (
              <p className="rounded-lg bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]">
                {formError}
              </p>
            )}

            {/* Step Footer Navigation */}
            <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-5">
              {step === 1 ? (
                <button
                  type="button"
                  onClick={onCancel}
                  className="text-xs font-medium text-[#6B7280] hover:text-[#111827]"
                >
                  Never mind
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setStep((s) => (s === 3 ? 2 : 1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors whitespace-nowrap"
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    termsAgreed
                      ? 'bg-[#3830a3] text-white hover:bg-[#2E278B]'
                      : 'bg-[#E5E7EB] text-[#6B7280]'
                  }`}
                >
                  {isEditing ? 'Save changes' : 'Send application'}
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Right Contextual Helper Panel */}
        <aside className="lg:col-span-3 rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
            <HelpCircle className="h-4 w-4 text-[#3830a3]" />
            {step === 1
              ? 'Which should I pick?'
              : step === 2
              ? 'Why we ask this'
              : 'What happens next'}
          </div>

          {step === 1 && (
            <div className="space-y-2.5 text-xs leading-relaxed text-[#6B7280]">
              <p>
                <span className="font-semibold text-[#111827]">Mailboxes</span> fits agencies
                managing client email like <span className="font-mono">team@client.com</span>.
              </p>
              <p>
                <span className="font-semibold text-[#111827]">Sending &amp; Marketing</span> fit
                apps and newsletters. Bundle all three anytime.
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2.5 text-xs leading-relaxed text-[#6B7280]">
              <p>
                Start <span className="font-semibold text-[#111827]">by hand</span> and add API
                automation later.
              </p>
              <p>No website yet? Leave it blank.</p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2.5 text-xs leading-relaxed text-[#6B7280]">
              <p>
                After approval, add a test customer and domain first—before paying anything.
              </p>
              <p className="font-medium text-[#059669]">
                ₦0 due today. Referral link works now.
              </p>
            </div>
          )}

          {/* Setup Guides (moved here from Overview) */}
          <div className="border-t border-[#E5E7EB] pt-4 space-y-2">
            <p className="text-xs font-semibold text-[#111827]">Setup guides</p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onOpenGuide('domain-dns')}
                className="flex w-full items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-left text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors"
              >
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#3830a3]" />
                <span className="truncate">Client domains &amp; DNS</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenGuide('wallet-billing')}
                className="flex w-full items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-left text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors"
              >
                <Wallet className="h-3.5 w-3.5 shrink-0 text-[#3830a3]" />
                <span className="truncate">Wallet &amp; renewals</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenGuide('api-webhooks')}
                className="flex w-full items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-left text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors"
              >
                <Code2 className="h-3.5 w-3.5 shrink-0 text-[#3830a3]" />
                <span className="truncate">API keys &amp; webhooks</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
