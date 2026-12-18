import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { ClientDeliveryState, DebugCheckItem } from '../types/workspace';

interface ClientDeliveryModalProps {
  isOpen: boolean;
  projectName: string;
  delivery: ClientDeliveryState;
  pendingApprovalCount: number;
  debugChecks: DebugCheckItem[];
  lockedFlowsCount: number;
  onClose: () => void;
  onRunAutopilotQa: () => void;
  onPublishLive: () => { ok: boolean; reason?: string };
  onToggleWhiteLabel: () => void;
  onToggleClientComments: () => void;
}

export function ClientDeliveryModal({
  isOpen,
  projectName,
  delivery,
  pendingApprovalCount,
  debugChecks,
  lockedFlowsCount,
  onClose,
  onRunAutopilotQa,
  onPublishLive,
  onToggleWhiteLabel,
  onToggleClientComments,
}: ClientDeliveryModalProps) {
  const [copiedKey, setCopiedKey] = useState<'demo' | 'handoff' | null>(null);
  const [publishFeedback, setPublishFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  if (!isOpen) return null;

  const passingCount = debugChecks.filter((d) => d.status === 'pass').length;
  const errorCount = debugChecks.filter((d) => d.status === 'error').length;

  const copyText = (text: string, key: 'demo' | 'handoff') => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard API fallback not needed in prototype
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handoffSummary = `${projectName} for ${delivery.clientName}
- Private staging demo: ${delivery.stagingUrl}
- Client live portal: ${delivery.liveUrl}
- Verified automatically: ${passingCount} safety, mobile, and form checks passing
- Protected locks active: ${lockedFlowsCount} critical business rules locked against accidental edits
- Backups: Automatic cross-session restore points enabled`;

  const handlePublishClick = () => {
    const res = onPublishLive();
    if (!res.ok) {
      setPublishFeedback({
        type: 'error',
        text: res.reason || 'Complete remaining checks before publishing live.',
      });
      return;
    }
    setPublishFeedback({
      type: 'success',
      text: `Published cleanly to ${delivery.liveUrl}. Your client now sees the verified version.`,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Client delivery and staging"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[88vh] rounded-[10px] border border-slate-200 dark:border-[#2A2E3C] bg-white dark:bg-[#13151B] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232630] flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Client Demo & Production Delivery
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Share a polished white-label demo link first, then publish live only after LoadStone verifies everything works.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close client delivery"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1D202B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Step 1: Private Client Demo Link */}
          <section className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50/70 dark:bg-[#171A23] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                  1. Private staging demo link (safe to share with {delivery.clientName})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Uses sample preview data—never emails real customers or touches live billing.
                </p>
              </div>
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                Staging ready
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 dark:border-[#2C3140] bg-white dark:bg-[#111318] font-mono text-xs text-slate-700 dark:text-slate-200 truncate">
                {delivery.stagingUrl}
              </div>
              <button
                type="button"
                onClick={() => copyText(delivery.stagingUrl, 'demo')}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-[#2D3242] bg-white dark:bg-[#1E222D] hover:border-[#7C5CFF] text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1.5 shrink-0"
              >
                {copiedKey === 'demo' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy demo link</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600 dark:text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={delivery.whiteLabelEnabled}
                  onChange={onToggleWhiteLabel}
                  className="accent-[#7C5CFF]"
                />
                <span>Show agency brand ({delivery.agencyBrandName}) instead of LoadStone</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={delivery.clientFeedbackCommentsEnabled}
                  onChange={onToggleClientComments}
                  className="accent-[#7C5CFF]"
                />
                <span>Let client click & leave feedback notes</span>
              </label>
            </div>
          </section>

          {/* Step 2: Production Readiness Gate */}
          <section className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                  2. Production launch gate (verified automatically)
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Target live URL: <span className="font-mono">{delivery.liveUrl}</span>
                </p>
              </div>
              {!delivery.qaSuitePassed && (
                <button
                  type="button"
                  onClick={onRunAutopilotQa}
                  className="px-3 py-1.5 rounded-lg bg-[#7C5CFF]/12 hover:bg-[#7C5CFF] text-[#6344E5] dark:text-[#C0B2FF] hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Run Autopilot QA now</span>
                </button>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  {pendingApprovalCount === 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  )}
                  <span>All draft changes & connector scopes signed off</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {pendingApprovalCount === 0 ? 'Ready' : `${pendingApprovalCount} waiting`}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  {delivery.qaSuitePassed && errorCount === 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  )}
                  <span>Autopilot QA suite (desktop, mobile, forms & security)</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {delivery.qaSuitePassed ? `Passed (${delivery.lastQaRunAt})` : 'Not run yet'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Protected client data & payment rules locked</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {lockedFlowsCount} locked
                </span>
              </div>
            </div>

            {publishFeedback && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                  publishFeedback.type === 'error'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {publishFeedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{publishFeedback.text}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {delivery.isLivePublished
                  ? 'Live for client · Restore points active'
                  : 'Private draft only · Nothing pushed to client domain'}
              </span>
              <button
                type="button"
                onClick={handlePublishClick}
                className="px-4 py-2 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>
                  {delivery.isLivePublished ? 'Republish verified update' : 'Publish to client live URL'}
                </span>
              </button>
            </div>
          </section>

          {/* Step 3: Client Handoff Summary */}
          <section className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50/70 dark:bg-[#171A23] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-[#7C5CFF]" />
                <span>Client handoff note (ready to email your client)</span>
              </h3>
              <button
                type="button"
                onClick={() => copyText(handoffSummary, 'handoff')}
                className="text-xs font-medium text-[#7C5CFF] hover:underline flex items-center gap-1"
              >
                {copiedKey === 'handoff' ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Copied summary</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy summary</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3 rounded-lg border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#111318] text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
              {handoffSummary}
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
}
