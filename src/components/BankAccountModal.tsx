import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, ChevronDown, Search, Check, Trash2 } from 'lucide-react';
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
  onRemove?: () => void;
}

export const BankAccountModal: React.FC<BankAccountModalProps> = ({
  isOpen,
  onClose,
  existingAccount,
  onSave,
  onRemove,
}) => {
  const [bankName, setBankName] = useState(existingAccount?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(existingAccount?.accountNumber || '');
  const [accountName, setAccountName] = useState(existingAccount?.accountName || '');
  const [bankDropdownOpen, setBankDropdownOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setBankName(existingAccount?.bankName || '');
      setAccountNumber(existingAccount?.accountNumber || '');
      setAccountName(existingAccount?.accountName || '');
      setBankDropdownOpen(false);
      setBankSearch('');
      setConfirmRemove(false);
      setError('');
    }
  }, [isOpen, existingAccount]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (bankDropdownOpen) {
          setBankDropdownOpen(false);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, bankDropdownOpen, onClose]);

  useEffect(() => {
    if (!bankDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBankDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [bankDropdownOpen]);

  useEffect(() => {
    if (bankDropdownOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    }
  }, [bankDropdownOpen]);

  const filteredBanks = useMemo(() => {
    const query = bankSearch.trim().toLowerCase();
    if (!query) return NIGERIAN_BANKS;
    return NIGERIAN_BANKS.filter((bank) => bank.toLowerCase().includes(query));
  }, [bankSearch]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim()) {
      setError('Select a bank.');
      return;
    }
    const cleaned = accountNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setError('Enter a valid 10-digit account number.');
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
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E5E7EB] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h2 id="bank-drawer-title" className="text-lg font-semibold text-[#111827]">
              {existingAccount ? 'Change bank account' : 'Add a bank account'}
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">Payouts go to this account.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F9FAFB] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between overflow-y-auto px-6 pb-6">
          <div className="space-y-4">
            {/* Searchable Scrollable Bank Combobox */}
            <div ref={dropdownRef} className="relative">
              <label htmlFor="payout-bank-trigger" className="block text-xs font-medium text-[#111827]">
                Bank
              </label>
              <button
                id="payout-bank-trigger"
                type="button"
                aria-expanded={bankDropdownOpen}
                aria-haspopup="listbox"
                onClick={() => setBankDropdownOpen((prev) => !prev)}
                className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-left text-sm text-[#111827] hover:border-[#D1D5DB] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
              >
                <span className={bankName ? 'text-[#111827]' : 'text-[#9CA3AF]'}>
                  {bankName || 'Select a Nigerian bank'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                    bankDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {bankDropdownOpen && (
                <div className="absolute left-0 right-0 z-20 mt-1.5 rounded-lg border border-[#E5E7EB] bg-white shadow-lg overflow-hidden">
                  <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] p-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={bankSearch}
                        onChange={(e) => setBankSearch(e.target.value)}
                        placeholder="Search banks (e.g. OPay, GTBank, Kuda)"
                        className="w-full rounded-md border border-[#E5E7EB] bg-white py-1.5 pl-8 pr-3 text-xs text-[#111827] placeholder-[#9CA3AF] focus:border-[#3830a3] focus:outline-none"
                      />
                    </div>
                  </div>

                  <ul
                    role="listbox"
                    aria-label="Nigerian banks"
                    className="max-h-56 overflow-y-auto py-1 divide-y divide-[#F9FAFB]"
                  >
                    {filteredBanks.length > 0 ? (
                      filteredBanks.map((bank) => {
                        const isSelected = bank === bankName;
                        return (
                          <li key={bank} role="option" aria-selected={isSelected}>
                            <button
                              type="button"
                              onClick={() => {
                                setBankName(bank);
                                setBankDropdownOpen(false);
                                setBankSearch('');
                                setError('');
                              }}
                              className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors ${
                                isSelected
                                  ? 'bg-[#F4F3FB] font-semibold text-[#3830a3]'
                                  : 'text-[#111827] hover:bg-[#F9FAFB]'
                              }`}
                            >
                              <span>{bank}</span>
                              {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#3830a3]" />}
                            </button>
                          </li>
                        );
                      })
                    ) : (
                      <li className="px-3.5 py-4 text-center text-xs text-[#6B7280]">
                        No bank matches &ldquo;{bankSearch}&rdquo;.
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="payout-account-number" className="block text-xs font-medium text-[#111827]">
                Account number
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
                placeholder="4879374285"
                className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] placeholder-[#9CA3AF] tabular-nums focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
              />
            </div>

            <div>
              <label htmlFor="payout-account-name" className="block text-xs font-medium text-[#111827]">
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
                placeholder="Account holder name"
                className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder-[#9CA3AF] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]">
                {error}
              </p>
            )}

            {/* Primary Save / Cancel row matching staging placement */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="rounded-lg bg-[#3830a3] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors"
              >
                Save
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-3 py-2.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Remove Saved Bank Account Option */}
          {existingAccount && onRemove && (
            <div className="mt-8 border-t border-[#E5E7EB] pt-5">
              {!confirmRemove ? (
                <button
                  type="button"
                  onClick={() => setConfirmRemove(true)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#DC2626] hover:text-[#B91C1C] transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove bank account
                </button>
              ) : (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 space-y-2.5">
                  <p className="text-xs font-medium text-[#991B1B]">
                    Remove {existingAccount.bankName} (••••{existingAccount.accountNumber.slice(-4)})?
                  </p>
                  <p className="text-xs text-[#B91C1C]">
                    Any unpaid referral earnings will remain in your balance until you add a new account.
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onRemove();
                        onClose();
                      }}
                      className="rounded-md bg-[#DC2626] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C] transition-colors"
                    >
                      Confirm remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(false)}
                      className="rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#F9FAFB] transition-colors"
                    >
                      Keep
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
