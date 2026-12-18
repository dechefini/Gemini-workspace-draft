import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Crosshair,
  FileSpreadsheet,
  History,
  Monitor,
  RefreshCw,
  RotateCcw,
  Share2,
  Smartphone,
  Tablet,
  User,
  Workflow,
} from 'lucide-react';
import type {
  DeviceViewport,
  PreviewState,
  ProjectItem,
  RestorePoint,
} from '../types/workspace';

interface LivePreviewPanelProps {
  project: ProjectItem;
  previewState: PreviewState;
  viewport: DeviceViewport;
  onChangeViewport: (vp: DeviceViewport) => void;
  hasPendingReview: boolean;
  onOpenReviewTab: () => void;
  onSimulateState: (mode: 'normal' | 'loading' | 'error') => void;
  onAskAgentToFixError: () => void;
  onPickPreviewTarget: (targetLabel: string) => void;
  previewingRestorePoint?: RestorePoint;
  onExitRestorePreview: () => void;
  onCommitRestorePreview: (id: string) => void;
  onLaunchStarterPrompt: (prompt: string) => void;
  onOpenDelivery: () => void;
}

const RESCHEDULE_SLOTS = [
  'Thu, Dec 21 · 10:00 AM',
  'Thu, Dec 21 · 2:30 PM',
  'Fri, Dec 22 · 11:15 AM',
  'Mon, Dec 25 · 9:30 AM',
];

export function LivePreviewPanel({
  project,
  previewState,
  viewport,
  onChangeViewport,
  hasPendingReview,
  onOpenReviewTab,
  onSimulateState,
  onAskAgentToFixError,
  onPickPreviewTarget,
  previewingRestorePoint,
  onExitRestorePreview,
  onCommitRestorePreview,
  onLaunchStarterPrompt,
  onOpenDelivery,
}: LivePreviewPanelProps) {
  const [bookingSlot, setBookingSlot] = useState('Wed, Dec 20 · 2:00 PM');
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [chosenSlot, setChosenSlot] = useState(RESCHEDULE_SLOTS[0]);
  const [rescheduleNotice, setRescheduleNotice] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [pointMode, setPointMode] = useState(false);
  const [surfaceMode, setSurfaceMode] = useState<'app' | 'form' | 'automation'>('app');
  const [intakeSubmitted, setIntakeSubmitted] = useState(false);
  const [automationTested, setAutomationTested] = useState(false);

  const frameWidthClass =
    viewport === 'phone'
      ? 'max-w-[375px]'
      : viewport === 'tablet'
        ? 'max-w-[740px]'
        : 'max-w-full';

  const handleConfirmSlot = () => {
    setBookingSlot(chosenSlot);
    setRescheduleModalOpen(false);
    setRescheduleNotice(
      previewState.emailAlertsEnabled
        ? `Moved to ${chosenSlot}. Owner email alert queued (draft only — not sent).`
        : `Moved to ${chosenSlot} in private preview.`
    );
  };

  const selectInspectTarget = (label: string, e: React.MouseEvent) => {
    if (!pointMode) return;
    e.stopPropagation();
    setPointMode(false);
    onPickPreviewTarget(label);
  };

  const inspectableClass = pointMode
    ? 'cursor-crosshair ring-2 ring-[#7C5CFF]/60 hover:bg-[#7C5CFF]/5 transition-all'
    : '';

  return (
    <div className="h-full flex flex-col bg-[#0D0E14] text-slate-100">
      {/* Dark Preview Sub-bar matching screenshot: "Private preview · Project · draft port 3000" */}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1D28]">
        <div className="flex items-center gap-2 text-[11px] text-[#949BA8] min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#949BA8] shrink-0" aria-hidden="true" />
          <span className="truncate">
            Private preview · {project.name} · draft port 3000
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setPointMode((p) => !p)}
            aria-pressed={pointMode}
            className={`px-2 py-1 rounded-md border text-[11px] font-medium transition-colors flex items-center gap-1 ${
              pointMode
                ? 'border-[#9B7BFF] bg-[#9B7BFF] text-[#111218]'
                : 'border-[#252838] bg-[#141620] text-[#B8BEC9] hover:text-white hover:border-[#9B7BFF]'
            }`}
            title="Click any part of the preview to ask Goji to change it"
          >
            <Crosshair className="w-3 h-3" />
            <span>{pointMode ? 'Click element...' : 'Point & ask'}</span>
          </button>

          <div
            role="group"
            aria-label="Preview viewport size"
            className="flex items-center p-0.5 rounded-md bg-[#141620] border border-[#252838]"
          >
            <button
              type="button"
              onClick={() => onChangeViewport('desktop')}
              aria-label="Desktop preview"
              aria-pressed={viewport === 'desktop'}
              className={`p-1 rounded transition-colors ${
                viewport === 'desktop'
                  ? 'bg-[#26293B] text-white'
                  : 'text-[#848B9E] hover:text-white'
              }`}
            >
              <Monitor className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onChangeViewport('tablet')}
              aria-label="Tablet preview"
              aria-pressed={viewport === 'tablet'}
              className={`p-1 rounded transition-colors ${
                viewport === 'tablet'
                  ? 'bg-[#26293B] text-white'
                  : 'text-[#848B9E] hover:text-white'
              }`}
            >
              <Tablet className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onChangeViewport('phone')}
              aria-label="Phone preview"
              aria-pressed={viewport === 'phone'}
              className={`p-1 rounded transition-colors ${
                viewport === 'phone'
                  ? 'bg-[#26293B] text-white'
                  : 'text-[#848B9E] hover:text-white'
              }`}
            >
              <Smartphone className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onSimulateState('loading');
              setTimeout(() => onSimulateState('normal'), 600);
            }}
            className="p-1.5 rounded-md border border-[#252838] bg-[#141620] text-[#949BA8] hover:text-white transition-colors"
            aria-label="Refresh live preview"
            title="Refresh preview"
          >
            <RefreshCw className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() =>
              onSimulateState(previewState.simulateError ? 'normal' : 'error')
            }
            className={`px-2 py-1 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap ${
              previewState.simulateError
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-[#252838] bg-[#141620] text-[#949BA8] hover:text-white'
            }`}
          >
            {previewState.simulateError ? 'Exit error' : 'Test error'}
          </button>

          <button
            type="button"
            onClick={onOpenDelivery}
            className="px-2 py-1 rounded-md border border-[#3B3363] bg-[#201D33] hover:bg-[#9B7BFF] text-[#D7CEFF] hover:text-[#111218] text-[11px] font-medium flex items-center gap-1 whitespace-nowrap transition-colors"
          >
            <Share2 className="w-3 h-3" />
            <span>Share demo</span>
          </button>
        </div>
      </div>

      {/* Restore Snapshot Preview Banner */}
      {previewingRestorePoint && (
        <div className="px-4 py-2 bg-[#201D33] border-b border-[#3F366B] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-100">
          <div className="flex items-center gap-2">
            <History className="w-3.5 h-3.5 text-[#9B7BFF] shrink-0" />
            <span>
              Previewing checkpoint: <strong>{previewingRestorePoint.label}</strong> ({previewingRestorePoint.timestamp})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitRestorePreview}
              className="px-2.5 py-1 rounded-md border border-[#363B52] text-slate-200 font-medium"
            >
              Exit preview
            </button>
            <button
              type="button"
              onClick={() => onCommitRestorePreview(previewingRestorePoint.id)}
              className="px-2.5 py-1 rounded-md bg-[#9B7BFF] text-[#111218] font-semibold flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore this version</span>
            </button>
          </div>
        </div>
      )}

      {/* Bright Paper Preview Card Floating Inside Dark Workshop Canvas */}
      <div className="flex-1 overflow-y-auto p-4 flex justify-center items-start bg-[#0D0E14]">
        <div
          className={`w-full ${frameWidthClass} transition-all duration-200 rounded-[14px] border border-[#242838] bg-white text-[#141720] shadow-xl overflow-hidden`}
        >
          {previewState.simulateError ? (
            <div className="p-8 text-center space-y-4">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-sm font-semibold text-slate-900">
                  Preview hit a snag
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The booking slot list failed to load in this test check. Your real site has not been touched.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onSimulateState('normal')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Retry preview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSimulateState('normal');
                    onAskAgentToFixError();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium"
                >
                  Ask Goji to fix
                </button>
              </div>
            </div>
          ) : previewState.simulateLoading ? (
            <div className="p-6 space-y-4" aria-label="Loading preview">
              <div className="h-5 w-44 rounded bg-slate-200 animate-pulse" />
              <div className="h-24 w-full rounded-[10px] bg-slate-100 animate-pulse" />
              <div className="h-16 w-full rounded-[10px] bg-slate-100 animate-pulse" />
            </div>
          ) : project.isEmptyStarter ? (
            <div className="p-6 space-y-5">
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B3DF5] text-[11px] font-semibold">
                  Solution starter
                </span>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {project.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Pick a client solution starter—Goji builds the app, intake form, data tables, and automations automatically.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    title: 'Client Portal & Booking',
                    desc: 'Bookings, self-serve reschedule slots, and welcome docs',
                    prompt: 'Build a complete client booking portal with self-serve rescheduling and email alerts',
                  },
                  {
                    title: 'Lead & Client Intake Form',
                    desc: 'Multi-step onboarding form synced to HubSpot & Slack',
                    prompt: 'Build a multi-step client intake form that saves responses and notifies #front-desk in Slack',
                  },
                  {
                    title: 'Internal Ops & Approval Tool',
                    desc: 'Team dashboard for requests, budgets, and sign-offs',
                    prompt: 'Build an internal approvals dashboard for team requests and vendor invoices',
                  },
                  {
                    title: 'Automated Workflow Pipeline',
                    desc: 'Triggered reminders, calendar updates, and CRM logs',
                    prompt: 'Set up an automated follow-up workflow with 24-hour client reminders and CRM logging',
                  },
                ].map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => onLaunchStarterPrompt(starter.prompt)}
                    className="text-left p-3.5 rounded-[10px] border border-slate-200 bg-slate-50 hover:border-[#7C5CFF] transition-colors space-y-1"
                  >
                    <div className="text-xs font-semibold text-slate-900 flex items-center justify-between gap-2">
                      <span>{starter.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#7C5CFF] shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {starter.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : project.id === 'proj-expenses' ? (
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B3DF5] text-[11px] font-semibold">
                    Internal ops
                  </span>
                  <h3 className="font-display font-bold text-lg text-slate-900">
                    Team Expense Tracker
                  </h3>
                </div>
                <span className="text-xs font-mono tabular-nums font-semibold text-slate-700">
                  $412.50 pending
                </span>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 font-semibold">Expense</th>
                    <th className="py-2 font-semibold">Owner</th>
                    <th className="py-2 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  <tr>
                    <td className="py-2.5 font-medium text-slate-900">Client workshop coffee & pastries</td>
                    <td className="py-2.5 text-slate-600">Jordan P.</td>
                    <td className="py-2.5 text-right font-mono text-slate-800">$64.50</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium text-slate-900">Annual domain renewal</td>
                    <td className="py-2.5 text-slate-600">Maya L.</td>
                    <td className="py-2.5 text-right font-mono text-slate-800">$348.00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            /* Client Booking Portal Light Card inside Dark Pane — modeled on Paper Lantern in loadstone-04-preview */
            <div>
              {/* Optional Dark Header Toggle Result or Crisp Studio Top */}
              <div
                onClick={(e) => selectInspectTarget('Studio Header Bar', e)}
                className={`px-6 pt-5 pb-4 transition-colors flex items-start justify-between gap-3 ${inspectableClass} ${
                  previewState.darkHeaderEnabled
                    ? 'bg-[#14151E] text-white'
                    : 'bg-white text-[#141720]'
                }`}
              >
                <div className="space-y-1.5">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      previewState.darkHeaderEnabled
                        ? 'bg-[#2B254B] text-[#D0C4FF]'
                        : 'bg-[#EDE9FE] text-[#6142F5]'
                    }`}
                  >
                    Client portal
                  </span>
                  <h3 className="font-display font-bold text-xl tracking-tight">
                    Northwind Studio
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-xs opacity-75 pt-1">
                  <User className="w-3.5 h-3.5" />
                  <span>Elena Vance</span>
                </div>
              </div>

              {/* Clean Segmented Switcher matching "All deals | Overdue" in reference screenshot */}
              <div className="px-6 pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Solution surface preview"
                  className="flex items-center gap-1.5"
                >
                  {(
                    [
                      ['app', 'Client App', <Monitor key="i-app" className="w-3 h-3" />],
                      ['form', 'Intake Form', <FileSpreadsheet key="i-form" className="w-3 h-3" />],
                      ['automation', 'Automation Flow', <Workflow key="i-auto" className="w-3 h-3" />],
                    ] as const
                  ).map(([id, label, icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSurfaceMode(id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        surfaceMode === id
                          ? 'bg-[#A688FF] text-[#111218]'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                      }`}
                    >
                      {icon}
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
                {previewState.emailAlertsEnabled && (
                  <span className="text-[11px] font-medium text-emerald-700">
                    Owner email alerts on
                  </span>
                )}
              </div>

              {surfaceMode === 'form' ? (
                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="font-display font-semibold text-base text-slate-900">
                      New Client Prep & Intake Form
                    </h4>
                    <p className="text-xs text-slate-500">
                      Automatically generated from your Discovery Notes · saves to Client Data Table.
                    </p>
                  </div>
                  {intakeSubmitted ? (
                    <div className="p-4 rounded-[10px] border border-emerald-200 bg-emerald-50 space-y-2">
                      <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Draft intake submission captured (sandbox only)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIntakeSubmitted(false)}
                        className="text-xs font-semibold text-[#6142F5] hover:underline"
                      >
                        Reset preview form
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setIntakeSubmitted(true);
                      }}
                      className="space-y-3"
                    >
                      <div>
                        <label
                          htmlFor="preview-intake-goal"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Main goal for your upcoming session
                        </label>
                        <input
                          id="preview-intake-goal"
                          type="text"
                          defaultValue="Review Q1 launch schedule and staffing"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-900"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-semibold"
                      >
                        Test form submission
                      </button>
                    </form>
                  )}
                </div>
              ) : surfaceMode === 'automation' ? (
                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display font-semibold text-base text-slate-900">
                        Reschedule & Reminder Automation
                      </h4>
                      <p className="text-xs text-slate-500">
                        Runs behind the scenes—test it safely in dry-run sandbox mode.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAutomationTested(true)}
                      className="px-3 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-semibold whitespace-nowrap"
                    >
                      {automationTested ? 'Dry-run passed' : 'Run dry-run test'}
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-[10px]">
                    {[
                      { step: '1. Trigger', desc: 'Client picks a new appointment slot in portal', status: 'Ready' },
                      { step: '2. Update Google Calendar', desc: 'Moves event without double-booking Maya Lin', status: automationTested ? 'Simulated OK' : 'Dry-run only' },
                      { step: '3. Draft Owner Email', desc: 'Prepares confirmation note (waits for Gmail approval)', status: automationTested ? 'Simulated OK' : 'Paused' },
                    ].map((node) => (
                      <div
                        key={node.step}
                        className="p-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-xs font-semibold text-slate-900">
                            {node.step}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {node.desc}
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                          {node.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  {/* Pending Draft Notice inside Preview */}
                  {hasPendingReview && !previewState.rescheduleEnabled && !previewingRestorePoint && (
                    <div className="p-3 rounded-[10px] border border-[#D8CEFF] bg-[#F5F2FF] flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-700">
                        Waiting for review: <strong>Reschedule button & time picker</strong>
                      </p>
                      <button
                        type="button"
                        onClick={onOpenReviewTab}
                        className="px-2.5 py-1 rounded-md bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-semibold"
                      >
                        Review & approve
                      </button>
                    </div>
                  )}

                  {rescheduleNotice && (
                    <div className="p-3 rounded-[10px] border border-emerald-200 bg-emerald-50 flex items-center gap-2 text-xs text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{rescheduleNotice}</span>
                    </div>
                  )}

                  {/* Clean Table + Action Card mirroring Paper Lantern simplicity */}
                  <div
                    onClick={(e) => selectInspectTarget('Upcoming Appointment Card', e)}
                    className={`rounded-[10px] border border-slate-200 p-4 space-y-3 ${inspectableClass}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-slate-900">
                          Quarterly Strategy Review
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-[#7C5CFF]" />
                            {bookingSlot}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Maya Lin</span>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-emerald-700">
                        {cancelled ? 'Cancelled' : 'Confirmed'}
                      </span>
                    </div>

                    {!cancelled ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {previewState.rescheduleEnabled && (
                          <button
                            type="button"
                            onClick={(e) => {
                              if (pointMode) {
                                selectInspectTarget('Reschedule Button', e);
                                return;
                              }
                              setRescheduleModalOpen(true);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-semibold transition-colors"
                          >
                            Reschedule
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            if (pointMode) {
                              selectInspectTarget('Cancel Appointment Button', e);
                              return;
                            }
                            setCancelled(true);
                            setRescheduleNotice(null);
                          }}
                          className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          Cancel Appointment
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCancelled(false)}
                        className="text-xs font-semibold text-[#7C5CFF] hover:underline"
                      >
                        Restore booking in preview
                      </button>
                    )}
                  </div>

                  {/* Clean tabular past history matching screenshot rows */}
                  <div
                    onClick={(e) => selectInspectTarget('Past Bookings List', e)}
                    className={`overflow-x-auto ${inspectableClass}`}
                  >
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 font-semibold">Session</th>
                          <th className="py-2 font-semibold">Specialist</th>
                          <th className="py-2 font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        <tr>
                          <td className="py-2.5 font-medium text-slate-900">Initial Discovery Call</td>
                          <td className="py-2.5 text-slate-600">Maya Lin</td>
                          <td className="py-2.5 text-right text-slate-500">Nov 18 · Completed</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 font-medium text-slate-900">Onboarding Prep Form</td>
                          <td className="py-2.5 text-slate-600">Self-serve</td>
                          <td className="py-2.5 text-right text-slate-500">Notes saved</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Interactive Time Picker Modal inside white preview */}
              {rescheduleModalOpen && (
                <div
                  role="dialog"
                  aria-label="Pick a new appointment time"
                  className="m-5 mt-0 rounded-[10px] border border-[#D8CEFF] bg-[#F8F6FF] p-4 space-y-3"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Pick a new time
                    </h4>
                    <p className="text-xs text-slate-600">
                      Choose an open slot with Maya Lin:
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {RESCHEDULE_SLOTS.map((slot) => {
                      const selected = chosenSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setChosenSlot(slot)}
                          className={`px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors tabular-nums ${
                            selected
                              ? 'border-[#7C5CFF] bg-white text-[#5B3DF5] shadow-2xs'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-[#7C5CFF]/50'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRescheduleModalOpen(false)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700"
                    >
                      Keep current time
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmSlot}
                      className="px-3 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-semibold"
                    >
                      Confirm new time
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
