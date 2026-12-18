import React, { useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileText,
  FolderKanban,
  GitBranch,
  History,
  Plug,
  Plus,
  Shield,
} from 'lucide-react';
import type {
  ApprovalQueueItem,
  ConnectorItem,
  ContextDocument,
  ProjectFile,
  ProjectItem,
  SessionRecord,
  UsageMetrics,
} from '../types/workspace';

interface LeftSidebarProps {
  projects: ProjectItem[];
  activeProjectId: string;
  onSelectProject: (projectId: string) => void;
  onOpenNewProject: () => void;
  sessions: SessionRecord[];
  activeSessionId: string;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  contextDocs: ContextDocument[];
  onOpenBlueprint: () => void;
  files: ProjectFile[];
  onOpenFileInEditor: (path: string) => void;
  connectors: ConnectorItem[];
  onOpenConnectors: () => void;
  approvals: ApprovalQueueItem[];
  onOpenApprovals: () => void;
  onOpenSourceControl: () => void;
  usage: UsageMetrics;
  onOpenSafetyContext: () => void;
}

export function LeftSidebar({
  projects,
  activeProjectId,
  onSelectProject,
  onOpenNewProject,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  contextDocs,
  onOpenBlueprint,
  files,
  onOpenFileInEditor,
  connectors,
  onOpenConnectors,
  approvals,
  onOpenApprovals,
  onOpenSourceControl,
  usage,
  onOpenSafetyContext,
}: LeftSidebarProps) {
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(false);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0];
  const projectSessions = sessions.filter((s) => s.projectId === activeProjectId);
  const projectDocs = contextDocs.filter((d) => d.projectId === activeProjectId);
  const connectedCount = connectors.filter((c) => c.connected).length;
  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;
  const spendPct = Math.min(100, Math.round((usage.usedUsd / usage.monthlyBudgetUsd) * 100));

  return (
    <aside
      aria-label="Workspace explorer and sessions"
      className="h-full flex flex-col bg-[#111218] border-r border-[#1E212E] text-slate-200 select-none overflow-hidden"
    >
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {/* CONVERSATION */}
        <section aria-labelledby="sidebar-conv-heading" className="space-y-1.5">
          <div className="flex items-center justify-between px-1.5">
            <h2
              id="sidebar-conv-heading"
              className="text-[10px] font-semibold tracking-[0.08em] uppercase text-[#7E8599]"
            >
              Conversation
            </h2>
            <button
              type="button"
              onClick={onNewSession}
              aria-label="Start new chat session"
              title="New conversation"
              className="p-0.5 rounded text-[#7E8599] hover:text-white hover:bg-[#1E2130] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {projectSessions.length === 0 ? (
            <p className="px-2 py-1.5 text-xs text-[#7E8599]">
              No chats yet. Start describing below.
            </p>
          ) : (
            <div className="space-y-1">
              {projectSessions.map((sess) => {
                const active = sess.id === activeSessionId;
                return (
                  <button
                    key={sess.id}
                    type="button"
                    onClick={() => onSelectSession(sess.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-[9px] text-xs transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#1D1E2B] border border-[#303347] text-white font-medium'
                        : 'text-[#9BA2B5] hover:bg-[#171923] hover:text-slate-100 border border-transparent'
                    }`}
                  >
                    <span className="truncate">{sess.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* EXPLORER (Context Docs & Generated Files) */}
        <section aria-labelledby="sidebar-explorer-heading" className="space-y-1">
          <div className="flex items-center justify-between px-1.5">
            <h2
              id="sidebar-explorer-heading"
              className="text-[10px] font-semibold tracking-[0.08em] uppercase text-[#7E8599]"
            >
              Explorer
            </h2>
            <button
              type="button"
              onClick={onOpenBlueprint}
              className="text-[10px] text-[#9B7BFF] hover:underline"
              title="Manage client briefs and data tables"
            >
              + Brief
            </button>
          </div>

          <button
            type="button"
            onClick={() => setExplorerOpen((v) => !v)}
            className="w-full px-1.5 py-1 text-left text-xs text-[#B6BCCF] hover:text-white flex items-center gap-1.5"
          >
            {explorerOpen ? (
              <ChevronDown className="w-3 h-3 text-[#7E8599]" />
            ) : (
              <ChevronRight className="w-3 h-3 text-[#7E8599]" />
            )}
            <span className="font-mono text-[11px]">src & briefs</span>
          </button>

          {explorerOpen && (
            <div className="space-y-0.5 pl-1">
              {files.map((file, idx) => {
                const highlight = idx === 0;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => onOpenFileInEditor(file.path)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-[8px] text-xs flex items-center justify-between gap-2 transition-colors ${
                      highlight
                        ? 'bg-[#211E33] border border-[#3C3366] text-[#ECE9FF]'
                        : 'text-[#A0A7BA] hover:bg-[#171923] hover:text-white border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <FileCode2 className="w-3.5 h-3.5 shrink-0 text-[#9B7BFF]" />
                      <span className="truncate font-mono text-[11px]">{file.name}</span>
                    </span>
                    {file.modified && (
                      <span className="font-mono text-[10px] font-semibold text-[#C1AEFF] shrink-0">
                        M
                      </span>
                    )}
                  </button>
                );
              })}

              {projectDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={onOpenBlueprint}
                  className="w-full text-left px-2.5 py-1.5 rounded-[8px] text-xs text-[#A0A7BA] hover:bg-[#171923] hover:text-white flex items-center gap-1.5 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0 text-[#7E8599]" />
                  <span className="truncate text-[11px]">{doc.title}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* WORKSPACE */}
        <section aria-labelledby="sidebar-workspace-heading" className="space-y-1">
          <h2
            id="sidebar-workspace-heading"
            className="px-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase text-[#7E8599]"
          >
            Workspace
          </h2>

          <button
            type="button"
            onClick={onOpenSourceControl}
            className="w-full px-2.5 py-1.5 rounded-[8px] text-xs text-[#B6BCCF] hover:bg-[#171923] hover:text-white flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              <GitBranch className="w-3.5 h-3.5 text-[#7E8599]" />
              <span>Source control</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenConnectors}
            className="w-full px-2.5 py-1.5 rounded-[8px] text-xs text-[#B6BCCF] hover:bg-[#171923] hover:text-white flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              <Plug className="w-3.5 h-3.5 text-[#7E8599]" />
              <span>Connectors</span>
            </span>
            <span className="font-mono text-[10px] text-[#7E8599] tabular-nums">
              {connectedCount}/{connectors.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenApprovals}
            className="w-full px-2.5 py-1.5 rounded-[8px] text-xs text-[#B6BCCF] hover:bg-[#171923] hover:text-white flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              <CheckSquare className="w-3.5 h-3.5 text-[#7E8599]" />
              <span>Approvals</span>
            </span>
            {pendingApprovals > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#9B7BFF] text-[#111218] font-mono text-[10px] font-bold tabular-nums">
                {pendingApprovals}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSafetyContext}
            className="w-full px-2.5 py-1.5 rounded-[8px] text-xs text-[#B6BCCF] hover:bg-[#171923] hover:text-white flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              <History className="w-3.5 h-3.5 text-[#7E8599]" />
              <span>Restore & safety</span>
            </span>
            <Shield className="w-3 h-3 text-emerald-400" />
          </button>

          {/* Compact Client Project Switcher Accordion */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setProjectsOpen((v) => !v)}
              className="w-full px-2.5 py-1.5 rounded-[8px] text-xs text-[#B6BCCF] hover:bg-[#171923] hover:text-white flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <FolderKanban className="w-3.5 h-3.5 text-[#7E8599] shrink-0" />
                <span className="truncate">Projects ({projects.length})</span>
              </span>
              <ChevronDown
                className={`w-3 h-3 text-[#7E8599] transition-transform ${
                  projectsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {projectsOpen && (
              <div className="mt-1 space-y-1 pl-2">
                {projects.map((proj) => {
                  const isCurrent = proj.id === activeProject.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onSelectProject(proj.id)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition-colors truncate ${
                        isCurrent
                          ? 'bg-[#211E33] text-white font-medium'
                          : 'text-[#8E95A8] hover:bg-[#171923] hover:text-white'
                      }`}
                    >
                      {proj.name}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onOpenNewProject}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-[#9B7BFF] hover:bg-[#171923] flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>New client solution</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Budget & Draft Guardrail Footer */}
      <div className="px-3 py-2.5 border-t border-[#1E212E] bg-[#0D0E14] space-y-2">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-[#8A91A6]">
            <span>Monthly spend cap</span>
            <span className="font-mono tabular-nums text-slate-300">
              ${usage.usedUsd.toFixed(2)} / ${usage.monthlyBudgetUsd.toFixed(0)}
            </span>
          </div>
          <div className="h-1 w-full rounded-full bg-[#222533] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#9B7BFF]"
              style={{ width: `${spendPct}%` }}
            />
          </div>
        </div>
        <div className="text-[11px] text-[#7E8599]">
          Private draft · sandboxed only
        </div>
      </div>
    </aside>
  );
}
