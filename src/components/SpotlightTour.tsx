import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

export interface TourStep {
  targetSelector: string;
  title: string;
  description: string;
  onEnter?: () => void;
  finishLabel?: string;
}

interface SpotlightTourProps {
  isOpen: boolean;
  steps: TourStep[];
  onClose: () => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const SpotlightTour: React.FC<SpotlightTourProps> = ({ isOpen, steps, onClose }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);

  const currentStep = steps[stepIdx];

  const measureRect = useCallback(() => {
    if (!currentStep) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(currentStep.targetSelector) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setTargetRect(null);
      return;
    }
    setTargetRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
  }, [currentStep]);

  // Reset step index when tour opens/closes
  useEffect(() => {
    if (!isOpen) {
      setStepIdx(0);
      setTargetRect(null);
    }
  }, [isOpen]);

  // Navigate & scroll target into view once per step change, then track measurements cleanly
  useEffect(() => {
    if (!isOpen || !currentStep) return;

    currentStep.onEnter?.();

    let cancelled = false;
    let rafId = 0;

    const scrollAndMeasure = (attempt = 0) => {
      if (cancelled) return;
      const el = document.querySelector(currentStep.targetSelector) as HTMLElement | null;
      if (!el) {
        if (attempt < 14) {
          setTimeout(() => scrollAndMeasure(attempt + 1), 50);
        } else {
          setTargetRect(null);
        }
        return;
      }

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const isComfortablyVisible = rect.top >= 72 && rect.bottom <= vh - 24;

      if (!isComfortablyVisible) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }

      measureRect();

      let frames = 0;
      const trackFrames = () => {
        if (cancelled) return;
        measureRect();
        frames += 1;
        if (frames < 28) {
          rafId = requestAnimationFrame(trackFrames);
        }
      };
      rafId = requestAnimationFrame(trackFrames);
    };

    const startTimer = setTimeout(() => scrollAndMeasure(0), 60);
    window.addEventListener('resize', measureRect);
    window.addEventListener('scroll', measureRect, true);

    return () => {
      cancelled = true;
      clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureRect);
      window.removeEventListener('scroll', measureRect, true);
    };
  }, [isOpen, stepIdx, currentStep, measureRect]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      }
      if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, steps.length]);

  if (!isOpen || steps.length === 0 || !currentStep) return null;

  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;

  // Compute non-overlapping popover coordinates around the spotlighted element
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const popoverWidth = Math.min(368, viewportWidth - 32);
  const estimatedHeight = 220;

  let popoverTop = Math.max(80, Math.round((viewportHeight - estimatedHeight) / 2));
  let popoverLeft = Math.max(16, Math.round((viewportWidth - popoverWidth) / 2));

  if (targetRect) {
    const spaceBelow = viewportHeight - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;
    const spaceRight = viewportWidth - (targetRect.left + targetRect.width);
    const spaceLeft = targetRect.left;

    if (spaceBelow >= estimatedHeight + 20) {
      popoverTop = targetRect.top + targetRect.height + 16;
      popoverLeft = Math.min(
        Math.max(16, targetRect.left),
        viewportWidth - popoverWidth - 16
      );
    } else if (spaceRight >= popoverWidth + 28) {
      popoverLeft = targetRect.left + targetRect.width + 18;
      popoverTop = Math.min(
        Math.max(76, targetRect.top + 16),
        viewportHeight - estimatedHeight - 16
      );
    } else if (spaceLeft >= popoverWidth + 28) {
      popoverLeft = targetRect.left - popoverWidth - 18;
      popoverTop = Math.min(
        Math.max(76, targetRect.top + 16),
        viewportHeight - estimatedHeight - 16
      );
    } else if (spaceAbove >= estimatedHeight + 20) {
      popoverTop = Math.max(16, targetRect.top - estimatedHeight - 16);
      popoverLeft = Math.min(
        Math.max(16, targetRect.left),
        viewportWidth - popoverWidth - 16
      );
    } else {
      popoverTop = Math.max(16, viewportHeight - estimatedHeight - 16);
      popoverLeft = Math.min(
        Math.max(16, targetRect.left + 16),
        viewportWidth - popoverWidth - 16
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Partner workspace tour"
    >
      {/* Clickable overlay: transparent when cutout shadow is active so the highlighted card stays 100% bright */}
      <div
        className={`fixed inset-0 transition-opacity duration-200 ${
          targetRect ? 'bg-transparent' : 'bg-[#111827]/55'
        }`}
        onClick={onClose}
      />

      {/* Crisp Spotlight Cutout Frame */}
      {targetRect && (
        <div
          className="pointer-events-none fixed rounded-xl border-2 border-[#3830a3] bg-transparent shadow-[0_0_0_9999px_rgba(17,24,39,0.52)] transition-all duration-150"
          style={{
            top: Math.max(4, targetRect.top - 6),
            left: Math.max(4, targetRect.left - 6),
            width: targetRect.width + 12,
            height: targetRect.height + 12,
          }}
        />
      )}

      {/* Spotlight Popover */}
      <div
        className="fixed z-10 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xl transition-all duration-200"
        style={{
          width: popoverWidth,
          top: popoverTop,
          left: popoverLeft,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#3830a3] tabular-nums">
              {stepIdx + 1} of {steps.length}
            </p>
            <h3 className="text-base font-semibold text-[#111827]">{currentStep.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className="rounded-md p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
          {currentStep.description}
        </p>

        {/* Progress Dots */}
        <div className="mt-4 flex items-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Go to step ${idx + 1}`}
              onClick={() => setStepIdx(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === stepIdx ? 'w-5 bg-[#3830a3]' : 'w-1.5 bg-[#E5E7EB] hover:bg-[#D1D5DB]'
              }`}
            />
          ))}
        </div>

        {/* Footer Controls */}
        <div className="mt-4 flex items-center justify-between border-t border-[#F3F4F6] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-[#6B7280] hover:text-[#111827]"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F9FAFB]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  onClose();
                } else {
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#3830a3] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2E278B]"
            >
              {isLast ? currentStep.finishLabel ?? 'Finish' : 'Next'}
              {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
