import React, { useState } from 'react';
import {
  Check,
  Code2,
  MessageSquarePlus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { ChangeReview } from '../types/workspace';

interface ReviewDiffPanelProps {
  reviews: ChangeReview[];
  activeProjectId: string;
  onApprove: (reviewId: string) => void;
  onUndo: (reviewId: string) => void;
  onRequestChanges: (reviewId: string, feedback: string) => void;
}

export function ReviewDiffPanel({
  reviews,
  activeProjectId,
  onApprove,
  onUndo,
  onRequestChanges,
}: ReviewDiffPanelProps) {
  const [showCodeMap, setShowCodeMap] = useState<Record<string, boolean>>({});
  const [feedbackOpenId, setFeedbackOpenId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const projectReviews = reviews.filter((r) => r.projectId === activeProjectId);

  if (projectReviews.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center bg-[#0F1016] text-slate-200">
        <div className="max-w-sm space-y-2">
          <ShieldCheck className="w-8 h-8 text-[#7E8599] mx-auto" />
          <h3 className="text-sm font-semibold text-white">
            No pending changes to review
          </h3>
          <p className="text-xs text-[#8E95A8] leading-relaxed">
            Whenever Goji updates your app, an exact Before and After summary appears here before anything is applied.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-5 lg:p-6 space-y-6 bg-[#0F1016] text-slate-100">
      {projectReviews.map((review) => {
        const showPlainCode = showCodeMap[review.id] ?? true;
        const isFeedbackOpen = feedbackOpenId === review.id;

        return (
          <article key={review.id} className="space-y-4">
            {/* Screenshot-faithful eyebrow + title + subtitle */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#9B7BFF]">
                {review.status === 'approved'
                  ? 'Applied to private draft'
                  : review.status === 'undone'
                    ? 'Reverted cleanly'
                    : review.status === 'changes_requested'
                      ? 'Revision requested'
                      : 'Needs your review'}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-white">
                  {review.title}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setShowCodeMap((prev) => ({
                      ...prev,
                      [review.id]: !(prev[review.id] ?? true),
                    }))
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#191B26] border border-[#2B2F42] hover:border-[#9B7BFF] text-[11px] text-[#C8CCE0] flex items-center gap-1.5"
                >
                  <Code2 className="w-3.5 h-3.5 text-[#9B7BFF]" />
                  <span>{showPlainCode ? 'Hide code lines' : 'Show code lines'}</span>
                </button>
              </div>
              <p className="text-xs text-[#949BA8] leading-relaxed">
                {review.summary}
              </p>
            </div>

            {/* Each diff block */}
            <div className="space-y-4">
              {review.items.map((item) => {
                const beforeLines = item.codeBefore.split('\n');
                const afterLines = item.codeAfter.split('\n');

                return (
                  <div key={item.id} className="space-y-2.5">
                    {/* Plain-English Before & After comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div className="rounded-[10px] border border-[#242736] bg-[#141620] p-3 space-y-1">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8A91A6]">
                          Before · {item.area}
                        </div>
                        <p className="text-xs text-[#C6CBD9] leading-relaxed">
                          {item.beforeText}
                        </p>
                      </div>
                      <div className="rounded-[10px] border border-[#244235] bg-[#11221B] p-3 space-y-1">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                          After · {item.area}
                        </div>
                        <p className="text-xs text-slate-100 leading-relaxed">
                          {item.afterText}
                        </p>
                      </div>
                    </div>

                    {/* Exact Diff Card matching loadstone-03-review */}
                    {showPlainCode && (
                      <div className="rounded-[10px] border border-[#232636] bg-[#101219] overflow-hidden">
                        <div className="px-3.5 py-2 border-b border-[#1E2130] flex items-center justify-between text-xs">
                          <span className="font-semibold text-white font-mono">
                            {item.filePath.replace(/\//g, ' / ')}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums">
                            <span className="text-emerald-400">+{afterLines.length}</span>{' '}
                            <span className="text-rose-400">-{beforeLines.length}</span>
                          </span>
                        </div>

                        <div className="py-2 font-mono text-[11px] leading-6 overflow-x-auto">
                          {beforeLines.map((line, i) => (
                            <div
                              key={`b-${i}`}
                              className="px-3.5 flex gap-3 bg-rose-500/12 text-rose-200"
                            >
                              <span className="w-5 text-right text-[#6E758A] select-none shrink-0 tabular-nums">
                                {i + 3}
                              </span>
                              <span className="select-none text-rose-400">-</span>
                              <span className="whitespace-pre">{line}</span>
                            </div>
                          ))}
                          {afterLines.map((line, i) => (
                            <div
                              key={`a-${i}`}
                              className="px-3.5 flex gap-3 bg-emerald-500/12 text-emerald-200"
                            >
                              <span className="w-5 text-right text-[#6E758A] select-none shrink-0 tabular-nums">
                                {i + 3}
                              </span>
                              <span className="select-none text-emerald-400">+</span>
                              <span className="whitespace-pre">{line}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {review.revisionNote && (
              <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Your note: “{review.revisionNote}”
              </div>
            )}

            <p className="text-xs text-[#8E95A8] leading-relaxed">
              On apply: create a restore point across all chats, run Autopilot QA, and open private preview. No commit, push, or live publish.
            </p>

            {/* Primary Actions matching loadstone-03-review */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {review.status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => onApprove(review.id)}
                  className="px-4 py-2 rounded-lg bg-[#9B7BFF] hover:bg-[#8965F7] text-[#111218] text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Apply & run checks</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setFeedbackOpenId(isFeedbackOpen ? null : review.id);
                  setFeedbackText('');
                }}
                className="px-4 py-2 rounded-lg bg-[#191B26] border border-[#2D3145] hover:border-[#9B7BFF] text-xs font-semibold text-slate-100 transition-colors flex items-center gap-1.5"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Ask for changes</span>
              </button>

              {review.status === 'approved' && (
                <button
                  type="button"
                  onClick={() => onUndo(review.id)}
                  className="px-4 py-2 rounded-lg bg-[#191B26] border border-[#2D3145] hover:border-[#9B7BFF] text-xs font-semibold text-slate-100 transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>
              )}
            </div>

            {isFeedbackOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!feedbackText.trim()) return;
                  onRequestChanges(review.id, feedbackText);
                  setFeedbackText('');
                  setFeedbackOpenId(null);
                }}
                className="flex flex-col sm:flex-row gap-2 pt-1"
              >
                <label htmlFor={`feedback-${review.id}`} className="sr-only">
                  Describe the changes you want
                </label>
                <input
                  id={`feedback-${review.id}`}
                  type="text"
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tell Goji what to adjust (e.g. Make the button say Change Time)..."
                  className="flex-1 px-3 py-2 rounded-lg border border-[#2B3042] bg-[#13151E] text-xs text-white placeholder:text-[#6E758A] focus:outline-none focus:border-[#9B7BFF]"
                />
                <button
                  type="submit"
                  disabled={!feedbackText.trim()}
                  className="px-3.5 py-2 rounded-lg bg-[#9B7BFF] hover:bg-[#8965F7] disabled:opacity-40 text-[#111218] text-xs font-semibold shrink-0"
                >
                  Send feedback
                </button>
              </form>
            )}
          </article>
        );
      })}
    </div>
  );
}
