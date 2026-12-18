import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  FolderPlus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  ApprovalQueueItem,
  CommandPaletteItem,
  SolutionKind,
} from '../types/workspace';
import { filterCommandItems } from '../utils/workspaceLogic';

interface ApprovalsModalProps {
  isOpen: boolean;
  approvals: ApprovalQueueItem[];
  onClose: () => void;
  onApproveItem: (item: ApprovalQueueItem) => void;
  onDeclineItem: (item: ApprovalQueueItem) => void;
  onInspectItem: (item: ApprovalQueueItem) => void;
}

export function ApprovalsModal({
  isOpen,
  approvals,
  onClose,
  onApproveItem,
  onDeclineItem,
  onInspectItem,
}: ApprovalsModalProps) {
  const [filter, setFilter] = useState<'pending' | 'approved' | 'declined'>('pending');

  if (!isOpen) return null;

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;
  const approvedCount = approvals.filter((a) => a.status === 'approved').length;
  const declinedCount = approvals.filter((a) => a.status === 'declined').length;
  const visibleItems = approvals.filter((a) => a.status === filter);

  const blastRadiusLabel = (br: ApprovalQueueItem['blastRadius']) => {
    if (br === 'draft_ui') return 'Draft UI only · No live site or data touched';
    if (br === 'external_read') return 'Read-only external access';
    return 'External write permission · Explicit consent required';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Approvals inbox"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-xl max-h-[85vh] rounded-[10px] border border-slate-200 dark:border-[#2A2E3C] bg-white dark:bg-[#13151B] shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232630] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Approvals inbox
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Every code change and external permission lands here before taking effect.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close approval queue"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1D202B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Inbox Filter Tabs */}
        <div className="px-5 py-2.5 border-b border-slate-200 dark:border-[#232630] bg-slate-50/70 dark:bg-[#101218] flex items-center gap-1.5">
          {(
            [
              ['pending', `Waiting (${pendingCount})`],
              ['approved', `Approved (${approvedCount})`],
              ['declined', `Declined (${declinedCount})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors tabular-nums ${
                filter === id
                  ? 'bg-[#7C5CFF] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#1B1F2A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {visibleItems.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {filter === 'pending' ? 'No approvals waiting' : `No ${filter} items`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {filter === 'pending'
                  ? 'You’re all caught up. Any new draft changes or connector requests will appear here.'
                  : 'Decisions you make in LoadStone are recorded here for easy auditing.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[10px] border border-slate-200 dark:border-[#282C38] bg-slate-50/70 dark:bg-[#171A23] p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        {item.kind === 'connector_access'
                          ? 'Connector permission'
                          : 'Draft app change'}
                      </span>
                      <span>{item.createdAt}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.plainDescription}
                    </p>
                    <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 pt-0.5">
                      Scope: {blastRadiusLabel(item.blastRadius)}
                    </div>
                  </div>

                  {item.status === 'pending' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onApproveItem(item)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] text-white text-xs font-medium flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      {item.kind === 'code_change' && (
                        <button
                          type="button"
                          onClick={() => {
                            onInspectItem(item);
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#2D3242] bg-white dark:bg-[#1E222D] text-xs font-medium text-slate-700 dark:text-slate-200"
                        >
                          Inspect diff
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeclineItem(item)}
                        className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:text-red-500"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-200 dark:border-[#232630] bg-slate-50 dark:bg-[#101218] flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>Every approved change creates a restore point across all chat sessions.</span>
        </div>
      </div>
    </div>
  );
}

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (
    name: string,
    goalPrompt: string,
    clientCompany: string,
    solutionKind: SolutionKind
  ) => void;
}

export function NewProjectModal({
  isOpen,
  onClose,
  onCreateProject,
}: NewProjectModalProps) {
  const [name, setName] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [solutionKind, setSolutionKind] = useState<SolutionKind>('client_app');
  const [goal, setGoal] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateProject(
      name.trim(),
      goal.trim(),
      clientCompany.trim() || 'Client Workspace',
      solutionKind
    );
    setName('');
    setClientCompany('');
    setSolutionKind('client_app');
    setGoal('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start a new project"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-[10px] border border-slate-200 dark:border-[#2A2E3C] bg-white dark:bg-[#13151B] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#232630] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#7C5CFF]" />
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Start a new client solution
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new project dialog"
            className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-project-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Project name
              </label>
              <input
                id="new-project-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Patient Intake Portal"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#2B3040] bg-slate-50 dark:bg-[#111319] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
              />
            </div>

            <div>
              <label
                htmlFor="new-project-client"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Client company
              </label>
              <input
                id="new-project-client"
                type="text"
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                placeholder="e.g. Harborview Dental"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#2B3040] bg-slate-50 dark:bg-[#111319] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="new-project-kind"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              What are you delivering?
            </label>
            <select
              id="new-project-kind"
              value={solutionKind}
              onChange={(e) => setSolutionKind(e.target.value as SolutionKind)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#2B3040] bg-slate-50 dark:bg-[#111319] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
            >
              <option value="client_app">Client Portal / Web App</option>
              <option value="webpage">Marketing Webpage & Lead Capture</option>
              <option value="intake_form">Multi-Step Intake Form + CRM Sync</option>
              <option value="internal_tool">Internal Team Tool / Dashboard</option>
              <option value="automation">Automated Workflow & Reminders</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="new-project-goal"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Paste client discovery notes or goal (optional)
            </label>
            <textarea
              id="new-project-goal"
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Build a portal where new clients upload intake forms, sync contacts to HubSpot, and get automated email reminders..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-[#2B3040] bg-slate-50 dark:bg-[#111319] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#7C5CFF]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#2D3242] text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-4 py-2 rounded-lg bg-[#7C5CFF] hover:bg-[#6A48F5] disabled:opacity-40 text-white text-xs font-medium"
            >
              Create & auto-plan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  items: CommandPaletteItem[];
  onClose: () => void;
  onSelect: (item: CommandPaletteItem) => void;
}

export function CommandPaletteModal({
  isOpen,
  items,
  onClose,
  onSelect,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) setQuery('');
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = filterCommandItems(items, query);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-start justify-center pt-[14vh] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[10px] border border-slate-200 dark:border-[#2A2E3C] bg-white dark:bg-[#13151B] shadow-2xl overflow-hidden"
      >
        <div className="px-3.5 py-3 border-b border-slate-200 dark:border-[#232630] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <label htmlFor="command-palette-input" className="sr-only">
            Jump to screen, action, or project
          </label>
          <input
            id="command-palette-input"
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to preview, review, connectors, or switch theme..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#222631] text-slate-500 dark:text-slate-400"
          >
            Esc
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#7C5CFF]/12 dark:hover:bg-[#7C5CFF]/18 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {item.group} · {item.hint}
                  </div>
                </div>
                {item.shortcut && (
                  <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#222631] text-slate-500 dark:text-slate-400 shrink-0">
                    {item.shortcut}
                  </kbd>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
