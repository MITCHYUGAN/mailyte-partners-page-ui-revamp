import React, { useEffect, useMemo, useState } from 'react';
import { X, Search, ArrowUpRight } from 'lucide-react';
import { ALL_PRICES, PriceCategory, PriceItem, formatNaira } from '../data/partnerData';

interface AllPricesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: 'All' | PriceCategory;
  onApplyWithCategory?: (category: PriceCategory) => void;
}

export const AllPricesDrawer: React.FC<AllPricesDrawerProps> = ({
  isOpen,
  onClose,
  initialCategory = 'All',
  onApplyWithCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | PriceCategory>(initialCategory);

  useEffect(() => {
    setActiveCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const counts = useMemo(() => {
    return {
      All: ALL_PRICES.length,
      Mailboxes: ALL_PRICES.filter((p) => p.category === 'Mailboxes').length,
      Sending: ALL_PRICES.filter((p) => p.category === 'Sending').length,
      Marketing: ALL_PRICES.filter((p) => p.category === 'Marketing').length,
    };
  }, []);

  const filteredPrices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_PRICES.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.unitLabel.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const groupedPrices = useMemo(() => {
    const groups: Record<PriceCategory, PriceItem[]> = {
      Mailboxes: [],
      Sending: [],
      Marketing: [],
    };
    filteredPrices.forEach((item) => {
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredPrices]);

  if (!isOpen) return null;

  const categories: Array<'All' | PriceCategory> = ['All', 'Mailboxes', 'Sending', 'Marketing'];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-prices-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-xl flex-col bg-white border-l border-[#E5E7EB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 id="all-prices-drawer-title" className="text-lg font-semibold text-[#111827]">
              All prices
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              {ALL_PRICES.length} wholesale rates at 30% off list price in Naira.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close all prices drawer"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3830a3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Category Controls */}
        <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plans, email volumes, or tiers..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-white py-2 pl-9 pr-9 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#3830a3] focus:outline-none focus:ring-2 focus:ring-[#3830a3]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white p-1">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#F4F3FB] text-[#3830a3] font-semibold'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {cat} ({counts[cat]})
                </button>
              );
            })}
          </div>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-12 border-b border-[#E5E7EB] bg-white px-6 py-2.5 text-xs font-medium text-[#6B7280]">
          <div className="col-span-6">Plan</div>
          <div className="col-span-3 text-right">List price</div>
          <div className="col-span-3 text-right">You pay (30% off)</div>
        </div>

        {/* Scrollable Price Rows */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {filteredPrices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="text-sm font-medium text-[#111827]">No matching plans found</p>
              <p className="mt-1 text-xs text-[#6B7280]">
                Try searching for &ldquo;Standard&rdquo;, &ldquo;Pro 25k&rdquo;, or &ldquo;Dedicated IP&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="mt-4 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            (['Mailboxes', 'Sending', 'Marketing'] as PriceCategory[]).map((category) => {
              const items = groupedPrices[category];
              if (items.length === 0) return null;
              return (
                <div key={category} className="mb-6 last:mb-2">
                  <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 py-2.5 backdrop-blur-xs border-b border-[#E5E7EB]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          category === 'Mailboxes'
                            ? 'bg-[#3830a3]'
                            : category === 'Sending'
                            ? 'bg-[#2563EB]'
                            : 'bg-[#DC2626]'
                        }`}
                      />
                      {category} · {items.length} plans
                    </span>
                    {onApplyWithCategory && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyWithCategory(category);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#3830a3] hover:text-[#2E278B]"
                      >
                        Add {category.toLowerCase()} to application
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-[#F3F4F6]">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-12 items-center gap-2 py-2.5 text-sm hover:bg-[#F9FAFB] -mx-2 px-2 rounded-md transition-colors"
                      >
                        <div className="col-span-6 min-w-0">
                          <p className="truncate font-medium text-[#111827]">{item.name}</p>
                          <p className="truncate text-xs text-[#6B7280]">{item.unitLabel}</p>
                        </div>
                        <div className="col-span-3 text-right text-xs text-[#6B7280] tabular-nums">
                          {formatNaira(item.listPrice)}
                        </div>
                        <div className="col-span-3 text-right text-sm font-semibold text-[#111827] tabular-nums">
                          {formatNaira(item.partnerPrice)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
          <p className="text-xs text-[#4B5563]">
            Showing {filteredPrices.length} of {ALL_PRICES.length} wholesale prices · Charged only on active seats/plans
          </p>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 whitespace-nowrap rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-medium text-white hover:bg-[#2E278B] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
