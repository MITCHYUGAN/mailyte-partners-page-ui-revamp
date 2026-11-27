import React from 'react';
import { X } from 'lucide-react';

interface PartnerTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

export const PartnerTermsModal: React.FC<PartnerTermsModalProps> = ({
  isOpen,
  onClose,
  onAccept,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-terms-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2 id="partner-terms-title" className="text-base font-semibold text-[#111827]">
            Mailyte Reseller Partner Terms
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close partner terms"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F8F9FB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-5 space-y-3 text-sm leading-relaxed text-[#4B5563]">
          <p>
            <strong className="text-[#111827]">1. Wholesale Discount:</strong> Approved partners
            receive a flat 30% discount off Mailyte’s published Naira list prices for Mailboxes,
            Sending, and Marketing plans.
          </p>
          <p>
            <strong className="text-[#111827]">2. Independent Client Pricing:</strong> You determine
            the retail price, bundling, and billing cadence charged to your own clients outside
            Mailyte. No pricing approval is required.
          </p>
          <p>
            <strong className="text-[#111827]">3. Wallet &amp; Renewals:</strong> There is no
            monthly minimum spend. Active client resources renew on the 1st of each month from your
            funded Naira wallet.
          </p>
          <p>
            <strong className="text-[#111827]">4. Anti-Spam &amp; Sender Compliance:</strong>{' '}
            Partners are responsible for ensuring onboarded client domains comply with Mailyte’s
            acceptable use and anti-spam standards.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E7EB] bg-[#F8F9FB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#4B5563] hover:bg-[#F8F9FB]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onAccept();
              onClose();
            }}
            className="rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-medium text-white hover:bg-[#4338CA]"
          >
            Agree &amp; close
          </button>
        </div>
      </div>
    </div>
  );
};
