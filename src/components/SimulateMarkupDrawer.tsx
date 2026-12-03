import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { formatNaira } from '../data/partnerData';

export interface MarkupSimulationState {
  clients: number;
  mailboxesPerClient: number;
  markupPct: number;
}

interface SimulateMarkupDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  simulation: MarkupSimulationState;
  onChange: (next: MarkupSimulationState) => void;
}

const WHOLESALE_PER_MAILBOX = 714;

export const SimulateMarkupDrawer: React.FC<SimulateMarkupDrawerProps> = ({
  isOpen,
  onClose,
  simulation,
  onChange,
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

  const totalMailboxes = simulation.clients * simulation.mailboxesPerClient;
  const clientPricePerMailbox = Math.round(
    WHOLESALE_PER_MAILBOX * (1 + simulation.markupPct / 100)
  );
  const clientPaysTotal = totalMailboxes * clientPricePerMailbox;
  const mailyteCostTotal = totalMailboxes * WHOLESALE_PER_MAILBOX;
  const estimatedSpread = clientPaysTotal - mailyteCostTotal;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulate-markup-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-md flex-col bg-white border-l border-[#E5E7EB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 id="simulate-markup-title" className="text-lg font-semibold text-[#111827]">
              Simulate your markup
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Adjust clients, mailboxes, and markup.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close markup simulator"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sliders Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Slider 1: Number of clients */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-clients" className="font-medium text-[#111827]">
                Number of clients
              </label>
              <span className="font-semibold text-[#3830a3] tabular-nums">
                {simulation.clients} {simulation.clients === 1 ? 'client' : 'clients'}
              </span>
            </div>
            <input
              id="sim-clients"
              type="range"
              min={1}
              max={50}
              step={1}
              value={simulation.clients}
              onChange={(e) =>
                onChange({ ...simulation, clients: Number(e.target.value) })
              }
              className="mt-2.5 w-full cursor-pointer accent-[#3830a3]"
            />
            <div className="mt-1 flex items-center justify-between text-[13px] text-[#6B7280] tabular-nums">
              <span>1</span>
              <span>50</span>
            </div>
          </div>

          {/* Slider 2: Mailboxes per client */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-mailboxes" className="font-medium text-[#111827]">
                Mailboxes per client
              </label>
              <span className="font-semibold text-[#3830a3] tabular-nums">
                {simulation.mailboxesPerClient}{' '}
                {simulation.mailboxesPerClient === 1 ? 'mailbox' : 'mailboxes'}
              </span>
            </div>
            <input
              id="sim-mailboxes"
              type="range"
              min={1}
              max={100}
              step={1}
              value={simulation.mailboxesPerClient}
              onChange={(e) =>
                onChange({ ...simulation, mailboxesPerClient: Number(e.target.value) })
              }
              className="mt-2.5 w-full cursor-pointer accent-[#3830a3]"
            />
            <div className="mt-1 flex items-center justify-between text-[13px] text-[#6B7280] tabular-nums">
              <span>1</span>
              <span>100</span>
            </div>
          </div>

          {/* Slider 3: Markup over your Mailyte cost */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sim-markup" className="font-medium text-[#111827]">
                Markup over your Mailyte cost
              </label>
              <span className="font-semibold text-[#3830a3] tabular-nums">
                {simulation.markupPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="sim-markup"
              type="range"
              min={0}
              max={200}
              step={0.1}
              value={simulation.markupPct}
              onChange={(e) =>
                onChange({ ...simulation, markupPct: Number(e.target.value) })
              }
              className="mt-2.5 w-full cursor-pointer accent-[#3830a3]"
            />
            <div className="mt-1 flex items-center justify-between text-[13px] text-[#6B7280] tabular-nums">
              <span>0</span>
              <button
                type="button"
                onClick={() => onChange({ ...simulation, markupPct: 42.9 })}
                className="text-[#3830a3] hover:underline"
              >
                List price (42.9%)
              </button>
              <span>200</span>
            </div>
          </div>

          {/* Concise Spread Summary Card */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs font-medium text-[#6B7280]">You keep</span>
              <span className="text-2xl font-bold tracking-tight text-[#059669] tabular-nums">
                {formatNaira(estimatedSpread)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-[#E5E7EB] pt-3 text-xs tabular-nums">
              <div>
                <p className="text-[#6B7280]">Your client pays</p>
                <p className="mt-0.5 font-semibold text-[#111827]">
                  {formatNaira(clientPaysTotal)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[#6B7280]">You pay Mailyte</p>
                <p className="mt-0.5 font-semibold text-[#111827]">
                  {formatNaira(mailyteCostTotal)}
                </p>
              </div>
            </div>
            <p className="border-t border-[#E5E7EB] pt-2.5 text-[13px] text-[#6B7280] tabular-nums">
              {totalMailboxes} mailboxes · {formatNaira(clientPricePerMailbox)}/mailbox
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
          <button
            type="button"
            onClick={() =>
              onChange({ clients: 1, mailboxesPerClient: 10, markupPct: 42.9 })
            }
            className="text-xs font-medium text-[#4B5563] hover:text-[#111827]"
          >
            Reset default
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#3830a3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2E278B] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
