import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { GuideDoc, SETUP_GUIDES } from '../data/partnerData';

interface GuideDrawerProps {
  activeGuideId: GuideDoc['id'] | null;
  onClose: () => void;
  onActionClick?: (message: string) => void;
}

export const GuideDrawer: React.FC<GuideDrawerProps> = ({
  activeGuideId,
  onClose,
  onActionClick,
}) => {
  useEffect(() => {
    if (!activeGuideId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeGuideId, onClose]);

  if (!activeGuideId) return null;

  const activeGuide = SETUP_GUIDES.find((g) => g.id === activeGuideId) ?? SETUP_GUIDES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-drawer-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-lg flex-col bg-white border-l border-[#E5E7EB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 id="guide-drawer-title" className="text-lg font-semibold text-[#111827]">
              {activeGuide.drawerTitle}
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">{activeGuide.drawerSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <p className="text-sm leading-relaxed text-[#4B5563]">{activeGuide.intro}</p>

          <div className="space-y-3">
            {activeGuide.steps.map((step) => (
              <div
                key={step.heading}
                className="rounded-xl border border-[#E5E7EB] bg-white p-4"
              >
                <h3 className="text-sm font-semibold text-[#111827]">{step.heading}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">{step.detail}</p>
              </div>
            ))}
          </div>

          {/* Highlights Grid */}
          <div className="pt-1">
            <h3 className="text-xs font-semibold text-[#111827]">{activeGuide.highlightsTitle}</h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activeGuide.highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3"
                >
                  <p className="text-xs font-semibold text-[#111827]">{item.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#374151] hover:bg-[#F3F4F6] transition-colors"
          >
            Close
          </button>
          {activeGuide.secondaryActionLabel && (
            <button
              type="button"
              onClick={() => {
                onActionClick?.(`${activeGuide.secondaryActionLabel} opens in Help & Docs.`);
                onClose();
              }}
              className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-medium text-[#111827] hover:bg-[#F3F4F6] transition-colors"
            >
              {activeGuide.secondaryActionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onActionClick?.(`${activeGuide.primaryActionLabel} opens in the main workspace.`);
              onClose();
            }}
            className="rounded-lg bg-[#3830a3] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2E278B] transition-colors"
          >
            {activeGuide.primaryActionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
