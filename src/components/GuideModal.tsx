import React, { useEffect, useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { GuideDoc, SETUP_GUIDES } from '../data/partnerData';

interface GuideModalProps {
  activeGuideId: GuideDoc['id'] | null;
  onClose: () => void;
  onSelectGuide: (id: GuideDoc['id']) => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({
  activeGuideId,
  onClose,
  onSelectGuide,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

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

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <p className="text-xs font-medium text-[#4F46E5]">
              Help &amp; Docs · {activeGuide.readTime}
            </p>
            <h2 id="guide-modal-title" className="mt-1 text-lg font-semibold text-[#111827]">
              {activeGuide.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F8F9FB] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Guide Switcher Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#E5E7EB] bg-[#F8F9FB] px-6 py-3">
          {SETUP_GUIDES.map((guide) => {
            const isSelected = guide.id === activeGuide.id;
            return (
              <button
                key={guide.id}
                type="button"
                onClick={() => onSelectGuide(guide.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-white text-[#111827] border border-[#E5E7EB] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {guide.id === 'domain-dns'
                  ? 'Domain & DNS'
                  : guide.id === 'wallet-billing'
                  ? 'Wallet & Billing'
                  : 'API & Webhooks'}
              </button>
            );
          })}
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-6 py-5 space-y-5">
          <p className="text-sm leading-relaxed text-[#4B5563]">{activeGuide.summary}</p>

          <div className="space-y-4">
            {activeGuide.steps.map((step) => (
              <div
                key={step.heading}
                className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] p-4"
              >
                <h3 className="text-sm font-semibold text-[#111827]">{step.heading}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">{step.detail}</p>
                {step.code && (
                  <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-white p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6B7280]">Example snippet</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(step.code!)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] px-2 py-1 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-3 w-3 text-[#059669]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#111827]">
                      {step.code}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-[#E5E7EB] bg-[#F8F9FB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-medium text-white hover:bg-[#4338CA] transition-colors"
          >
            Back to Partners
          </button>
        </div>
      </div>
    </div>
  );
};
