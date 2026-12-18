import React, { useState } from 'react';
import {
  Activity,
  Eye,
  History,
  Lock,
  Pin,
  Plus,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import type {
  ActivityEvent,
  ProtectedArea,
  RestorePoint,
  UsageMetrics,
} from '../types/workspace';

interface ContextAndSafetyPanelProps {
  businessNotes: string[];
  onAddBusinessNote: (note: string) => void;
  restorePoints: RestorePoint[];
  previewingRestoreId?: string | null;
  onPreviewRestorePoint: (id: string | null) => void;
  onRestorePoint: (id: string) => void;
  onTogglePinRestorePoint: (id: string) => void;
  protectedAreas: ProtectedArea[];
  onToggleProtectedArea: (id: string) => void;
  activities: ActivityEvent[];
  usage: UsageMetrics;
}

export function ContextAndSafetyPanel({
  businessNotes,
  onAddBusinessNote,
  restorePoints,
  previewingRestoreId,
  onPreviewRestorePoint,
  onRestorePoint,
  onTogglePinRestorePoint,
  protectedAreas,
  onToggleProtectedArea,
  activities,
  usage,
}: ContextAndSafetyPanelProps) {
  const [newRule, setNewRule] = useState('');
  const spendPct = Math.min(100, Math.round((usage.usedUsd / usage.monthlyBudgetUsd) * 100));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.trim()) return;
    onAddBusinessNote(newRule.trim());
    setNewRule('');
  };

  return (
    <div className="h-full overflow-y-auto p-4 lg:p-5 space-y-5 bg-white dark:bg-[#0F1016]">
      {/* Trust Status Banner */}
      <div className="rounded-[10px] border border-emerald-500/30 bg-emerald-500/8 p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Nothing was sent or published
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Every edit stays in your private draft. External emails, calendar updates, and live deploys stay paused until you approve them.
          </p>
        </div>
      </div>

      {/* Protected Flows / Page Locks */}
      <section className="space-y-2.5">
        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <span>Protected flows (agent cannot overwrite)</span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Lock finished areas so new chat requests never break what already works.
          </p>
        </div>
        <div className="space-y-1.5">
          {protectedAreas.map((area) => (
            <div
              key={area.id}
              className="p-3 rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50/70 dark:bg-[#171A23] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-900 dark:text-white">
                  {area.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {area.description}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleProtectedArea(area.id)}
                aria-pressed={area.locked}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 shrink-0 transition-colors ${
                  area.locked
                    ? 'border-[#7C5CFF]/40 bg-[#7C5CFF]/12 text-[#6344E5] dark:text-[#C0B2FF]'
                    : 'border-slate-200 dark:border-[#2E3342] bg-white dark:bg-[#1C202B] text-slate-600 dark:text-slate-300'
                }`}
              >
                {area.locked ? (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>Locked</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3 h-3" />
                    <span>Unlocked</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Cross-Session Restore-Points Timeline */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Restore-points timeline (across all chats)
            </h3>
          </div>
          {previewingRestoreId && (
            <button
              type="button"
              onClick={() => onPreviewRestorePoint(null)}
              className="text-[11px] font-medium text-[#7C5CFF] hover:underline"
            >
              Exit snapshot preview
            </button>
          )}
        </div>

        <div className="relative pl-4 space-y-3 border-l border-slate-200 dark:border-[#282C38] ml-1.5">
          {restorePoints.map((rp) => {
            const isPreviewing = previewingRestoreId === rp.id;
            return (
              <div
                key={rp.id}
                className={`relative p-3 rounded-[10px] border transition-colors space-y-2 ${
                  isPreviewing
                    ? 'border-[#7C5CFF] bg-[#7C5CFF]/8 dark:bg-[#1B1E2B]'
                    : 'border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[21px] top-4 w-2.5 h-2.5 rounded-full border-2 ${
                    rp.pinned
                      ? 'bg-[#7C5CFF] border-[#7C5CFF]'
                      : 'bg-white dark:bg-[#13151B] border-slate-400 dark:border-slate-500'
                  }`}
                />
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {rp.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {rp.timestamp} · From chat: {rp.sessionTitle}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePinRestorePoint(rp.id)}
                    aria-label={rp.pinned ? `Unpin ${rp.label}` : `Pin ${rp.label}`}
                    aria-pressed={!!rp.pinned}
                    className={`p-1 rounded transition-colors ${
                      rp.pinned
                        ? 'text-[#7C5CFF]'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                    title={rp.pinned ? 'Pinned milestone' : 'Pin milestone'}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                </div>

                <ul className="space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {rp.changesList.map((item, idx) => (
                    <li key={idx}>· {item}</li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewRestorePoint(isPreviewing ? null : rp.id)
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#2E3342] hover:border-[#7C5CFF]/60 text-[11px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>{isPreviewing ? 'Previewing now' : 'Preview snapshot'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRestorePoint(rp.id)}
                    className="px-2.5 py-1 rounded-lg bg-[#7C5CFF]/12 hover:bg-[#7C5CFF] text-[#6344E5] dark:text-[#C0B2FF] hover:text-white text-[11px] font-medium flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restore to here</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Spend & Usage Meter */}
      <section className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50/70 dark:bg-[#171A23] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
            Spend & Usage Guardrail
          </h3>
          <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-200">
            ${usage.usedUsd.toFixed(2)} / ${usage.monthlyBudgetUsd.toFixed(2)}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#252936] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#7C5CFF] transition-all"
            style={{ width: `${spendPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>{usage.agentRunsToday} of {usage.agentRunsLimit} daily runs used</span>
          <span>{usage.externalPublishCount} external publishes</span>
        </div>
      </section>

      {/* Business Context Memory */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
          Rules LoadStone remembers for this project
        </h3>
        <div className="space-y-1.5">
          {businessNotes.map((note, idx) => (
            <div
              key={idx}
              className="px-3 py-2 rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50 dark:bg-[#171A23] text-xs text-slate-700 dark:text-slate-300"
            >
              {note}
            </div>
          ))}
        </div>
        <form onSubmit={handleAdd} className="flex gap-2 pt-1">
          <label htmlFor="new-context-rule" className="sr-only">
            Add a project rule
          </label>
          <input
            id="new-context-rule"
            type="text"
            value={newRule}
            onChange={(e) => setNewRule(e.target.value)}
            placeholder="Add a rule (e.g. Always show prices in CAD)..."
            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2B3040] bg-white dark:bg-[#111319] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
          />
          <button
            type="submit"
            disabled={!newRule.trim()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2B3040] hover:border-[#7C5CFF] disabled:opacity-40 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>
      </section>

      {/* Activity History */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-slate-400" />
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
            Activity history
          </h3>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-[#232734] rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23]">
          {activities.slice(0, 8).map((act) => (
            <div key={act.id} className="px-3.5 py-2.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-900 dark:text-white">
                  {act.action}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {act.actor} · {act.detail}
                </div>
              </div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
                {act.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
