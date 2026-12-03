import React, { useEffect, useState } from 'react';
import { X, Building2 } from 'lucide-react';
import { NIGERIAN_BANKS } from '../data/partnerData';

export interface PayoutBankAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

interface BankAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingAccount: PayoutBankAccount | null;
  onSave: (account: PayoutBankAccount) => void;
}

export const BankAccountModal: React.FC<BankAccountModalProps> = ({
  isOpen,
  onClose,
  existingAccount,
  onSave,
}) => {
  const [bankName, setBankName] = useState(existingAccount?.bankName || NIGERIAN_BANKS[0]);
  const [accountNumber, setAccountNumber] = useState(existingAccount?.accountNumber || '');
  const [accountName, setAccountName] = useState(existingAccount?.accountName || 'Bunky Rabbit Ltd');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBankName(existingAccount?.bankName || NIGERIAN_BANKS[0]);
      setAccountNumber(existingAccount?.accountNumber || '');
      setAccountName(existingAccount?.accountName || 'Bunky Rabbit Ltd');
      setError('');
    }
  }, [isOpen, existingAccount]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = accountNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setError('Enter a valid 10-digit NUBAN account number.');
      return;
    }
    if (!accountName.trim()) {
      setError('Enter the account holder name.');
      return;
    }
    onSave({
      bankName,
      accountNumber: cleaned,
      accountName: accountName.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F3FB] text-[#3830a3]">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2 id="bank-modal-title" className="text-base font-semibold text-[#111827]">
                {existingAccount ? 'Update payout bank account' : 'Add payout bank account'}
              </h2>
              <p className="text-xs text-[#6B7280]">
                Referral payouts settle in Naira on the 1st of each month.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F9FAFB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="payout-bank" className="block text-xs font-medium text-[#374151]">
              Bank name
            </label>
            <select
              id="payout-bank"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
            >
              {NIGERIAN_BANKS.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="payout-account-number" className="block text-xs font-medium text-[#374151]">
              Account number (10-digit NUBAN)
            </label>
            <input
              id="payout-account-number"
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={accountNumber}
              onChange={(e) => {
                setAccountNumber(e.target.value.replace(/\D/g, ''));
                setError('');
              }}
              placeholder="0123456789"
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 font-mono text-sm text-[#111827] tabular-nums focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
            />
          </div>

          <div>
            <label htmlFor="payout-account-name" className="block text-xs font-medium text-[#374151]">
              Account name
            </label>
            <input
              id="payout-account-name"
              type="text"
              value={accountName}
              onChange={(e) => {
                setAccountName(e.target.value);
                setError('');
              }}
              placeholder="Bunky Rabbit Ltd"
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#4B5563] hover:bg-[#F9FAFB]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors"
            >
              Save bank account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
