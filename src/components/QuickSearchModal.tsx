import React, { useEffect, useMemo, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { ALL_PRICES, SETUP_GUIDES, formatNaira, GuideDoc } from '../data/partnerData';

import { PartnerTab } from './DashboardShell';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPrices: () => void;
  onOpenGuide: (id: GuideDoc['id']) => void;
  onNavigateTab: (tab: PartnerTab) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  isOpen,
  onClose,
  onOpenPrices,
  onOpenGuide,
  onNavigateTab,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const matchedPrices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_PRICES.slice(0, 4);
    return ALL_PRICES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.unitLabel.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const matchedGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SETUP_GUIDES;
    return SETUP_GUIDES.filter(
      (g) => g.drawerTitle.toLowerCase().includes(q) || g.intro.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#111827]/40 px-4 pt-20 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#6B7280]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search wholesale prices, setup guides, or partner pages..."
            className="flex-1 bg-transparent text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          <div>
            <p className="px-2 pb-1.5 text-xs font-medium text-[#6B7280]">Quick navigation</p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  onNavigateTab('overview');
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#111827] hover:bg-[#F4F3FB]"
              >
                <span>Partners · Overview</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateTab('apply');
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#111827] hover:bg-[#F4F3FB]"
              >
                <span>Partners · Apply to resell</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateTab('customers');
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#111827] hover:bg-[#F4F3FB]"
              >
                <span>Partners · Customers &amp; Domains</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateTab('wallet');
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#111827] hover:bg-[#F4F3FB]"
              >
                <span>Partners · Naira Wallet &amp; Top-up</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateTab('referrals');
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#111827] hover:bg-[#F4F3FB]"
              >
                <span>Partners · Referrals &amp; Bank Payouts</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPrices();
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#111827] hover:bg-[#F4F3FB]"
              >
                <span>View all 165 wholesale prices (30% off)</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" />
              </button>
            </div>
          </div>

          {matchedGuides.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-[#6B7280]">Setup guides</p>
              <div className="space-y-1">
                {matchedGuides.map((guide) => (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGuide(guide.id);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-[#111827] hover:bg-[#F4F3FB]"
                  >
                    <span className="truncate">{guide.drawerTitle}</span>
                    <span className="ml-2 shrink-0 text-xs text-[#6B7280]">Guide</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedPrices.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-xs font-medium text-[#6B7280]">Wholesale plans</p>
              <div className="space-y-1">
                {matchedPrices.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPrices();
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#F4F3FB]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#111827]">{item.name}</p>
                      <p className="truncate text-xs text-[#6B7280]">
                        {item.category} · {item.unitLabel}
                      </p>
                    </div>
                    <span className="ml-3 shrink-0 text-xs font-semibold text-[#3830a3] tabular-nums">
                      {formatNaira(item.partnerPrice)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
