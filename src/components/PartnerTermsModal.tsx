import React, { useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';

interface PartnerTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

const PARTNER_TERMS_SECTIONS = [
  {
    id: 'wholesale-discount',
    title: '1. Wholesale discount & pricing',
    body: 'Approved partners receive 30% off Mailyte’s published Naira list prices across Mailboxes, Sending, and Marketing plans. There is no monthly minimum spend or forced volume tier.',
  },
  {
    id: 'client-billing',
    title: '2. Client billing & ownership',
    body: 'You set your own retail prices, package bundles, and billing cycles directly with your clients outside Mailyte. You remain responsible for customer support, invoicing, and collecting payment from your clients.',
  },
  {
    id: 'wallet-renewals',
    title: '3. Partner wallet, proration & renewals',
    body: 'Mid-month customer creations and upgrades are prorated for the remaining days of the month from your wallet. Active client subscriptions renew automatically on the 1st of each month. If your wallet balance reaches zero, we send a payment link and allow a 7-day grace window before pausing mail.',
  },
  {
    id: 'domains-dns',
    title: '4. Client domains & DNS verification',
    body: 'Each live customer workspace requires domain verification (MX, SPF, DKIM, and DMARC records published at the registrar). You may configure test customers, domains, and mailboxes ahead of funding, then pay to verify DNS and go live.',
  },
  {
    id: 'acceptable-use',
    title: '5. Acceptable use, sending & deliverability',
    body: 'All client campaigns and transactional mail must follow Mailyte’s anti-spam standards: opted-in recipients only, working one-click unsubscribe headers on marketing mail, and accurate sender identities. Shared IP reputation is monitored; spam or phishing activity may lead to immediate workspace suspension.',
  },
  {
    id: 'data-open-source',
    title: '6. Data ownership & open-source core',
    body: 'You and your clients retain ownership of all mailbox, contact, and message data stored in hosted workspaces. These terms apply to Mailyte’s hosted partner platform; self-hosted community deployments remain governed by the AGPL-3.0 licence.',
  },
  {
    id: 'suspension-cancellation',
    title: '7. Suspension, removal & cancellation',
    body: 'You can suspend a customer workspace at any time to pause mail and halt monthly billing without deleting data. Removing a customer stops billing immediately and schedules mailbox deletion after 30 days.',
  },
  {
    id: 'governing-law',
    title: '8. Changes, governing law & contact',
    body: 'We notify approved partners ahead of material pricing or terms changes. These terms are governed by the laws of the Federal Republic of Nigeria. Questions: support@mailyte.com.',
  },
];

export const PartnerTermsModal: React.FC<PartnerTermsModalProps> = ({
  isOpen,
  onClose,
  onAccept,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-terms-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[560px] flex-col border-l border-[#E5E7EB] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <p className="text-xs font-medium text-[#3830a3]">Legal · Partner &amp; Service Terms</p>
            <h2 id="partner-terms-title" className="mt-0.5 text-lg font-semibold text-[#111827]">
              Mailyte Reseller Partner Terms
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">Last updated: 1 October 2026</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close partner terms drawer"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:border-[#3830a3] hover:text-[#3830a3] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="rounded-xl border border-[#DFDCF6] bg-[#F5F4FB] p-4 flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3830a3]" />
            <p className="text-xs leading-relaxed text-[#374151]">
              These terms govern your Mailyte Partner account and every client workspace you create
              under Track 1 (Wholesale Reseller). If you are running Mailyte’s open-source community
              edition yourself, the AGPL-3.0 licence applies instead.
            </p>
          </div>

          <div className="space-y-4">
            {PARTNER_TERMS_SECTIONS.map((section) => (
              <div
                key={section.id}
                className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-1.5"
              >
                <h3 className="text-xs font-semibold text-[#111827]">{section.title}</h3>
                <p className="text-xs leading-relaxed text-[#4B5563]">{section.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept();
              onClose();
            }}
            className="rounded-lg bg-[#3830a3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2E278B] transition-colors"
          >
            Agree &amp; continue
          </button>
        </div>
      </div>
    </div>
  );
};
