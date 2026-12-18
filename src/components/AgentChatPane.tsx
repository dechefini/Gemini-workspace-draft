import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Crosshair,
  FileText,
  Loader2,
  Mic,
  MicOff,
  Paperclip,
  RotateCcw,
  X,
} from 'lucide-react';
import type { ChangeReview, ChatMessage, ProgressStep } from '../types/workspace';
import { GojiAvatar } from './BotAvatar';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SIMULATED_TRANSCRIPTS = [
  'Add a dark header on the booking page and send me an email when someone reschedules',
  'Can you also show a confirmation message after a client picks a new time?',
  'Build me a client portal where people can view upcoming appointments and invoices',
];

const STARTER_PROMPTS = [
  'Build a complete client portal from my discovery call notes',
  'Create a multi-step client intake form synced to HubSpot',
  'Set up an automated booking reminder and follow-up workflow',
];

interface AgentChatPaneProps {
  projectName: string;
  docsCount: number;
  messages: ChatMessage[];
  reviews: ChangeReview[];
  isThinking: boolean;
  liveSteps: ProgressStep[];
  onSendMessage: (text: string, attachedDoc?: { title: string; content: string }) => void;
  onInspectReview: (reviewId: string) => void;
  onApproveReview: (reviewId: string) => void;
  onUndoReview: (reviewId: string) => void;
  onOpenPreview: () => void;
  onOpenBlueprint: () => void;
  onRetryLastError: () => void;
  selectedTargetArea: string | null;
  onClearTargetArea: () => void;
  composerInputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export function AgentChatPane({
  projectName,
  docsCount,
  messages,
  reviews,
  isThinking,
  liveSteps,
  onSendMessage,
  onInspectReview,
  onApproveReview,
  onUndoReview,
  onOpenPreview,
  onOpenBlueprint,
  onRetryLastError,
  selectedTargetArea,
  onClearTargetArea,
  composerInputRef,
}: AgentChatPaneProps) {
  const [draft, setDraft] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceIndex, setVoiceIndex] = useState(0);
  const [attachedBrief, setAttachedBrief] = useState<{ title: string; content: string } | null>(null);
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>({});
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isThinking, liveSteps.length]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
      recognitionRef.current?.stop();
    };
  }, []);

  const populateSimulatedSpeech = () => {
    const phrase = SIMULATED_TRANSCRIPTS[voiceIndex % SIMULATED_TRANSCRIPTS.length];
    setVoiceIndex((i) => i + 1);
    setDraft((prev) => (prev.trim() ? `${prev.trim()} ${phrase}` : phrase));
    setIsListening(false);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      if (fallbackTimerRef.current) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    let receivedRealTranscript = false;

    const speechWindow = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (SpeechCtor) {
      try {
        const recognition = new SpeechCtor();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript?.trim();
          if (transcript) {
            receivedRealTranscript = true;
            if (fallbackTimerRef.current) {
              window.clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            setDraft((prev) =>
              prev.trim() ? `${prev.trim()} ${transcript}` : transcript
            );
            setIsListening(false);
          }
        };
        recognition.onerror = () => {
          if (!receivedRealTranscript) populateSimulatedSpeech();
        };
        recognition.onend = () => {
          if (!receivedRealTranscript && fallbackTimerRef.current === null) {
            setIsListening(false);
          }
        };
        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        // Fallback below handles environments without active mic permissions
      }
    }

    fallbackTimerRef.current = window.setTimeout(() => {
      if (!receivedRealTranscript) {
        recognitionRef.current?.stop();
        populateSimulatedSpeech();
      }
      fallbackTimerRef.current = null;
    }, 1050);
  };

  const handleAttachBriefFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content =
        typeof reader.result === 'string' && reader.result.trim()
          ? reader.result.trim()
          : `Client requirements from ${file.name}`;
      setAttachedBrief({ title: file.name, content });
      if (!draft.trim()) {
        setDraft(`Build the client solution described in ${file.name}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if ((!text && !attachedBrief) || isThinking) return;
    onSendMessage(
      text || `Build from attached brief: ${attachedBrief?.title}`,
      attachedBrief || undefined
    );
    setDraft('');
    setAttachedBrief(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <section
      aria-label="Goji conversation"
      className="h-full flex flex-col bg-[#0C0D12] text-slate-100 min-w-0"
    >
      {/* Goji Pane Header matching screenshot */}
      <div className="h-11 shrink-0 px-4 border-b border-[#1E212E] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <GojiAvatar size="sm" thinking={isThinking} />
          <span className="font-display font-semibold text-sm text-white">Goji</span>
        </div>
        <span className="text-xs text-[#8D94A8] truncate">
          {projectName} · private conversation
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {messages.length === 0 && !isThinking ? (
          <div className="max-w-md mx-auto py-8 text-center space-y-5">
            <div className="flex justify-center">
              <GojiAvatar size="lg" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-white">
                What should we build for your client?
              </h2>
              <p className="text-xs text-[#949BA8] leading-relaxed">
                Tell Goji in plain English or drop discovery notes. Nothing changes without your review, and nothing sends or publishes live.
              </p>
            </div>
            <div className="space-y-2 text-left">
              <p className="text-[11px] font-medium text-[#7E8599] px-1">
                Start with a client solution:
              </p>
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSendMessage(prompt)}
                  className="w-full text-left px-3.5 py-2.5 rounded-[10px] border border-[#242736] bg-[#141620] hover:border-[#9B7BFF] text-xs text-slate-200 transition-colors flex items-center justify-between gap-2"
                >
                  <span>{prompt}</span>
                  <ChevronRight className="w-4 h-4 text-[#7E8599] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isLast = idx === messages.length - 1;
            const attachedReview = msg.reviewId
              ? reviews.find((r) => r.id === msg.reviewId)
              : undefined;
            const traceOpen = !!expandedTraces[msg.id];

            if (msg.sender === 'user') {
              return (
                <div
                  key={msg.id}
                  className="rounded-[12px] bg-[#171923] border border-[#252838] px-4 py-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#8D94A8]">
                    <span>You</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  {msg.attachedDocTitle && (
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#B8A6FF]">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Brief: {msg.attachedDocTitle}</span>
                    </div>
                  )}
                  <p className="text-[13px] text-slate-100 leading-relaxed">{msg.text}</p>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-3 pl-3 border-l border-[#3C3366]">
                <div className="text-[11px] font-semibold text-[#C9CEDF]">Goji</div>

                {msg.isError ? (
                  <div className="rounded-[10px] border border-red-500/40 bg-red-500/10 p-3.5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-red-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Something got stuck while drafting</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{msg.text}</p>
                    <button
                      type="button"
                      onClick={onRetryLastError}
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium"
                    >
                      Try again
                    </button>
                  </div>
                ) : (
                  <p className="text-[13px] text-[#E8EAF2] leading-relaxed">{msg.text}</p>
                )}

                {/* Collapsible Context / Step Disclosure matching "▶ Looked at 2 fixture files" */}
                {msg.progressSteps && msg.progressSteps.length > 0 && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedTraces((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                      }
                      className="flex items-center gap-1.5 text-[11px] text-[#8E95A8] hover:text-slate-200 transition-colors"
                    >
                      {traceOpen ? (
                        <ChevronDown className="w-3 h-3" />
                      ) : (
                        <ChevronRight className="w-3 h-3" />
                      )}
                      <span>
                        Looked at {docsCount} context doc{docsCount === 1 ? '' : 's'} & {msg.progressSteps.length} workspace steps
                      </span>
                    </button>

                    {traceOpen && (
                      <div className="rounded-[10px] border border-[#222534] bg-[#12141D] px-3 py-2 space-y-1.5">
                        {msg.progressSteps.map((step) => (
                          <div
                            key={step.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="text-slate-200 whitespace-nowrap shrink-0">
                                {step.label}
                              </span>
                              {step.detail && (
                                <span className="text-[#8A91A6] truncate hidden sm:inline">
                                  · {step.detail}
                                </span>
                              )}
                            </div>
                            {step.durationLabel && (
                              <span className="font-mono text-[11px] text-[#7E8599] tabular-nums shrink-0">
                                {step.durationLabel}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Proposed / Applied Edit Card matching screenshot */}
                {attachedReview && (
                  <div className="rounded-[12px] border border-[#272A3C] bg-[#13151F] p-4 space-y-3">
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-white">
                        {attachedReview.title}
                      </h3>
                      <p className="text-xs text-[#949BA8]">
                        {attachedReview.status === 'approved'
                          ? 'Applied to your private preview. Restore point saved.'
                          : attachedReview.status === 'undone'
                            ? 'Undone — reverted cleanly to previous version.'
                            : `${attachedReview.items.length} proposed edit${attachedReview.items.length > 1 ? 's' : ''}. Nothing has changed.`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {attachedReview.status === 'approved' ? (
                        <>
                          <button
                            type="button"
                            onClick={onOpenPreview}
                            className="px-3.5 py-2 rounded-lg bg-[#1D202E] border border-[#2F344B] hover:border-[#9B7BFF] text-xs font-semibold text-white transition-colors"
                          >
                            Open private preview
                          </button>
                          <button
                            type="button"
                            onClick={() => onUndoReview(attachedReview.id)}
                            className="px-3 py-2 rounded-lg border border-[#292D3F] hover:border-[#9B7BFF] text-xs font-medium text-[#B8BEC9] hover:text-white transition-colors flex items-center gap-1.5"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Undo</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onInspectReview(attachedReview.id)}
                            className="px-3.5 py-2 rounded-lg bg-[#9B7BFF] hover:bg-[#8965F7] text-[#111218] text-xs font-semibold transition-colors"
                          >
                            Review proposed edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onApproveReview(attachedReview.id)}
                            className="px-3 py-2 rounded-lg bg-[#1D202E] border border-[#2F344B] hover:border-[#9B7BFF] text-xs font-medium text-slate-100 transition-colors flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Approve</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Replies */}
                {isLast && msg.quickReplies && msg.quickReplies.length > 0 && !isThinking && (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {msg.quickReplies.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => onSendMessage(reply)}
                        className="px-3 py-1.5 rounded-lg border border-[#302B52] bg-[#191729] hover:border-[#9B7BFF] text-xs font-medium text-[#C8BBFF] transition-colors"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Active Progress Stream */}
        {isThinking && (
          <div className="pl-3 border-l border-[#9B7BFF] space-y-2">
            <div className="text-[11px] font-semibold text-[#C9CEDF]">Goji</div>
            <div className="rounded-[10px] border border-[#312D4D] bg-[#151422] p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#C4B5FF]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Preparing draft changes...</span>
              </div>
              <div className="space-y-1.5">
                {liveSteps.map((step) => (
                  <div key={step.id} className="flex items-center gap-2 text-xs">
                    {step.status === 'done' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : step.status === 'active' ? (
                      <Loader2 className="w-3.5 h-3.5 text-[#9B7BFF] animate-spin shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-slate-600 shrink-0" />
                    )}
                    <span className={step.status === 'pending' ? 'text-[#7E8599]' : 'text-slate-200'}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Bottom Composer matching screenshot */}
      <form onSubmit={handleSubmit} className="px-3.5 pb-3 pt-2 bg-[#0C0D12]">
        <div className="rounded-[12px] border border-[#262939] bg-[#13151E] focus-within:border-[#9B7BFF] transition-colors p-3 space-y-2.5">
          {selectedTargetArea && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-[#211E33] border border-[#3F366B] text-xs text-[#C8BBFF]">
              <span className="flex items-center gap-1.5 font-medium truncate">
                <Crosshair className="w-3 h-3 shrink-0" />
                <span>Targeted: {selectedTargetArea}</span>
              </span>
              <button
                type="button"
                onClick={onClearTargetArea}
                aria-label="Clear selected preview element"
                className="p-0.5 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {attachedBrief && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-[#1C1F2B] border border-[#2F3448] text-xs text-slate-200">
              <span className="flex items-center gap-1.5 font-medium truncate">
                <FileText className="w-3.5 h-3.5 text-[#9B7BFF] shrink-0" />
                <span>Brief attached: {attachedBrief.title}</span>
              </span>
              <button
                type="button"
                onClick={() => setAttachedBrief(null)}
                aria-label="Remove attached brief"
                className="p-0.5 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <label htmlFor="agent-chat-input" className="sr-only">
            Ask Goji to help with this workspace
          </label>
          <textarea
            ref={composerInputRef}
            id="agent-chat-input"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? 'Listening via Web Speech... speak your change in plain English'
                : selectedTargetArea
                  ? `Tell Goji what to change on ${selectedTargetArea}...`
                  : 'Ask Goji to help with this workspace...'
            }
            className="w-full resize-none bg-transparent text-[13px] text-slate-100 placeholder:text-[#6E758A] focus:outline-none"
          />

          <input
            ref={docInputRef}
            type="file"
            accept=".txt,.md,.csv,.json"
            onChange={handleAttachBriefFile}
            className="hidden"
            aria-label="Attach client brief file"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenBlueprint}
                className="px-2.5 py-1 rounded-full bg-[#1C1A2D] border border-[#302B52] hover:border-[#9B7BFF] text-[11px] font-medium text-[#C8BBFF] transition-colors whitespace-nowrap"
                title="View context docs, auto-blueprint, and client tables"
              >
                Project context · {docsCount} docs
              </button>

              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                disabled={isThinking}
                className="px-2.5 py-1 rounded-full bg-[#1A1C28] border border-[#2B2F42] hover:border-[#9B7BFF] text-[11px] font-medium text-[#B8BEC9] hover:text-white transition-colors flex items-center gap-1 whitespace-nowrap"
                title="Attach client notes, brief, or SOP document"
              >
                <Paperclip className="w-3 h-3" />
                <span className="hidden sm:inline">Attach brief</span>
              </button>

              <button
                type="button"
                onClick={handleToggleVoice}
                disabled={isThinking}
                aria-pressed={isListening}
                aria-label={isListening ? 'Stop voice input' : 'Voice-to-text input'}
                className={`px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
                  isListening
                    ? 'border-[#9B7BFF] bg-[#241F3E] text-[#DFD5FF]'
                    : 'bg-[#1A1C28] border-[#2B2F42] hover:border-[#9B7BFF] text-[#B8BEC9] hover:text-white'
                }`}
              >
                {isListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                <span>{isListening ? 'Listening' : 'Voice'}</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={(!draft.trim() && !attachedBrief) || isThinking}
              className="px-3.5 py-1.5 rounded-lg bg-[#9B7BFF] hover:bg-[#8965F7] disabled:opacity-40 disabled:cursor-not-allowed text-[#111218] text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
            >
              <span>Send</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-[#6E758A] mt-2 px-1">
          Changes stay in draft. Goji cannot read private client data, spend money, or publish live without your approval.
        </p>
      </form>
    </section>
  );
}
