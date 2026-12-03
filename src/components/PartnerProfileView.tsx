import React from 'react';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { SubmittedApplication } from './ApplyToResellView';
import { PayoutBankAccount } from './BankAccountModal';

interface PartnerProfileViewProps {
  submittedApplication: SubmittedApplication | null;
  bankAccount: PayoutBankAccount | null;
  onNavigateOverview: () => void;
  onNavigateReferrals: () => void;
  onOpenBankModal: () => void;
}

export const PartnerProfileView: React.FC<PartnerProfileViewProps> = ({
  submittedApplication,
  bankAccount,
  onNavigateOverview,
  onNavigateReferrals,
  onOpenBankModal,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Partner Profile</h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Manage your Bunky Rabbit wholesale reseller application status and referral payout settings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#6B7280]">Wholesale Reseller Track</p>
              <h2 className="mt-1 text-base font-semibold text-[#111827]">
                30% Wholesale Discount
              </h2>
            </div>
            {submittedApplication ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-0.5 text-xs font-medium text-[#374151]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                Submitted
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-0.5 text-xs font-medium text-[#4B5563]">
                <Clock className="h-3.5 w-3.5 text-[#6B7280]" />
                Not applied yet
              </span>
            )}
          </div>

          {submittedApplication ? (
            <dl className="space-y-2 border-t border-[#E5E7EB] pt-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B7280]">Company</dt>
                <dd className="font-medium text-[#111827]">{submittedApplication.company}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B7280]">Products</dt>
                <dd className="font-medium text-[#111827]">
                  {submittedApplication.products.join(', ')}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B7280]">Country</dt>
                <dd className="font-medium text-[#111827]">{submittedApplication.country}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B7280]">WhatsApp</dt>
                <dd className="font-medium text-[#111827] tabular-nums">
                  {submittedApplication.whatsapp && submittedApplication.whatsapp !== '+234'
                    ? submittedApplication.whatsapp
                    : 'Not provided'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-[#4B5563]">
              Submit the 2-minute application on the Overview tab to unlock wholesale Naira billing
              for Mailboxes, Sending, and Marketing.
            </p>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={onNavigateOverview}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3830a3] hover:text-[#2E278B]"
            >
              {submittedApplication ? 'View application on Overview' : 'Complete reseller application'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#6B7280]">Referral Payout Destination</p>
              <h2 className="mt-1 text-base font-semibold text-[#111827]">
                Bank Account (Naira)
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenBankModal}
              className="text-xs font-semibold text-[#3830a3] hover:text-[#2E278B]"
            >
              {bankAccount ? 'Change' : 'Add bank'}
            </button>
          </div>

          {bankAccount ? (
            <dl className="space-y-2 border-t border-[#E5E7EB] pt-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B7280]">Bank</dt>
                <dd className="font-medium text-[#111827]">{bankAccount.bankName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B7280]">Account number</dt>
                <dd className="font-mono font-medium text-[#111827] tabular-nums">
                  {bankAccount.accountNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B7280]">Account name</dt>
                <dd className="font-medium text-[#111827]">{bankAccount.accountName}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-[#4B5563]">
              No payout bank account saved yet. Add a Nigerian bank account to withdraw referral
              earnings on the 1st of the month.
            </p>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={onNavigateReferrals}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3830a3] hover:text-[#2E278B]"
            >
              Manage referrals &amp; link
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
