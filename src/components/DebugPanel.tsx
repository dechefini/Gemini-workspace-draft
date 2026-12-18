import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Loader2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { DebugCheckItem } from '../types/workspace';

interface DebugPanelProps {
  checks: DebugCheckItem[];
  qaSuitePassed: boolean;
  lastQaRunAt: string;
  onRunAutopilotQa: () => void;
  onSimulateIssue: () => void;
  onFixIssue: (check: DebugCheckItem) => void;
}

export function DebugPanel({
  checks,
  qaSuitePassed,
  lastQaRunAt,
  onRunAutopilotQa,
  onSimulateIssue,
  onFixIssue,
}: DebugPanelProps) {
  const [expandedTechIds, setExpandedTechIds] = useState<Record<string, boolean>>({});
  const [isRunningQa, setIsRunningQa] = useState(false);

  const errorCount = checks.filter((c) => c.status === 'error').length;
  const warningCount = checks.filter((c) => c.status === 'warning').length;
  const passingCount = checks.filter((c) => c.status === 'pass').length;

  const handleRunQa = () => {
    setIsRunningQa(true);
    window.setTimeout(() => {
      onRunAutopilotQa();
      setIsRunningQa(false);
    }, 650);
  };

  return (
    <div className="h-full overflow-y-auto p-4 lg:p-5 space-y-4 bg-white dark:bg-[#0F1016]">
      {/* Auto-QA Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Autopilot QA & Plain-English Debugging
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            LoadStone clicks through screens, tests forms, and checks client privacy automatically—no manual testing required.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSimulateIssue}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#2B3040] bg-slate-50 dark:bg-[#181B24] hover:border-[#7C5CFF]/60 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Bug className="w-3.5 h-3.5 text-[#7C5CFF]" />
            <span>Test issue diagnosis</span>
          </button>
          <button
            type="button"
            onClick={handleRunQa}
            disabled={isRunningQa}
            className="px-3 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] disabled:opacity-60 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            {isRunningQa ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Testing screens...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Run autopilot QA</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status Strip */}
      <div className="rounded-[10px] border border-slate-200 dark:border-[#262A34] bg-slate-50/70 dark:bg-[#171A23] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 tabular-nums">
          <span className="font-medium text-emerald-600 dark:text-emerald-400">
            {passingCount} passing
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className={warningCount > 0 ? 'font-medium text-amber-600 dark:text-amber-400' : 'text-slate-500'}>
            {warningCount} notice
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className={errorCount > 0 ? 'font-medium text-red-600 dark:text-red-400' : 'text-slate-500'}>
            {errorCount} error
          </span>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {qaSuitePassed ? `Verified for client handoff · ${lastQaRunAt}` : `Last partial check · ${lastQaRunAt}`}
        </span>
      </div>

      {/* Check Cards */}
      <div className="space-y-2.5">
        {checks.map((item) => {
          const showTech = !!expandedTechIds[item.id];
          return (
            <article
              key={item.id}
              className={`rounded-[10px] border p-3.5 space-y-2.5 ${
                item.status === 'error'
                  ? 'border-red-500/40 bg-red-500/5 dark:bg-red-500/8'
                  : item.status === 'warning'
                    ? 'border-amber-500/35 bg-amber-500/5 dark:bg-amber-500/8'
                    : 'border-slate-200 dark:border-[#262A34] bg-white dark:bg-[#171A23]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  {item.status === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  ) : item.status === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Where: {item.where}
                    </div>
                  </div>
                </div>

                {item.status !== 'pass' && (
                  <button
                    type="button"
                    onClick={() => onFixIssue(item)}
                    className="px-3 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Wrench className="w-3 h-3" />
                    <span>{item.status === 'error' ? 'Prepare safe fix' : 'Resolve'}</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pl-6.5">
                {item.plainExplanation}
              </p>

              <div className="pl-6.5">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedTechIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
                >
                  {showTech ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                  <span>Technical details</span>
                </button>
                {showTech && (
                  <pre className="mt-1.5 p-2.5 rounded-lg bg-slate-900 text-slate-300 font-mono text-[11px] overflow-x-auto">
                    {item.technicalDetail}
                  </pre>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
